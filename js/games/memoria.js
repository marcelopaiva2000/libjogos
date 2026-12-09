/* 🎭 Memória das Emoções — reconhecimento emocional + compartilhar vivências */
Games.register({
  id: 'memoria', title: 'Memória das Emoções', emoji: '🎭',
  modules: ['emocoes', 'social'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '5–10 min',
  desc: 'Ache os pares de emoções e conte quando você sentiu cada uma.',
  multiNote: 'é uma disputa amigável! Quem achar um par conta uma vez que sentiu aquela emoção e joga de novo. Errou, passa a vez.',
  intro: ctx => ctx.byAge({
    '4-6': 'Vire duas cartinhas e ache os rostinhos iguais! Quando achar, diga uma vez que você se sentiu assim.',
    '10-12': 'Encontre o par: cada rosto tem uma palavra. Ao formar o par, lembre de uma situação em que sentiu essa emoção.',
    '13-17': 'Emoções complexas também têm nome. Combine o rosto com a palavra e, se quiser, conte um momento em que sentiu isso.',
    default: 'Vire duas cartas e encontre os pares de emoções. A cada par, lembre de um momento em que você sentiu isso!'
  }),
  base: 'Treino de reconhecimento e nomeação de emoções (alfabetização emocional), componente inicial de programas de habilidades socioemocionais (ex.: PATHS) e de TCC infantil. A revelação de vivências associadas a cada emoção favorece vínculo terapêutico e expressão afetiva.',
  therapist: {
    goal: 'Ampliar o vocabulário emocional, treinar reconhecimento facial de emoções e eliciar relatos de experiências emocionais.',
    tips: ['Ao jogar em dupla, modele a autorrevelação com exemplos simples e apropriados.', 'Observe quais emoções o paciente evita comentar.', 'Peça para imitar a expressão facial de cada carta.'],
    questions: ['Qual emoção foi mais difícil de lembrar uma situação?', 'Onde no corpo você sente essa emoção?', 'Como as pessoas percebem quando você sente isso?']
  },
  start(ctx) {
    const el = ctx.el;
    const basic = [
      { e: '😄', n: 'Alegria' }, { e: '😢', n: 'Tristeza' }, { e: '😠', n: 'Raiva' }, { e: '😨', n: 'Medo' },
      { e: '😲', n: 'Surpresa' }, { e: '🤢', n: 'Nojo' }, { e: '😌', n: 'Calma' }, { e: '😳', n: 'Vergonha' }
    ];
    const complex = [
      { e: '😰', n: 'Ansiedade' }, { e: '😤', n: 'Frustração' }, { e: '🥹', n: 'Orgulho' }, { e: '😒', n: 'Ciúme' },
      { e: '🥱', n: 'Tédio' }, { e: '🥺', n: 'Saudade' }, { e: '😔', n: 'Culpa' }, { e: '🤩', n: 'Empolgação' }, { e: '😕', n: 'Confusão' }
    ];
    const pairs = ctx.byAge({ '4-6': 4, '7-9': 6, default: 8 });
    const withWords = ctx.ageIdx >= 2;
    const pool = ctx.isTeen ? shuffle([...shuffle(complex).slice(0, 5), ...shuffle(basic).slice(0, 3)]) : ctx.ageIdx === 2 ? shuffle([...shuffle(basic).slice(0, 5), ...shuffle(complex).slice(0, 3)]) : shuffle(basic);
    const chosen = pool.slice(0, pairs);
    const cards = shuffle(chosen.flatMap((em, i) => [{ id: i, em, word: false }, { id: i, em, word: withWords }]));
    const cols = cards.length <= 8 ? 4 : cards.length <= 12 ? 4 : 4;
    const scores = ctx.players.map(() => 0);
    const shared = [];
    let open = [], lock = false, found = 0, moves = 0;

    el.innerHTML = `<div class="panel">
      <div class="scoreboard" id="sb"></div>
      <div class="mem-grid" style="grid-template-columns:repeat(${cols},1fr)">
        ${cards.map((c, i) => `<button class="mem-card" data-i="${i}" aria-label="carta"><span class="mem-face mem-back">?</span>
          <span class="mem-face mem-front ${c.word ? 'word' : ''}">${c.word ? c.em.n : `${c.em.e}${ctx.ageIdx <= 1 ? `<small>${c.em.n}</small>` : ''}`}</span></button>`).join('')}
      </div></div>`;
    const sb = () => $('#sb', el).innerHTML = ctx.players.map((p, i) => `<span style="${ctx.multi && i === ctx.turn ? 'outline:3px solid var(--primary)' : ''}">${avatarHTML(p.avatar, 30)} ${scores[i]} par(es)</span>`).join('') + (!ctx.multi ? `<span>🔄 ${moves} jogadas</span>` : '');
    sb();

    $$('.mem-card', el).forEach(b => b.onclick = () => {
      if (lock || b.classList.contains('flip')) return;
      b.classList.add('flip'); sfx.click(); open.push(b);
      if (open.length < 2) return;
      moves++; lock = true;
      const [a, c] = open.map(x => cards[x.dataset.i]);
      if (a.id === c.id) {
        sfx.good(); found++; scores[ctx.turn]++;
        open.forEach(x => x.classList.add('matched'));
        open = [];
        ctx.timeout(() => share(a.em), 600);
      } else {
        sfx.soft();
        ctx.timeout(() => { open.forEach(x => x.classList.remove('flip')); open = []; lock = false; ctx.nextTurn(); sb(); }, 1000);
      }
      sb();
    });

    function share(em) {
      const who = ctx.cur();
      const q = ctx.isSmall ? `${em.n}! Quando você ficou assim?` : `${em.e} ${em.n}! ${ctx.multi ? esc(who.name) + ', conte' : 'Lembre'} uma vez que sentiu ${em.n.toLowerCase()}.`;
      const m = modal(`<div style="font-size:90px">${em.e}</div><h2>${q} ${speakBtn(q)}</h2>
        ${!ctx.isSmall ? `<input class="input" id="shIn" maxlength="100" placeholder="(opcional) Escreva uma palavrinha sobre isso">` : '<p class="muted">Pode falar em voz alta 🗣️</p>'}
        <div class="row"><button class="btn primary" data-ok>Pronto! ➜</button></div>`, { cls: 'center', dismiss: false });
      if (ctx.isSmall) speak(q);
      $('[data-ok]', m).onclick = () => {
        const v = $('#shIn', m)?.value.trim();
        shared.push({ who: who.name, em: em.n, txt: v || '' });
        m.close(); lock = false;
        if (found === pairs) return end();
      };
    }
    function end() {
      let stars = 3;
      if (!ctx.multi) { const extra = moves - pairs; stars = extra <= pairs * 0.75 ? 3 : extra <= pairs * 1.5 ? 2 : 1; }
      const res = ctx.multi ? ctx.players.map((p, i) => `${esc(p.name)}: ${scores[i]} par(es)`).join(' · ') : `${moves} jogadas para ${pairs} pares`;
      ctx.finish({ stars, summary: `${res}<ul>${shared.map(s => `<li>${esc(s.who)} — ${s.em}${s.txt ? ': ' + esc(s.txt) : ''}</li>`).join('')}</ul>`, data: { moves, shared } });
    }
  }
});
