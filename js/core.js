/* ===========================================================
   Núcleo: armazenamento, gamificação, áudio, voz e componentes de UI
   =========================================================== */

/* ---------- Armazenamento local (fica só neste dispositivo) ---------- */
const STORE_KEY = 'ilha-emocoes.v1';
function defaultState() {
  return {
    profiles: [],
    current: null,
    mode: 'single',
    therapist: { name: 'Psicólogo(a)', avatar: { e: '🦉', c: '#2ec4b6', a: '🎓' } },
    settings: { sfxVol: 0.8, musicVol: 0.35, voiceVol: 1 }
  };
}
let S = (() => {
  try { return Object.assign(defaultState(), JSON.parse(localStorage.getItem(STORE_KEY)) || {}); }
  catch (e) { return defaultState(); }
})();
/* volumes (0 a 1); converte os antigos liga/desliga */
(st => {
  if (st.sfxVol == null) st.sfxVol = st.sound === false ? 0 : 0.8;
  if (st.voiceVol == null) st.voiceVol = st.voice === false ? 0 : 1;
  if (st.musicVol == null) st.musicVol = 0.35;
  delete st.sound; delete st.voice;
})(S.settings = S.settings || {});
const LOCAL_S = S;
/* Salva: no modo local grava no navegador; com conta (Cloud), grava o perfil na nuvem */
function persist(p) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(LOCAL_S)); } catch (e) {}
  if (typeof Cloud !== 'undefined' && Cloud.role) Cloud.save(p || curProfile());
}
function curProfile() { return S.profiles.find(p => p.id === S.current) || null; }
function uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
function todayStr(d = new Date()) { return d.toISOString().slice(0, 10); }

function newProfile(name, age, avatar) {
  return {
    id: uid(), name, age, avatar, xp: 0, badges: [], history: [], plays: {}, stars: {},
    moods: [], garden: [], heroCard: null, created: Date.now(), lastDay: null, streak: 0
  };
}

/* ---------- Níveis e XP ---------- */
function levelInfo(xp) {
  let level = 1, need = 100, acc = 0;
  while (xp >= acc + need) { acc += need; level++; need = 100 + (level - 1) * 50; }
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return { level, title, into: xp - acc, need, pct: Math.round(((xp - acc) / need) * 100) };
}

/* ---------- Utilidades ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function ageIndex(age) { return Math.max(0, AGES.findIndex(a => a.id === age)); }

function avatarHTML(av, size = 56, extra = '') {
  av = av || MASCOT.avatar;
  return `<span class="avatar ${extra}" style="--s:${size}px;--c:${av.c}"><span class="av-e">${av.e}</span>${av.a ? `<span class="av-a">${av.a}</span>` : ''}</span>`;
}

/* ---------- Áudio (efeitos sintetizados, sem arquivos) ---------- */
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; }
function tone(freq, dur = 0.15, type = 'sine', vol = 0.15, delay = 0) {
  const sv = S.settings.sfxVol ?? 0.8; if (sv <= 0) return;
  const ac = audio(); if (!ac) return;
  vol *= sv;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  click: () => tone(660, 0.08, 'triangle', 0.08),
  pop:   () => { tone(880, 0.07, 'sine', 0.15); tone(1320, 0.06, 'sine', 0.08, 0.04); },
  good:  () => { tone(523, 0.12, 'triangle'); tone(659, 0.12, 'triangle', 0.15, 0.1); tone(784, 0.2, 'triangle', 0.15, 0.2); },
  soft:  () => tone(392, 0.25, 'sine', 0.1),
  oops:  () => { tone(300, 0.15, 'sawtooth', 0.06); tone(220, 0.2, 'sawtooth', 0.06, 0.12); },
  win:   () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.15, i * 0.12)),
  chomp: () => { tone(140, 0.1, 'square', 0.1); tone(110, 0.12, 'square', 0.1, 0.12); tone(90, 0.12, 'square', 0.1, 0.24); },
  breathIn:  () => tone(330, 1.2, 'sine', 0.05),
  breathOut: () => tone(247, 1.6, 'sine', 0.05),
  dice:  () => { for (let i = 0; i < 6; i++) tone(400 + Math.random() * 400, 0.04, 'square', 0.04, i * 0.06); }
};

/* Gancho para repassar sons/voz/confete ao aparelho do paciente na sessão online */
const FX_HOOK = { fn: null };
Object.keys(sfx).forEach(k => { const f = sfx[k]; sfx[k] = (...a) => { f(...a); if (FX_HOOK.fn) FX_HOOK.fn({ s: k }); }; });

/* ---------- Voz (leitura em voz alta para quem ainda não lê) ---------- */
function speak(text, local) {
  if (FX_HOOK.fn && !local) { FX_HOOK.fn({ say: String(text) }); return; }
  const vv = S.settings.voiceVol ?? 1;
  if (vv <= 0 || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ''));
    u.lang = 'pt-BR'; u.rate = 0.95; u.pitch = 1.1; u.volume = vv;
    u.onstart = () => typeof Music !== 'undefined' && Music.duck(true);
    u.onend = u.onerror = () => typeof Music !== 'undefined' && Music.duck(false);
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('pt'));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function stopSpeak() { try { speechSynthesis.cancel(); } catch (e) {} if (typeof Music !== 'undefined') Music.duck(false); }
function speakBtn(text) { return `<button class="speak" data-speak="${esc(text)}" title="Ouvir" aria-label="Ouvir em voz alta">🔊</button>`; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-speak]');
  if (b) { e.preventDefault(); speak(b.dataset.speak); }
});

/* ---------- Toast, modal, confete ---------- */
function toast(msg, ms = 2200) {
  const t = $('#toast'); t.innerHTML = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms);
}
function modal(html, { cls = '', dismiss = true } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  const close = () => { wrap.classList.remove('open'); setTimeout(() => wrap.remove(), 250); };
  if (dismiss) wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  wrap.close = close;
  return wrap;
}
function confetti(n = 80) {
  if (FX_HOOK.fn) FX_HOOK.fn({ confetti: n });
  const colors = ['#ff7eb6', '#ffd23f', '#3ddc97', '#4cc9f0', '#b388ff', '#ff9f1c'];
  const box = document.createElement('div'); box.className = 'confetti';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = pick(colors);
    p.style.animationDelay = Math.random() * 0.6 + 's';
    p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4000);
}

/* ---------- Componentes reutilizáveis dos jogos ---------- */
const UI = {
  /* Escala de 0 a 10 (tipo SUDS) com rostinhos; para os pequenos usa 5 rostos */
  scale(container, { question, small = false, low = 'Nada', high = 'Muito' }, onPick) {
    const faces = small
      ? [{ v: 0, e: '😌' }, { v: 3, e: '🙂' }, { v: 5, e: '😐' }, { v: 7, e: '😟' }, { v: 10, e: '😫' }]
      : Array.from({ length: 11 }, (_, i) => ({ v: i, e: String(i) }));
    container.innerHTML = `
      <div class="scale-box pop-in">
        <h3>${question} ${speakBtn(question)}</h3>
        <div class="scale ${small ? 'scale-small' : ''}">
          ${faces.map(f => `<button class="scale-btn" data-v="${f.v}" style="--h:${120 - f.v * 12}">${f.e}</button>`).join('')}
        </div>
        <div class="scale-legend"><span>${low}</span><span>${high}</span></div>
      </div>`;
    $$('.scale-btn', container).forEach(b => b.onclick = () => { sfx.click(); onPick(+b.dataset.v); });
  },
  /* Cartão de instrução padrão dentro de um jogo */
  say(text, emoji = '🦉') {
    return `<div class="say"><span class="say-e">${emoji}</span><p>${text}</p>${speakBtn(text)}</div>`;
  },
  progress(cur, total) {
    return `<div class="dots">${Array.from({ length: total }, (_, i) => `<i class="${i < cur ? 'on' : ''} ${i === cur ? 'cur' : ''}"></i>`).join('')}</div>`;
  }
};

/* ---------- Registro de jogos ---------- */
const Games = {
  list: [],
  register(g) { this.list.push(g); },
  get(id) { return this.list.find(g => g.id === id); },
  forAge(age) { return this.list.filter(g => g.ages.includes(age)); },
  title(g, age) { return (age === '13-17' && g.titleTeen) || g.title; }
};
