/* 🔍 Caçador de Pensamentos — identificar distorções cognitivas e gerar pensamentos alternativos */
Games.register({
  id: 'cacador', title: 'Caçador de Pensamentos', titleTeen: 'Hackeando Pensamentos', emoji: '🧠',
  modules: ['ansiedade', 'humor', 'autoestima'], ages: ['7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '6–10 min',
  desc: 'Descubra as armadilhas do pensamento e troque por ideias mais justas.',
  multiNote: 'revezem a vez de responder. Quem não está respondendo explica por que concorda ou não.',
  intro: ctx => ctx.byAge({
    '7-9': 'Alguns pensamentos são “pegajosos”: grudam e fazem a gente se sentir mal. Outros são “ajudantes”. Ajude cada personagem a encontrar o pensamento ajudante!',
    '13-17': 'O cérebro usa atalhos que às vezes distorcem a realidade. Identifique o “bug” em cada pensamento e escolha uma versão mais equilibrada — nem catastrófica, nem positiva demais.',
    default: 'Pensamentos podem cair em armadilhas! Descubra qual armadilha cada personagem caiu e escolha um pensamento mais justo.'
  }),
  base: 'Reestruturação cognitiva da Terapia Cognitivo-Comportamental (Beck): identificação de pensamentos automáticos, reconhecimento de distorções cognitivas (catastrofização, leitura mental, adivinhação, tudo-ou-nada, rotulação, filtro mental, “deveria”, supergeneralização) e construção de pensamentos alternativos equilibrados.',
  therapist: {
    goal: 'Psicoeducar sobre distorções cognitivas e treinar a geração de pensamentos alternativos realistas (não apenas “positivos”).',
    tips: ['Destaque que a alternativa equilibrada não nega o problema.', 'Ao final, peça um pensamento pegajoso real do paciente e “cacem” juntos.', 'Use as “armadilhas” como linguagem compartilhada nas próximas sessões.'],
    questions: ['Qual dessas armadilhas você mais cai?', 'Que evidências temos a favor e contra esse pensamento?', 'O que você diria a um amigo que pensasse isso?']
  },
  start(ctx) {
    const el = ctx.el;
    const T = {
      desastre: { e: '🌋', n: 'Lente do Desastre', d: 'Imagina sempre o pior final possível.' },
      cristal:  { e: '🔮', n: 'Bola de Cristal', d: 'Acha que já sabe o que vai acontecer.' },
      mentes:   { e: '🧙', n: 'Leitor de Mentes', d: 'Acha que sabe o que os outros estão pensando.' },
      tudo:     { e: '⚫', n: 'Tudo-ou-Nada', d: 'Ou é perfeito, ou é um fracasso total.' },
      etiqueta: { e: '🏷️', n: 'Etiquetador', d: 'Coloca um rótulo em si mesmo por causa de um erro.' },
      oculos:   { e: '🕶️', n: 'Óculos Escuros', d: 'Só enxerga o que deu errado e ignora o que deu certo.' },
      sempre:   { e: '🌀', n: 'Sempre-Nunca', d: 'Transforma uma vez em “sempre” ou “nunca”.' },
      deveria:  { e: '📏', n: 'Régua do Deveria', d: 'Cobra regras rígidas de si: “eu tenho que…”.' }
    };
    const items = [
      { who: '🐼', s: 'Vai ter prova amanhã.', t: 'Vou tirar zero e repetir de ano!', k: 'desastre', ok: 'Estou preocupado, mas estudei um pouco e posso revisar hoje.', neg: 'Nem adianta estudar, já era.', pos: 'Vou tirar 10 com certeza, nem preciso estudar.', age: 0 },
      { who: '🦊', s: 'Uma colega passou e não deu oi.', t: 'Ela está com raiva de mim.', k: 'mentes', ok: 'Talvez ela nem tenha me visto. Posso dar oi depois.', neg: 'Ninguém gosta de mim mesmo.', pos: 'Ela me ama, só estava fingindo.', age: 0 },
      { who: '🐸', s: 'Errou um gol no jogo.', t: 'Eu sou um perna-de-pau, nunca acerto nada.', k: 'etiqueta', ok: 'Errei esse gol, mas já fiz outros. Posso treinar.', neg: 'Vou parar de jogar pra sempre.', pos: 'O gol estava errado, não fui eu.', age: 0 },
      { who: '🐯', s: 'Recebeu 9 elogios e 1 crítica no trabalho de arte.', t: 'Meu trabalho ficou horrível.', k: 'oculos', ok: 'Muita gente gostou. A crítica pode me ajudar a melhorar um detalhe.', neg: 'Nunca mais faço arte.', pos: 'Quem criticou não entende nada.', age: 0 },
      { who: '🐨', s: 'Foi convidado(a) para uma festa nova.', t: 'Vai ser horrível, ninguém vai falar comigo.', k: 'cristal', ok: 'Não sei como vai ser. Posso ir e tentar falar com uma pessoa.', neg: 'Melhor ficar em casa sempre.', pos: 'Vou ser a pessoa mais popular da festa.', age: 0 },
      { who: '🐵', s: 'Esqueceu a lição de casa uma vez.', t: 'Eu sempre esqueço tudo!', k: 'sempre', ok: 'Esqueci hoje. Na maioria dos dias eu lembro. Posso usar um lembrete.', neg: 'Minha cabeça não funciona.', pos: 'Lição de casa não importa.', age: 0 },
      { who: '🦁', s: 'Tirou 8 na prova.', t: 'Se não for 10, não vale nada.', k: 'tudo', ok: '8 é uma boa nota. Posso ver o que errei e aprender.', neg: 'Sou um fracasso.', pos: 'Notas não significam nada pra mim.', age: 1 },
      { who: '🐙', s: 'Ficou nervoso(a) para apresentar um trabalho.', t: 'Eu tenho que ser perfeito(a) e não posso ficar nervoso(a).', k: 'deveria', ok: 'Ficar nervoso é normal. Posso apresentar mesmo sentindo isso.', neg: 'Vou travar e todo mundo vai rir.', pos: 'Nervosismo é coisa de gente fraca, eu não sinto isso.', age: 1 },
      { who: '🦄', s: 'Mandou mensagem e o amigo não respondeu em 1 hora.', t: 'Ele não quer mais ser meu amigo.', k: 'mentes', ok: 'Ele pode estar ocupado. Se eu ficar na dúvida, posso perguntar depois.', neg: 'Ninguém quer ser meu amigo.', pos: 'Ele com certeza está preparando uma surpresa pra mim.', age: 1 },
      { who: '🐲', s: 'Não passou na seleção do time.', t: 'Minha vida acabou, nunca vou conseguir nada.', k: 'desastre', ok: 'Estou triste e frustrado(a). Posso treinar e tentar de novo, ou buscar outra coisa que eu goste.', neg: 'Não sirvo pra nada.', pos: 'Não ligo, eu nem queria mesmo.', age: 1 },
      { who: '🤖', s: 'Postou uma foto e teve poucas curtidas.', t: 'Todo mundo me acha feio(a).', k: 'mentes', ok: 'Curtidas dependem de horário e algoritmo. Elas não medem meu valor.', neg: 'Vou apagar todas as minhas fotos.', pos: 'Todo mundo me inveja, por isso não curtiu.', age: 2 },
      { who: '👾', s: 'Teve uma discussão com os pais.', t: 'Eles nunca me entendem, sempre dá errado.', k: 'sempre', ok: 'Hoje foi difícil. Já tivemos conversas boas. Posso tentar falar quando estiver mais calmo(a).', neg: 'Não adianta falar nada com eles.', pos: 'Eu estou sempre certo(a) e eles sempre errados.', age: 2 }
    ];
    const n = ctx.ageIdx === 1 ? 4 : 5;
    const pool = shuffle(items.filter(i => i.age <= ctx.ageIdx - 1 || (ctx.ageIdx === 1 && i.age === 0)));
    const rounds = pool.slice(0, n);
    const simple = ctx.ageIdx === 1;
    let r = 0, score = 0, maxScore = rounds.length * (simple ? 1 : 2);
    const log = [];

    function round() {
      if (r >= rounds.length) return end();
      const it = rounds[r];
      const card = `<div class="say"><span class="say-e">${it.who}</span><p><small class="muted">${it.s}</small><br>💭 “${it.t}”</p>${speakBtn(it.s + ' Pensamento: ' + it.t)}</div>`;
      if (simple) return pickAlt(card, it);
      const opts = shuffle([it.k, ...shuffle(Object.keys(T).filter(k => k !== it.k)).slice(0, 2)]);
      el.innerHTML = `<div class="panel pop-in">${UI.progress(r, rounds.length)}${ctx.turnLabel()}${card}
        <h3>${ctx.isTeen ? 'Qual é o bug desse pensamento?' : 'Em qual armadilha esse pensamento caiu?'}</h3>
        <div class="choices">${opts.map(k => `<button class="choice" data-k="${k}"><span class="ce">${T[k].e}</span><b>${T[k].n}</b> <small class="muted">— ${T[k].d}</small></button>`).join('')}</div>
        <div id="fb"></div></div>`;
      let first = true;
      $$('.choice', el).forEach(b => b.onclick = () => {
        if (b.dataset.k === it.k) {
          b.classList.add('right'); sfx.good(); if (first) score++;
          $$('.choice', el).forEach(x => x.disabled = true);
          $('#fb', el).innerHTML = `<div class="feedback ok">✅ Isso! É a armadilha <b>${T[it.k].n}</b>.</div>`;
          ctx.timeout(() => pickAlt(card, it, first), 1300);
        } else { b.classList.add('wrong'); sfx.oops(); first = false; $('#fb', el).innerHTML = `<div class="feedback tip">🤔 Hmm, olhe de novo o pensamento. Tente outra!</div>`; }
      });
    }
    function pickAlt(card, it, gotFirst = true) {
      const alts = shuffle([{ t: it.ok, k: 'ok' }, { t: it.neg, k: 'neg' }, { t: it.pos, k: 'pos' }]);
      el.innerHTML = `<div class="panel pop-in">${UI.progress(r, rounds.length)}${ctx.turnLabel()}${card}
        <h3>${simple ? 'Qual é o pensamento ajudante? 🦸' : 'Qual pensamento é mais justo e equilibrado?'}</h3>
        <div class="choices">${alts.map(a => `<button class="choice" data-k="${a.k}">💭 ${a.t}</button>`).join('')}</div><div id="fb"></div></div>`;
      let first = true;
      $$('.choice', el).forEach(b => b.onclick = () => {
        const k = b.dataset.k;
        if (k === 'ok') {
          b.classList.add('right'); sfx.good(); if (first) score++;
          $$('.choice', el).forEach(x => x.disabled = true);
          $('#fb', el).innerHTML = `<div class="feedback ok">✅ ${simple ? `Pensamento ajudante! O pegajoso era do tipo <b>${T[it.k].e} ${T[it.k].n}</b>.` : 'Esse reconhece o sentimento e olha para os fatos.'}</div>`;
          log.push({ t: it.t, trap: T[it.k].n, ok: first && gotFirst });
          ctx.timeout(() => { r++; ctx.nextTurn(); round(); }, 1700);
        } else {
          b.classList.add('wrong'); sfx.oops(); first = false;
          $('#fb', el).innerHTML = `<div class="feedback tip">${k === 'neg' ? '😕 Esse ainda é pegajoso — deixa a gente pior.' : '🙃 Esse é positivo demais: ignora o problema. Um pensamento justo olha os fatos.'}</div>`;
        }
      });
    }
    function end() {
      const pct = score / maxScore;
      ctx.finish({ stars: pct >= .85 ? 3 : pct >= .5 ? 2 : 1, summary: `Pontuação: <b>${score}/${maxScore}</b><ul>${log.map(l => `<li>“${l.t}” → ${l.trap}</li>`).join('')}</ul>`, data: log });
    }
    round();
  }
});
