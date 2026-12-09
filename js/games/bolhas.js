/* 🫧 Bolhas da Calma — atividade sensorial lenta com pausas de respiração */
Games.register({
  id: 'bolhas', title: 'Bolhas da Calma', emoji: '🫧',
  modules: ['estresse', 'ansiedade'], ages: ['4-6', '7-9', '10-12'], modes: ['single', 'multi'], time: '2–3 min',
  desc: 'Estoure bolhas bem devagar. As douradas trazem uma respiração mágica.',
  multiNote: 'estourem juntos, sem pressa. Não é corrida! Quando aparecer a bolha dourada, respirem juntos.',
  intro: ctx => ctx.byAge({
    '4-6': 'Estoure as bolhinhas devagar. Quando aparecer uma bolha dourada, a gente respira junto!',
    default: 'As bolhas carregam coisas chatas do dia. Estoure devagar, sem pressa. A bolha dourada é especial: ela traz uma pausa para respirar.'
  }),
  base: 'Atividade sensório-motora de ritmo lento combinada a micro-pausas de respiração. Útil como estratégia de “desaceleração” e transição em sessão (regulação bottom-up), especialmente para crianças pequenas ou agitadas. Não é competitiva, para evitar aumento de ativação.',
  therapist: {
    goal: 'Promover desaceleração e foco no presente de forma lúdica; útil no início da sessão ou após conteúdo mobilizador.',
    tips: ['Use como “aquecimento” ou “fechamento” da sessão.', 'Peça para o paciente nomear o que cada bolha leva embora.', 'Observe impulsividade (estourar rápido) e module com a respiração.'],
    questions: ['O que você gostaria que as bolhas levassem embora hoje?', 'Seu corpo está mais rápido ou mais devagar agora?', 'Que coisa calma você pode fazer em casa parecida com isso?']
  },
  start(ctx) {
    const el = ctx.el;
    const words = ctx.isSmall ? ['', '', '', '💙', '⭐', '🌸'] : ['lição', 'barulho', 'pressa', 'briga', 'cansaço', 'prova', 'fila', 'tédio', 'bronca', 'trânsito', 'medo', 'chatice'];
    const total = ctx.isSmall ? 60 : 75;
    let time = total, popped = 0, breaths = 0, paused = false;

    el.innerHTML = `<div class="hud"><span>🫧 <b id="pc">0</b> bolhas</span><span>🌬️ <b id="br">0</b> respirações</span><span>⏳ <b id="tm">${time}</b>s</span></div>
      <div class="bubble-field" id="field"></div>`;
    const field = $('#field', el);

    function spawn() {
      if (paused) return;
      const b = document.createElement('button');
      const gold = Math.random() < 0.12;
      const size = 60 + Math.random() * 55;
      b.className = 'bubble' + (gold ? ' gold' : '');
      b.style.width = b.style.height = size + 'px';
      b.style.left = Math.random() * (field.clientWidth - size) + 'px';
      b.style.animationDuration = (8 + Math.random() * 5) + 's';
      b.textContent = gold ? '✨' : pick(words);
      b.onclick = () => {
        if (paused || b.classList.contains('popped')) return;
        b.classList.add('popped'); sfx.pop(); popped++; $('#pc', el).textContent = popped;
        setTimeout(() => b.remove(), 260);
        if (gold) breathe();
      };
      b.addEventListener('animationend', e => { if (e.animationName === 'rise') b.remove(); });
      field.appendChild(b);
    }
    function breathe() {
      paused = true;
      $$('.bubble', field).forEach(b => b.style.animationPlayState = 'paused');
      const ov = document.createElement('div');
      ov.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;background:#ffffff55;backdrop-filter:blur(2px);font-family:var(--title);font-size:34px;font-weight:800;text-align:center;color:#2b2d42';
      field.appendChild(ov);
      const seq = [['Inspire… 🌬️', 3], ['Expire devagar… 🍃', 4]];
      let i = 0;
      const step = () => {
        if (i >= seq.length) { ov.remove(); paused = false; breaths++; $('#br', el).textContent = breaths; $$('.bubble', field).forEach(b => b.style.animationPlayState = ''); return; }
        const [t, s] = seq[i++]; ov.innerHTML = `<div>${t}<br><span class="breath-count">${s}</span></div>`;
        if (ctx.isSmall) speak(t);
        i === 1 ? sfx.breathIn() : sfx.breathOut();
        ctx.timeout(step, s * 1000);
      };
      step();
    }
    spawn();
    ctx.interval(spawn, ctx.isSmall ? 1100 : 900);
    ctx.interval(() => {
      if (paused) return;
      time--; $('#tm', el).textContent = time;
      if (time <= 0) end();
    }, 1000);
    let ended = false;
    function end() {
      if (ended) return; ended = true; paused = true;
      ctx.cleanup();
      ctx.finish({ stars: breaths > 0 ? 3 : 2, summary: `Você estourou <b>${popped}</b> bolhas e fez <b>${breaths}</b> pausa(s) de respiração. 🫧`, data: { popped, breaths } });
    }
  }
});
