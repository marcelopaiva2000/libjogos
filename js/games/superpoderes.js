/* 🦸 Meus Superpoderes — forças pessoais e autoestima */
Games.register({
  id: 'superpoderes', title: 'Meus Superpoderes', titleTeen: 'Minhas Forças', emoji: '🦸',
  modules: ['autoestima', 'humor'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '6–8 min',
  desc: 'Descubra suas forças e monte seu cartão de herói.',
  multiNote: 'depois que o paciente escolher, o(a) psicólogo(a) dá de presente 2 forças que enxerga nele(a).',
  intro: ctx => ctx.byAge({
    '4-6': 'Todo mundo tem superpoderes! Escolha os seus e vamos criar seu cartão de herói.',
    '13-17': 'Forças pessoais são qualidades que você já usa — mesmo quando não percebe. Escolha 3 e lembre de um momento em que as usou.',
    default: 'Todo herói tem superpoderes — e você também! Escolha 3 e conte quando você usou cada um.'
  }),
  base: 'Psicologia Positiva: identificação e uso de forças de caráter (classificação VIA — Peterson & Seligman), associada a aumento de autoestima e bem-estar. A busca de exemplos concretos (evidências) e o feedback de forças pelo terapeuta (“strength spotting”) fortalecem o autoconceito.',
  therapist: {
    goal: 'Fortalecer o autoconceito por meio do reconhecimento de forças pessoais com evidências concretas.',
    tips: ['Peça exemplos específicos (“quando? com quem?”).', 'No modo dupla, justifique as forças que você “presenteia”.', 'Retome o cartão em sessões futuras quando surgirem autocríticas.'],
    questions: ['Qual superpoder você usa mais na escola? E em casa?', 'Que superpoder você gostaria de treinar?', 'Quem mais da sua vida percebe esses poderes em você?']
  },
  start(ctx) {
    const el = ctx.el;
    const P = [
      { e: '🦁', n: 'Coragem', d: 'Enfrento coisas mesmo com medo' }, { e: '💗', n: 'Bondade', d: 'Ajudo e cuido dos outros' },
      { e: '🎨', n: 'Criatividade', d: 'Invento ideias e coisas novas' }, { e: '😂', n: 'Bom humor', d: 'Faço os outros rirem' },
      { e: '🔍', n: 'Curiosidade', d: 'Adoro descobrir e perguntar' }, { e: '🐢', n: 'Persistência', d: 'Não desisto fácil' },
      { e: '🤝', n: 'Amizade', d: 'Sou um(a) bom(boa) amigo(a)' }, { e: '⚖️', n: 'Justiça', d: 'Quero que todos sejam tratados bem' },
      { e: '🧠', n: 'Inteligência', d: 'Aprendo e resolvo problemas' }, { e: '🙏', n: 'Gratidão', d: 'Percebo as coisas boas' },
      { e: '🎯', n: 'Foco', d: 'Me dedico ao que faço' }, { e: '🌱', n: 'Esperança', d: 'Acredito que pode melhorar' },
      { e: '👑', n: 'Liderança', d: 'Organizo e animo o grupo' }, { e: '🫶', n: 'Empatia', d: 'Entendo o que os outros sentem' },
      { e: '🧩', n: 'Paciência', d: 'Sei esperar e ir com calma' }, { e: '🗣️', n: 'Honestidade', d: 'Falo a verdade' }
    ];
    const powers = ctx.isSmall ? P.slice(0, 9) : P;
    const picks = [];
    let gifts = [];

    function choose() {
      el.innerHTML = `<div class="panel pop-in">
        <h2>Escolha 3 superpoderes seus ${speakBtn('Escolha 3 superpoderes seus')}</h2>
        <div class="power-grid">${powers.map((p, i) => `<button class="power-btn" data-i="${i}"><span>${p.e}</span><b>${p.n}</b>${ctx.isSmall ? '' : `<small>${p.d}</small>`}</button>`).join('')}</div>
        <div class="row"><button class="btn primary" id="nx" disabled>Esses são meus! ✨</button></div></div>`;
      $$('.power-btn', el).forEach(b => b.onclick = () => {
        if (ctx.isSmall) speak(powers[b.dataset.i].n);
        if (!b.classList.contains('sel') && $$('.power-btn.sel', el).length >= 3) return toast('Só 3 por enquanto! 😉');
        b.classList.toggle('sel'); sfx.click();
        $('#nx', el).disabled = $$('.power-btn.sel', el).length !== 3;
      });
      $('#nx', el).onclick = () => {
        $$('.power-btn.sel', el).forEach(b => picks.push({ ...powers[b.dataset.i], example: '' }));
        sfx.good(); ctx.isSmall ? afterExamples() : examples(0);
      };
    }
    function examples(i) {
      if (i >= picks.length) return afterExamples();
      const p = picks[i];
      const q = `Conte uma vez que você usou ${p.n}`;
      el.innerHTML = `<div class="panel pop-in">${UI.progress(i, picks.length)}
        <div style="font-size:80px">${p.e}</div><h2>${q} ${speakBtn(q)}</h2>
        <input class="input" id="ex" maxlength="100" placeholder="Uma vez eu…">
        <div class="row"><button class="btn" id="skip">Pular</button><button class="btn primary" id="ok">Próximo ➜</button></div></div>`;
      $('#ex', el).focus();
      $('#ex', el).onkeydown = e => { if (e.key === 'Enter') $('#ok', el).click(); };
      $('#skip', el).onclick = () => examples(i + 1);
      $('#ok', el).onclick = () => { p.example = $('#ex', el).value.trim(); sfx.click(); examples(i + 1); };
    }
    function afterExamples() {
      if (!ctx.multi) return finish();
      ctx.setTurn(1);
      const picked = picks.map(p => p.n);
      el.innerHTML = `<div class="panel pop-in">${ctx.turnLabel()}
        <h2>🎁 ${esc(ctx.players[1].name)}, quais 2 forças você vê em ${esc(ctx.players[0].name)}?</h2>
        <p class="muted">Diga em voz alta por que você enxerga cada uma.</p>
        <div class="power-grid">${P.filter(p => !picked.includes(p.n)).map(p => `<button class="power-btn" data-n="${p.n}"><span>${p.e}</span><b>${p.n}</b></button>`).join('')}</div>
        <div class="row"><button class="btn primary" id="nx" disabled>Entregar presentes 🎁</button></div></div>`;
      $$('.power-btn', el).forEach(b => b.onclick = () => {
        if (!b.classList.contains('gift') && $$('.power-btn.gift', el).length >= 2) return;
        b.classList.toggle('gift'); sfx.click(); $('#nx', el).disabled = $$('.power-btn.gift', el).length !== 2;
      });
      $('#nx', el).onclick = () => { gifts = $$('.power-btn.gift', el).map(b => b.dataset.n); ctx.setTurn(0); finish(); };
    }
    function finish() {
      const titles = { Coragem: 'Leão(a) Valente', Bondade: 'Coração de Ouro', Criatividade: 'Mestre das Ideias', 'Bom humor': 'Rei/Rainha do Riso', Curiosidade: 'Explorador(a) Curioso(a)', Persistência: 'Tartaruga Invencível', Amizade: 'Guardião(ã) dos Amigos', Justiça: 'Escudo da Justiça', Inteligência: 'Mente Brilhante', Gratidão: 'Luz Agradecida', Foco: 'Olho de Águia', Esperança: 'Semente da Esperança', Liderança: 'Capitão(ã) da Equipe', Empatia: 'Coração Radar', Paciência: 'Calma Infinita', Honestidade: 'Voz da Verdade' };
      const heroName = (ctx.isTeen ? '' : 'Super ') + ctx.profile.name + ', ' + titles[picks[0].n];
      ctx.profile.heroCard = { heroName, powers: picks, gifts, date: Date.now() };
      persist();
      el.innerHTML = `<div class="pop-in">${heroCardHTML(ctx.profile)}<div class="row"><button class="btn primary xl" id="done">Concluir 🦸</button></div></div>`;
      sfx.win(); confetti(50);
      if (ctx.isSmall) speak('Uau! Você é ' + heroName);
      $('#done', el).onclick = () => ctx.finish({ stars: 3, summary: `Forças: <b>${picks.map(p => p.n).join(', ')}</b>${gifts.length ? `<br>Presentes de ${esc(S.therapist.name)}: <b>${gifts.join(', ')}</b>` : ''}`, data: { picks, gifts } });
    }
    choose();
  }
});
