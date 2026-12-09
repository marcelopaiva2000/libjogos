/* 🌻 Jardim da Gratidão — gratidão, eventos positivos e ativação comportamental (jardim persistente) */
Games.register({
  id: 'jardim', title: 'Jardim da Gratidão', emoji: '🌻',
  modules: ['humor', 'autoestima'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '4–6 min',
  desc: 'Plante coisas boas e veja seu jardim crescer a cada visita.',
  multiNote: 'cada um planta uma flor por vez. O jardim é do paciente, mas o(a) psicólogo(a) também compartilha coisas boas.',
  intro: ctx => ctx.byAge({
    '4-6': 'Cada coisa boa vira uma flor! Vamos plantar no seu jardim?',
    '13-17': 'Registrar coisas boas e planejar atividades prazerosas treina o cérebro a notar o que funciona — e ajuda em dias nublados. Seu jardim fica salvo e cresce a cada visita.',
    default: 'Cada coisa boa que você lembrar vira uma flor no seu jardim. Ele fica guardado e cresce toda vez que você voltar!'
  }),
  base: 'Intervenções de gratidão e registro de eventos positivos (Psicologia Positiva — ex.: “três coisas boas”, Seligman) e Ativação Comportamental (planejamento de atividades prazerosas), com evidência para sintomas depressivos e bem-estar. O jardim persistente oferece reforço visual cumulativo.',
  therapist: {
    goal: 'Treinar atenção a eventos positivos, reconhecimento de apoio social e planejamento de atividades prazerosas (ativação comportamental).',
    tips: ['Busque detalhes sensoriais de cada coisa boa (onde, com quem, como se sentiu).', 'Transforme a “flor do amanhã” em compromisso com data.', 'Em dias difíceis, valide antes de buscar o positivo.'],
    questions: ['Qual flor foi mais fácil de plantar?', 'Quem aparece mais no seu jardim?', 'Como você vai cuidar da “flor do amanhã”?']
  },
  start(ctx) {
    const el = ctx.el;
    const p = ctx.profile;
    const prompts = [
      { e: '🌷', q: ctx.isSmall ? 'Uma coisa legal que aconteceu' : 'Algo bom que aconteceu hoje ou esta semana', ideas: ['🍦 Comi algo gostoso', '🎮 Brinquei/joguei', '☀️ Fez um dia bonito', '😂 Dei risada'] },
      { e: '🌻', q: ctx.isSmall ? 'Alguém de quem você gosta' : 'Alguém que me ajudou ou que eu gosto muito', ideas: ['👩 Minha mãe', '👨 Meu pai', '👵 Vó/vô', '🧑‍🤝‍🧑 Um amigo', '🐶 Meu pet', '👩‍🏫 Professor(a)'] },
      { e: '🌹', q: ctx.isSmall ? 'Uma coisa que você fez bem' : 'Algo que eu fiz bem (mesmo pequeno)', ideas: ['📚 Fiz a lição', '🤝 Ajudei alguém', '🎨 Desenhei', '⚽ Joguei bem'] },
      { e: '🌼', q: ctx.isSmall ? 'Algo gostoso para fazer amanhã' : 'Algo prazeroso que vou fazer amanhã', ideas: ['🚲 Andar de bike', '📞 Falar com um amigo', '🎵 Ouvir música', '🌳 Brincar lá fora'] }
    ];
    const goal = ctx.multi ? 4 : ctx.isSmall ? 2 : 3;
    const order = ctx.isSmall ? [prompts[0], prompts[1]] : ctx.multi ? prompts : [prompts[0], prompts[2], prompts[3]];
    const planted = [];
    let i = 0;

    function gardenHTML() {
      const all = (p.garden || []).slice(-30);
      return `<div class="garden">${all.map(f => `<span title="${esc(f.text)}">${f.flower}</span>`).join('') || '<small class="muted">🌱 Seu jardim está esperando a primeira flor…</small>'}</div>`;
    }
    function ask() {
      if (i >= goal) return end();
      const pr = order[i % order.length];
      el.innerHTML = `<div class="panel pop-in">
        ${gardenHTML()}
        ${UI.progress(i, goal)}
        ${ctx.turnLabel()}
        <h2>${pr.e} ${pr.q} ${speakBtn(pr.q)}</h2>
        ${!ctx.isSmall ? '<input class="input" id="gIn" maxlength="80" placeholder="Escreva aqui…">' : ''}
        <div class="chips">${pr.ideas.map(x => `<button class="chip">${x}</button>`).join('')}</div>
        ${!ctx.isSmall ? '<button class="btn primary" id="plant">Plantar 🌱</button>' : ''}
      </div>`;
      if (ctx.isSmall) speak(pr.q);
      const plant = text => {
        const f = { flower: pr.e, text, date: Date.now(), by: ctx.cur().name };
        if (ctx.cur().role !== 'psi') { p.garden.push(f); persist(); }
        planted.push(f); sfx.good(); i++; ctx.nextTurn();
        ask();
        toast(`${pr.e} Uma flor nasceu!`);
      };
      $$('.chip', el).forEach(c => c.onclick = () => { if (ctx.isSmall) plant(c.textContent); else { $('#gIn', el).value = c.textContent; sfx.click(); } });
      const b = $('#plant', el);
      if (b) {
        b.onclick = () => { const v = $('#gIn', el).value.trim(); if (!v) return toast('✏️ Escreva ou escolha uma ideia'); plant(v); };
        $('#gIn', el).onkeydown = e => { if (e.key === 'Enter') b.click(); };
        $('#gIn', el).focus();
      }
    }
    function end() {
      ctx.finish({ stars: 3, summary: `Flores plantadas hoje:<ul>${planted.map(f => `<li>${f.flower} ${esc(f.text)} <small>(${esc(f.by)})</small></li>`).join('')}</ul>Seu jardim tem <b>${p.garden.length}</b> flores! 🌻`, data: planted });
    }
    ask();
  }
});
