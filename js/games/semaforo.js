/* 🚦 Semáforo: Pare, Pense, Aja — resolução de problemas e autocontrole */
Games.register({
  id: 'semaforo', title: 'Semáforo Pare-Pense-Aja', emoji: '🚦',
  modules: ['raiva', 'social', 'foco'], ages: ['4-6', '7-9', '10-12'], modes: ['single', 'multi'], time: '5–7 min',
  desc: 'Vermelho para parar, amarelo para pensar, verde para agir.',
  multiNote: 'o paciente decide e o(a) psicólogo(a) pode perguntar “e o que aconteceria depois?” antes do verde.',
  intro: ctx => ctx.byAge({
    '4-6': 'Quando algo difícil acontece, a gente faz igual ao semáforo: vermelho PARA, amarelo PENSA, verde FAZ!',
    default: 'Em cada problema, siga o semáforo: 🔴 PARE e respire, 🟡 PENSE nas opções e no que cada uma causa, 🟢 AJA com a melhor escolha.'
  }),
  base: 'Treino de resolução de problemas interpessoais (Spivack & Shure — “I Can Problem Solve”) e autoinstrução (Meichenbaum): parar, gerar alternativas, antecipar consequências e escolher. Recurso visual do semáforo é amplamente usado para autocontrole de impulsividade e agressividade.',
  therapist: {
    goal: 'Desenvolver a sequência parar → pensar em alternativas → avaliar consequências → agir, reduzindo respostas impulsivas.',
    tips: ['No amarelo, peça para o paciente imaginar a cena acontecendo.', 'Generalize: crie com ele(a) um semáforo para uma situação real da semana.', 'Reforce o esforço de parar, não só a resposta “certa”.'],
    questions: ['Qual cor do semáforo é mais difícil para você?', 'O que te ajuda a apertar o “vermelho” na vida real?', 'Teve alguma opção que você escolheria antes, mas mudou de ideia?']
  },
  start(ctx) {
    const el = ctx.el;
    const bank = ctx.byAge({
      '4-6': [
        { s: 'Seu amigo pegou o lápis que você ia usar ✏️', o: [{ t: 'Puxar o lápis da mão dele', c: 'Ele pode ficar bravo e vocês brigam.', b: 0 }, { t: 'Pedir: “posso usar depois?”', c: 'Vocês combinam e dividem!', b: 1 }, { t: 'Chorar e jogar tudo no chão', c: 'Ninguém entende o que você quer.', b: 0 }] },
        { s: 'Você queria ser o primeiro da fila 🚶', o: [{ t: 'Empurrar quem está na frente', c: 'Alguém pode se machucar.', b: 0 }, { t: 'Esperar e pedir para ser primeiro amanhã', c: 'A professora fica orgulhosa e você ganha a vez amanhã.', b: 1 }, { t: 'Sair da fila emburrado', c: 'Você perde a atividade legal.', b: 0 }] },
        { s: 'Sua torre de blocos caiu 🧱', o: [{ t: 'Chutar os blocos', c: 'Os blocos se espalham e alguém pode tropeçar.', b: 0 }, { t: 'Respirar e montar de novo', c: 'A torre pode ficar ainda mais alta!', b: 1 }, { t: 'Desistir de brincar', c: 'A diversão acaba cedo.', b: 0 }] }
      ],
      '7-9': [
        { s: 'Um colega furou a fila do lanche 🍎', o: [{ t: 'Empurrar ele para fora da fila', c: 'Pode virar briga e os dois vão para a coordenação.', b: 0 }, { t: 'Dizer com firmeza: “ei, a fila começa lá atrás”', c: 'Ele pode voltar pro lugar e você mostrou o que pensa sem brigar.', b: 1 }, { t: 'Ficar quieto e reclamar o dia todo', c: 'O incômodo continua dentro de você.', b: 0 }] },
        { s: 'Você tirou uma nota baixa na prova 📝', o: [{ t: 'Rasgar a prova e esconder', c: 'O problema continua e pode ficar maior.', b: 0 }, { t: 'Contar para alguém e pensar em como estudar diferente', c: 'Você recebe ajuda e tem um plano.', b: 1 }, { t: 'Dizer que é burro e desistir', c: 'Esse pensamento não é verdade e te faz sentir pior.', b: 0 }] },
        { s: 'Seu time perdeu e um colega te culpou ⚽', o: [{ t: 'Xingar ele de volta', c: 'A briga cresce e todos ficam chateados.', b: 0 }, { t: 'Dizer: “todo mundo errou um pouco, bora treinar”', c: 'O clima melhora e o time fica unido.', b: 1 }, { t: 'Sair do time para sempre', c: 'Você perde algo que gosta.', b: 0 }] },
        { s: 'Seu irmão mudou o canal da TV 📺', o: [{ t: 'Arrancar o controle dele', c: 'Vira briga e ninguém assiste nada.', b: 0 }, { t: 'Propor dividir o tempo: “30 minutos cada?”', c: 'Os dois assistem o que querem.', b: 1 }, { t: 'Gritar até alguém vir', c: 'Todo mundo fica estressado.', b: 0 }] }
      ],
      '10-12': [
        { s: 'Te deixaram de fora do grupo do trabalho 📚', o: [{ t: 'Mandar mensagem xingando o grupo', c: 'As pessoas se afastam ainda mais.', b: 0 }, { t: 'Falar com o professor ou perguntar a um colega se dá pra entrar', c: 'Você resolve o problema e mostra iniciativa.', b: 1 }, { t: 'Fingir que não liga e não fazer o trabalho', c: 'A nota baixa vem e a mágoa continua.', b: 0 }] },
        { s: 'Alguém comentou algo maldoso no seu post 📱', o: [{ t: 'Responder com outro comentário maldoso', c: 'A discussão viraliza e fica pior.', b: 0 }, { t: 'Não responder na hora, apagar/bloquear e contar para alguém de confiança', c: 'Você se protege e não entra no jogo.', b: 1 }, { t: 'Ficar relendo o comentário a noite toda', c: 'Você se sente cada vez pior.', b: 0 }] },
        { s: 'Seu amigo contou um segredo seu 🤫', o: [{ t: 'Contar um segredo dele em vingança', c: 'A amizade pode acabar de vez.', b: 0 }, { t: 'Conversar a sós: “fiquei chateado(a) porque…”', c: 'Ele entende o impacto e vocês podem se acertar.', b: 1 }, { t: 'Nunca mais falar com ninguém', c: 'Você fica sozinho(a) e magoado(a).', b: 0 }] },
        { s: 'Perdeu a vez no videogame por causa da internet 🎮', o: [{ t: 'Bater no controle', c: 'O controle quebra e o problema dobra.', b: 0 }, { t: 'Respirar, fazer uma pausa e tentar de novo depois', c: 'Você volta com a cabeça fria e joga melhor.', b: 1 }, { t: 'Descontar em quem está perto', c: 'Alguém que não tem culpa se magoa.', b: 0 }] }
      ]
    });
    const rounds = shuffle(bank).slice(0, ctx.isSmall ? 3 : 4);
    let r = 0, best = 0;
    const log = [];

    function round() {
      if (r >= rounds.length) return end();
      const sc = rounds[r]; const opts = shuffle(sc.o);
      const seen = new Set();
      el.innerHTML = `<div class="panel pop-in">
        ${UI.progress(r, rounds.length)}
        <div class="sema-layout">
          <div class="traffic"><button class="light r on"></button><button class="light y"></button><button class="light g"></button></div>
          <div>
            <div class="situation">${sc.s}</div>
            <div id="phase"></div>
          </div>
        </div></div>`;
      const phase = $('#phase', el);
      const lights = $$('.light', el);
      const setLight = i => lights.forEach((l, j) => l.classList.toggle('on', i === j));

      // VERMELHO
      const red = ctx.isSmall ? 'Vermelho! PARE. Respire fundo comigo.' : '🔴 PARE! Antes de fazer qualquer coisa, respire fundo 3 vezes.';
      phase.innerHTML = `${UI.say(red, '🔴')}<button class="btn" id="breathe">😮‍💨 Respirei!</button>`;
      if (ctx.isSmall) speak(red);
      $('#breathe', el).onclick = () => { sfx.soft(); yellow(); };

      function yellow() {
        setLight(1);
        const t = ctx.isSmall ? 'Amarelo! PENSE. O que pode acontecer? Toque em cada ideia.' : '🟡 PENSE: toque em cada opção para descobrir o que pode acontecer.';
        phase.innerHTML = `${UI.say(t, '🟡')}<div class="choices">${opts.map((o, i) => `<button class="choice" data-i="${i}">${o.t}<div class="cons muted" hidden>➜ ${o.c}</div></button>`).join('')}</div>
          <button class="btn primary" id="toGreen" disabled>Já pensei! 🟢</button>`;
        if (ctx.isSmall) speak(t);
        $$('.choice', phase).forEach(b => b.onclick = () => {
          $('.cons', b).hidden = false; seen.add(b.dataset.i); sfx.click();
          $('#toGreen', el).disabled = seen.size < opts.length;
        });
        $('#toGreen', el).onclick = green;
      }
      function green() {
        setLight(2);
        const t = ctx.isSmall ? 'Verde! Qual é a melhor escolha?' : '🟢 AJA: qual é a melhor escolha?';
        phase.innerHTML = `${UI.say(t, '🟢')}<div class="choices">${opts.map((o, i) => `<button class="choice" data-i="${i}">${o.t}</button>`).join('')}</div><div id="fb"></div>`;
        if (ctx.isSmall) speak(t);
        let tries = 0;
        $$('.choice', phase).forEach(b => b.onclick = () => {
          const o = opts[b.dataset.i]; tries++;
          if (o.b) {
            b.classList.add('right'); sfx.good(); if (tries === 1) best++;
            $('#fb', el).innerHTML = `<div class="feedback ok">✅ Isso! ${o.c}</div>`;
            $$('.choice', phase).forEach(x => x.disabled = true);
            log.push({ s: sc.s, tries });
            ctx.timeout(() => { r++; round(); }, 1800);
          } else {
            b.classList.add('wrong'); sfx.oops();
            $('#fb', el).innerHTML = `<div class="feedback tip">🤔 Lembra do amarelo? ${o.c} Tente outra.</div>`;
          }
        });
      }
    }
    function end() {
      const stars = best === rounds.length ? 3 : best >= rounds.length / 2 ? 2 : 1;
      ctx.finish({ stars, summary: `Acertou de primeira <b>${best} de ${rounds.length}</b> situações.<ul>${log.map(l => `<li>${l.s} — ${l.tries} tentativa(s)</li>`).join('')}</ul>`, data: log });
    }
    round();
  }
});
