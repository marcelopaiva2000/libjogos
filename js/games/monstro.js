/* 👾 Monstro Come-Preocupação — externalizar e separar o controlável do não controlável */
Games.register({
  id: 'monstro', title: 'Monstro Come-Preocupação', emoji: '👾',
  modules: ['ansiedade', 'estresse'], ages: ['4-6', '7-9', '10-12'], modes: ['single', 'multi'], time: '5–8 min',
  desc: 'Coloque as preocupações para fora e alimente o monstrinho.',
  multiNote: 'o(a) psicólogo(a) ajuda a escrever e a pensar no “passinho” possível para cada preocupação.',
  intro: ctx => ctx.byAge({
    '4-6': 'Esse é o Nhac, um monstrinho que adora comer preocupações! Conte pra ele o que te deixa preocupado.',
    default: 'O Nhac é um monstro que come preocupações. Escreva o que está te preocupando. Se der pra fazer algo, a gente cria um plano. Se não der, o Nhac guarda pra você!'
  }),
  base: 'Externalização da preocupação (abordagem narrativa / “caixa de preocupações”) e discriminação entre o que é controlável e não controlável, base de intervenções de TCC para ansiedade generalizada infantil. Para preocupações controláveis aplica-se resolução de problemas em pequenos passos.',
  therapist: {
    goal: 'Ajudar a nomear preocupações, reduzir a ruminação e diferenciar o que pode ser resolvido (plano de ação) do que precisa ser aceito/“guardado”.',
    tips: ['Escreva junto com os pequenos — o importante é verbalizar.', 'Para preocupações controláveis, busque um passo minúsculo e concreto.', 'Sugira um “horário da preocupação” fixo em casa, usando uma caixa física.'],
    questions: ['Qual dessas preocupações aparece mais vezes?', 'Como você se sente depois que o Nhac comeu?', 'Quem pode te ajudar com o plano que você criou?']
  },
  start(ctx) {
    const el = ctx.el;
    const ideas = ctx.byAge({
      '4-6': ['🌙 Escuro na hora de dormir', '🏫 Ir para a escola', '👩 Ficar longe da mamãe/papai', '🐶 Bichos grandes', '⛈️ Trovão', '🩺 Ir ao médico'],
      '7-9': ['📝 Prova da semana', '👫 Brigar com meu amigo', '🌙 Ter pesadelo', '🏠 Briga em casa', '🎤 Apresentar trabalho', '🤒 Alguém ficar doente'],
      '10-12': ['📝 Notas da escola', '📱 O que falam de mim', '👫 Perder amigos', '🏠 Problemas em casa', '🌍 Notícias assustadoras', '⚽ Não ser escolhido(a) no time']
    });
    const plans = [];
    const eaten = [];
    let count = 0;
    const goal = ctx.isSmall ? 2 : 3;

    function ask() {
      const q = 'O que está te preocupando?';
      el.innerHTML = `<div class="panel pop-in">
        <div class="monster" id="mon">👾</div>
        ${UI.progress(count, goal)}
        <h2>${q} ${speakBtn(q)}</h2>
        ${!ctx.isSmall ? `<input class="input" id="wIn" maxlength="80" placeholder="Escreva aqui…"><p class="muted">ou escolha uma ideia:</p>` : '<p class="muted">Escolha um papelzinho:</p>'}
        <div class="chips">${ideas.map(i => `<button class="chip">${i}</button>`).join('')}</div>
        ${!ctx.isSmall ? '<button class="btn primary" id="feed">Entregar ao Nhac ➜</button>' : ''}
      </div>`;
      if (ctx.isSmall) speak(q);
      $$('.chip', el).forEach(c => c.onclick = () => {
        if (ctx.isSmall) return classify(c.textContent);
        $('#wIn', el).value = c.textContent; sfx.click();
      });
      const f = $('#feed', el);
      if (f) {
        f.onclick = () => { const v = $('#wIn', el).value.trim(); if (!v) { toast('✏️ Escreva ou escolha uma preocupação'); return; } classify(v); };
        $('#wIn', el).onkeydown = e => { if (e.key === 'Enter') f.click(); };
        $('#wIn', el).focus();
      }
    }
    function classify(w) {
      sfx.click();
      const q = ctx.isSmall ? 'Dá pra fazer alguma coisa sobre isso?' : 'Existe algo que você pode fazer sobre isso?';
      el.innerHTML = `<div class="panel pop-in">
        <div class="monster" id="mon">👾</div><br>
        <div class="worry-paper" id="paper">${esc(w)}</div>
        <h3>${q} ${speakBtn(q)}</h3>
        <div class="choices cols">
          <button class="choice" id="yes"><span class="ce">🛠️</span>Sim, posso fazer algo</button>
          <button class="choice" id="no"><span class="ce">🎈</span>Não depende de mim</button>
        </div></div>`;
      if (ctx.isSmall) speak(q);
      $('#no', el).onclick = () => eat(w);
      $('#yes', el).onclick = () => plan(w);
    }
    function eat(w, msg) {
      $('#paper', el).classList.add('eaten');
      const m = $('#mon', el); m.classList.add('chomp'); sfx.chomp();
      if (!msg) eaten.push(w);
      const t = msg || (ctx.isSmall ? 'Nhac! O monstrinho guardou essa pra você.' : 'NHAC! 😋 O Nhac guarda essa. Quando ela voltar, lembre: não depende só de você — e tudo bem soltar.');
      ctx.timeout(() => {
        el.querySelector('.panel').insertAdjacentHTML('beforeend', `<div class="feedback ok">${t}</div><button class="btn primary" id="nx">Continuar ➜</button>`);
        if (ctx.isSmall) speak(t);
        $('#nx', el).onclick = next;
      }, 700);
    }
    function plan(w) {
      const q = ctx.isSmall ? 'Qual coisinha você pode fazer?' : 'Qual é um passinho pequeno que você pode dar?';
      const suggestions = ['🗣️ Contar para um adulto', '📅 Fazer um plano', '📚 Estudar um pouquinho por dia', '🤝 Pedir ajuda', '💬 Conversar com a pessoa', '🎈 Usar a respiração'];
      el.querySelector('.choices').outerHTML = `<h3>${q} ${speakBtn(q)}</h3>
        ${!ctx.isSmall ? '<input class="input" id="stepIn" maxlength="80" placeholder="Meu passinho é…">' : ''}
        <div class="chips">${suggestions.map(s => `<button class="chip">${s}</button>`).join('')}</div>
        ${!ctx.isSmall ? '<button class="btn primary" id="okStep">Guardar plano ✅</button>' : ''}`;
      if (ctx.isSmall) speak(q);
      const save = s => {
        plans.push({ w, s }); sfx.good();
        eat(w, `🛠️ Plano criado: <b>${esc(s)}</b>. O Nhac come a parte que pesa, e você fica com o plano!`);
      };
      $$('.chip', el).forEach(c => c.onclick = () => { if (ctx.isSmall) save(c.textContent); else { $('#stepIn', el).value = c.textContent; sfx.click(); } });
      const ok = $('#okStep', el);
      if (ok) ok.onclick = () => { const s = $('#stepIn', el).value.trim(); if (!s) { toast('✏️ Escreva um passinho'); return; } save(s); };
    }
    function next() {
      count++; ctx.nextTurn();
      if (count >= goal) return end();
      ask();
    }
    function end() {
      const summary = `${plans.length ? `<b>Planos:</b><ul>${plans.map(p => `<li>${esc(p.w)} ➜ ${esc(p.s)}</li>`).join('')}</ul>` : ''}
        ${eaten.length ? `<b>O Nhac comeu:</b> ${eaten.map(esc).join(', ')}` : ''}`;
      ctx.finish({ stars: 3, summary, data: { plans, eaten } });
    }
    ask();
  }
});
