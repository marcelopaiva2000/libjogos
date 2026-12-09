/* 🍮 Corpo de Gelatina — relaxamento muscular progressivo adaptado */
Games.register({
  id: 'gelatina', title: 'Corpo de Gelatina', titleTeen: 'Relaxamento Muscular', emoji: '🍮',
  modules: ['estresse', 'raiva', 'ansiedade'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '5–7 min',
  desc: 'Aperte como pedra, solte como gelatina, parte por parte do corpo.',
  multiNote: 'o(a) psicólogo(a) faz junto, como espelho. Exagerem nas caretas!',
  intro: ctx => ctx.byAge({
    '13-17': 'Tensione cada grupo muscular por alguns segundos e depois solte, percebendo a diferença entre tensão e relaxamento. Faça sentado(a), sem forçar a ponto de doer.',
    default: 'Vamos virar pedra 🪨 e depois gelatina 🍮! Aperte bem forte quando o desenho tremer e solte tudo quando ele relaxar.'
  }),
  base: 'Relaxamento Muscular Progressivo de Jacobson, com roteiro lúdico inspirado nas adaptações infantis (ex.: Koeppen, 1974), que usam imagens concretas (espremer limão, tartaruga). Ensina a discriminar tensão e relaxamento e reduz ativação física associada a estresse, raiva e ansiedade.',
  therapist: {
    goal: 'Ensinar a perceber e reduzir tensão muscular, associando sensações corporais a estados emocionais.',
    tips: ['Evite em áreas com dor/lesão; nunca force.', 'Faça junto e exagere — modelagem aumenta adesão.', 'Grave ou anote o roteiro favorito para uso antes de dormir.'],
    questions: ['Qual parte do corpo estava mais tensa?', 'Quando você fica com raiva ou nervoso, qual parte aperta sozinha?', 'Como é a sensação de “gelatina”?']
  },
  start(ctx) {
    const el = ctx.el;
    const kid = [
      { e: '🍋', p: 'Mãos', t: 'Esprema um limão bem forte com as duas mãos!', r: 'Solte o limão… mãos moles como gelatina.' },
      { e: '🐱', p: 'Braços', t: 'Estique os braços como um gato se espreguiçando!', r: 'Deixe os braços caírem bem molinhos.' },
      { e: '🐢', p: 'Ombros', t: 'Seja uma tartaruga: suba os ombros e esconda o pescoço!', r: 'A tartaruga saiu do casco… ombros caem devagar.' },
      { e: '🍬', p: 'Mandíbula', t: 'Mastigue um chiclete gigante e duro!', r: 'Cuspa o chiclete… boca e bochechas soltinhas.' },
      { e: '🦟', p: 'Rosto', t: 'Um mosquito pousou no nariz! Enrugue o nariz para espantar!', r: 'Ele foi embora… rosto relaxado.' },
      { e: '🐘', p: 'Barriga', t: 'Um elefante vai pisar na sua barriga! Deixe ela durinha!', r: 'Ele desistiu… barriga mole e respirando.' },
      { e: '🟫', p: 'Pés', t: 'Afunde os dedos dos pés numa lama gostosa, aperte bem!', r: 'Saia da lama… pés leves e relaxados.' }
    ];
    const teen = [
      { e: '✊', p: 'Mãos e antebraços', t: 'Feche as mãos com força, sentindo a tensão nos antebraços.', r: 'Solte. Note o calor e o peso nas mãos.' },
      { e: '💪', p: 'Braços', t: 'Dobre os cotovelos e contraia os bíceps.', r: 'Solte os braços sobre as pernas.' },
      { e: '🤷', p: 'Ombros', t: 'Suba os ombros em direção às orelhas.', r: 'Deixe-os cair. Perceba o espaço no pescoço.' },
      { e: '😬', p: 'Rosto e mandíbula', t: 'Aperte os olhos e os dentes (sem forçar demais).', r: 'Solte a mandíbula, deixe a boca entreaberta.' },
      { e: '🫁', p: 'Abdômen', t: 'Contraia o abdômen como se fosse receber um impacto.', r: 'Solte e deixe a respiração ir até a barriga.' },
      { e: '🦵', p: 'Pernas e pés', t: 'Estique as pernas e puxe as pontas dos pés para você.', r: 'Solte. Sinta as pernas pesadas e apoiadas.' }
    ];
    const steps = ctx.isTeen ? teen : ctx.isSmall ? kid.slice(0, 5) : kid;
    const tense = ctx.isSmall ? 4 : 5, relax = ctx.isSmall ? 6 : 8;
    let i = 0;

    function step() {
      if (i >= steps.length) return end();
      const st = steps[i];
      el.innerHTML = `<div class="panel pop-in">
        ${UI.progress(i, steps.length)}
        <h3>${st.p}</h3>
        <div class="relax-emoji" id="re">${st.e}</div>
        <div class="breath-label" id="lbl"></div>
        <div class="ring" id="ring"><span id="num"></span></div>
      </div>`;
      const re = $('#re', el), lbl = $('#lbl', el), ring = $('#ring', el), num = $('#num', el);
      const phase = (txt, secs, cls, color, done) => {
        lbl.textContent = txt; re.className = 'relax-emoji ' + cls; ring.style.setProperty('--rc', color);
        speak(txt);
        let left = secs; num.textContent = left; ring.style.setProperty('--p', 0);
        const iv = ctx.interval(() => {
          left--; num.textContent = Math.max(left, 0); ring.style.setProperty('--p', ((secs - left) / secs) * 100);
          if (left <= 0) { clearInterval(iv); done(); }
        }, 1000);
      };
      ctx.timeout(() => phase(st.t, tense, 'tense', '#ff7a59', () => { sfx.soft(); phase(st.r, relax, 'loose', '#3ddc97', () => { i++; step(); }); }), 800);
    }
    function end() {
      el.innerHTML = `<div class="panel pop-in"><div class="relax-emoji loose float">🍮</div><h2>Corpo de gelatina!</h2><div id="sc"></div></div>`;
      UI.scale($('#sc', el), { question: ctx.isSmall ? 'Como está seu corpo agora?' : 'Quanta tensão sobrou no corpo? (0 a 10)', small: ctx.isSmall, low: 'Molinho', high: 'Muito tenso' }, v => {
        ctx.finish({ stars: 3, summary: `Relaxou <b>${steps.length}</b> partes do corpo. Tensão restante: <b>${v}</b>/10.`, data: { tension: v } });
      });
    }
    step();
  }
});
