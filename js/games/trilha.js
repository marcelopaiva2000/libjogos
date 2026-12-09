/* 🎲 Trilha da Conversa — jogo de tabuleiro terapêutico (sentir, pensar, fazer) */
Games.register({
  id: 'trilha', title: 'Trilha da Conversa', emoji: '🎲',
  modules: ['social', 'emocoes', 'humor'], ages: ['4-6', '7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '10–20 min',
  desc: 'Role o dado e responda cartas de sentir, pensar e fazer.',
  multiNote: 'paciente e psicólogo(a) jogam a trilha e os dois respondem às cartas onde caírem. O(a) psicólogo(a) também responde — isso cria confiança!',
  intro: ctx => ctx.byAge({
    '4-6': 'Jogue o dado e ande pela trilha! Cada cor tem uma brincadeira: falar do que sente 💗, pensar 💭 ou fazer 🎬.',
    '13-17': 'Trilha de conversa: role o dado e responda às cartas. Pode passar qualquer carta com “prefiro não responder” — sem julgamentos.',
    default: `Role o dado e ande pela trilha. Cada casa tem uma carta: 💗 Sentir, 💭 Pensar, 🎬 Fazer, 🌬️ Calma e ⭐ Bônus. ${ctx.multi ? '' : 'Você vai jogar contra a Lumi!'}`
  }),
  base: 'Jogos de tabuleiro terapêuticos com cartas de sentimentos, pensamentos e ações (tradição da ludoterapia cognitivo-comportamental) favorecem expressão emocional, vínculo e autorrevelação em ambiente de baixa ameaça. A reciprocidade (terapeuta também responde) modela abertura e reduz a assimetria da relação.',
  therapist: {
    goal: 'Facilitar a expressão de sentimentos e pensamentos, levantar temas clínicos relevantes e fortalecer a aliança terapêutica.',
    tips: ['Responda também, com autorrevelação breve e apropriada.', 'Use as respostas como “pontes” para aprofundar temas.', 'Respeite o direito de passar a carta.'],
    questions: ['Qual carta foi mais fácil de responder? E a mais difícil?', 'Teve alguma resposta que te surpreendeu?', 'Que carta você criaria para esse jogo?']
  },
  start(ctx) {
    const el = ctx.el;
    const kids = ctx.ageIdx <= 1;
    const C = {
      sentir: kids
        ? ['O que te deixa muito feliz? 😄', 'Conte uma coisa que te dá medo 😨', 'Quando você ficou orgulhoso(a) de você? 🥹', 'O que te deixa triste? 😢', 'Qual o melhor abraço que você já ganhou? 🤗', 'O que te deixa bravo(a)? 😠', 'Como você se sente no seu aniversário? 🎂', 'Quando você sente vergonha? 😳']
        : ['Algo que te deixou estressado(a) esta semana 😩', 'Uma vez em que você se sentiu incompreendido(a) 😶', 'O que te dá energia quando está pra baixo? 🔋', 'Uma situação em que você sentiu orgulho de si 🥹', 'O que te deixa ansioso(a)? 😰', 'Qual emoção você acha mais difícil de mostrar? 🎭', 'Um momento recente em que você riu muito 😂', 'Do que você sente saudade? 🥺'],
      pensar: kids
        ? ['Se você tivesse um superpoder, qual seria? 🦸', 'O que você faria se um amigo estivesse triste? 🫂', 'O que é ser um bom amigo? 🤝', 'Se você mandasse na escola, o que mudaria? 🏫', 'Qual animal você seria e por quê? 🐾', 'O que te ajuda a se acalmar? 🌬️']
        : ['Que conselho você daria para você de 3 anos atrás? 🕰️', 'Uma regra que você mudaria (escola ou casa) e por quê ⚖️', 'O que significa ser uma pessoa confiável? 🔐', 'Se pudesse aprender qualquer coisa em 1 dia, o que seria? 📚', 'O que você faz quando discorda de um amigo? 💬', 'Como você imagina sua vida daqui a 5 anos? 🔭'],
      fazer: kids
        ? ['Faça uma cara de SURPRESA! 😲', 'Imite um leão bravo… agora um gatinho calmo 🦁🐱', 'Respire como um dragão 3 vezes 🐲', 'Dê um elogio para o outro jogador 💌', 'Mostre com o corpo como é estar cansado 😴', 'Dance por 10 segundos! 💃']
        : ['Dê um elogio sincero ao outro jogador 💌', 'Diga uma música que representa seu humor hoje 🎵', 'Faça 10 polichinelos e note como o coração ficou 💓', 'Faça a mímica de uma emoção para o outro adivinhar 🎭', 'Diga 3 coisas pelas quais é grato(a) hoje 🙏', 'Mostre a postura de alguém confiante por 10 s 🦸'],
      calma: ['Respire fundo 3 vezes, bem devagar 🌬️', 'Aperte as mãos com força… e solte 🍋', 'Feche os olhos e conte 5 sons que ouve 👂', 'Encolha os ombros… e solte 🐢']
    };
    const lumiTips = ['Sabia? Dar nome a uma emoção já ajuda a acalmá-la. 🦉', 'Dica da Lumi: expirar devagar acalma o coração. 🌬️', 'Toda emoção passa, como as nuvens no céu. ☁️', 'Pedir ajuda é coisa de gente corajosa! 🦁', 'Errar faz parte de aprender. 🌱'];
    const T = { sentir: { e: '💗', n: 'Sentir', c: '#ff7eb6' }, pensar: { e: '💭', n: 'Pensar', c: '#4cc9f0' }, fazer: { e: '🎬', n: 'Fazer', c: '#3ddc97' }, calma: { e: '🌬️', n: 'Calma', c: '#b388ff' }, estrela: { e: '⭐', n: 'Bônus', c: '#ffd23f' } };
    const N = 24;
    const pattern = ['sentir', 'pensar', 'fazer', 'sentir', 'calma', 'pensar', 'estrela', 'fazer'];
    const tiles = Array.from({ length: N }, (_, i) => i === 0 ? 'start' : i === N - 1 ? 'end' : pattern[(i - 1) % pattern.length]);
    const players = ctx.multi ? ctx.players : [ctx.players[0], { name: MASCOT.name, avatar: MASCOT.avatar, bot: true }];
    const pos = players.map(() => 0);
    const answered = [];
    let busy = false, winner = null;

    el.innerHTML = `<div class="panel">
      <div class="scoreboard" id="who"></div>
      <div class="board" id="board"></div>
      <div class="row" style="align-items:center"><span class="dice" id="dice">🎲</span><button class="btn primary xl" id="roll">Rolar dado</button></div>
    </div>`;
    const deck = {}; Object.keys(C).forEach(k => deck[k] = shuffle(C[k]));
    let turn = 0;
    const drawCard = k => { if (!deck[k].length) deck[k] = shuffle(C[k]); return deck[k].pop(); };

    function draw() {
      $('#board', el).innerHTML = tiles.map((t, i) => {
        const row = Math.floor(i / 6), col = row % 2 === 0 ? i % 6 : 5 - (i % 6);
        const cls = t === 'start' ? 't-start' : t === 'end' ? 't-end' : 't-' + t;
        const ico = t === 'start' ? '🚩' : t === 'end' ? '🏁' : T[t].e;
        const here = players.map((p, j) => pos[j] === i ? avatarHTML(p.avatar, 30) : '').join('');
        return `<div class="tile ${cls}" style="grid-row:${row + 1};grid-column:${col + 1}"><span class="n">${i + 1}</span>${ico}<span class="tokens">${here}</span></div>`;
      }).join('');
      $('#who', el).innerHTML = players.map((p, j) => `<span style="${j === turn ? 'outline:3px solid var(--primary)' : 'opacity:.6'}">${avatarHTML(p.avatar, 30)} ${esc(p.name)}</span>`).join('');
      const bot = players[turn].bot;
      $('#roll', el).disabled = busy || bot;
      $('#roll', el).textContent = bot ? 'Vez da Lumi…' : `Rolar dado${ctx.multi ? ' — ' + players[turn].name : ''}`;
    }
    function roll() {
      if (busy || winner !== null) return;
      busy = true; draw();
      const d = $('#dice', el); d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll'); sfx.dice();
      const n = 1 + Math.floor(Math.random() * 6);
      ctx.timeout(() => { d.textContent = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][n - 1]; move(n); }, 600);
    }
    function move(n) {
      let left = n;
      const stepIv = ctx.interval(() => {
        if (left <= 0 || pos[turn] >= N - 1) { clearInterval(stepIv); land(); return; }
        pos[turn]++; left--; sfx.click(); draw();
      }, 280);
    }
    function land() {
      const p = players[turn], t = tiles[pos[turn]];
      if (t === 'end') { winner = turn; return end(); }
      if (t === 'estrela') {
        toast(`⭐ Bônus! ${esc(p.name)} avança 2 casas!`); sfx.good();
        return ctx.timeout(() => move(2), 700);
      }
      if (p.bot) {
        const m = modal(`${avatarHTML(MASCOT.avatar, 70, 'float')}<h3>A Lumi caiu em ${T[t].e} ${T[t].n}</h3><p>${pick(lumiTips)}</p><div class="row"><button class="btn primary" data-ok>Legal! ➜</button></div>`, { cls: 'center', dismiss: false });
        $('[data-ok]', m).onclick = () => { m.close(); next(); };
        return;
      }
      const card = drawCard(t);
      const m = modal(`<div class="qcard" style="background:${T[t].c}"><div style="font-size:44px">${T[t].e}</div><small>${T[t].n.toUpperCase()}</small><p>${card}</p></div>
        <p>${avatarHTML(p.avatar, 32)} <b>${esc(p.name)}</b> responde! ${speakBtn(card)}</p>
        <div class="row"><button class="btn" data-skip>Prefiro passar</button><button class="btn primary" data-ok>Respondi! ✅</button></div>`, { cls: 'center', dismiss: false });
      if (ctx.isSmall) speak(card);
      $('[data-ok]', m).onclick = () => { answered.push({ who: p.name, type: T[t].n, card }); sfx.good(); m.close(); next(); };
      $('[data-skip]', m).onclick = () => { m.close(); next(); };
    }
    function next() {
      turn = (turn + 1) % players.length;
      if (ctx.multi) ctx.setTurn(turn);
      busy = false; draw();
      if (players[turn].bot) ctx.timeout(roll, 900);
    }
    function end() {
      draw();
      const w = players[winner];
      ctx.finish({ stars: 3, summary: `🏁 <b>${esc(w.name)}</b> chegou primeiro — mas todo mundo ganhou conversando!<br>Cartas respondidas: <b>${answered.length}</b><ul>${answered.slice(0, 12).map(a => `<li>${esc(a.who)} · ${a.type}: ${a.card}</li>`).join('')}</ul>`, data: answered });
    }
    $('#roll', el).onclick = roll;
    draw();
  }
});
