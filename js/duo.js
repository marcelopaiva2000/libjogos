/* ===========================================================
   Modo dupla: como cada jogo funciona com paciente + psicólogo
   style: 'turnos'  → alternam a vez (a faixa colorida mostra de quem é)
          'papeis'  → cada um tem um papel diferente em momentos diferentes
          'juntos'  → fazem ao mesmo tempo, sem vez
   =========================================================== */
const DUO_STYLES = {
  turnos: { e: '🔄', n: 'Por turnos', d: 'Cada um joga na sua vez. A faixa colorida no topo mostra de quem é a vez.' },
  papeis: { e: '🎭', n: 'Cada um com seu papel', d: 'O paciente joga; o psicólogo entra em momentos específicos (a faixa avisa).' },
  juntos: { e: '🤝', n: 'Juntos', d: 'Façam ao mesmo tempo. Não existe vez.' }
};

const DUO = {
  balao:        { style: 'juntos', paciente: 'Responde à escala antes e depois e respira seguindo o balão.', psi: 'Respira junto, com a mão na barriga, contando em voz alta. No fim, pergunta onde a calma apareceu no corpo.' },
  sentidos:     { style: 'turnos', paciente: 'Na sua vez, encontra e diz (ou escreve) uma pista do sentido pedido.', psi: 'Na sua vez, encontra uma pista também, descrevendo detalhes (cor, textura, som) para servir de exemplo.' },
  termometro:   { style: 'turnos', paciente: 'Mostra primeiro o tamanho da raiva na situação. Depois escolhe os sinais do corpo e a estratégia.', psi: 'Na sua vez, mostra o seu termômetro para a mesma situação. Depois comentem as diferenças.' },
  semaforo:     { style: 'papeis', paciente: 'Faz todas as escolhas: para, pensa nas opções e escolhe a melhor.', psi: 'Não escolhe pelo paciente. No amarelo, pergunta: “e o que aconteceria depois?”.' },
  monstro:      { style: 'turnos', paciente: 'Na sua vez, entrega uma preocupação ao Nhac e decide se dá para fazer algo.', psi: 'Na sua vez, entrega uma preocupação simples sua (modelando) e ajuda a pensar no “passinho”.' },
  cacador:      { style: 'turnos', paciente: 'Na sua vez, encontra a armadilha do pensamento e escolhe a ideia mais justa.', psi: 'Na sua vez, responde em voz alta explicando o raciocínio. Na vez do paciente, pergunta: “que provas temos?”.' },
  memoria:      { style: 'turnos', paciente: 'Vira duas cartas. Achou o par? Conta quando sentiu essa emoção e joga de novo. Errou, passa a vez.', psi: 'Mesma regra. Ao achar um par, conta um exemplo simples seu (autorrevelação breve).' },
  mochila:      { style: 'turnos', paciente: 'Escolhe as pedras da mochila e, na sua vez, a ferramenta para uma delas.', psi: 'Na sua vez, escolhe a ferramenta para uma pedra do paciente, explicando em voz alta. Discutam se concordam.' },
  bolhas:       { style: 'juntos', paciente: 'Estoura as bolhas devagar. Na bolha dourada, respira.', psi: 'Estoura junto e conduz as respirações das bolhas douradas, sem pressa.' },
  gelatina:     { style: 'juntos', paciente: 'Aperta e solta cada parte do corpo seguindo a tela.', psi: 'Faz junto, como um espelho, exagerando as caretas e lendo as instruções com voz calma.' },
  superpoderes: { style: 'papeis', paciente: 'Escolhe 3 superpoderes e conta quando usou cada um.', psi: 'No final, na sua vez, dá de presente 2 forças que enxerga no paciente e explica por quê.' },
  trilha:       { style: 'turnos', paciente: 'Na sua vez, rola o dado e responde à carta da casa onde parou.', psi: 'Na sua vez, rola o dado e também responde às cartas, de forma breve e verdadeira.' },
  ninja:        { style: 'turnos', paciente: 'Joga a 1ª rodada: toca nas frutas e segura o dedo nas bombas.', psi: 'Joga a 2ª rodada. No fim, comparem em que momento o “freio” falhou.' },
  eagora:       { style: 'turnos', paciente: 'Na sua vez, encontra a resposta da Coruja (firme e gentil).', psi: 'Na sua vez, responde também. Depois use 🎭 Encenar fazendo o papel do outro personagem.' },
  jardim:       { style: 'turnos', paciente: 'Na sua vez, planta uma coisa boa no seu jardim.', psi: 'Na sua vez, compartilha uma coisa boa sua (ela não entra no jardim do paciente).' }
};
function duoOf(id) { return DUO[id] || { style: 'turnos', paciente: 'Joga na sua vez.', psi: 'Joga na sua vez e conversa sobre as respostas.' }; }
