/* 🥷 Ninja da Atenção — controle inibitório (go/no-go) e flexibilidade cognitiva */
Games.register({
  id: 'ninja', title: 'Ninja da Atenção', emoji: '🥷',
  modules: ['foco', 'raiva'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '2–4 min',
  desc: 'Toque nas frutas, segure o dedo nas bombas. Treine seu freio!',
  multiNote: 'cada um joga uma rodada. Comparem: quem conseguiu frear mais?',
  intro: ctx => ctx.byAge({
    '4-6': 'Toque nas frutinhas 🍓 bem rápido! Mas cuidado: na bomba 💣 não pode tocar!',
    '7-9': 'Ninja, toque em todas as frutas 🍉 e NÃO toque nas bombas 💣. Seu cérebro tem um freio: vamos treinar ele!',
    default: 'Toque nas frutas e evite as bombas. No meio do jogo a regra muda — fique atento(a)! Isso treina o “freio” do cérebro e a flexibilidade.'
  }),
  base: 'Paradigma Go/No-Go, tarefa clássica de controle inibitório (função executiva). Treinar a inibição de respostas automáticas se relaciona ao autocontrole de impulsos; a troca de regra (ages 10+) exercita flexibilidade cognitiva. Útil como metáfora concreta do “freio” para impulsividade e raiva.',
  therapist: {
    goal: 'Exercitar atenção sustentada e inibição de resposta, criando a metáfora do “freio do cérebro” para usar em situações de impulsividade.',
    tips: ['Relacione o “freio” com situações reais (não bater, esperar a vez).', 'Valorize a melhora entre rodadas mais do que a pontuação.', 'Observe tolerância à frustração quando erra.'],
    questions: ['Foi mais difícil tocar rápido ou segurar o dedo?', 'Em que momentos do dia seu freio funciona melhor?', 'O que acontece com seu freio quando você está bravo(a) ou cansado(a)?']
  },
  start(ctx) {
    const el = ctx.el;
    const speed = ctx.byAge({ '4-6': 1400, '7-9': 1100, '10-12': 900, '13-17': 780 }) + (ctx.remote ? 450 : 0);
    const dur = ctx.isSmall ? 30 : 40;
    const flip = ctx.ageIdx >= 2;
    const fruits = ['🍉', '🍓', '🍌', '🍇', '🍎', '🍒', '🍐', '🍊'];
    const red = ['🍓', '🍎', '🍒'];
    const results = [];
    let pi = 0;

    function playRound() {
      const player = ctx.players[pi];
      ctx.setTurn(pi);
      let time = dur, hits = 0, misses = 0, falses = 0, rejects = 0, phase2 = false, running = true;
      const rule = () => phase2 ? 'Só frutas VERMELHAS 🍓🍎🍒' : 'Toque nas frutas, evite 💣';
      el.innerHTML = `<div class="panel">
        ${ctx.turnLabel()}
        <div class="hud"><span>✅ <b id="h">0</b></span><span class="rule" id="rule">${rule()}</span><span>⏳ <b id="t">${time}</b>s</span></div>
        <div class="ninja-grid">${Array.from({ length: 9 }, (_, i) => `<button class="hole" data-i="${i}"></button>`).join('')}</div>
      </div>`;
      const holes = $$('.hole', el);
      let cur = null;
      const isGo = it => phase2 ? red.includes(it) : it !== '💣';

      function showItem() {
        if (!running) return;
        if (cur) { // item expirou
          if (isGo(cur.item)) misses++; else rejects++;
          cur.h.innerHTML = ''; cur = null;
        }
        const h = pick(holes);
        const item = Math.random() < 0.3 ? '💣' : pick(phase2 ? (Math.random() < .55 ? red : fruits) : fruits);
        h.innerHTML = `<span>${item}</span>`; h.className = 'hole';
        cur = { h, item };
      }
      holes.forEach(h => h.onclick = () => {
        if (!cur || cur.h !== h || !running) return;
        if (isGo(cur.item)) { hits++; h.classList.add('hit'); sfx.pop(); }
        else { falses++; h.classList.add('miss'); sfx.oops(); }
        $('#h', el).textContent = hits;
        h.innerHTML = ''; cur = null;
      });
      const loop = ctx.interval(showItem, speed);
      showItem();
      const clock = ctx.interval(() => {
        time--; $('#t', el).textContent = time;
        if (flip && !phase2 && time === Math.floor(dur / 2)) {
          phase2 = true; const r = $('#rule', el); r.textContent = rule(); r.classList.add('flash'); sfx.good();
          toast('⚠️ Regra nova! Só frutas vermelhas!');
        }
        if (time <= 0) {
          running = false; clearInterval(loop); clearInterval(clock);
          const total = hits + misses + falses + rejects;
          const acc = total ? Math.round(((hits + rejects) / total) * 100) : 0;
          results.push({ name: player.name, hits, misses, falses, acc });
          pi++;
          if (pi < ctx.players.length) {
            const m = modal(`<h2>${esc(player.name)}: ${acc}% de precisão</h2><p>Agora é a vez de <b>${esc(ctx.players[pi].name)}</b>!</p><div class="row"><button class="btn primary" data-ok>Bora! ➜</button></div>`, { cls: 'center', dismiss: false });
            $('[data-ok]', m).onclick = () => { m.close(); playRound(); };
          } else end();
        }
      }, 1000);
    }
    function end() {
      const me = results[0];
      const stars = me.acc >= 85 ? 3 : me.acc >= 65 ? 2 : 1;
      const summary = results.map(r => `<b>${esc(r.name)}</b>: ${r.acc}% de precisão · ✅ ${r.hits} acertos · 💥 ${r.falses} “freios falharam” · 💨 ${r.misses} deixou passar`).join('<br>');
      ctx.finish({ stars, summary, data: results });
    }
    playRound();
  }
});
