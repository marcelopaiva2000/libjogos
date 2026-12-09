/* 🎈 Balão da Calma — respiração diafragmática guiada */
Games.register({
  id: 'balao', title: 'Balão da Calma', titleTeen: 'Respiração Guiada', emoji: '🎈',
  modules: ['ansiedade', 'estresse', 'raiva'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '3–5 min',
  desc: 'Encha e esvazie o balão no ritmo da sua respiração.',
  multiNote: 'respirem juntos! O(a) psicólogo(a) pode contar em voz alta e modelar a respiração pela barriga.',
  intro: ctx => ctx.byAge({
    '4-6': 'Vamos cheirar a flor 🌸 e soprar a vela 🕯️ bem devagarinho, junto com o balão!',
    '13-17': 'Respirar devagar avisa o cérebro que está tudo bem. Escolha um ritmo e siga a animação.',
    default: 'Coloque a mão na barriga. Quando o balão encher, puxe o ar pelo nariz. Quando murchar, solte devagar pela boca.'
  }),
  base: 'Respiração diafragmática lenta (≈5–6 ciclos/min, expiração mais longa que a inspiração) favorece a ativação parassimpática e reduz sintomas físicos da ansiedade. É componente de manejo somático presente em protocolos de TCC para ansiedade infantil (ex.: Coping Cat, Terapia de Regulação Infantil). Inclui medida antes/depois em escala 0–10 (estilo SUDS) para automonitoramento.',
  therapist: {
    goal: 'Ensinar uma estratégia de autorregulação fisiológica portátil e mostrar, com a escala antes/depois, que o corpo pode ser acalmado.',
    tips: ['Modele a respiração junto, com a mão na barriga.', 'Com pequenos, use objetos concretos (bolhas, cata-vento, pena).', 'Combine um “sinal” para usar a técnica em situações reais (escola, casa).'],
    questions: ['Onde no corpo você sentiu a calma chegando?', 'Em que momento da semana esse balão seria útil?', 'O número da escala mudou? O que você acha que fez diferença?']
  },
  start(ctx) {
    const el = ctx.el;
    let before = null;
    const patterns = {
      flor:     { name: 'Flor e vela 🌸🕯️', phases: [{ l: 'Cheire a flor 🌸', s: 3, k: 'in' }, { l: 'Sopre a vela 🕯️', s: 4, k: 'out' }] },
      calma:    { name: 'Balão 4-6 🎈', phases: [{ l: 'Inspire…', s: 4, k: 'in' }, { l: 'Expire devagar…', s: 6, k: 'out' }] },
      quadrada: { name: 'Quadrada 4-4-4-4 ⬜', box: true, phases: [{ l: 'Inspire', s: 4, k: 'in' }, { l: 'Segure', s: 4, k: 'hold' }, { l: 'Expire', s: 4, k: 'out' }, { l: 'Segure', s: 4, k: 'hold2' }] },
      '478':    { name: '4-7-8 🌙', phases: [{ l: 'Inspire', s: 4, k: 'in' }, { l: 'Segure', s: 7, k: 'hold' }, { l: 'Expire bem devagar', s: 8, k: 'out' }] }
    };
    const options = ctx.byAge({ '4-6': ['flor'], '7-9': ['calma', 'quadrada'], default: ['calma', 'quadrada', '478'] });
    const cycles = ctx.isSmall ? 4 : 5;

    UI.scale(el, { question: ctx.isSmall ? 'Como está seu corpo agora?' : 'De 0 a 10, quanto agitado(a) ou tenso(a) você está agora?', small: ctx.isSmall, low: 'Tranquilo', high: 'Muito agitado' }, v => {
      before = v;
      if (options.length === 1) return run(patterns[options[0]]);
      el.innerHTML = `<div class="panel pop-in"><h2>Escolha o ritmo</h2><div class="choices cols">
        ${options.map(o => `<button class="choice" data-o="${o}"><span class="ce">${patterns[o].name.split(' ').pop()}</span>${patterns[o].name}</button>`).join('')}</div></div>`;
      $$('.choice', el).forEach(b => b.onclick = () => { sfx.click(); run(patterns[b.dataset.o]); });
    });

    function run(pat) {
      const box = !!pat.box;
      el.innerHTML = `<div class="panel">
        ${UI.progress(0, cycles)}
        <div class="breath-label" id="bl">Prepare-se…</div>
        ${box ? `<div class="box-breath"><div class="box-dot" id="dot"></div></div>`
              : `<div class="balloon-wrap"><div><div class="balloon" id="ball" style="--bc:${pick(['#ff7eb6', '#4cc9f0', '#ffd23f', '#3ddc97', '#b388ff'])}"></div><div class="balloon-string"></div></div></div>`}
        <div class="breath-count" id="bc"></div>
        <p class="muted">${ctx.multi ? 'Respirem juntos 💛' : 'Nariz para puxar, boca para soltar.'}</p>
      </div>`;
      const label = $('#bl', el), count = $('#bc', el), ball = $('#ball', el), dot = $('#dot', el);
      const corners = { in: ['-16px', 'calc(100% - 10px)'], hold: ['calc(100% - 10px)', 'calc(100% - 10px)'], out: ['calc(100% - 10px)', '-16px'], hold2: ['-16px', '-16px'] };
      let cycle = 0, pi = 0;
      const next = () => {
        if (pi >= pat.phases.length) {
          pi = 0; cycle++;
          $('.dots', el).outerHTML = UI.progress(cycle, cycles);
          if (cycle >= cycles) return after();
        }
        const ph = pat.phases[pi++];
        label.textContent = ph.l;
        if (ctx.isSmall) speak(ph.l);
        if (ph.k === 'in') sfx.breathIn(); if (ph.k === 'out') sfx.breathOut();
        if (ball) {
          ball.style.transitionDuration = ph.s + 's';
          if (ph.k === 'in') ball.style.transform = 'scale(1.25)';
          if (ph.k === 'out') ball.style.transform = 'scale(.5)';
        }
        if (dot) { dot.style.transitionDuration = ph.s + 's'; [dot.style.top, dot.style.left] = corners[ph.k]; }
        let left = ph.s; count.textContent = left;
        const iv = ctx.interval(() => { left--; count.textContent = left > 0 ? left : ''; if (left <= 0) { clearInterval(iv); next(); } }, 1000);
      };
      ctx.timeout(next, 1200);
    }

    function after() {
      UI.scale(el, { question: ctx.isSmall ? 'E agora, como está seu corpo?' : 'E agora, de 0 a 10, quanto agitado(a) você está?', small: ctx.isSmall, low: 'Tranquilo', high: 'Muito agitado' }, v => {
        const diff = before - v;
        const msg = diff > 0 ? `Sua agitação baixou <b>${diff} ponto(s)</b>. Seu corpo ouviu você! 💛` : diff === 0 ? 'Ficou igual — e tudo bem. Treinar faz o balão funcionar cada vez melhor.' : 'Às vezes o corpo demora a acalmar. Quer tentar mais uma rodada depois?';
        ctx.finish({ stars: diff > 0 ? 3 : 2, summary: `<b>Antes:</b> ${before} → <b>Depois:</b> ${v}<br>${msg}`, data: { before, after: v } });
      });
    }
  }
});
