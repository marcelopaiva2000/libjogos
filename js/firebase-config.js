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
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyA4upG4TD9FNHh4-wP_anKFEUaS9jMPhM8",
  authDomain: "ilha-das-emocoes.firebaseapp.com",
  databaseURL: "https://ilha-das-emocoes-default-rtdb.firebaseio.com",
  projectId: "ilha-das-emocoes",
  storageBucket: "ilha-das-emocoes.firebasestorage.app",
  messagingSenderId: "701884215069",
  appId: "1:701884215069:web:e760a2f585a68b4e653bf4"
};
