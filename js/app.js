/* ===========================================================
   App: rotas, perfis, mapa de módulos, execução dos jogos, área do psicólogo
   =========================================================== */

const app = document.getElementById('app');
let activeCtx = null;

/* ---------------- Roteador ---------------- */
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', () => {
  app.innerHTML = `<main class="welcome"><div class="island">🏝️</div><p class="lead">Carregando a ilha…</p></main>`;
  Cloud.init().then(render, e => { console.warn(e); Cloud.ready = true; render(); });
});

function render() {
  if (!Cloud.ready) return;
  if (activeCtx) { activeCtx.cleanup(); activeCtx = null; }
  stopSpeak();
  $$('.modal-wrap').forEach(m => m.remove());
  const [route, arg] = location.hash.replace(/^#\/?/, '').split('/');
  if (route !== 'sessao') { if (Cloud.guest) Cloud.leaveRoom(); document.body.classList.remove('guest'); }
  if (route !== 'jogo' && Cloud.room) Mirror.stopHost();
  const p = curProfile();
  const kidScreen = ['home', 'modulo', 'jogo', 'conquistas'].includes(route);
  document.body.classList.toggle('teen', !!p && p.age === '13-17' && kidScreen);
  document.body.classList.toggle('small', !!p && p.age === '4-6' && kidScreen);
  window.scrollTo(0, 0);
  Music.setMode(route === 'jogo' ? (['balao', 'bolhas', 'gelatina'].includes(arg) ? 'calm' : 'game') : route === 'sessao' ? 'game' : 'menu');

  if (route === 'guia') return screenGuide();
  if (route === 'entrar' && !Cloud.role) return screenLogin(arg);

  /* ----- psicólogo logado ----- */
  if (Cloud.role === 'psi') {
    if (route === 'paciente') return screenPatientCloud(arg);
    if (route === 'sala') return screenSala();
    if (route === 'perfil' && arg) return screenProfileForm(arg);
    if (p && route === 'modulo') return screenModule(arg);
    if (p && route === 'jogo') return screenGame(arg);
    if (p && route === 'conquistas') return screenAchievements();
    if (p && route === 'home' && !Cloud.room) return screenHome();
    return screenConsultorio();
  }
  /* ----- paciente logado ----- */
  if (Cloud.role === 'paciente') {
    if (!p) return screenEntry();
    if (route === 'sessao') return screenSessao();
    if (route === 'perfil') return screenProfileForm(p.id);
    if (route === 'modulo') return screenModule(arg);
    if (route === 'jogo') return screenGame(arg);
    if (route === 'conquistas') return screenAchievements();
    if (route !== 'home') return go('#/home');
    return screenHome();
  }
  if (Cloud.role === 'semperfil') {
    app.innerHTML = `<main class="page narrow"><div class="card center"><h2>Esta conta não está ativa</h2><p>O acesso pode ter sido removido pelo psicólogo.</p><button class="btn primary" id="out">Sair</button></div></main>`;
    $('#out').onclick = () => Cloud.signOut().then(() => go('#/'));
    return;
  }

  /* ----- modo local (sem conta) ----- */
  if (route === 'perfil') return screenProfileForm(arg);
  if (route === 'psi') return screenTherapist(arg);
  if (route === 'local') return screenWelcome();
  if (!p || route === '' || route === 'entrar') return Cloud.enabled || route === '' ? screenEntry() : screenWelcome();
  if (route === 'modulo') return screenModule(arg);
  if (route === 'jogo') return screenGame(arg);
  if (route === 'conquistas') return screenAchievements();
  return screenHome();
}

/* ---------------- Cabeçalho ---------------- */
function header(p) {
  const L = levelInfo(p.xp);
  return `
  <header class="topbar">
    <a class="brand" href="#/home"><span class="brand-ico">🏝️</span><span class="brand-txt">Ilha das Emoções</span></a>
    <div class="me" title="Nível ${L.level}">
      ${avatarHTML(p.avatar, 44)}
      <div class="me-info">
        <b>${esc(p.name)}</b>
        <div class="xpbar"><i style="width:${L.pct}%"></i></div>
        <small>Nv ${L.level} · ${L.title}</small>
      </div>
    </div>
    <nav class="top-actions">
      <a class="icon-btn" href="#/conquistas" title="Conquistas">🏆</a>
      ${!Cloud.role ? '<a class="icon-btn" href="#/psi" title="Área do psicólogo">🩺</a>' : ''}
      <button class="icon-btn" id="btnSettings" title="Ajustes">⚙️</button>
    </nav>
  </header>
  ${Cloud.role === 'psi' ? `<div class="together-strip">${avatarHTML(S.therapist.avatar, 30)}${avatarHTML(p.avatar, 30)}
     <span>👥 Sessão presencial com <b>${esc(p.name)}</b> — jogando no mesmo aparelho</span>
     <a class="btn" href="#/paciente/${p.id}">Encerrar e voltar ao consultório</a></div>` : ''}
  ${Cloud.role === 'paciente' && Cloud.invite ? `<a class="live-strip" href="#/sessao">🟢 ${esc(S.therapist.name)} está te esperando na sessão online — toque para entrar ▶</a>` : ''}`;
}
function bindHeader() { const b = $('#btnSettings'); if (b) b.onclick = openSettings; }

/* ---------------- Boas-vindas / escolha de perfil ---------------- */
function screenWelcome() {
  document.body.classList.remove('teen', 'small');
  app.innerHTML = `
  <main class="welcome">
    <div class="welcome-hero pop-in">
      <div class="island">🏝️</div>
      <h1>Ilha das Emoções</h1>
      <p class="lead">Jogos para entender, acalmar e fortalecer o que a gente sente.</p>
      ${avatarHTML(MASCOT.avatar, 90, 'float')}
      <p class="mascot-say">Oi! Eu sou a <b>Lumi</b>. Quem vai explorar a ilha hoje?</p>
    </div>
    <section class="profiles">
      ${S.profiles.map(p => `
        <button class="profile-card" data-id="${p.id}">
          ${avatarHTML(p.avatar, 76)}
          <b>${esc(p.name)}</b>
          <small>${AGES.find(a => a.id === p.age)?.range || ''} · Nv ${levelInfo(p.xp).level}</small>
        </button>`).join('')}
      <a class="profile-card new" href="#/perfil">
        <span class="plus">＋</span><b>Novo explorador</b><small>Criar perfil</small>
      </a>
    </section>
    <p class="foot-note">🔒 Tudo fica salvo apenas neste dispositivo. · <a href="#/psi">Área do psicólogo</a></p>
  </main>`;
  $$('.profile-card[data-id]').forEach(b => b.onclick = () => {
    S.current = b.dataset.id; persist(); sfx.good(); go('#/home');
  });
}

/* ---------------- Criar / editar perfil ---------------- */
function screenProfileForm(editId) {
  const editing = S.profiles.find(p => p.id === editId);
  const st = editing
    ? { name: editing.name, age: editing.age, av: { ...editing.avatar } }
    : { name: '', age: '7-9', av: { e: pick(AVATAR_CHARS), c: pick(AVATAR_COLORS), a: '' } };

  app.innerHTML = `
  <main class="page narrow">
    <a class="back" href="${Cloud.role === 'psi' && editing ? '#/paciente/' + editing.id : editing ? '#/home' : '#/local'}">← Voltar</a>
    <h1 class="page-title">${editing ? 'Editar perfil' : 'Crie seu explorador'}</h1>
    <div class="builder card">
      <div class="builder-preview">
        <div id="avPrev"></div>
        <input id="pName" class="input big" maxlength="20" placeholder="Seu nome ou apelido" value="${esc(st.name)}">
      </div>
      <h3 ${Cloud.role === 'paciente' ? 'hidden' : ''}>1. Quantos anos você tem?</h3>
      <div class="age-pick" ${Cloud.role === 'paciente' ? 'hidden' : ''}>
        ${AGES.map(a => `<button class="age-btn ${a.id === st.age ? 'sel' : ''}" data-age="${a.id}">
          <span>${a.emoji}</span><b>${a.label}</b><small>${a.range}</small></button>`).join('')}
      </div>
      <h3>2. Escolha seu personagem</h3>
      <div class="pick-grid chars">${AVATAR_CHARS.map(c => `<button class="pk ${c === st.av.e ? 'sel' : ''}" data-e="${c}">${c}</button>`).join('')}</div>
      <h3>3. Cor do fundo</h3>
      <div class="pick-grid colors">${AVATAR_COLORS.map(c => `<button class="pk sw ${c === st.av.c ? 'sel' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
      <h3>4. Um acessório?</h3>
      <div class="pick-grid accs">${AVATAR_ACCS.map(a => `<button class="pk ${a === st.av.a ? 'sel' : ''}" data-a="${a}">${a || '🚫'}</button>`).join('')}</div>
      <button class="btn primary xl" id="saveP">${editing ? 'Salvar' : 'Começar a aventura! 🚀'}</button>
      ${editing && !Cloud.role ? `<button class="btn ghost" id="delP">Excluir perfil</button>` : ''}
    </div>
  </main>`;

  const prev = () => $('#avPrev').innerHTML = avatarHTML(st.av, 120, 'float');
  prev();
  const sel = (sel, btn) => { $$(sel).forEach(b => b.classList.remove('sel')); btn.classList.add('sel'); sfx.click(); };
  $$('.age-btn').forEach(b => b.onclick = () => { st.age = b.dataset.age; sel('.age-btn', b); });
  $$('.chars .pk').forEach(b => b.onclick = () => { st.av.e = b.dataset.e; sel('.chars .pk', b); prev(); });
  $$('.colors .pk').forEach(b => b.onclick = () => { st.av.c = b.dataset.c; sel('.colors .pk', b); prev(); });
  $$('.accs .pk').forEach(b => b.onclick = () => { st.av.a = b.dataset.a; sel('.accs .pk', b); prev(); });
  $('#saveP').onclick = () => {
    const name = $('#pName').value.trim();
    if (!name) { toast('✏️ Escreva seu nome ou apelido'); $('#pName').focus(); return; }
    if (editing) Object.assign(editing, { name, age: st.age, avatar: st.av });
    else { const np = newProfile(name, st.age, st.av); S.profiles.push(np); S.current = np.id; }
    persist(editing || curProfile()); sfx.win(); confetti(40);
    go(Cloud.role === 'psi' && editing ? '#/paciente/' + editing.id : '#/home');
  };
  if (editing && !Cloud.role) $('#delP').onclick = () => {
    const m = modal(`<h2>Excluir ${esc(editing.name)}?</h2><p>Todo o progresso e histórico deste perfil serão apagados deste dispositivo. Não dá para desfazer.</p>
      <div class="row"><button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>Excluir</button></div>`);
    $('[data-x]', m).onclick = m.close;
    $('[data-ok]', m).onclick = () => { S.profiles = S.profiles.filter(p => p.id !== editing.id); S.current = null; persist(); m.close(); go('#/'); };
  };
}

/* ---------------- Check-in diário ---------------- */
function dailyCheckin(p) {
  const today = todayStr();
  if (p.lastDay === today) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  p.streak = p.lastDay === todayStr(y) ? (p.streak || 0) + 1 : 1;
  p.lastDay = today; persist();
  const q = p.age === '13-17' ? 'Check-in rápido: como está seu clima interno hoje?' : 'Como está o clima aí dentro hoje?';
  const m = modal(`
    ${avatarHTML(MASCOT.avatar, 70, 'float')}
    <h2>${q} ${speakBtn(q)}</h2>
    <div class="moods">${MOODS.map(x => `<button class="mood" data-v="${x.v}"><span>${x.e}</span><small>${x.label}</small></button>`).join('')}</div>
    <p class="muted">Não existe resposta certa. Todo clima passa. 🌈 ${p.streak > 1 ? `<br>🔥 ${p.streak} dias seguidos na ilha!` : ''}</p>`, { cls: 'center' });
  if (p.age === '4-6') speak(q);
  $$('.mood', m).forEach(b => b.onclick = () => {
    p.moods.push({ date: Date.now(), v: +b.dataset.v, when: 'checkin' });
    p.xp += 10; checkBadges(p); persist(); sfx.good(); m.close();
    toast(`${MOODS[b.dataset.v - 1].e} Obrigado por contar! <b>+10 XP</b>`);
    screenHome(true);
  });
}

/* ---------------- Mapa principal ---------------- */
function gameCard(g, p) {
  const mod = MODULES.find(m => m.id === g.modules[0]);
  const best = p.stars[g.id] || 0;
  return `
  <a class="game-card" href="#/jogo/${g.id}" style="--mc:${mod.color}">
    <span class="gc-emoji">${g.emoji}</span>
    <div class="gc-body">
      <b>${Games.title(g, p.age)}</b>
      <small>${g.desc}</small>
      <div class="gc-tags">
        ${g.modules.map(m => `<span title="${MODULES.find(x => x.id === m).name}">${MODULES.find(x => x.id === m).emoji}</span>`).join('')}
        <span class="tag">⏱ ${g.time}</span>
        ${g.modes.includes('multi') ? '<span class="tag duo">👥 dupla</span>' : ''}
      </div>
    </div>
    <span class="gc-stars">${'★'.repeat(best)}${'☆'.repeat(3 - best)}</span>
  </a>`;
}

function screenHome(skipCheckin) {
  const p = curProfile();
  const games = Games.forAge(p.age);
  const daySeed = new Date().getDate();
  const sugg = games.length ? [0, 1, 2].map(i => games[(daySeed * 7 + i * 5) % games.length]).filter((g, i, a) => a.indexOf(g) === i) : [];
  const multi = S.mode === 'multi';
  app.innerHTML = `
  ${header(p)}
  <main class="page">
    <section class="hello pop-in">
      ${avatarHTML(p.avatar, 96, 'float')}
      <div>
        <h1>Olá, ${esc(p.name)}! <a class="edit" href="#/perfil/${p.id}" title="Editar perfil">✏️</a></h1>
        <p>${p.age === '13-17' ? 'Escolha um módulo e bora.' : 'Qual ilha vamos explorar hoje?'}</p>
        <div class="stats">
          <span>⭐ ${totalStars(p)}</span><span>🏅 ${p.badges.length}/${BADGES.length}</span><span>🔥 ${p.streak || 0}</span><span>🎮 ${p.history.length}</span>
        </div>
      </div>
    </section>

    ${!Cloud.role ? `<section class="mode card">
      <h2>Como vamos jogar?</h2>
      <div class="seg">
        <button class="${!multi ? 'sel' : ''}" data-mode="single">${avatarHTML(p.avatar, 40)}<span><b>Sozinho(a)</b><small>No seu ritmo</small></span></button>
        <button class="${multi ? 'sel' : ''}" data-mode="multi"><span class="duo-av">${avatarHTML(p.avatar, 40)}${avatarHTML(S.therapist.avatar, 40)}</span><span><b>Com ${esc(S.therapist.name)}</b><small>No mesmo aparelho, revezando</small></span></button>
      </div>
    </section>` : ''}

    ${sugg.length ? `<section>
      <h2 class="sec-title">✨ Sugestões de hoje</h2>
      <div class="game-list">${sugg.map(g => gameCard(g, p)).join('')}</div>
    </section>` : ''}

    <section>
      <h2 class="sec-title">🗺️ Ilhas (módulos)</h2>
      <div class="modules">
        ${MODULES.map(m => {
          const n = games.filter(g => g.modules.includes(m.id)).length;
          return `<a class="module ${n ? '' : 'disabled'}" href="${n ? '#/modulo/' + m.id : 'javascript:void 0'}" style="--mc:${m.color}">
            <span class="m-emoji">${m.emoji}</span><b>${m.name}</b><small>${m.desc}</small>
            <span class="m-count">${n} ${n === 1 ? 'jogo' : 'jogos'}</span></a>`;
        }).join('')}
      </div>
    </section>

    <section>
      <h2 class="sec-title">🎮 Todos os jogos para ${AGES.find(a => a.id === p.age).range}</h2>
      <div class="game-list">${games.map(g => gameCard(g, p)).join('')}</div>
    </section>
    <p class="foot-note">A Ilha das Emoções é um recurso de apoio e não substitui o acompanhamento psicológico.</p>
  </main>`;
  bindHeader();
  $$('.seg button').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; persist(); sfx.click(); screenHome(true);
    toast(S.mode === 'multi' ? '👥 Modo dupla ativado: vocês jogam por turnos.' : '🙋 Modo individual ativado.'); });
  if (Cloud.role === 'paciente' && Cloud.invite && Cloud._invitedTs !== Cloud.invite.ts) return inviteModal();
  if (!skipCheckin) dailyCheckin(p);
}

/* ---------------- Página do módulo ---------------- */
function screenModule(id) {
  const p = curProfile(); const m = MODULES.find(x => x.id === id);
  if (!m) return go('#/home');
  const games = Games.forAge(p.age).filter(g => g.modules.includes(id));
  const others = Games.list.filter(g => g.modules.includes(id) && !g.ages.includes(p.age));
  app.innerHTML = `
  ${header(p)}
  <main class="page">
    <a class="back" href="#/home">← Mapa</a>
    <section class="module-hero" style="--mc:${m.color}">
      <span class="m-emoji big">${m.emoji}</span>
      <div><h1>${m.name}</h1><p>${m.desc}</p></div>
    </section>
    <div class="game-list">${games.map(g => gameCard(g, p)).join('') || '<p class="muted">Ainda não há jogos desta ilha para sua idade.</p>'}</div>
    ${others.length ? `<p class="muted small-gap">Também existem nesta ilha (outras idades): ${others.map(g => g.emoji + ' ' + g.title).join(' · ')}</p>` : ''}
  </main>`;
  bindHeader();
}

/* ---------------- Execução de um jogo ---------------- */
function screenGame(id) {
  const p = curProfile(); const g = Games.get(id);
  if (!g) return go('#/home');
  const remote = !!(Cloud.role === 'psi' && Cloud.room);
  const multi = (S.mode === 'multi' || remote) && g.modes.includes('multi');
  const mod = MODULES.find(m => m.id === g.modules[0]);
  const duo = duoOf(g.id);
  const players = [{ name: p.name, avatar: p.avatar, role: 'paciente' }];
  if (multi) players.push({ name: S.therapist.name, avatar: S.therapist.avatar, role: 'psi' });
  const exitTo = remote ? '#/sala' : '#/home';

  app.innerHTML = `
  <div class="game-screen" style="--mc:${mod.color}">
    <div class="game-head">
    <div class="game-top">
      <a class="icon-btn" href="${exitTo}" title="Sair" data-psi-only>✖</a>
      <h2>${g.emoji} ${Games.title(g, p.age)}</h2>
      ${multi ? '<button class="btn panel-btn" id="btnPanel" title="Painel do psicólogo" data-psi-only>📋 Painel</button>' : avatarHTML(p.avatar, 34)}
    </div>
    ${multi ? '<div id="turnBanner" class="turn-banner"></div>' : ''}
    </div>
    <div id="stage" class="stage"></div>
  </div>`;

  const stage = $('#stage');
  const ageIdx = ageIndex(p.age);
  const timers = [];
  const ctx = {
    el: stage, game: g, profile: p, age: p.age, ageIdx, remote,
    isSmall: ageIdx === 0, isTeen: ageIdx === 3, multi, players, turn: 0, notes: '',
    cur() { return players[ctx.turn]; },
    setTurn(i) {
      const changed = i !== ctx.turn; ctx.turn = i; renderTurn(changed);
      if (changed && multi && !remote && duo.style !== 'juntos') toast(`🔄 Agora é a vez de <b>${esc(players[i].name)}</b>`, 1600);
    },
    nextTurn() { if (multi) ctx.setTurn((ctx.turn + 1) % players.length); },
    turnLabel() { return ''; },
    byAge(map) { return map[p.age] !== undefined ? map[p.age] : map.default; },
    timeout(fn, ms) { const t = setTimeout(fn, ms); timers.push(['t', t]); return t; },
    interval(fn, ms) { const t = setInterval(fn, ms); timers.push(['i', t]); return t; },
    _cleanups: [], onCleanup(f) { ctx._cleanups.push(f); },
    cleanup() {
      timers.forEach(([k, t]) => k === 't' ? clearTimeout(t) : clearInterval(t));
      ctx._cleanups.forEach(f => { try { f(); } catch (e) {} });
      stopSpeak();
    },
    finish(result) { finishGame(ctx, result); }
  };
  activeCtx = ctx;

  /* Faixa grande "Vez de…" (modo dupla) */
  function renderTurn(pulse) {
    const tb = $('#turnBanner'); if (!tb) return;
    if (duo.style === 'juntos') {
      tb.className = 'turn-banner both';
      tb.innerHTML = `<span class="duo-av">${players.map(pl => avatarHTML(pl.avatar, 40)).join('')}</span>
        <div><b>🤝 Façam juntos!</b><small>${esc(players[0].name)}: ${duo.paciente}</small></div>`;
      return;
    }
    const pl = players[ctx.turn];
    tb.className = `turn-banner t${ctx.turn}${pulse ? ' pulse' : ''}`;
    tb.innerHTML = `${avatarHTML(pl.avatar, 46)}<div><b>Vez de ${esc(pl.name)}</b><small>${ctx.turn === 0 ? duo.paciente : duo.psi}</small></div>
      <span class="tb-next">${players.map((x, i) => `<i class="${i === ctx.turn ? 'on' : ''}">${x.avatar.e}</i>`).join('')}</span>`;
  }
  renderTurn();
  if (multi) $('#btnPanel').onclick = () => openTherapistPanel(ctx);

  /* Tela de introdução */
  const intro = typeof g.intro === 'function' ? g.intro(ctx) : g.intro;
  const st = DUO_STYLES[duo.style];
  stage.innerHTML = `
  <div class="intro card pop-in">
    <div class="intro-emoji">${g.emoji}</div>
    <h1>${Games.title(g, p.age)}</h1>
    ${UI.say(intro)}
    ${multi ? `<div class="duo-box">
      <div class="duo-style">${st.e} <b>Em dupla: ${st.n}</b><small>${st.d}</small></div>
      <div class="duo-roles">
        <div class="duo-role r0">${avatarHTML(players[0].avatar, 48)}<div><b>${esc(players[0].name)}</b><p>${duo.paciente}</p></div></div>
        <div class="duo-role r1">${avatarHTML(players[1].avatar, 48)}<div><b>${esc(players[1].name)}</b><p>${duo.psi}</p></div></div>
      </div>
      <p class="duo-where">${remote
        ? '📡 <b>Online:</b> o jogo roda no aparelho do psicólogo e o paciente vê e toca no dele. Na vez do psicólogo, a tela do paciente pede para observar.'
        : '📱 <b>Mesmo aparelho:</b> quando a faixa colorida mudar de nome, passe o aparelho (ou o mouse) para o outro.'}</p>
    </div>` : ''}
    <button class="btn primary xl" id="startG">Começar ▶</button>
  </div>`;
  if (ctx.isSmall) speak(intro);
  $('#startG').onclick = () => { sfx.good(); stopSpeak(); stage.innerHTML = ''; g.start(ctx); };
  if (remote) Mirror.startHost();
}

function openTherapistPanel(ctx) {
  const g = ctx.game;
  const old = $('.drawer'); if (old) { old.remove(); return; }
  const d = document.createElement('aside');
  d.className = 'drawer';
  d.innerHTML = `
    <button class="icon-btn close" title="Fechar">✖</button>
    <h2>📋 Painel do psicólogo</h2>
    <h4>Objetivo</h4><p>${g.therapist.goal}</p>
    <h4>Base técnica</h4><p>${g.base}</p>
    ${g.therapist.tips ? `<h4>Dicas de condução</h4><ul>${g.therapist.tips.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
    <h4>Perguntas para explorar</h4><ul>${g.therapist.questions.map(q => `<li>${q}</li>`).join('')}</ul>
    <h4>Anotações da sessão</h4>
    <textarea id="psiNotes" class="input" rows="6" placeholder="Observações (salvas no histórico ao fim do jogo)">${esc(ctx.notes)}</textarea>`;
  document.body.appendChild(d);
  requestAnimationFrame(() => d.classList.add('open'));
  $('.close', d).onclick = () => { d.classList.remove('open'); setTimeout(() => d.remove(), 250); };
  $('#psiNotes', d).oninput = e => ctx.notes = e.target.value;
  ctx.onCleanup(() => d.remove());
}

/* ---------------- Fim de jogo: estrelas, XP, conquistas ---------------- */
function checkBadges(p) {
  const fresh = [];
  BADGES.forEach(b => { if (!p.badges.includes(b.id) && b.check(p)) { p.badges.push(b.id); fresh.push(b); } });
  return fresh;
}

function finishGame(ctx, { stars = 3, summary = '', data = null } = {}) {
  const p = ctx.profile, g = ctx.game;
  if (ctx.multi) ctx.setTurn(0); else ctx.turn = 0;   // tela final pertence ao paciente
  stars = Math.max(1, Math.min(3, stars));
  const xp = 20 + stars * 10 + (ctx.multi ? 10 : 0);
  const before = levelInfo(p.xp).level;
  const entry = {
    id: uid(), game: g.id, date: Date.now(), mode: ctx.multi ? 'multi' : 'single', stars, xp,
    summary: summary.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), data, notes: ctx.notes || '', moodAfter: null
  };
  p.history.push(entry);
  p.plays[g.id] = (p.plays[g.id] || 0) + 1;
  p.stars[g.id] = Math.max(p.stars[g.id] || 0, stars);
  p.xp += xp;
  const fresh = checkBadges(p);
  const L = levelInfo(p.xp);
  persist();
  sfx.win(); confetti();
  const $d = $('.drawer'); if ($d) $d.remove();

  const praise = ctx.isTeen ? pick(['Mandou bem.', 'Boa! Isso é treino de verdade.', 'Missão concluída.']) : pick(['Uau, você conseguiu!', 'Que orgulho!', 'Incrível!', 'Você é demais!']);
  const m = modal(`
    <div class="result">
      <div class="stars-big">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.2}s">★</span>`).join('')}</div>
      <h2>${praise}</h2>
      <div class="xp-gain">+${xp} XP ${ctx.multi ? '<small>(bônus dupla!)</small>' : ''}</div>
      ${L.level > before ? `<div class="levelup">🎉 Subiu para o nível ${L.level}: <b>${L.title}</b>!</div>` : ''}
      ${fresh.map(b => `<div class="new-badge pop-in"><span>${b.emoji}</span><div><b>Nova conquista: ${b.name}</b><small>${b.desc}</small></div></div>`).join('')}
      ${summary ? `<div class="summary">${summary}</div>` : ''}
      <h3>E agora, como está seu clima interno?</h3>
      <div class="moods">${MOODS.map(x => `<button class="mood" data-v="${x.v}"><span>${x.e}</span><small>${x.label}</small></button>`).join('')}</div>
      <div class="row" data-psi-only>
        <button class="btn" data-again>🔁 Jogar de novo</button>
        <button class="btn primary" data-home>${ctx.remote ? '📡 Voltar à sala' : '🏝️ Voltar ao mapa'}</button>
      </div>
    </div>`, { cls: 'center', dismiss: false });
  if (ctx.isSmall) speak(praise + ' E agora, como você está se sentindo?');
  $$('.mood', m).forEach(b => b.onclick = () => {
    entry.moodAfter = +b.dataset.v;
    p.moods.push({ date: Date.now(), v: +b.dataset.v, when: g.id });
    checkBadges(p); persist();
    $$('.mood', m).forEach(x => x.classList.toggle('sel', x === b)); sfx.click();
  });
  $('[data-again]', m).onclick = () => { m.close(); render(); };
  $('[data-home]', m).onclick = () => { m.close(); go(ctx.remote ? '#/sala' : '#/home'); };
}

/* ---------------- Conquistas ---------------- */
function screenAchievements() {
  const p = curProfile(); const L = levelInfo(p.xp);
  const moods = p.moods.slice(-14);
  app.innerHTML = `
  ${header(p)}
  <main class="page">
    <a class="back" href="#/home">← Mapa</a>
    <h1 class="page-title">🏆 Minhas conquistas</h1>
    <section class="card level-card">
      ${avatarHTML(p.avatar, 100, 'float')}
      <div>
        <h2>Nível ${L.level} · ${L.title}</h2>
        <div class="xpbar big"><i style="width:${L.pct}%"></i></div>
        <small>${L.into} / ${L.need} XP para o próximo nível · Total: ${p.xp} XP</small>
      </div>
    </section>
    <h2 class="sec-title">Medalhas (${p.badges.length}/${BADGES.length})</h2>
    <div class="badges">
      ${BADGES.map(b => { const has = p.badges.includes(b.id);
        return `<div class="badge ${has ? 'has' : ''}"><span>${has ? b.emoji : '🔒'}</span><b>${b.name}</b><small>${b.desc}</small></div>`; }).join('')}
    </div>
    ${p.heroCard ? `<h2 class="sec-title">🦸 Meu cartão de herói</h2>${heroCardHTML(p)}` : ''}
    ${p.garden.length ? `<h2 class="sec-title">🌻 Meu jardim da gratidão</h2><div class="garden-mini">${p.garden.map(f => `<span title="${esc(f.text)}">${f.flower}</span>`).join('')}</div>` : ''}
    ${moods.length ? `<h2 class="sec-title">🌈 Meu clima nos últimos registros</h2><div class="mood-line">${moods.map(m => `<span title="${new Date(m.date).toLocaleDateString('pt-BR')}">${MOODS[m.v - 1].e}</span>`).join('')}</div>` : ''}
  </main>`;
  bindHeader();
}
function heroCardHTML(p) {
  const h = p.heroCard;
  return `<div class="hero-card">
    ${avatarHTML(p.avatar, 110)}
    <h2>${esc(h.heroName)}</h2>
    <div class="powers">${h.powers.map(pw => `<div class="power"><span>${pw.e || pw.emoji || '⭐'}</span><b>${esc(pw.n || pw.name || '')}</b>${pw.example ? `<small>“${esc(pw.example)}”</small>` : ''}</div>`).join('')}</div>
    ${h.gifts && h.gifts.length ? `<p class="gifts">🎁 ${esc(S.therapist.name)} vê em você: <b>${h.gifts.map(esc).join(', ')}</b></p>` : ''}
  </div>`;
}

/* ---------------- Ajustes ---------------- */
function volRow(key, ico, label, extra = '') {
  const v = S.settings[key] ?? 0;
  return `<div class="vol-row" data-vol="${key}">
    <button class="vol-ico ${v > 0 ? '' : 'off'}" title="Ligar/desligar">${ico}</button>
    <div class="vol-main"><div class="vol-top"><b>${label}</b><span class="vol-n">${v > 0 ? Math.round(v * 100) + '%' : 'desligado'}</span>${extra}</div>
    <input type="range" min="0" max="100" step="5" value="${Math.round(v * 100)}" aria-label="Volume: ${label}"></div>
  </div>`;
}
function openSettings() {
  const p = curProfile();
  const m = modal(`
    <h2>⚙️ Ajustes</h2>
    <div class="vols">
      ${volRow('sfxVol', '🔔', 'Efeitos sonoros')}
      ${volRow('musicVol', '🎵', 'Música')}
      ${volRow('voiceVol', '🗣️', 'Leitura em voz alta', '<button class="btn mini" id="vTest">▶ Testar</button>')}
    </div>
    <div class="row wrap">
      ${Cloud.role === 'paciente' ? `<a class="btn" href="#/perfil">✏️ Meu personagem</a>` : ''}
      ${!Cloud.role && p ? `<a class="btn" href="#/perfil/${p.id}">✏️ Editar perfil</a><a class="btn" href="#/local">🔄 Trocar de explorador</a><a class="btn" href="#/psi">🩺 Área do psicólogo</a>` : ''}
      ${Cloud.role ? `<button class="btn danger" id="sOut">🚪 Sair da conta</button>` : ''}
    </div>
    ${Backend.kind === 'demo' ? '<p class="muted">🧪 Modo demonstração ativo.</p>' : ''}`);
  const out = $('#sOut', m);
  if (out) out.onclick = async () => { m.close(); await Cloud.signOut(); go('#/'); };
  const VOL_DEF = { sfxVol: 0.8, musicVol: 0.35, voiceVol: 1 };
  const apply = (key, v) => {
    if (key === 'musicVol') Music.setVolume(v); else S.settings[key] = v;
    const row = $(`[data-vol="${key}"]`, m);
    $('input', row).value = Math.round(v * 100);
    $('.vol-n', row).textContent = v > 0 ? Math.round(v * 100) + '%' : 'desligado';
    $('.vol-ico', row).classList.toggle('off', v <= 0);
    if (v > 0) row.dataset.last = v;
  };
  $$('[data-vol]', m).forEach(row => {
    const key = row.dataset.vol;
    $('input', row).oninput = e => apply(key, e.target.value / 100);
    $('input', row).onchange = () => { persist(); if (key === 'sfxVol') sfx.pop(); if (key === 'voiceVol') speak('Oi! Eu leio as instruções para você.', true); };
    $('.vol-ico', row).onclick = () => { const cur = S.settings[key] ?? VOL_DEF[key]; apply(key, cur > 0 ? 0 : (+row.dataset.last || VOL_DEF[key])); persist(); if (key === 'sfxVol') sfx.pop(); };
  });
  $('#vTest', m).onclick = () => {
    if (!('speechSynthesis' in window)) return toast('😕 Este navegador não tem leitura em voz alta.');
    if ((S.settings.voiceVol ?? 1) <= 0) apply('voiceVol', 1), persist();
    speak('Oi! Eu sou a voz da Ilha das Emoções. Eu leio as instruções para você.', true);
    setTimeout(() => { if (!speechSynthesis.getVoices().some(v => /^pt/i.test(v.lang))) toast('ℹ️ Não achei voz em português neste aparelho: a leitura pode sair com sotaque.', 4000); }, 600);
  };
  $$('a', m).forEach(a => a.addEventListener('click', () => m.close()));
}

/* ---------------- Área do psicólogo ---------------- */
function screenTherapist(pid) {
  document.body.classList.remove('teen', 'small');
  const sel = S.profiles.find(p => p.id === pid) || S.profiles[0];
  const back = curProfile() ? '#/home' : '#/';
  const t = S.therapist;
  app.innerHTML = `
  <main class="page psi">
    <a class="back" href="${back}">← Voltar</a>
    <h1 class="page-title">🩺 Área do psicólogo</h1>
    <p class="muted">Modo sem conta: histórico, anotações e guia técnico ficam apenas neste navegador. ${Cloud.enabled ? 'Para cadastrar pacientes com login e jogar online, <a href="#/entrar/psi">entre na sua conta de psicólogo</a>.' : ''}</p>

    <section class="card">
      <h2>Seu personagem no modo dupla</h2>
      <div class="psi-id">
        <span id="tPrev">${avatarHTML(t.avatar, 70)}</span>
        <input id="tName" class="input" maxlength="24" value="${esc(t.name)}" placeholder="Como as crianças te chamam">
      </div>
      <div class="pick-grid chars small">${AVATAR_CHARS.map(c => `<button class="pk ${c === t.avatar.e ? 'sel' : ''}" data-e="${c}">${c}</button>`).join('')}</div>
      <div class="pick-grid colors small">${AVATAR_COLORS.map(c => `<button class="pk sw ${c === t.avatar.c ? 'sel' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
    </section>

    <section class="card">
      <h2>Pacientes neste dispositivo</h2>
      ${S.profiles.length ? `
      <div class="chips">${S.profiles.map(p => `<a class="chip ${p === sel ? 'sel' : ''}" href="#/psi/${p.id}">${p.avatar.e} ${esc(p.name)}</a>`).join('')}</div>
      ${sel ? patientReport(sel) : ''}` : '<p class="muted">Nenhum perfil criado ainda.</p>'}
    </section>

    <section class="card">
      <h2>📚 Guia técnico dos jogos</h2>
      ${guideHTML()}
    </section>
  </main>`;

  const prevT = () => $('#tPrev').innerHTML = avatarHTML(t.avatar, 70);
  $('#tName').oninput = e => { t.name = e.target.value || 'Psicólogo(a)'; persist(); };
  $$('.chars .pk').forEach(b => b.onclick = () => { t.avatar.e = b.dataset.e; $$('.chars .pk').forEach(x => x.classList.toggle('sel', x === b)); prevT(); persist(); });
  $$('.colors .pk').forEach(b => b.onclick = () => { t.avatar.c = b.dataset.c; $$('.colors .pk').forEach(x => x.classList.toggle('sel', x === b)); prevT(); persist(); });
  const ex = $('#exportCsv'); if (ex) ex.onclick = () => exportCsv(sel);
  const ej = $('#exportJson'); if (ej) ej.onclick = () => download(`ilha-${slug(sel.name)}.json`, JSON.stringify(sel, null, 2), 'application/json');
}

function patientReport(p, cloud) {
  const h = [...p.history].reverse();
  const moods = p.moods.slice(-20);
  const byMod = MODULES.map(m => ({ m, n: countModule(p, m.id) })).filter(x => x.n);
  return `
    <div class="report">
      <div class="report-head">${avatarHTML(p.avatar, 60)}<div><b>${esc(p.name)}</b><br><small>${AGES.find(a => a.id === p.age).range} · Nv ${levelInfo(p.xp).level} · ${p.history.length} jogos · ⭐ ${totalStars(p)}</small></div></div>
      ${byMod.length ? `<p><b>Módulos trabalhados:</b> ${byMod.map(x => `${x.m.emoji} ${x.m.name} (${x.n})`).join(' · ')}</p>` : ''}
      ${moods.length ? `<p><b>Clima interno (últimos registros):</b> <span class="mood-line inline">${moods.map(m => `<span title="${new Date(m.date).toLocaleString('pt-BR')} · ${m.when}">${MOODS[m.v - 1].e}</span>`).join('')}</span></p>` : ''}
      <div class="table-wrap"><table>
        <thead><tr><th>Data</th><th>Jogo</th><th>Modo</th><th>★</th><th>Clima depois</th><th>Resumo</th><th>Anotações</th></tr></thead>
        <tbody>${h.map(e => { const g = Games.get(e.game);
          return `<tr><td>${new Date(e.date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
          <td>${g ? g.emoji + ' ' + g.title : e.game}</td><td>${e.mode === 'multi' ? '👥' : '🙋'}</td><td>${e.stars}</td>
          <td>${e.moodAfter ? MOODS[e.moodAfter - 1].e : '–'}</td><td class="sm">${esc(e.summary)}</td><td class="sm">${esc(e.notes)}</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">Sem jogos ainda.</td></tr>'}</tbody>
      </table></div>
      <div class="row wrap">
        <button class="btn" id="exportCsv">⬇️ Exportar CSV</button>
        <button class="btn" id="exportJson">⬇️ Exportar JSON</button>
        ${cloud ? '' : `<a class="btn ghost" href="#/perfil/${p.id}">✏️ Editar / excluir perfil</a>`}
      </div>
    </div>`;
}
function slug(s) { return s.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase(); }
function download(name, content, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function exportCsv(p) {
  const rows = [['data', 'jogo', 'modo', 'estrelas', 'clima_depois', 'resumo', 'anotacoes']];
  p.history.forEach(e => rows.push([new Date(e.date).toLocaleString('pt-BR'), Games.get(e.game)?.title || e.game, e.mode, e.stars, e.moodAfter ? MOODS[e.moodAfter - 1].label : '', e.summary, e.notes]));
  const csv = '﻿' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
  download(`ilha-${slug(p.name)}.csv`, csv, 'text/csv;charset=utf-8');
}
