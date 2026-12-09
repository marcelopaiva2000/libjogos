/* ===========================================================
   Configuração do Firebase (contas e sessões online)

   1. Crie um projeto em https://console.firebase.google.com
   2. Adicione um app Web e cole abaixo o objeto "firebaseConfig".
   3. Siga o passo a passo em docs/SETUP-FIREBASE.md

   Enquanto ficar como null, o site funciona sem contas (modo local).
   Para testar contas sem Firebase, abra o site com ?demo=1 no endereço.
   Essas chaves são públicas por natureza: a segurança vem das regras
   do banco (database.rules.json), não de esconder este arquivo.
   =========================================================== */
window.FIREBASE_CONFIG = null;

/* Exemplo:
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "seu-projeto.firebaseapp.com",
  databaseURL: "https://seu-projeto-default-rtdb.firebaseio.com",
  projectId: "seu-projeto",
  appId: "1:123:web:abc"
};
*/
