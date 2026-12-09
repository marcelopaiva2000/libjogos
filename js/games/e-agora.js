/* 🦉 E Agora? — assertividade: tartaruga, dragão ou coruja */
Games.register({
  id: 'eagora', title: 'E Agora? Tartaruga, Dragão ou Coruja', titleTeen: 'E Agora? Estilos de Resposta', emoji: '🦉',
  modules: ['social', 'raiva', 'autoestima'], ages: ['7-9', '10-12', '13-17'], modes: ['single', 'multi'], time: '6–10 min',
  desc: 'Escolha como responder: se escondendo, atacando ou com firmeza e gentileza.',
  multiNote: 'depois de escolher, usem o botão 🎭 Encenar: o(a) psicólogo(a) faz o outro personagem e o paciente treina a resposta da coruja em voz alta.',
  intro: ctx => ctx.byAge({
    '13-17': 'Há três jeitos comuns de responder: passivo (engolir), agressivo (atacar) e assertivo (dizer o que pensa respeitando o outro). Escolha a resposta assertiva em cada situação.',
    default: 'Existem 3 jeitos de responder: a 🐢 Tartaruga se esconde, o 🐲 Dragão solta fogo e a 🦉 Coruja fala com firmeza e gentileza. Ajude a encontrar a resposta da Coruja!'
  }),
  base: 'Treinamento de Habilidades Sociais (Del Prette & Del Prette) e treino de assertividade: discriminação entre estilos passivo, agressivo e assertivo, com ensaio comportamental (role-play) e feedback — técnica com boa evidência para ansiedade social, agressividade e baixa autoestima.',
  therapist: {
    goal: 'Ensinar a discriminar estilos de comunicação e ensaiar respostas assertivas para situações reais.',
    tips: ['Use o role-play: ensaio comportamental é o “coração” da técnica.', 'Trabalhe também tom de voz, olhar e postura.', 'Peça uma situação real da semana para encenar no final.'],
    questions: ['Com qual animal você mais se parece no dia a dia?', 'Com quem é mais difícil ser coruja?', 'O que pode acontecer de bom se você responder como coruja?']
  },
  start(ctx) {
    const el = ctx.el;
    const S3 = { t: { e: '🐢', n: ctx.isTeen ? 'Passivo' : 'Tartaruga', d: 'se esconde e engole o que sente' }, d: { e: '🐲', n: ctx.isTeen ? 'Agressivo' : 'Dragão', d: 'ataca e machuca o outro' }, c: { e: '🦉', n: ctx.isTeen ? 'Assertivo' : 'Coruja', d: 'diz o que pensa com respeito' } };
    const bank = ctx.byAge({
      '7-9': [
        { s: 'Um colega pegou sua borracha sem pedir.', o: { t: 'Fico quieto e fico sem borracha.', d: 'Grito: “Ladrão! Devolve agora!”', c: '“Ei, essa borracha é minha. Pode me devolver? Se precisar, é só pedir.”' } },
        { s: 'Te chamaram para brincar de algo que você não gosta.', o: { t: 'Vou brincar mesmo sem querer.', d: '“Que brincadeira chata, vocês são bobos.”', c: '“Não curto muito essa. Que tal brincarmos de pega-pega depois?”' } },
        { s: 'Alguém furou a fila do bebedouro.', o: { t: 'Deixo e vou para o final.', d: 'Empurro a pessoa para trás.', c: '“Eu estava na fila antes. Você pode ir lá pro final, por favor?”' } },
        { s: 'Você não entendeu a explicação da professora.', o: { t: 'Fico com vergonha e não pergunto.', d: '“Essa explicação foi péssima!”', c: '“Professora, pode explicar de novo? Não entendi essa parte.”' } },
        { s: 'Seu amigo quer copiar sua lição.', o: { t: 'Deixo, mesmo sem querer.', d: '“Sai daqui, seu preguiçoso!”', c: '“Copiar não, mas posso te explicar como eu fiz.”' } }
      ],
      '10-12': [
        { s: 'Um colega fica fazendo piada sobre seu cabelo.', o: { t: 'Rio junto pra não parecer chato(a), mas fico mal.', d: 'Faço uma piada muito pior sobre ele.', c: '“Não gosto dessa piada. Para, por favor.”' } },
        { s: 'Seu grupo decidiu tudo do trabalho sem te ouvir.', o: { t: 'Aceito e faço a parte que sobrou.', d: '“Vocês são uns egoístas, faço sozinho então!”', c: '“Eu também queria opinar. Posso sugerir uma ideia antes de fecharmos?”' } },
        { s: 'Um amigo pede emprestado seu jogo pela terceira vez e nunca devolve no prazo.', o: { t: 'Empresto de novo para não criar clima.', d: '“Nunca mais te empresto nada, você é folgado.”', c: '“Te empresto se devolver até sexta. Da última vez demorou e eu fiquei sem.”' } },
        { s: 'Te adicionaram num grupo que fala mal de um colega.', o: { t: 'Fico no grupo calado(a).', d: 'Xingo todo mundo do grupo.', c: '“Não curto falar mal dos outros. Vou sair do grupo.”' } },
        { s: 'Você recebeu uma nota que acha injusta.', o: { t: 'Fico chateado(a) mas não falo nada.', d: 'Reclamo alto na frente da sala.', c: 'Procuro o professor depois: “Posso entender a correção dessa questão?”' } }
      ],
      '13-17': [
        { s: 'Seu(sua) amigo(a) insiste para você experimentar algo que você não quer numa festa.', o: { t: 'Aceito pra não ficar de fora.', d: '“Me deixa, você é muito sem noção.”', c: '“Valeu, mas não quero. Bora pegar algo pra beber ali?”' } },
        { s: 'Alguém comenta algo preconceituoso no grupo de amigos.', o: { t: 'Finjo que não li.', d: 'Exponho a pessoa em público com print.', c: '“Esse comentário pegou mal. Isso machuca gente de verdade.”' } },
        { s: 'Seus pais decidem algo sobre você sem te consultar.', o: { t: 'Aceito e fico remoendo no quarto.', d: 'Bato a porta e digo que eles não mandam em mim.', c: '“Queria participar dessa decisão. Podemos conversar sobre isso hoje à noite?”' } },
        { s: 'Um colega de projeto não entrega a parte dele de novo.', o: { t: 'Faço a parte dele em silêncio.', d: 'Xingo ele no grupo da turma.', c: '“Preciso da sua parte até amanhã às 18h. Se tiver dificuldade, me fala que a gente divide.”' } },
        { s: 'Alguém que você gosta pede para ver seu celular o tempo todo.', o: { t: 'Entrego para evitar briga.', d: '“Você é doente, me deixa em paz!”', c: '“Não me sinto bem com isso. Confiança é importante pra mim, quero conversar sobre.”' } }
      ]
    });
    const rounds = shuffle(bank).slice(0, 4);
    let r = 0, firsts = 0;
    const log = [];

    function round() {
      if (r >= rounds.length) return end();
      const sc = rounds[r];
      const keys = shuffle(['t', 'd', 'c']);
      el.innerHTML = `<div class="panel pop-in">${UI.progress(r, rounds.length)}${ctx.turnLabel()}
        <div class="situation">${sc.s} ${speakBtn(sc.s)}</div>
        <h3>Qual é a resposta da ${S3.c.e} ${S3.c.n}?</h3>
        <div class="choices">${keys.map(k => `<button class="choice" data-k="${k}">💬 ${sc.o[k]}</button>`).join('')}</div>
        <div id="fb"></div></div>`;
      let first = true;
      $$('.choice', el).forEach(b => b.onclick = () => {
        const k = b.dataset.k;
        if (k === 'c') {
          b.classList.add('right'); sfx.good(); if (first) firsts++;
          $$('.choice', el).forEach(x => { x.disabled = true; if (x.dataset.k !== 'c') x.insertAdjacentHTML('afterbegin', `<b>${S3[x.dataset.k].e} </b>`); });
          b.insertAdjacentHTML('afterbegin', `<b>${S3.c.e} </b>`);
          $('#fb', el).innerHTML = `<div class="feedback ok">✅ ${S3.c.e} ${S3.c.n}: ${S3.c.d}. Você fala o que sente <b>e</b> respeita o outro.</div>
            <div class="row">${ctx.multi ? '<button class="btn" id="act">🎭 Encenar</button>' : ''}<button class="btn primary" id="nx">Próxima ➜</button></div>`;
          log.push({ s: sc.s, first });
          if (ctx.multi) $('#act', el).onclick = () => {
            const m = modal(`<h2>🎭 Hora de encenar!</h2><p><b>${esc(ctx.players[1].name)}</b> faz o outro personagem da situação.</p><p><b>${esc(ctx.players[0].name)}</b> responde como ${S3.c.e}, com <b>voz firme</b>, <b>olhando nos olhos</b> e <b>postura de herói</b>.</p><p class="muted">Depois troquem: e se fosse a tartaruga? E o dragão? Como o outro se sentiu?</p><div class="row"><button class="btn primary" data-ok>Encenamos! ✅</button></div>`, { cls: 'center' });
            $('[data-ok]', m).onclick = () => { sfx.good(); m.close(); };
          };
          $('#nx', el).onclick = () => { r++; ctx.nextTurn(); round(); };
        } else {
          b.classList.add('wrong'); sfx.oops(); first = false;
          $('#fb', el).innerHTML = `<div class="feedback tip">${S3[k].e} Essa é a resposta do(a) <b>${S3[k].n}</b>: ${S3[k].d}. Tente outra!</div>`;
        }
      });
    }
    function end() {
      ctx.finish({ stars: firsts >= 4 ? 3 : firsts >= 2 ? 2 : 1, summary: `Encontrou a resposta assertiva de primeira em <b>${firsts} de ${rounds.length}</b> situações.<ul>${log.map(l => `<li>${l.s} ${l.first ? '✅' : '🔁'}</li>`).join('')}</ul>`, data: log });
    }
    round();
  }
});
