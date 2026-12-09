/* ===========================================================
   Backend: Firebase (produção) ou Demo (simulado no navegador)
   Interface comum:
     auth: onChange(cb) signIn(e,p) signUp(e,p) createOther(e,p) signOut() uid
     db:   get set update remove push on onChild onDisconnectRemove
   =========================================================== */
const Backend = (() => {
  let impl = null;
  const qs = new URLSearchParams(location.search);
  if (qs.has('demo')) localStorage.setItem('ilha-backend', qs.get('demo') === '0' ? '' : 'demo');
  const wantDemo = localStorage.getItem('ilha-backend') === 'demo';
  const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }

  function makeFirebase(cfg) {
    const app = firebase.initializeApp(cfg);
    const auth = app.auth(), db = app.database();
    return {
      kind: 'firebase',
      auth: {
        onChange(cb) { return auth.onAuthStateChanged(u => cb(u ? u.uid : null)); },
        async signIn(e, p) { await auth.signInWithEmailAndPassword(e, p); },
        async signUp(e, p) { const c = await auth.createUserWithEmailAndPassword(e, p); return c.user.uid; },
        async createOther(e, p) {
          // app secundário: cria a conta do paciente sem deslogar o psicólogo
          const sec = firebase.apps.find(a => a.name === 'secundario') || firebase.initializeApp(cfg, 'secundario');
          const c = await sec.auth().createUserWithEmailAndPassword(e, p);
          const uid = c.user.uid; await sec.auth().signOut(); return uid;
        },
        signOut() { return auth.signOut(); },
        get uid() { return auth.currentUser ? auth.currentUser.uid : null; }
      },
      db: {
        async get(p) { return (await db.ref(p).get()).val(); },
        set(p, v) { return db.ref(p).set(v); },
        update(p, v) { return db.ref(p).update(v); },
        remove(p) { return db.ref(p).remove(); },
        push(p, v) { return db.ref(p).push(v); },
        on(p, cb) { const r = db.ref(p); const h = s => cb(s.val()); r.on('value', h, e => console.warn('db.on', p, e.message)); return () => r.off('value', h); },
        onChild(p, cb) { const r = db.ref(p); const h = s => cb(s.key, s.val()); r.on('child_added', h, e => console.warn('db.onChild', p, e.message)); return () => r.off('child_added', h); },
        onDisconnectRemove(p) { db.ref(p).onDisconnect().remove(); }
      }
    };
  }

  /* Demo: um "banco" em localStorage compartilhado entre abas; login por aba (sessionStorage).
     Serve para testar contas e sessão online abrindo duas abas no mesmo navegador. */
  function makeDemo() {
    const KEY = 'ilha-demo-db';
    let tree = {};
    try { tree = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    const listeners = new Set();
    const parts = p => p.split('/').filter(Boolean);
    const getAt = p => parts(p).reduce((o, k) => (o == null ? undefined : o[k]), tree);
    const clone = v => (v === undefined || v === null) ? null : JSON.parse(JSON.stringify(v));
    function setAt(p, v) {
      const ks = parts(p);
      if (!ks.length) { tree = clone(v) || {}; return; }
      let o = tree;
      for (let i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null) o[ks[i]] = {}; o = o[ks[i]]; }
      const last = ks[ks.length - 1];
      if (v === null || v === undefined) delete o[last]; else o[last] = clone(v);
    }
    function fire(l) {
      const v = getAt(l.path);
      if (l.kind === 'value') {
        const s = JSON.stringify(v ?? null);
        if (s !== l.last) { l.last = s; l.cb(clone(v)); }
      } else {
        const keys = v && typeof v === 'object' ? Object.keys(v) : [];
        keys.forEach(k => { if (!l.seen.has(k)) { l.seen.add(k); l.cb(k, clone(v[k])); } });
        [...l.seen].forEach(k => { if (!keys.includes(k)) l.seen.delete(k); });
      }
    }
    const notify = () => [...listeners].forEach(fire);
    function save() { localStorage.setItem(KEY, JSON.stringify(tree)); notify(); }
    window.addEventListener('storage', e => { if (e.key === KEY) { try { tree = JSON.parse(e.newValue) || {}; } catch (x) { tree = {}; } notify(); } });
    const discon = [];
    window.addEventListener('pagehide', () => { if (!discon.length) return; discon.forEach(p => setAt(p, null)); localStorage.setItem(KEY, JSON.stringify(tree)); });
    const ekey = e => e.toLowerCase().replace(/[.#$\[\]\/]/g, '_');
    let n = 0;
    const pid = () => Date.now().toString(36) + (++n).toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 5);
    const err = code => { const e = new Error(code); e.code = code; return e; };
    const authCbs = new Set();
    let uid = sessionStorage.getItem('ilha-demo-uid');
    const setUid = u => { uid = u; u ? sessionStorage.setItem('ilha-demo-uid', u) : sessionStorage.removeItem('ilha-demo-uid'); authCbs.forEach(cb => cb(uid)); };
    const auth = {
      onChange(cb) { authCbs.add(cb); setTimeout(() => cb(uid)); return () => authCbs.delete(cb); },
      async signIn(e, p) { const a = getAt('_auth/' + ekey(e)); if (!a || a.pass !== p) throw err('auth/invalid-credential'); setUid(a.uid); },
      async signUp(e, p) { const u = await auth.createOther(e, p); setUid(u); return u; },
      async createOther(e, p) {
        if (!/^\S+@\S+\.\S+$/.test(e)) throw err('auth/invalid-email');
        if (String(p).length < 6) throw err('auth/weak-password');
        if (getAt('_auth/' + ekey(e))) throw err('auth/email-already-in-use');
        const u = 'u' + pid(); setAt('_auth/' + ekey(e), { uid: u, pass: p }); save(); return u;
      },
      async signOut() { setUid(null); },
      get uid() { return uid; }
    };
    return {
      kind: 'demo', auth,
      db: {
        async get(p) { return clone(getAt(p)); },
        async set(p, v) { setAt(p, v); save(); },
        async update(p, obj) { Object.entries(obj).forEach(([k, v]) => setAt(p + '/' + k, v)); save(); },
        async remove(p) { setAt(p, null); save(); },
        async push(p, v) { const k = pid(); setAt(p + '/' + k, v); save(); return { key: k }; },
        on(p, cb) { const l = { path: p, cb, kind: 'value', last: undefined }; listeners.add(l); setTimeout(() => fire(l)); return () => listeners.delete(l); },
        onChild(p, cb) { const l = { path: p, cb, kind: 'child', seen: new Set() }; listeners.add(l); setTimeout(() => fire(l)); return () => listeners.delete(l); },
        onDisconnectRemove(p) { discon.push(p); }
      }
    };
  }

  async function init() {
    const cfg = window.FIREBASE_CONFIG;
    if (wantDemo) { impl = makeDemo(); return impl; }
    if (cfg && cfg.apiKey) {
      await loadScript(FB + 'firebase-app-compat.js');
      await Promise.all([loadScript(FB + 'firebase-auth-compat.js'), loadScript(FB + 'firebase-database-compat.js')]);
      impl = makeFirebase(cfg);
    }
    return impl;
  }

  return {
    init,
    get api() { return impl; },
    get kind() { return impl ? impl.kind : 'none'; },
    get configured() { return !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey); },
    loadScript
  };
})();

/* Mensagens de erro amigáveis */
function authError(e) {
  const c = (e && e.code) || '';
  const map = {
    'auth/invalid-credential': 'Usuário ou senha/PIN incorretos.',
    'auth/wrong-password': 'Usuário ou senha/PIN incorretos.',
    'auth/user-not-found': 'Usuário ou senha/PIN incorretos.',
    'auth/invalid-login-credentials': 'Usuário ou senha/PIN incorretos.',
    'auth/email-already-in-use': 'Esse e-mail ou usuário já está em uso.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/invalid-email': 'E-mail ou usuário inválido.',
    'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
    'auth/network-request-failed': 'Sem conexão com a internet.',
    'auth/operation-not-allowed': 'Login por e-mail/senha não está ativado no Firebase (veja docs/SETUP-FIREBASE.md).',
    'PERMISSION_DENIED': 'Sem permissão no banco de dados (confira as regras em docs/SETUP-FIREBASE.md).'
  };
  return map[c] || (String(e && e.message || '').includes('PERMISSION_DENIED') ? map.PERMISSION_DENIED : 'Algo deu errado: ' + (e && e.message || e));
}
