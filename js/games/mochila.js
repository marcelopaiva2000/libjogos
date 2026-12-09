/* 🎒 Mochila Pesada — identificar estressores e escolher estratégias de enfrentamento */
Games.register({
  id: 'mochila', title: 'Mochila Pesada', emoji: '🎒',
  modules: ['estresse', 'ansiedade'], ages: ['7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '6–8 min',
  desc: 'Tire as pedras da mochila escolhendo como lidar com cada uma.',
  multiNote: 'o paciente escolhe as pedras e o(a) psicólogo(a) ajuda a pensar na ferramenta. Vale discutir!',
  intro: ctx => ctx.byAge({
    '13-17': 'Estresse acumula como pedras numa mochila. Liste o que está pesando agora e decida a melhor ferramenta para cada pedra: resolver, pedir apoio, recarregar ou aceitar.',
    default: 'Às vezes a gente carrega uma mochila cheia de pedras: coisas que pesam no coração. Vamos tirar uma por uma!'
  }),
  base: 'Modelo transacional de estresse e coping (Lazarus & Folkman): identificação de estressores e escolha de estratégias focadas no problema (resolver, buscar apoio) ou na emoção (pausa, aceitação). Inclui avaliação subjetiva do “peso” antes/depois e psicoeducação sobre flexibilidade de enfrentamento.',
  therapist: {
    goal: 'Mapear estressores atuais e ampliar o repertório de estratégias de enfrentamento, ajustando a estratégia ao tipo de problema.',
    tips: ['Diferencie problemas controláveis (resolver) de não controláveis (aceitar/recarregar).', 'Transforme as escolhas em tarefa da semana.', 'Observe se o paciente tende sempre à mesma estratégia.'],
    questions: ['Qual pedra é a mais pesada hoje?', 'Quem pode carregar uma pedra com você?', 'O que você faz para recarregar a bateria?']
  },
  start(ctx) {
    const el = ctx.el;
    const suggestions = ctx.byAge({
      '7-9': ['📝 Provas', '🏠 Brigas em casa', '⏰ Muita coisa pra fazer', '👫 Briga com amigo', '😴 Dormir pouco', '🏃 Muitas atividades', '📚 Lição difícil'],
      '10-12': ['📝 Provas', '📱 Redes sociais', '👫 Amizades', '🏠 Família', '⏰ Agenda lotada', '😴 Sono', '🪞 Aparência', '⚽ Competições'],
      '13-17': ['📝 Vestibular/ENEM', '📱 Comparação nas redes', '💔 Relacionamentos', '🏠 Família', '⏰ Sem tempo pra nada', '😴 Sono ruim', '🪞 Autoimagem', '💼 Futuro/carreira', '👥 Pressão do grupo']
    });
    const tools = [
      { id: 'resolver', e: '🛠️', n: 'Resolver', d: 'Fazer um plano com passos pequenos' },
      { id: 'apoio', e: '🤝', n: 'Pedir apoio', d: 'Conversar com alguém de confiança' },
      { id: 'recarregar', e: '🔋', n: 'Recarregar', d: 'Pausa, sono, movimento, algo que eu gosto' },
      { id: 'aceitar', e: '🍃', n: 'Aceitar e soltar', d: 'Não depende de mim; foco no que posso' }
    ];
    let rocks = [], before = 0;

    function choose() {
      el.innerHTML = `<div class="panel pop-in">
        <h2>O que está pesando na sua mochila? ${speakBtn('O que está pesando na sua mochila?')}</h2>
        <p class="muted">Escolha de 3 a 6 pedras (ou escreva as suas).</p>
        <div class="chips">${suggestions.map(s => `<button class="chip">${s}</button>`).join('')}</div>
        <div class="row"><input class="input" id="own" maxlength="30" placeholder="Outra pedra…" style="max-width:300px"><button class="btn" id="add">＋</button></div>
        <div class="row"><button class="btn primary" id="go" disabled>Colocar na mochila 🎒</button></div>
      </div>`;
      const upd = () => $('#go', el).disabled = $$('.chip.sel', el).length < 3;
      const bind = c => c.onclick = () => { if (!c.classList.contains('sel') && $$('.chip.sel', el).length >= 6) return toast('Máximo de 6 pedras 🪨'); c.classList.toggle('sel'); sfx.click(); upd(); };
      $$('.chip', el).forEach(bind);
      $('#add', el).onclick = () => {
        const v = $('#own', el).value.trim(); if (!v) return;
        const c = document.createElement('button'); c.className = 'chip'; c.textContent = '🪨 ' + v; $('.chips', el).appendChild(c); bind(c); c.click(); $('#own', el).value = '';
      };
      $('#own', el).onkeydown = e => { if (e.key === 'Enter') $('#add', el).click(); };
      $('#go', el).onclick = () => { rocks = $$('.chip.sel', el).map(c => ({ t: c.textContent, tool: null })); weigh(); };
    }
    function weigh() {
      UI.scale(el, { question: 'Quanto essa mochila está pesando agora? (0 a 10)', low: 'Levinha', high: 'Pesadíssima' }, v => { before = v; play(); });
    }
    function play() {
      const left = rocks.filter(r => !r.tool);
      if (!left.length) return after();
      el.innerHTML = `<div class="panel pop-in">
        <div class="backpack-area">
          <div class="backpack" style="transform:scale(${0.7 + left.length * 0.08})">🎒</div>
          <div><div class="weight"><i style="width:${(left.length / rocks.length) * 100}%"></i></div>
          <p class="muted">Toque numa pedra para tirá-la da mochila</p>
          <div class="rocks">${rocks.map((r, i) => r.tool ? '' : `<button class="rock" data-i="${i}">${esc(r.t)}</button>`).join('')}</div></div>
        </div>
        ${ctx.turnLabel()}
        <div id="toolBox"></div>
      </div>`;
      $$('.rock', el).forEach(b => b.onclick = () => {
        $$('.rock', el).forEach(x => x.style.outline = x === b ? '4px solid var(--primary)' : '');
        sfx.click();
        const rk = rocks[b.dataset.i];
        $('#toolBox', el).innerHTML = `<h3>Qual ferramenta ajuda com “${esc(rk.t)}”?</h3>
          <div class="choices cols">${tools.map(t => `<button class="choice" data-t="${t.id}"><span class="ce">${t.e}</span><b>${t.n}</b><br><small class="muted">${t.d}</small></button>`).join('')}</div>
          <input class="input" id="how" maxlength="80" placeholder="(opcional) Como exatamente? Ex.: estudar 20 min por dia">`;
        $$('#toolBox .choice', el).forEach(c => c.onclick = () => {
          rk.tool = c.dataset.t; rk.how = $('#how', el).value.trim();
          b.classList.add('gone'); sfx.pop();
          ctx.timeout(() => { ctx.nextTurn(); play(); }, 450);
        });
      });
    }
    function after() {
      ctx.setTurn(0);
      el.innerHTML = `<div class="panel pop-in"><div class="backpack float" style="transform:scale(.7)">🎒</div><h2>Mochila vazia! ✨</h2><div id="sc"></div></div>`;
      UI.scale($('#sc', el), { question: 'E agora, quanto ela pesa? (0 a 10)', low: 'Levinha', high: 'Pesadíssima' }, v => {
        const count = id => rocks.filter(r => r.tool === id).length;
        const summary = `<b>Peso:</b> ${before} → ${v}<ul>${rocks.map(r => { const t = tools.find(x => x.id === r.tool); return `<li>${esc(r.t)} ➜ ${t.e} ${t.n}${r.how ? ': ' + esc(r.how) : ''}</li>`; }).join('')}</ul>
          ${tools.filter(t => !count(t.id)).length === 0 ? '🌈 Você usou todas as ferramentas — que caixa de ferramentas completa!' : ''}`;
        ctx.finish({ stars: v < before ? 3 : 2, summary, data: { before, after: v, rocks } });
      });
    }
    choose();
  }
});
