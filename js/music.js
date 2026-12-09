/* ===========================================================
   Música de fundo estilo videogame (chiptune calminho)
   Gerada ao vivo com Web Audio: sem arquivos, sem downloads.
   - Crianças: tom maior, mais animadinho.
   - Adolescentes (tema teen): mesma base, mais lenta e "lo-fi".
   - Nos jogos a música abaixa; nos de respiração quase some;
     enquanto a leitura em voz alta fala, ela abaixa mais ainda.
   =========================================================== */
const Music = (() => {
  const midi = m => 440 * Math.pow(2, (m - 69) / 12);
  const MAJ = [0, 4, 7], MIN = [0, 3, 7];
  const PENTA = [0, 2, 4, 7, 9];                 // escala pentatônica de Dó
  const MEL = []; for (let o = 72; o <= 86; o += 12) PENTA.forEach(s => MEL.push(o + s)); // notas da melodia

  const PROG = {
    kids: [[48, MAJ], [45, MIN], [41, MAJ], [43, MAJ]],   // C  Am F  G
    teen: [[45, MIN], [41, MAJ], [48, MAJ], [43, MAJ]]    // Am F  C  G
  };
  const MODE_LEVEL = { menu: 1, game: 0.55, calm: 0.22 };

  let master = null, filter = null, noiseBuf = null;
  let timer = null, playing = false;
  let nextTime = 0, step = 0, melody = [], lastNote = 76, loops = 0;
  let mode = 'menu', ducked = false;

  const vol = () => (S.settings.musicVol ?? 0.35);
  const target = () => vol() * 0.5 * MODE_LEVEL[mode] * (ducked ? 0.35 : 1);
  const teen = () => document.body.classList.contains('teen');
  const bpm = () => teen() ? 74 : 88;

  function setup() {
    const ac = audio(); if (!ac) return null;
    if (!master) {
      master = ac.createGain(); master.gain.value = 0.0001;
      filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 2600;
      master.connect(filter).connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.05, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ac;
  }
  function ramp(v, t = 0.6) {
    const ac = audio(); if (!ac || !master) return;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(Math.max(v, 0.0001), ac.currentTime, t / 3);
  }

  function note(freq, t, dur, type, gain, lp) {
    const ac = audio();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = o.connect(g);
    if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; out = out.connect(f); }
    out.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function hat(t, gain) {
    const ac = audio();
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + 0.05);
  }

  /* Melodia nova a cada 2 voltas: notas do acorde nos tempos fortes, passinhos na escala no resto */
  function compose(prog) {
    melody = [];
    prog.forEach(([root, kind]) => {
      const tones = kind.map(i => root + i);
      for (let s = 0; s < 8; s++) {
        const strong = s % 4 === 0;
        if (Math.random() > (strong ? 0.85 : 0.38)) { melody.push(null); continue; }
        let n;
        if (strong) {
          const opts = MEL.filter(m => tones.some(c => (m - c) % 12 === 0));
          n = opts.reduce((a, b) => Math.abs(b - lastNote) < Math.abs(a - lastNote) ? b : a);
        } else {
          const i = MEL.indexOf(lastNote) >= 0 ? MEL.indexOf(lastNote) : 5;
          n = MEL[Math.max(0, Math.min(MEL.length - 1, i + (Math.random() < 0.5 ? -1 : 1)))];
        }
        melody.push(n); lastNote = n;
      }
    });
  }

  function schedule(t, s) {
    const prog = PROG[teen() ? 'teen' : 'kids'];
    if (s === 0) { if (loops % 2 === 0) compose(prog); loops++; }
    const [root, kind] = prog[Math.floor(s / 8)];
    const e = 60 / bpm() / 2;                      // colcheia
    const pos = s % 8;
    if (pos === 0 || pos === 4) note(midi(root - 12), t, e * 3.5, 'triangle', 0.16);              // baixo
    const arp = [0, 1, 2, 1][pos % 4];
    note(midi(root + 12 + kind[arp]), t, e * 0.9, 'square', 0.028, teen() ? 900 : 1500);         // arpejo
    const m = melody[s];
    if (m) note(midi(m - (teen() ? 12 : 0)), t, (melody[s + 1] ? 1 : 2) * e * 0.95, 'triangle', 0.11); // melodia
    if (pos % 2 === 1) hat(t, teen() ? 0.01 : 0.016);                                             // chimbal
  }

  function tick() {
    const ac = audio(); if (!ac) return;
    while (nextTime < ac.currentTime + 0.25) {
      schedule(nextTime, step);
      nextTime += 60 / bpm() / 2;
      step = (step + 1) % 32;
    }
  }

  return {
    get playing() { return playing; },
    start() {
      if (playing || vol() <= 0 || document.hidden) return;
      const ac = setup(); if (!ac) return;
      if (ac.state === 'suspended') ac.resume();
      playing = true; step = 0; loops = 0; nextTime = ac.currentTime + 0.1;
      timer = setInterval(tick, 90); tick();
      ramp(target(), 1.5);
    },
    stop(fade = 0.5) {
      if (!playing) return;
      playing = false; ramp(0, fade);
      const t = timer; setTimeout(() => { if (!playing) clearInterval(t); }, fade * 1000 + 50);
    },
    setVolume(v) {
      S.settings.musicVol = v;
      if (v <= 0) this.stop(0.2); else if (!playing) this.start(); else ramp(target(), 0.2);
    },
    setMode(m) { if (MODE_LEVEL[m] === undefined || m === mode) return; mode = m; if (playing) ramp(target(), 0.8); },
    duck(on) { if (ducked === on) return; ducked = on; if (playing) ramp(target(), 0.3); }
  };
})();

/* Navegadores só liberam som depois de um toque/tecla: a música começa no primeiro */
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => Music.start(), { passive: true }));
/* Aba escondida (ou celular bloqueado): pausa; ao voltar, retoma */
document.addEventListener('visibilitychange', () => { if (document.hidden) Music.stop(0.2); else Music.start(); });
