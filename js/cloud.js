/* ===========================================================
   Cloud: contas (psicólogo / paciente), progresso na nuvem e sessões online
   Estrutura no banco:
     users/{uid}            { role:'psi'|'paciente', name, avatar, psiUid?, username?, session? }
     psis/{psi}/patients/{p}{ name, username, pin, age, createdAt }
     progress/{p}           perfil completo (xp, histórico, medalhas...)
     rooms/{psi}            { patientUid, active, view, fx, inputs/*, guest }
   =========================================================== */
const PATIENT_DOMAIN = 'paciente.ilhadasemocoes.app';
const arrOf = v => Array.isArray(v) ? v.filter(x => x != null) : (v && typeof v === 'object') ? Object.values(v) : [];

function normProfile(id, v) {
  const p = Object.assign(newProfile('', '7-9', { ...MASCOT.avatar }), v || {});
  p.id = id;
  ['badges', 'history', 'moods', 'garden'].forEach(k => p[k] = arrOf(p[k]));
  p.plays = p.plays || {}; p.stars = p.stars || {};
  p.avatar = p.avatar || { ...MASCOT.avatar }; p.avatar.a = p.avatar.a || '';
  p.history.forEach(h => { h.notes = h.notes || ''; h.summary = h.summary || ''; });
  if (p.heroCard) { p.heroCard.powers = arrOf(p.heroCard.powers); p.heroCard.gifts = arrOf(p.heroCard.gifts); }
  return p;
}
const cleanJSON = v => JSON.parse(JSON.stringify(v));

const Cloud = {
  ready: false, uid: null, role: null, me: null,
  patients: {},          // índice do psicólogo
  invite: null,          // paciente: convite de sessão online
  room: null,            // psicólogo: sessão online aberta { puid, guestOnline }
  guest: null,           // paciente: dentro da sessão online
  _subs: [], _progSubs: {}, _progReady: {}, _saveT: {}, _lastSent: {}, _dirty: {},

  get enabled() { return !!Backend.api; },
  get db() { return Backend.api.db; },
  get auth() { return Backend.api.auth; },

  async init() {
    let be = null;
    try { be = await Backend.init(); } catch (e) { console.warn('Backend indisponível', e); }
    if (!be) { this.ready = true; return; }
    await new Promise(res => {
      let first = true;
      be.auth.onChange(async uid => {
        if (this._signingUp) return;
        await this.onAuth(uid);
        if (first) { first = false; this.ready = true; res(); } else render();
        this._authWaiters.splice(0).forEach(f => f());
      });
    });
  },

  unsubAll() {
    this._subs.forEach(f => f()); this._subs = [];
    Object.values(this._progSubs).forEach(f => f()); this._progSubs = {}; this._progReady = {};
  },

  _authWaiters: [],
  /* espera o perfil (papel, progresso) carregar depois de um login */
  waitAuth() { return new Promise(r => { this._authWaiters.push(r); setTimeout(r, 10000); }); },
  async onAuth(uid) {
    this.unsubAll();
    if (this.room) { this.room = null; Mirror.stopHost(); }
    this.uid = uid; this.role = null; this.me = null; this.patients = {}; this.invite = null; this.guest = null;
    S = LOCAL_S;
    if (!uid) return;
    let me = null;
    try { me = await this.db.get('users/' + uid); } catch (e) { console.warn(e); }
    if (!me || !me.role) { this.me = null; this.role = 'semperfil'; return; }
    this.me = me; this.role = me.role;
    S = { ...defaultState(), settings: LOCAL_S.settings, profiles: [], current: null };
    if (this.role === 'psi') {
      S.mode = 'multi';
      S.therapist = { name: me.name || 'Psicólogo(a)', avatar: me.avatar || { e: '🦉', c: '#2ec4b6', a: '🎓' } };
      await new Promise(res => {
        let first = true;
        setTimeout(res, 6000);
        this._subs.push(this.db.on(`psis/${uid}/patients`, idx => {
          this.patients = idx || {};
          Object.keys(this._progSubs).forEach(pid => { if (!this.patients[pid]) { this._progSubs[pid](); delete this._progSubs[pid]; S.profiles = S.profiles.filter(p => p.id !== pid); } });
          const ready = Object.keys(this.patients).map(pid => this.watchProgress(pid));
          if (first) { first = false; Promise.race([Promise.all(ready), new Promise(r => setTimeout(r, 4000))]).then(res); } else if (/^#\/(consultorio|paciente)/.test(location.hash)) render();
        }));
      });
      // retoma uma sessão online que estava aberta (ex.: página recarregada)
      try { const r = await this.db.get('rooms/' + uid); if (r && r.active && this.patients[r.patientUid]) await this.startRoom(r.patientUid); } catch (e) {}
    } else if (this.role === 'paciente') {
      S.mode = 'single';
      S.current = uid;
      await Promise.race([this.watchProgress(uid), new Promise(r => setTimeout(r, 5000))]);
      if (!curProfile()) S.profiles.push(normProfile(uid, { name: me.name, age: '7-9' }));
      try {
        const psi = await this.db.get('users/' + me.psiUid);
        if (psi) S.therapist = { name: psi.name || 'Psicólogo(a)', avatar: psi.avatar || S.therapist.avatar };
      } catch (e) {}
      this._subs.push(this.db.on(`users/${uid}/session`, sess => {
        const was = this.invite && this.invite.active;
        this.invite = sess && sess.active ? sess : null;
        const route = location.hash.replace(/^#\/?/, '').split('/')[0];
        if (route === 'sessao' && (!this.invite || (!was && !this.guest))) render();   // terminou, ou o convite chegou depois de recarregar
        else if (['home', ''].includes(route)) render();
        else if (this.invite && !was && route !== 'sessao') inviteModal();
      }));
    }
  },

  watchProgress(pid) {
    if (this._progSubs[pid]) return this._progReady[pid];
    let done; this._progReady[pid] = new Promise(r => done = r);
    this._progSubs[pid] = this.db.on('progress/' + pid, v => {
      setTimeout(done);
      const json = JSON.stringify(v);
      if (this._dirty[pid] || json === this._lastSent[pid]) return;   // ignora eco da própria gravação
      const fresh = normProfile(pid, v || { name: (this.patients[pid] || {}).name || '?', age: (this.patients[pid] || {}).age || '7-9' });
      const cur = S.profiles.find(p => p.id === pid);
      if (cur) Object.keys(fresh).forEach(k => cur[k] = fresh[k]);
      else S.profiles.push(fresh);
    });
    return this._progReady[pid];
  },

  /* grava o perfil (com pequeno atraso para juntar alterações) */
  save(p) {
    if (!p || !this.role) return;
    if (this.role === 'psi') this.db.update('users/' + this.uid, { name: S.therapist.name, avatar: S.therapist.avatar }).catch(e => console.warn(e));
    const pid = p.id;
    this._dirty[pid] = true;
    clearTimeout(this._saveT[pid]);
    this._saveT[pid] = setTimeout(async () => {
      const data = cleanJSON(p);
      this._lastSent[pid] = JSON.stringify(data);
      this._dirty[pid] = false;
      try {
        await this.db.set('progress/' + pid, data);
        if (this.role === 'psi' && this.patients[pid]) await this.db.update(`psis/${this.uid}/patients/${pid}`, { name: p.name, age: p.age });
      } catch (e) { toast('⚠️ ' + authError(e)); }
    }, 500);
  },

  /* ---------- contas ---------- */
  async signUpPsi(name, email, pass) {
    this._signingUp = true;
    try {
      const uid = await this.auth.signUp(email, pass);
      await this.db.set('users/' + uid, { role: 'psi', name, avatar: { e: '🦉', c: '#2ec4b6', a: '🎓' }, createdAt: Date.now() });
      this._signingUp = false;
      await this.onAuth(uid);
    } finally { this._signingUp = false; }
  },
  async signInPsi(email, pass) { const w = this.waitAuth(); await this.auth.signIn(email.trim(), pass); await w; },
  async signInPatient(username, pin) { const w = this.waitAuth(); await this.auth.signIn(`${username.trim().toLowerCase()}@${PATIENT_DOMAIN}`, String(pin).trim()); await w; },
  async signOut() { if (this.room) await this.endRoom(); if (this.guest) this.leaveRoom(); await this.auth.signOut(); },

  async createPatient({ name, age, username, pin, avatar }) {
    const puid = await this.auth.createOther(`${username}@${PATIENT_DOMAIN}`, pin);
    await this.db.set('users/' + puid, { role: 'paciente', psiUid: this.uid, name, username, createdAt: Date.now() });
    const prof = newProfile(name, age, avatar); prof.id = puid;
    await this.db.set('progress/' + puid, cleanJSON(prof));
    await this.db.set(`psis/${this.uid}/patients/${puid}`, { name, username, pin, age, createdAt: Date.now() });
    return puid;
  },
  async removePatient(puid) {
    await this.db.remove(`psis/${this.uid}/patients/${puid}`);
    await this.db.remove('progress/' + puid);
    await this.db.remove('users/' + puid);
  },

  /* ---------- sessão online: lado do psicólogo (anfitrião) ---------- */
  async startRoom(puid) {
    if (this.room) await this.endRoom();
    const base = 'rooms/' + this.uid;
    await this.db.set(base, { patientUid: puid, active: true, startedAt: Date.now() });
    await this.db.update('users/' + puid, { session: { active: true, psiUid: this.uid, ts: Date.now() } });
    this.room = { puid, guestOnline: false, subs: [] };
    S.current = puid; S.mode = 'multi';
    this.room.subs.push(this.db.on(base + '/guest', g => {
      const was = this.room && this.room.guestOnline;
      if (!this.room) return;
      this.room.guestOnline = !!(g && g.online);
      if (was !== this.room.guestOnline) {
        toast(this.room.guestOnline ? '🟢 Paciente conectado(a)!' : '⚪ Paciente saiu da sessão');
        if (location.hash.startsWith('#/sala')) render();
      }
    }));
    this.room.subs.push(this.db.onChild(base + '/inputs', (k, ev) => {
      this.db.remove(`${base}/inputs/${k}`);
      Mirror.applyInput(ev);
    }));
  },
  async endRoom() {
    if (!this.room) return;
    const { puid } = this.room;
    this.room.subs.forEach(f => f());
    Mirror.stopHost();
    this.room = null;
    try {
      await this.db.remove('rooms/' + this.uid);
      await this.db.update('users/' + puid, { session: null });
    } catch (e) { console.warn(e); }
  },
  roomPath() { return 'rooms/' + this.uid; },

  /* ---------- sessão online: lado do paciente (convidado) ---------- */
  joinRoom(onRoom) {
    if (!this.invite) return false;
    const psi = this.invite.psiUid;
    this.leaveRoom();
    const base = 'rooms/' + psi;
    this.guest = { psi, base, unsub: null };
    this.db.set(base + '/guest', { online: true, ts: Date.now() }).catch(e => console.warn(e));
    this.db.onDisconnectRemove(base + '/guest');
    this.guest.unsub = this.db.on(base, room => onRoom(room));
    return true;
  },
  leaveRoom() {
    if (!this.guest) return;
    this.guest.unsub && this.guest.unsub();
    this.db.remove(this.guest.base + '/guest').catch(() => {});
    this.guest = null;
  },
  sendInput(ev) {
    if (!this.guest) return;
    this.db.push(this.guest.base + '/inputs', { ...ev, ts: Date.now() }).catch(e => console.warn(e));
  }
};

/* ===========================================================
   Mirror: o jogo roda no aparelho do psicólogo e a tela é espelhada
   no aparelho do paciente; os toques do paciente voltam para o anfitrião.
   =========================================================== */
const Mirror = {
  obs: null, timer: null, last: '', mid: 0, fxN: 0,

  startHost() {
    this.stopHost(true);
    const base = Cloud.roomPath();
    FX_HOOK.fn = ev => { this.fxN++; Cloud.db.set(base + '/fx', { ...ev, n: this.fxN, ts: Date.now() }).catch(() => {}); };
    this.obs = new MutationObserver(muts => {
      if (muts.every(m => m.type === 'attributes' && m.attributeName === 'data-mid')) return;
      if (!this.timer) this.timer = setTimeout(() => this.publish(), 180);
    });
    this.obs.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    document.addEventListener('input', this.reflect, true);
    this.publish();
  },
  stopHost(silent) {
    if (this.obs) { this.obs.disconnect(); this.obs = null; }
    clearTimeout(this.timer); this.timer = null;
    document.removeEventListener('input', this.reflect, true);
    FX_HOOK.fn = null;
    if (!silent && Cloud.room) { this.last = ''; Cloud.db.update(Cloud.roomPath(), { view: null }).catch(() => {}); }
  },
  /* valor digitado vira atributo, para aparecer no HTML espelhado */
  reflect(e) {
    const t = e.target;
    if (t.matches && t.matches('input, textarea') && !t.closest('.drawer')) {
      if (t.tagName === 'TEXTAREA') t.textContent = t.value; else t.setAttribute('value', t.value);
    }
  },
  roots() { return [app, ...$$('.modal-wrap')]; },
  tag(root) {
    if (!root.dataset.mid) root.dataset.mid = (++this.mid).toString(36);
    root.querySelectorAll('*').forEach(e => { if (!e.dataset.mid) e.dataset.mid = (++this.mid).toString(36); });
  },
  publish() {
    this.timer = null;
    if (!Cloud.room) return;
    const rs = this.roots(); rs.forEach(r => this.tag(r));
    const ctx = activeCtx;
    const t = $('#toast');
    const view = {
      roots: [app.innerHTML, ...rs.slice(1).map(r => r.outerHTML)],
      body: document.body.className,
      toast: t.classList.contains('show') ? t.innerHTML : '',
      turn: ctx ? ctx.turn : 0,
      style: ctx ? duoOf(ctx.game.id).style : 'papeis',
      psiName: S.therapist.name
    };
    const json = JSON.stringify(view);
    if (json === this.last) return;
    this.last = json;
    Cloud.db.update(Cloud.roomPath(), { view }).catch(e => console.warn(e));
  },
  guestBlocked(view) { return view && view.turn !== 0 && view.style !== 'juntos'; },
  applyInput(ev) {
    if (!ev || !ev.mid) return;
    const el = document.querySelector(`[data-mid="${ev.mid}"]`);
    if (!el || el.closest('[data-psi-only]')) return;
    if (ev.t === 'click') {
      const ctx = activeCtx;
      if (ctx && ctx.multi && ctx.turn !== 0 && duoOf(ctx.game.id).style !== 'juntos') return;
      el.click();
    } else if (ev.t === 'input') {
      el.value = ev.v; this.reflect({ target: el });
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (ev.t === 'key') {
      el.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true }));
    }
  }
};

/* Convite para o paciente entrar na sessão online */
function inviteModal() {
  if ($('.invite-modal') || !Cloud.invite) return;
  Cloud._invitedTs = Cloud.invite.ts;
  const t = S.therapist;
  const m = modal(`
    <div class="invite-modal">
      <div class="duo-av big">${avatarHTML(t.avatar, 80, 'float')}${avatarHTML(curProfile() ? curProfile().avatar : MASCOT.avatar, 80, 'float')}</div>
      <h2>${esc(t.name)} começou a sessão com você!</h2>
      <p>Vamos jogar juntos, cada um no seu aparelho. 🎮</p>
      <div class="row"><button class="btn" data-x>Agora não</button><button class="btn primary xl" data-ok>Entrar ▶</button></div>
    </div>`, { cls: 'center' });
  sfx.good();
  $('[data-x]', m).onclick = m.close;
  $('[data-ok]', m).onclick = () => { m.close(); go('#/sessao'); };
}
