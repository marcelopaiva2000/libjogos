/* ===========================================================
   Telas de contas: entrada, login, consultório, paciente, sala online,
   sessão do paciente (espelho) e guia técnico
   =========================================================== */

function demoRibbon() {
  return Backend.kind === 'demo'
    ? `<div class="demo-ribbon">🧪 Modo demonstração: contas simuladas só neste navegador. Abra outra aba para ser o paciente. <a href="?demo=0#/">sair do demo</a></div>` : '';
}

/* ---------- Entrada: quem é você? ---------- */
function screenEntry() {
  document.body.classList.remove('teen', 'small');
  const on = Cloud.enabled;
  app.innerHTML = `
  ${demoRibbon()}
  <main class="welcome">
    <div class="welcome-hero pop-in">
      <div class="island">🏝️</div>
      <h1>Ilha das Emoções</h1>
      <p class="lead">Jogos para entender, acalmar e fortalecer o que a gente sente.</p>
    </div>
    <section class="entry">
      <a class="entry-card psi" href="${on ? '#/entrar/psi' : 'javascript:void 0'}" data-need>
        <span class="entry-ico">🩺</span><b>Sou psicólogo(a)</b>
        <small>Cadastre seus pacientes e jogue com eles, no consultório ou online.</small>
      </a>
      <a class="entry-card kid" href="${on ? '#/entrar/paciente' : 'javascript:void 0'}" data-need>
        ${avatarHTML(MASCOT.avatar, 64, 'float')}<b>Sou paciente</b>
        <small>Entre com o usuário e o PIN que seu psicólogo te deu.</small>
      </a>
    </section>
    <p class="foot-note"><a href="#/local">Usar sem conta neste aparelho</a> · <a href="#/guia">Guia técnico dos jogos</a></p>
  </main>`;
  if (!on) $$('[data-need]').forEach(a => a.onclick = e => { e.preventDefault(); setupInfoModal(); });
}

function setupInfoModal() {
  const m = modal(`
    <h2>🔧 Contas ainda não configuradas</h2>
    <p>Para ter login de psicólogo e paciente e jogar cada um no seu aparelho, o site precisa de um banco de dados gratuito do <b>Firebase</b>. O passo a passo está em <code>docs/SETUP-FIREBASE.md</code> (leva uns 10 minutos).</p>
    <p>Enquanto isso, você pode:</p>
    <div class="row wrap">
      <a class="btn primary" href="?demo=1#/">🧪 Experimentar o modo demonstração</a>
      <a class="btn" href="#/local">Usar sem conta</a>
    </div>`);
  $$('a', m).forEach(a => a.addEventListener('click', () => m.close()));
}

/* ---------- Login ---------- */
function screenLogin(kind) {
  if (!Cloud.enabled) return go('#/');
  document.body.classList.remove('teen', 'small');
  if (kind === 'paciente') {
    app.innerHTML = `${demoRibbon()}
    <main class="page narrow">
      <a class="back" href="#/">← Voltar</a>
      <div class="card login kid-login pop-in">
        ${avatarHTML(MASCOT.avatar, 90, 'float')}
        <h1>Oi! Vamos entrar na ilha?</h1>
        <label>Seu usuário<input class="input big" id="lu" autocomplete="username" autocapitalize="none" placeholder="ex.: ana27"></label>
        <label>Seu PIN secreto<input class="input big pin" id="lp" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" placeholder="••••••"></label>
        <button class="btn primary xl" id="go">Entrar ▶</button>
        <p class="muted">Esqueceu? Peça ao seu psicólogo. 🦉</p>
      </div>
    </main>`;
    const submit = async () => {
      const u = $('#lu').value.trim(), p = $('#lp').value.trim();
      if (!u || !p) return toast('Preencha usuário e PIN 🙂');
      $('#go').disabled = true; $('#go').textContent = 'Entrando… ⏳';
      try { await Cloud.signInPatient(u, p); go('#/home'); }
      catch (e) { toast('⚠️ ' + authError(e)); sfx.oops(); }
      finally { const b = $('#go'); if (b) { b.disabled = false; b.textContent = 'Entrar ▶'; } }
    };
    $('#go').onclick = submit;
    $('#lp').onkeydown = e => { if (e.key === 'Enter') submit(); };
    $('#lu').focus();
    return;
  }
  let mode = 'entrar';
  const draw = () => {
    app.innerHTML = `${demoRibbon()}
    <main class="page narrow">
      <a class="back" href="#/">← Voltar</a>
      <div class="card login pop-in">
        <h1>🩺 Área do psicólogo</h1>
        <div class="tabs"><button class="${mode === 'entrar' ? 'sel' : ''}" data-m="entrar">Entrar</button><button class="${mode === 'criar' ? 'sel' : ''}" data-m="criar">Criar conta</button></div>
        ${mode === 'criar' ? '<label>Nome (como os pacientes te chamam)<input class="input" id="ln" placeholder="ex.: Tia Carol, Dr. Paulo"></label>' : ''}
        <label>E-mail<input class="input" id="le" type="email" autocomplete="email"></label>
        <label>Senha<input class="input" id="lp" type="password" autocomplete="${mode === 'criar' ? 'new-password' : 'current-password'}" placeholder="mínimo 6 caracteres"></label>
        <button class="btn primary xl" id="go">${mode === 'criar' ? 'Criar conta' : 'Entrar'}</button>
      </div>
    </main>`;
    $$('.tabs button').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    const submit = async () => {
      const e = $('#le').value.trim(), p = $('#lp').value, n = $('#ln') ? $('#ln').value.trim() : '';
      if (!e || !p || (mode === 'criar' && !n)) return toast('Preencha todos os campos');
      $('#go').disabled = true;
      try {
        if (mode === 'criar') await Cloud.signUpPsi(n, e, p); else await Cloud.signInPsi(e, p);
        go('#/consultorio');
      } catch (err) { toast('⚠️ ' + authError(err)); }
      finally { const b = $('#go'); if (b) b.disabled = false; }
    };
    $('#go').onclick = submit;
    $('#lp').onkeydown = ev => { if (ev.key === 'Enter') submit(); };
  };
  draw();
}

/* ---------- Cabeçalho do psicólogo ---------- */
function psiHeader() {
  return `${demoRibbon()}
  <header class="topbar psi-top">
    <a class="brand" href="#/consultorio"><span class="brand-ico">🏝️</span><span class="brand-txt">Consultório</span></a>
    <div class="me">${avatarHTML(S.therapist.avatar, 44)}<div class="me-info"><b>${esc(S.therapist.name)}</b><small>Psicólogo(a)</small></div></div>
    <nav class="top-actions">
      <a class="icon-btn" href="#/guia" title="Guia técnico">📚</a>
      <button class="icon-btn" id="btnSettings" title="Ajustes">⚙️</button>
    </nav>
  </header>
  ${Cloud.room && !location.hash.startsWith('#/sala') ? `<a class="live-strip" href="#/sala">🔴 Sessão online em andamento com ${esc((curProfile() || {}).name || '')} — voltar à sala ➜</a>` : ''}`;
}

/* ---------- Consultório ---------- */
function screenConsultorio() {
  const pats = S.profiles.filter(p => Cloud.patients[p.id]).sort((a, b) => a.name.localeCompare(b.name));
  const t = S.therapist;
  app.innerHTML = `
  ${psiHeader()}
  <main class="page">
    <h1 class="page-title">Olá, ${esc(t.name)}! 👋</h1>
    <section class="card how">
      <h2>Como funciona</h2>
      <ol class="steps">
        <li><b>Cadastre o paciente</b> e entregue o <b>usuário</b> e o <b>PIN</b> para ele(a) (ou para os responsáveis).</li>
        <li>Em casa, o paciente entra com esse acesso e joga sozinho. Tudo fica no histórico dele(a).</li>
        <li>Na sessão, abra o paciente e escolha: <b>👥 jogar juntos neste aparelho</b> (presencial) ou <b>📡 sessão online</b> (cada um no seu aparelho).</li>
      </ol>
    </section>
    <h2 class="sec-title">Meus pacientes</h2>
    <div class="patients">
      ${pats.map(p => {
        const last = p.history[p.history.length - 1];
        return `<a class="patient-card" href="#/paciente/${p.id}">
          ${avatarHTML(p.avatar, 64)}
          <div><b>${esc(p.name)}</b><small>${AGES.find(a => a.id === p.age)?.range || ''} · Nv ${levelInfo(p.xp).level} · ${p.history.length} jogos</small>
          <small class="muted">${last ? 'Último: ' + new Date(last.date).toLocaleDateString('pt-BR') + ' · ' + (Games.get(last.game)?.title || '') : 'Ainda não jogou'}</small></div>
        </a>`; }).join('')}
      <button class="patient-card new" id="newP"><span class="plus">＋</span><div><b>Novo paciente</b><small>Criar acesso</small></div></button>
    </div>

    <section class="card">
      <h2>Seu personagem nos jogos em dupla</h2>
      <div class="psi-id"><span id="tPrev">${avatarHTML(t.avatar, 70)}</span>
        <input id="tName" class="input" maxlength="24" value="${esc(t.name)}" placeholder="Como as crianças te chamam"></div>
      <div class="pick-grid chars small">${AVATAR_CHARS.map(c => `<button class="pk ${c === t.avatar.e ? 'sel' : ''}" data-e="${c}">${c}</button>`).join('')}</div>
      <div class="pick-grid colors small">${AVATAR_COLORS.map(c => `<button class="pk sw ${c === t.avatar.c ? 'sel' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
    </section>
  </main>`;
  bindHeader();
  $('#newP').onclick = newPatientModal;
  const prevT = () => $('#tPrev').innerHTML = avatarHTML(t.avatar, 70);
  $('#tName').onchange = e => { t.name = e.target.value.trim() || 'Psicólogo(a)'; Cloud.db.update('users/' + Cloud.uid, { name: t.name }); };
  $$('.chars .pk').forEach(b => b.onclick = () => { t.avatar.e = b.dataset.e; $$('.chars .pk').forEach(x => x.classList.toggle('sel', x === b)); prevT(); Cloud.db.update('users/' + Cloud.uid, { avatar: t.avatar }); });
  $$('.colors .pk').forEach(b => b.onclick = () => { t.avatar.c = b.dataset.c; $$('.colors .pk').forEach(x => x.classList.toggle('sel', x === b)); prevT(); Cloud.db.update('users/' + Cloud.uid, { avatar: t.avatar }); });
}

function suggestUser(name) {
  const base = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'explorador';
  return base + (10 + Math.floor(Math.random() * 90));
}
const randomPin = () => String(Math.floor(100000 + Math.random() * 900000));

function newPatientModal() {
  const st = { age: '7-9', av: { e: pick(AVATAR_CHARS), c: pick(AVATAR_COLORS), a: '' }, pin: randomPin(), userTouched: false };
  const m = modal(`
    <h2>＋ Novo paciente</h2>
    <label>Nome ou apelido<input class="input" id="np" maxlength="20"></label>
    <p><b>Idade</b></p>
    <div class="chips">${AGES.map(a => `<button class="chip ${a.id === st.age ? 'sel' : ''}" data-age="${a.id}">${a.emoji} ${a.range}</button>`).join('')}</div>
    <div class="cred-edit">
      <label>Usuário (para entrar)<input class="input" id="nu" maxlength="20" autocapitalize="none"></label>
      <label>PIN (6 números)<span class="row tight"><input class="input" id="npin" maxlength="6" inputmode="numeric" value="${st.pin}"><button class="btn" id="rp" title="Gerar outro">🎲</button></span></label>
    </div>
    <p class="muted">O paciente pode trocar o personagem depois. Anote o acesso — ele aparece também na página do paciente.</p>
    <div class="row"><button class="btn" data-x>Cancelar</button><button class="btn primary" data-ok>Criar acesso</button></div>`, { dismiss: false });
  const np = $('#np', m), nu = $('#nu', m);
  np.oninput = () => { if (!st.userTouched) nu.value = np.value.trim() ? suggestUser(np.value) : ''; };
  nu.oninput = () => { st.userTouched = true; nu.value = nu.value.toLowerCase().replace(/[^a-z0-9]/g, ''); };
  $('#rp', m).onclick = () => { $('#npin', m).value = randomPin(); };
  $$('[data-age]', m).forEach(b => b.onclick = () => { st.age = b.dataset.age; $$('[data-age]', m).forEach(x => x.classList.toggle('sel', x === b)); });
  $('[data-x]', m).onclick = m.close;
  $('[data-ok]', m).onclick = async () => {
    const name = np.value.trim(), username = nu.value.trim(), pin = $('#npin', m).value.trim();
    if (!name) return toast('Escreva o nome');
    if (!/^[a-z0-9]{3,20}$/.test(username)) return toast('Usuário: 3 a 20 letras minúsculas ou números');
    if (!/^\d{6}$/.test(pin)) return toast('O PIN precisa ter 6 números');
    const b = $('[data-ok]', m); b.disabled = true; b.textContent = 'Criando…';
    try {
      const puid = await Cloud.createPatient({ name, age: st.age, username, pin, avatar: st.av });
      m.close(); sfx.win();
      await Cloud.watchProgress(puid);
      go('#/paciente/' + puid);
      setTimeout(() => credentialsModal(Cloud.patients[puid] || { name, username, pin }), 300);
    } catch (e) { toast('⚠️ ' + authError(e)); b.disabled = false; b.textContent = 'Criar acesso'; }
  };
  np.focus();
}

function credentialsModal(info) {
  const url = location.origin + location.pathname;
  const txt = `Ilha das Emoções\nSite: ${url}\nUsuário: ${info.username}\nPIN: ${info.pin}`;
  const m = modal(`
    <h2>🔑 Acesso de ${esc(info.name)}</h2>
    <div class="cred"><div><small>Site</small><b>${esc(url)}</b></div><div><small>Usuário</small><b>${esc(info.username)}</b></div><div><small>PIN</small><b>${esc(info.pin)}</b></div></div>
    <p class="muted">Entregue ao paciente ou aos responsáveis. Na tela inicial, ele(a) escolhe “Sou paciente”.</p>
    <div class="row"><button class="btn" data-copy>📋 Copiar</button><button class="btn primary" data-x>Ok</button></div>`, { cls: 'center' });
  $('[data-copy]', m).onclick = () => { navigator.clipboard?.writeText(txt).then(() => toast('Copiado! 📋'), () => toast('Não foi possível copiar')); };
  $('[data-x]', m).onclick = m.close;
}

/* ---------- Página do paciente (visão do psicólogo) ---------- */
function screenPatientCloud(pid) {
  const p = S.profiles.find(x => x.id === pid), info = Cloud.patients[pid];
  if (!p || !info) return go('#/consultorio');
  app.innerHTML = `
  ${psiHeader()}
  <main class="page">
    <a class="back" href="#/consultorio">← Meus pacientes</a>
    <section class="card patient-hero">
      ${avatarHTML(p.avatar, 96)}
      <div class="ph-info">
        <h1>${esc(p.name)}</h1>
        <p class="muted">${AGES.find(a => a.id === p.age)?.range} · Nível ${levelInfo(p.xp).level} · ⭐ ${totalStars(p)} · 🎮 ${p.history.length} jogos</p>
        <div class="cred small"><div><small>Usuário</small><b>${esc(info.username)}</b></div><div><small>PIN</small><b id="pinV">••••••</b></div>
          <button class="btn" id="showPin">👁 Ver</button><button class="btn" id="credBtn">🔑 Enviar acesso</button></div>
      </div>
    </section>

    <h2 class="sec-title">Jogar com ${esc(p.name)}</h2>
    <div class="play-modes">
      <button class="play-mode" id="together">
        <span class="pm-ico">👥</span><b>No mesmo aparelho</b>
        <small>Presencial: vocês dois na mesma tela (tablet ou notebook), revezando a vez.</small>
      </button>
      <button class="play-mode" id="online">
        <span class="pm-ico">📡</span><b>Sessão online</b>
        <small>Cada um no seu aparelho. Você escolhe o jogo e a tela do paciente acompanha em tempo real.</small>
      </button>
    </div>

    <section class="card">
      <div class="row space"><h2>📈 Histórico</h2>
        <span><button class="btn" id="editP">✏️ Editar</button> <button class="btn ghost" id="delP">Remover</button></span></div>
      ${patientReport(p, true)}
    </section>
  </main>`;
  bindHeader();
  let shown = false;
  $('#showPin').onclick = () => { shown = !shown; $('#pinV').textContent = shown ? info.pin : '••••••'; };
  $('#credBtn').onclick = () => credentialsModal(info);
  $('#together').onclick = () => { S.current = pid; S.mode = 'multi'; sfx.good(); go('#/home'); };
  $('#online').onclick = async () => {
    try { await Cloud.startRoom(pid); go('#/sala'); } catch (e) { toast('⚠️ ' + authError(e)); }
  };
  $('#editP').onclick = () => go('#/perfil/' + pid);
  $('#delP').onclick = () => {
    const m = modal(`<h2>Remover ${esc(p.name)}?</h2><p>O histórico e o progresso serão apagados e o acesso deixará de funcionar. Não dá para desfazer.</p>
      <div class="row"><button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>Remover</button></div>`);
    $('[data-x]', m).onclick = m.close;
    $('[data-ok]', m).onclick = async () => { m.close(); await Cloud.removePatient(pid); toast('Paciente removido'); go('#/consultorio'); };
  };
  const ex = $('#exportCsv'); if (ex) ex.onclick = () => exportCsv(p);
  const ej = $('#exportJson'); if (ej) ej.onclick = () => download(`ilha-${slug(p.name)}.json`, JSON.stringify(p, null, 2), 'application/json');
}

/* ---------- Sala online (psicólogo) ---------- */
function screenSala() {
  if (!Cloud.room) return go('#/consultorio');
  const p = curProfile(), info = Cloud.patients[p.id] || {};
  const on = Cloud.room.guestOnline;
  const games = Games.forAge(p.age);
  app.innerHTML = `
  ${psiHeader()}
  <main class="page">
    <section class="card room-status ${on ? 'on' : ''}">
      <div class="duo-av big">${avatarHTML(S.therapist.avatar, 70)}${avatarHTML(p.avatar, 70, on ? 'float' : 'off')}</div>
      <div class="rs-info">
        <h1>📡 Sessão online com ${esc(p.name)}</h1>
        ${on ? `<p class="ok-txt">🟢 ${esc(p.name)} está conectado(a). Escolha um jogo abaixo: ele abre na tela dos dois.</p>`
             : `<p>⚪ Aguardando ${esc(p.name)} entrar. Peça para abrir o site, tocar em <b>Sou paciente</b> e entrar com o usuário <b>${esc(info.username || '')}</b> e o PIN. Um convite aparece sozinho na tela dele(a).</p>`}
        <p class="muted small">Você conduz: o jogo roda no seu aparelho e o paciente vê e toca no dele. Quando for a sua vez, a tela do paciente avisa para ele(a) observar. Use a chamada de vídeo/áudio de sempre para conversar.</p>
      </div>
      <button class="btn danger" id="endRoom">Encerrar sessão</button>
    </section>
    <h2 class="sec-title">Escolha o jogo (${AGES.find(a => a.id === p.age).range})</h2>
    <div class="game-list">${games.map(g => gameCard(g, p)).join('')}</div>
  </main>`;
  bindHeader();
  $('#endRoom').onclick = async () => { await Cloud.endRoom(); toast('Sessão encerrada'); go('#/paciente/' + p.id); };
}

/* ---------- Sessão do paciente (tela espelhada) ---------- */
function screenSessao() {
  const me = curProfile();
  if (!Cloud.invite) {
    app.innerHTML = `<main class="page narrow"><div class="card center pop-in">${avatarHTML(MASCOT.avatar, 90, 'float')}<h2>A sessão terminou 👋</h2><p>Até a próxima! Você pode continuar jogando sozinho(a) na ilha.</p><a class="btn primary" href="#/home">Ir para a ilha 🏝️</a></div></main>`;
    return;
  }
  app.innerHTML = `<div id="mirror"></div><div id="guestBar" class="guest-bar"></div>`;
  document.body.classList.add('guest');
  const mirror = $('#mirror'), bar = $('#guestBar');
  let lastFx = 0, firstFx = true, view = null;
  const ensureMorph = window.morphdom ? Promise.resolve() : Backend.loadScript('https://cdn.jsdelivr.net/npm/morphdom@2.7.4/dist/morphdom-umd.min.js').catch(() => {});

  const waiting = () => `<main class="page narrow"><div class="card center waiting pop-in">
      <div class="duo-av big">${avatarHTML(me.avatar, 80, 'float')}${avatarHTML(S.therapist.avatar, 80, 'float')}</div>
      <h2>Você está na sessão com ${esc(S.therapist.name)}! 🎉</h2>
      <p>Aguarde: ${esc(S.therapist.name)} vai escolher um jogo e ele vai aparecer aqui.</p>
      <div class="dots-wait"><i></i><i></i><i></i></div></div></main>`;

  function paint(roots) {
    const ws = [...mirror.children];
    roots.forEach((html, i) => {
      let w = ws[i];
      if (!w) { w = document.createElement('div'); w.className = 'mw'; mirror.appendChild(w); }
      const next = `<div class="mw">${html}</div>`;
      if (window.morphdom) {
        morphdom(w, next, { onBeforeElUpdated: (from) => !(from === document.activeElement && /^(INPUT|TEXTAREA)$/.test(from.tagName)) });
      } else w.innerHTML = html;
    });
    ws.slice(roots.length).forEach(w => w.remove());
  }

  ensureMorph.then(() => {
    Cloud.joinRoom(room => {
      if (!room || !room.active) { Cloud.leaveRoom(); Cloud.invite = null; document.body.classList.remove('guest'); return screenSessao(); }
      view = room.view || null;
      if (!view) { paint([waiting()]); document.body.className = 'guest' + (me.age === '13-17' ? ' teen' : '') + (me.age === '4-6' ? ' small' : ''); }
      else { paint(arrOf(view.roots)); document.body.className = (view.body || '') + ' guest'; }
      const t = $('#toast');
      if (view && view.toast) { t.innerHTML = view.toast; t.classList.add('show'); } else if (view) t.classList.remove('show');
      // efeitos (som, voz, confete)
      const fx = room.fx;
      if (fx && fx.n !== lastFx) {
        const isNew = !firstFx && fx.n > lastFx; lastFx = fx.n;
        if (isNew) { if (fx.s && sfx[fx.s]) sfx[fx.s](); if (fx.say) speak(fx.say); if (fx.confetti) confetti(fx.confetti); }
      }
      firstFx = false;
      const blocked = Mirror.guestBlocked(view);
      bar.className = 'guest-bar' + (blocked ? ' wait' : '');
      bar.innerHTML = blocked
        ? `${avatarHTML(S.therapist.avatar, 34)}<span>⏳ Vez de <b>${esc(S.therapist.name)}</b> · observe 👀</span>`
        : `<span>📡 Sessão com <b>${esc(S.therapist.name)}</b></span><a class="btn ghost" href="#/home">Sair</a>`;
    });
  });

  // toques do paciente → anfitrião
  mirror.addEventListener('click', e => {
    if (e.target.closest('[data-speak]')) return;                 // ouvir é local
    const field = e.target.closest('input, textarea');
    if (field) return;
    e.preventDefault(); e.stopPropagation();
    if (Mirror.guestBlocked(view)) { bar.classList.remove('nudge'); void bar.offsetWidth; bar.classList.add('nudge'); return; }
    const el = e.target.closest('button, a, label, [data-mid]');
    if (!el || !el.dataset.mid) return;
    el.classList.add('tapped'); setTimeout(() => el.classList.remove('tapped'), 300);
    audio(); Cloud.sendInput({ t: 'click', mid: el.dataset.mid });
  }, true);
  mirror.addEventListener('input', e => {
    if (Mirror.guestBlocked(view)) return;
    const el = e.target; if (el.dataset.mid) Cloud.sendInput({ t: 'input', mid: el.dataset.mid, v: el.value });
  }, true);
  mirror.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset.mid) { e.preventDefault(); Cloud.sendInput({ t: 'key', key: 'Enter', mid: e.target.dataset.mid }); }
  }, true);
  mirror.addEventListener('submit', e => e.preventDefault(), true);
}

/* ---------- Guia técnico ---------- */
function guideHTML() {
  return MODULES.map(m => {
    const gs = Games.list.filter(g => g.modules[0] === m.id);
    if (!gs.length) return '';
    return `<h3 style="color:${m.color}">${m.emoji} ${m.name}</h3>` + gs.map(g => {
      const d = duoOf(g.id), st = DUO_STYLES[d.style];
      return `<details class="guide">
        <summary>${g.emoji} <b>${g.title}</b> <small>· ${g.ages.join(', ')} anos · ${st.e} dupla ${st.n.toLowerCase()}</small></summary>
        <p><b>Objetivo:</b> ${g.therapist.goal}</p>
        <p><b>Base técnica:</b> ${g.base}</p>
        <p><b>Em dupla:</b> 🙋 Paciente: ${d.paciente}<br>🩺 Psicólogo: ${d.psi}</p>
        ${g.therapist.tips ? `<p><b>Condução:</b></p><ul>${g.therapist.tips.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
        <p><b>Perguntas:</b></p><ul>${g.therapist.questions.map(q => `<li>${q}</li>`).join('')}</ul>
      </details>`; }).join('');
  }).join('');
}
function screenGuide() {
  document.body.classList.remove('teen', 'small');
  const back = Cloud.role === 'psi' ? '#/consultorio' : curProfile() ? '#/home' : '#/';
  app.innerHTML = `${Cloud.role === 'psi' ? psiHeader() : ''}
  <main class="page">
    <a class="back" href="${back}">← Voltar</a>
    <h1 class="page-title">📚 Guia técnico dos jogos</h1>
    <section class="card">${guideHTML()}
      <p class="muted">Referências na página <a href="https://github.com/marcelopaiva2000/libjogos/blob/main/docs/BASES-TECNICAS.md" target="_blank" rel="noopener">BASES-TECNICAS.md</a>.</p>
    </section>
  </main>`;
  if (Cloud.role === 'psi') bindHeader();
}
