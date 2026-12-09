# Configurar contas e sessões online (Firebase)

O site é estático (GitHub Pages). As contas de psicólogo e paciente e a sessão online usam o **Firebase**, serviço gratuito do Google. O plano gratuito Spark atende com folga um consultório. Leva uns 10 minutos.

> Quer testar antes de configurar? Abra o site com `?demo=1` no fim do endereço, por exemplo `https://marcelopaiva2000.github.io/libjogos/?demo=1`.
> O modo demonstração simula as contas **só naquele navegador**:
> - entre como psicólogo numa aba;
> - entre como paciente em outra aba.
>
> Para sair do modo demonstração, use `?demo=0`.

## 1. Criar o projeto
1. Acesse https://console.firebase.google.com e clique em **Adicionar projeto**, por exemplo `ilha-das-emocoes`.
2. O Google Analytics pode ficar desativado.

## 2. Registrar o app Web
1. Na página do projeto, clique no ícone **`</>` (Web)**.
2. Dê um apelido e **não** marque Hosting.
3. Copie o objeto `firebaseConfig` exibido e cole em [`js/firebase-config.js`](../js/firebase-config.js), no lugar do `null`:

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "ilha-das-emocoes.firebaseapp.com",
  databaseURL: "https://ilha-das-emocoes-default-rtdb.firebaseio.com",
  projectId: "ilha-das-emocoes",
  appId: "1:...:web:..."
};
```

A `databaseURL` só aparece depois do passo 4. Se ela não estiver no objeto, volte em **Configurações do projeto → Seus apps** e copie de novo.

Essas chaves podem ficar públicas no GitHub. A proteção dos dados vem das regras do passo 5.

## 3. Ativar o login
1. Vá em **Authentication → Começar → Método de login**.
2. Ative **E-mail/senha** (só a primeira opção).
3. Em **Authentication → Configurações → Domínios autorizados**, adicione `marcelopaiva2000.github.io`.

## 4. Criar o banco de dados
1. Vá em **Realtime Database → Criar banco de dados**.
2. Escolha o local (por exemplo `us-central1`) e comece no **modo bloqueado**.

## 5. Colar as regras de segurança
1. Em **Realtime Database → Regras**, apague o conteúdo.
2. Cole o arquivo [`database.rules.json`](../database.rules.json) e clique em **Publicar**.

As regras garantem que:
- cada psicólogo vê **apenas os próprios pacientes**;
- cada paciente vê **apenas o próprio progresso**;
- só o paciente convidado entra na sessão online do seu psicólogo.

## 6. Publicar
Faça commit do `js/firebase-config.js` e envie ao GitHub. Pronto: na tela inicial, **Sou psicólogo(a)** e **Sou paciente** passam a funcionar.

---

## Como usar no dia a dia

### Psicólogo
1. **Sou psicólogo(a) → Criar conta**, com nome, e-mail e senha.
2. No **Consultório**, clique em **Novo paciente**. O app sugere um usuário e um PIN de 6 números.
3. Entregue o acesso ao paciente ou aos responsáveis pelo botão **Enviar acesso**, que copia o texto.
4. Na página do paciente estão o histórico, as anotações e a exportação em CSV/JSON. Há duas formas de jogar:
   - **👥 No mesmo aparelho**: presencial, os dois na mesma tela. A faixa colorida no topo do jogo mostra de quem é a vez.
   - **📡 Sessão online**: cada um no seu aparelho. Você escolhe o jogo na sala, o jogo roda no seu aparelho e a tela do paciente acompanha em tempo real. Quando for a sua vez, a tela do paciente pede para observar. Use a chamada de vídeo/áudio de sempre para conversar.

### Paciente
1. **Sou paciente** e entrar com o usuário e o PIN.
2. Em casa, joga sozinho(a). O progresso vai para o histórico que o psicólogo acompanha.
3. Quando o psicólogo abre uma sessão online, aparece um convite **Entrar ▶**.

## Perguntas frequentes
- **O paciente esqueceu o PIN.** O psicólogo vê o PIN na página do paciente (botão 👁 Ver).
- **Quero remover um paciente.** Use **Remover** na página dele. O histórico e o acesso são apagados.
- **Privacidade.**
  - Os dados ficam no Firebase do **seu** projeto. Ninguém mais tem acesso.
  - Não colete nomes completos nem dados sensíveis desnecessários. Um apelido basta.
  - Siga a LGPD e o Código de Ética do CFP, com consentimento dos responsáveis.
- **Limites do plano gratuito.** São 100 conexões simultâneas e 10 GB de transferência por mês no Realtime Database, suficiente para centenas de sessões.
