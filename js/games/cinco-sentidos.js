/* 🔍 Detetive dos 5 Sentidos — ancoragem (grounding) 5-4-3-2-1 */
Games.register({
  id: 'sentidos', title: 'Detetive dos 5 Sentidos', titleTeen: 'Âncora 5-4-3-2-1', emoji: '🔍',
  modules: ['ansiedade', 'estresse'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '4–6 min',
  desc: 'Use seus sentidos para trazer a mente de volta para o agora.',
  multiNote: 'vocês se revezam encontrando as pistas. Cada um fala em voz alta o que encontrou.',
  intro: ctx => ctx.byAge({
    '4-6': 'Vamos brincar de detetive! Procure coisas ao seu redor usando os olhos, as mãos e os ouvidos.',
    '13-17': 'Quando a mente acelera, os sentidos são uma âncora no presente. Encontre 5 coisas que vê, 4 que toca, 3 que ouve, 2 cheiros e 1 sabor.',
    default: 'Detetive, sua missão: encontrar pistas usando seus 5 sentidos. Isso ajuda a mente a voltar para o aqui e agora!'
  }),
  base: 'Técnica de grounding 5-4-3-2-1: redireciona a atenção de pensamentos ansiosos para estímulos sensoriais presentes. Derivada de práticas de atenção plena (mindfulness) e de manejo de ansiedade/dissociação, amplamente usada em TCC e DBT.',
  therapist: {
    goal: 'Treinar uma estratégia de ancoragem atencional para momentos de ansiedade, preocupação excessiva ou “mente acelerada”.',
    tips: ['Faça devagar, descrevendo detalhes (cor, textura, temperatura).', 'Para pequenos, transforme em caça ao tesouro na sala.', 'Sugira usar a técnica antes de provas ou ao deitar.'],
    questions: ['Seus pensamentos ficaram mais rápidos ou mais lentos durante o jogo?', 'Qual sentido foi mais fácil de usar? Qual foi mais difícil?', 'Em que situação você poderia ser detetive dos sentidos?']
  },
  start(ctx) {
    const el = ctx.el;
    const steps = [
      { n: 5, e: '👀', s: 'coisas que você pode VER', small: 'coisas coloridas que você vê' },
      { n: 4, e: '✋', s: 'coisas que você pode TOCAR', small: 'coisas que você consegue tocar' },
      { n: 3, e: '👂', s: 'sons que você pode OUVIR', small: 'barulhinhos que você escuta' },
      { n: 2, e: '👃', s: 'cheiros que você pode SENTIR', small: 'cheirinhos (pode ser sua mão ou roupa!)' },
      { n: 1, e: '👅', s: 'sabor que você pode sentir (ou algo bom sobre você)', small: 'gostinho na boca' }
    ];
    const found = [];
    let si = 0;

    let slot = 0;   // contador global de pistas: em dupla, alterna paciente / psicólogo
    const owner = k => k % 2;

    function show() {
      if (si >= steps.length) return end();
      const st = steps[si];
      const txt = `Encontre ${st.n} ${ctx.isSmall ? st.small : st.s}`;
      const duo = ctx.multi;
      const base = slot;
      if (duo) ctx.setTurn(owner(base));
      el.innerHTML = `<div class="panel pop-in">
        ${UI.progress(si, steps.length)}
        <div class="sense-big">${st.e}</div>
        <h2>${txt} ${speakBtn(txt)}</h2>
        ${duo ? '<p class="muted">Cada um acha uma pista na sua vez.</p>' : ''}
        ${ctx.isSmall
          ? `<p class="muted">Toque numa lupa cada vez que achar uma!</p><div class="find-btns">${Array.from({ length: st.n }, () => `<button class="find-btn">🔍</button>`).join('')}</div>`
          : `<div class="sense-inputs">${Array.from({ length: st.n }, (_, i) => `<input class="input" maxlength="40" placeholder="${st.e} ${duo ? 'pista de ' + esc(ctx.players[owner(base + i)].name) : 'pista ' + (i + 1)}"${duo && i ? ' disabled' : ''}>`).join('')}</div>
             ${duo ? '<button class="btn slot-ok" id="slotOk">✔ Pronto, passar a vez</button>' : ''}`}
        <button class="btn primary" id="nx" disabled>Próximo sentido ➜</button>
      </div>`;
      if (ctx.isSmall) speak(txt);
      const nx = $('#nx', el);
      const inputs = $$('.sense-inputs .input', el);
      const check = () => {
        const done = ctx.isSmall ? $$('.find-btn.done', el).length
          : duo ? inputs.filter(i => i.classList.contains('done')).length
          : inputs.filter(i => i.value.trim()).length;
        nx.disabled = done < st.n;
      };
      $$('.find-btn', el).forEach(b => b.onclick = () => {
        if (b.classList.contains('done')) return;
        b.classList.add('done'); b.textContent = st.e; sfx.pop();
        slot++; check();
        if (duo && $$('.find-btn.done', el).length < st.n) ctx.setTurn(owner(slot));
      });
      if (!ctx.isSmall && duo) {
        let cur = 0;
        const confirm = () => {
          const inp = inputs[cur]; if (!inp) return;
          if (!inp.value.trim()) { toast('✏️ Escreva a pista antes de passar a vez'); return inp.focus(); }
          inp.classList.add('done'); inp.readOnly = true; sfx.pop();
          cur++; slot++; check();
          if (cur < inputs.length) { inputs[cur].disabled = false; inputs[cur].focus(); ctx.setTurn(owner(slot)); }
          else { $('#slotOk', el).hidden = true; nx.focus(); }
        };
        $('#slotOk', el).onclick = confirm;
        inputs.forEach(inp => inp.onkeydown = e => { if (e.key === 'Enter') confirm(); });
      } else {
        inputs.forEach((inp, i) => {
          inp.oninput = check;
          inp.onkeydown = e => { if (e.key === 'Enter') { (inputs[i + 1] || nx).focus(); if (inp.value.trim()) sfx.pop(); } };
        });
      }
      nx.onclick = () => {
        if (!ctx.isSmall && !duo) slot += st.n;
        found.push({ sense: st.e, items: inputs.map(i => i.value.trim()).filter(Boolean) });
        sfx.good(); si++; show();
      };
      if (inputs[0]) inputs[0].focus();
    }
    function end() {
      const summary = ctx.isSmall ? 'Você encontrou 15 pistas com seus sentidos! 🕵️' :
        '<ul>' + found.map(f => `<li>${f.sense} ${f.items.map(esc).join(', ')}</li>`).join('') + '</ul>';
      ctx.finish({ stars: 3, summary, data: found });
    }
    show();
  }
});
