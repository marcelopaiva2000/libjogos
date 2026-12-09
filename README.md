# 🏝️ Ilha das Emoções

Biblioteca de **jogos psicoterapêuticos** para crianças e adolescentes, para usar sozinho(a) ou **em dupla com o(a) psicólogo(a)**.

> Recurso de apoio clínico. Não substitui avaliação nem acompanhamento psicológico.

## ✨ O que tem

- **15 jogos** em **8 módulos (ilhas)**: Conhecer as Emoções 🎭, Ansiedade e Medo 🌊, Raiva 🌋, Estresse 🎒, Tristeza e Humor 🌦️, Autoestima ⭐, Habilidades Sociais 🤝 e Foco e Atenção 🎯.
- **4 faixas etárias**, cada uma com conteúdo, linguagem e ritmo próprios:
  - 🧸 Pequenos (4–6): poucas palavras, botões grandes e **leitura em voz alta**.
  - 🧭 Exploradores (7–9).
  - 🗺️ Aventureiros (10–12).
  - 🎧 Teens (13–17): **visual escuro e mais maduro**, títulos e textos reflexivos.
- **Contas** (via Firebase, gratuito):
  - o **psicólogo** cria a conta dele e cadastra os pacientes;
  - cada **paciente** entra com **usuário + PIN** e joga em casa;
  - o histórico chega para o psicólogo.
- **Duas formas de jogar em dupla**:
  - 👥 **No mesmo aparelho** (presencial): uma faixa grande no topo do jogo mostra **de quem é a vez** e o que cada um faz.
  - 📡 **Sessão online** (cada um no seu aparelho): o psicólogo escolhe o jogo, a tela do paciente acompanha em tempo real e os toques do paciente voltam para o jogo. Na vez do psicólogo, o paciente vê “observe”.
- **Papéis claros em cada jogo**: antes de começar, um quadro mostra o que o paciente faz e o que o psicólogo faz. Cada jogo funciona de um de três jeitos:
  - 🔄 **por turnos**;
  - 🎭 **cada um com seu papel**;
  - 🤝 **juntos**.
- **Painel do psicólogo** 📋 em cada jogo: objetivo, base técnica, dicas de condução, perguntas e anotações que vão para o histórico.
- **Gamificação**:
  - Avatar personalizável (personagem, cor e acessório).
  - XP, níveis (de Semente a Lenda da Ilha), estrelas por jogo e 14 medalhas.
  - Sequência de dias 🔥, check-in diário do “clima interno” 🌤️.
  - Jardim da gratidão e cartão de herói que ficam salvos.
- **Área do psicólogo** 🩺:
  - Histórico por paciente: data, jogo, modo, estrelas, humor depois, resumo e anotações.
  - Linha do humor.
  - Exportação em **CSV/JSON**.
  - Guia técnico de todos os jogos.

## 🎮 Jogos

| Jogo | Módulos | Idades | Técnica |
|---|---|---|---|
| 🎈 Balão da Calma | Ansiedade, Estresse, Raiva | 4–17 | Respiração diafragmática (flor/vela, 4-6, quadrada, 4-7-8) |
| 🔍 Detetive dos 5 Sentidos | Ansiedade, Estresse | 4–17 | Grounding 5-4-3-2-1 |
| 🌡️ Termômetro da Raiva | Raiva, Emoções | 4–17 | Escala de intensidade, sinais do corpo, estratégias |
| 🚦 Semáforo Pare-Pense-Aja | Raiva, Social, Foco | 4–12 | Resolução de problemas e autoinstrução |
| 👾 Monstro Come-Preocupação | Ansiedade, Estresse | 4–12 | Externalização e separação entre controlável e não controlável |
| 🧠 Caçador de Pensamentos | Ansiedade, Humor, Autoestima | 7–17 | Reestruturação cognitiva (distorções) |
| 🎭 Memória das Emoções | Emoções, Social | 4–17 | Alfabetização emocional |
| 🎒 Mochila Pesada | Estresse, Ansiedade | 7–17 | Coping (Lazarus & Folkman) |
| 🫧 Bolhas da Calma | Estresse, Ansiedade | 4–12 | Desaceleração sensório-motora e respiração |
| 🍮 Corpo de Gelatina | Estresse, Raiva, Ansiedade | 4–17 | Relaxamento muscular progressivo |
| 🦸 Meus Superpoderes | Autoestima, Humor | 4–17 | Forças de caráter (VIA) |
| 🎲 Trilha da Conversa | Social, Emoções, Humor | 4–17 | Tabuleiro terapêutico (sentir, pensar e fazer) |
| 🥷 Ninja da Atenção | Foco, Raiva | 4–17 | Go/No-Go (controle inibitório) |
| 🦉 E Agora? | Social, Raiva, Autoestima | 7–17 | Assertividade e role-play (THS) |
| 🌻 Jardim da Gratidão | Humor, Autoestima | 4–17 | Gratidão e ativação comportamental |

Detalhes e referências: [docs/BASES-TECNICAS.md](docs/BASES-TECNICAS.md).

## 🔐 Contas e sessão online

Siga [docs/SETUP-FIREBASE.md](docs/SETUP-FIREBASE.md): crie o projeto Firebase, cole a configuração em `js/firebase-config.js` e as regras de `database.rules.json`.

- Sem configuração, o site funciona em **modo sem conta**: os dados ficam no navegador e a dupla joga no mesmo aparelho.
- Para testar as contas sem Firebase, acesse com `?demo=1` (simulação em duas abas do mesmo navegador).

## 🚀 Como publicar (GitHub Pages)

O site é estático: HTML, CSS e JavaScript puros, sem build.

1. No GitHub, abra **Settings → Pages**.
2. Em **Source**, escolha **Deploy from a branch**, depois a branch `main` e a pasta `/ (root)`.
3. Em alguns minutos o site fica em `https://marcelopaiva2000.github.io/libjogos/`.

Para rodar localmente:

```bash
python -m http.server 8080
# abra http://localhost:8080
```

## 🧩 Como adicionar um jogo

Crie `js/games/meu-jogo.js` e adicione o `<script>` em `index.html`:

```js
Games.register({
  id: 'meu-jogo', title: 'Meu Jogo', emoji: '🐞',
  modules: ['ansiedade'], ages: ['7-9', '10-12'], modes: ['single', 'multi'], time: '5 min',
  desc: 'Descrição curta.', intro: 'Texto de abertura (lido em voz alta para os pequenos).',
  base: 'Fundamentação técnica.',
  therapist: { goal: '...', tips: ['...'], questions: ['...'] },
  start(ctx) {
    // ctx.el, ctx.age, ctx.isSmall, ctx.isTeen, ctx.multi, ctx.players, ctx.nextTurn(), ctx.timeout(), ctx.interval()
    ctx.finish({ stars: 3, summary: 'Resumo para o histórico' });
  }
});
```

## 🔒 Privacidade

- **Modo sem conta**: os dados ficam no `localStorage` do navegador.
- **Com contas**: os dados ficam no Firebase do seu projeto, protegidos pelas regras de `database.rules.json`. Cada psicólogo só vê os próprios pacientes, e cada paciente só vê o próprio progresso.
- Não há rastreamento.
