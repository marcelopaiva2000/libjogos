/* 🌡️ Termômetro da Raiva — intensidade, sinais do corpo e estratégias */
Games.register({
  id: 'termometro', title: 'Termômetro da Raiva', titleTeen: 'Medidor de Raiva', emoji: '🌡️',
  modules: ['raiva', 'emocoes'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '5–8 min',
  desc: 'Meça o calor da raiva, perceba o corpo e escolha como esfriar.',
  multiNote: 'os dois medem a mesma situação. Depois comparem: será que sentimos igual?',
  intro: ctx => ctx.byAge({
    '4-6': 'A raiva pode ser pequenininha ou enorme, como um vulcão! Vamos ver o tamanho dela em cada história.',
    '13-17': 'Raiva é uma emoção válida — o problema é quando ela dirige por você. Vamos medir a intensidade, notar os sinais do corpo e escolher respostas.',
    default: 'A raiva tem temperatura! Para cada situação, mostre quanto ela esquenta, o que seu corpo sente e o que ajuda a esfriar.'
  }),
  base: 'Psicoeducação emocional e automonitoramento da intensidade (escala graduada), componentes centrais de programas de manejo da raiva baseados em TCC (ex.: Coping Power, Anger Coping). Reconhecer sinais fisiológicos precoces permite intervir antes da escalada; a escolha de estratégias treina o repertório de regulação.',
  therapist: {
    goal: 'Ajudar a identificar gatilhos, níveis de intensidade e sinais corporais precoces da raiva, associando cada nível a estratégias adequadas.',
    tips: ['Valide a emoção: sentir raiva é ok; o foco está no que fazemos com ela.', 'No modo dupla, compare as notas — normaliza diferenças individuais.', 'Construa com o paciente um “termômetro pessoal” com situações reais.'],
    questions: ['Qual foi a última vez que seu termômetro chegou no vermelho?', 'Qual o primeiro sinal do corpo que aparece quando a raiva começa?', 'O que os adultos podem fazer para te ajudar quando você está no amarelo?']
  },
  start(ctx) {
    const el = ctx.el;
    const levels = [
      { v: 1, e: '😌', c: '#3ddc97', n: 'Tranquilo' },
      { v: 2, e: '😕', c: '#a7d93b', n: 'Incomodado' },
      { v: 3, e: '😠', c: '#ffd23f', n: 'Irritado' },
      { v: 4, e: '😡', c: '#ff9f1c', n: 'Bravo' },
      { v: 5, e: '🤬', c: '#ff4d4d', n: 'Explodindo' }
    ];
    const situations = ctx.byAge({
      '4-6': ['Alguém pegou seu brinquedo sem pedir 🧸', 'Hora de parar de brincar e ir tomar banho 🛁', 'Seu desenho rasgou sem querer 🖍️', 'Seu amigo não quis brincar com você 🙁'],
      '7-9': ['Seu irmão mexeu nas suas coisas 🎒', 'Você perdeu no jogo por um pontinho 🎮', 'Alguém riu de você no recreio 😣', 'Te mandaram desligar o videogame no meio da fase 📺', 'Você foi culpado(a) por algo que não fez 😤'],
      '10-12': ['Seu grupo do trabalho não fez a parte dele 📚', 'Te deixaram de fora do grupo de mensagens 📱', 'Você foi culpado(a) por algo que não fez 😤', 'Alguém espalhou um apelido sobre você 🗯️', 'Perdeu o jogo por causa de um erro do juiz ⚽'],
      '13-17': ['Seus pais leram suas mensagens sem permissão 📱', 'Um colega levou o crédito pela sua ideia 💡', 'Alguém postou uma foto sua que você não gostou 📸', 'Você foi interrompido(a) várias vezes numa discussão 🗣️', 'Uma regra em casa parece injusta pra você ⚖️']
    });
    const bodySignals = ['🔥 Rosto quente', '✊ Punhos fechados', '💓 Coração acelerado', '😬 Dentes apertados', '🌀 Barriga embrulhada', '📢 Vontade de gritar', '💧 Vontade de chorar', '🦵 Corpo agitado'];
    const strategies = [
      { t: '🎈 Respirar fundo 5 vezes', ok: true }, { t: '🔢 Contar até 10 devagar', ok: true }, { t: '🚶 Sair um pouco e voltar depois', ok: true },
      { t: '🗣️ Dizer como me sinto com calma', ok: true }, { t: '💧 Beber água', ok: true }, { t: '🎨 Desenhar ou escrever a raiva', ok: true },
      { t: '🤗 Pedir ajuda a um adulto', ok: true }, { t: '🎧 Ouvir uma música', ok: true }, { t: '🛋️ Apertar uma almofada', ok: true },
      { t: '👊 Bater em alguém', ok: false, why: 'Machuca o outro e você ainda pode se encrencar. Que tal outra?' },
      { t: '💥 Quebrar coisas', ok: false, why: 'Depois a coisa quebrada continua quebrada… e a raiva não some. Tente outra!' },
      { t: '🤐 Guardar tudo e nunca falar', ok: false, why: 'Guardar demais pode fazer o vulcão crescer por dentro. Que tal outra?' }
    ];
    const rounds = shuffle(situations).slice(0, ctx.isSmall ? 3 : 4);
    const log = [];
    let r = 0;

    function round() {
      if (r >= rounds.length) return end();
      const sit = rounds[r];
      const entry = { sit, levels: [], body: [], strat: null };
      ctx.setTurn(0);
      rate();

      function rate() {
        const who = ctx.cur();
        const q = ctx.isSmall ? 'Qual o tamanho da raiva?' : 'Quanto essa situação esquenta?';
        el.innerHTML = `<div class="panel pop-in">
          ${UI.progress(r, rounds.length)}
          <div class="situation">${sit}</div>
          ${ctx.turnLabel()}
          <h3>${q} ${speakBtn(sit + '. ' + q)}</h3>
          <div class="thermo-row">
            <div class="thermo">${levels.map(l => `<button data-v="${l.v}" style="background:${l.c}">${l.e}</button>`).join('')}</div>
            <div id="lvName" class="breath-label"></div>
          </div>
        </div>`;
        if (ctx.isSmall) speak(sit + '. ' + q);
        $$('.thermo button', el).forEach(b => b.onclick = () => {
          const l = levels[b.dataset.v - 1];
          entry.levels.push({ who: who.name, v: l.v });
          $$('.thermo button', el).forEach(x => x.classList.toggle('sel', x === b));
          $('#lvName', el).innerHTML = `${l.e}<br>${l.n}`;
          sfx.click();
          ctx.timeout(() => {
            if (ctx.multi && ctx.turn === 0) { ctx.nextTurn(); rate(); }
            else { ctx.setTurn(0); ctx.isSmall ? strat() : body(); }
          }, 700);
        });
      }
      function body() {
        el.innerHTML = `<div class="panel pop-in">
          <div class="situation">${sit}</div>
          ${ctx.multi ? `<p>${entry.levels.map(x => `<b>${esc(x.who)}</b>: ${levels[x.v - 1].e} ${levels[x.v - 1].n}`).join(' &nbsp;·&nbsp; ')}</p>
            ${entry.levels[0].v !== entry.levels[1].v ? '<p class="muted">Vocês sentiram diferente — e tudo bem! Cada pessoa tem seu termômetro. 💬</p>' : '<p class="muted">Vocês sentiram parecido! 💬</p>'}` : ''}
          <h3>O que o corpo sente quando essa raiva chega? <small class="muted">(escolha quantos quiser)</small></h3>
          <div class="chips">${bodySignals.map(s => `<button class="chip">${s}</button>`).join('')}</div>
          <button class="btn primary" id="nx">Continuar ➜</button>
        </div>`;
        $$('.chip', el).forEach(c => c.onclick = () => { c.classList.toggle('sel'); sfx.click(); });
        $('#nx', el).onclick = () => { entry.body = $$('.chip.sel', el).map(c => c.textContent); strat(); };
      }
      function strat() {
        const opts = shuffle(strategies.filter(s => s.ok)).slice(0, ctx.isSmall ? 3 : 4).concat(shuffle(strategies.filter(s => !s.ok)).slice(0, ctx.isSmall ? 1 : 2));
        const q = 'O que pode ajudar a esfriar?';
        el.innerHTML = `<div class="panel pop-in">
          <div class="situation">${sit}</div>
          <h3>${q} ${speakBtn(q)}</h3>
          <div class="choices cols">${shuffle(opts).map(s => `<button class="choice" data-t="${esc(s.t)}">${s.t}</button>`).join('')}</div>
          <div id="fb"></div>
        </div>`;
        if (ctx.isSmall) speak(q);
        $$('.choice', el).forEach(b => b.onclick = () => {
          const s = strategies.find(x => x.t === b.dataset.t);
          if (!s.ok) { b.classList.add('wrong'); sfx.oops(); $('#fb', el).innerHTML = `<div class="feedback tip">🤔 ${s.why}</div>`; return; }
          b.classList.add('right'); sfx.good(); entry.strat = s.t;
          $('#fb', el).innerHTML = `<div class="feedback ok">✅ Boa escolha! Essa é uma forma de esfriar sem machucar ninguém.</div>`;
          $$('.choice', el).forEach(x => x.disabled = true);
          log.push(entry);
          ctx.timeout(() => { r++; round(); }, 1600);
        });
      }
    }
    function end() {
      const summary = '<ul>' + log.map(e => `<li>${e.sit} — ${e.levels.map(x => `${esc(x.who)} ${levels[x.v - 1].e}`).join(' / ')}${e.body.length ? ' · corpo: ' + e.body.join(', ') : ''} · estratégia: ${e.strat}</li>`).join('') + '</ul>';
      ctx.finish({ stars: 3, summary, data: log });
    }
    round();
  }
});
