/* ===========================================================
   Ilha das Emoções — dados base (faixas, módulos, avatares, conquistas)
   =========================================================== */

const AGES = [
  { id: '4-6',   label: 'Pequenos',     range: '4 a 6 anos',   emoji: '🧸', hint: 'Com áudio e poucas palavras' },
  { id: '7-9',   label: 'Exploradores', range: '7 a 9 anos',   emoji: '🧭', hint: 'Desafios curtos e coloridos' },
  { id: '10-12', label: 'Aventureiros', range: '10 a 12 anos', emoji: '🗺️', hint: 'Missões com mais escolhas' },
  { id: '13-17', label: 'Teens',        range: '13 a 17 anos', emoji: '🎧', hint: 'Visual mais maduro e reflexivo' }
];

const MODULES = [
  { id: 'emocoes',    name: 'Conhecer as Emoções', emoji: '🎭', color: '#ff7eb6', desc: 'Dar nome ao que sente é o primeiro superpoder.' },
  { id: 'ansiedade',  name: 'Ansiedade e Medo',    emoji: '🌊', color: '#4cc9f0', desc: 'Acalmar o corpo e domar as preocupações.' },
  { id: 'raiva',      name: 'Raiva',               emoji: '🌋', color: '#ff5d5d', desc: 'Perceber o vulcão antes da erupção.' },
  { id: 'estresse',   name: 'Estresse',            emoji: '🎒', color: '#ff9f1c', desc: 'Tirar o peso da mochila, uma pedra por vez.' },
  { id: 'humor',      name: 'Tristeza e Humor',    emoji: '🌦️', color: '#7b8cff', desc: 'Cultivar coisas boas mesmo em dias nublados.' },
  { id: 'autoestima', name: 'Autoestima',          emoji: '⭐', color: '#ffd23f', desc: 'Descobrir e valorizar seus superpoderes.' },
  { id: 'social',     name: 'Habilidades Sociais', emoji: '🤝', color: '#3ddc97', desc: 'Conversar, se colocar e fazer amizades.' },
  { id: 'foco',       name: 'Foco e Atenção',      emoji: '🎯', color: '#b388ff', desc: 'Treinar o “freio” e a mira da atenção.' }
];

const AVATAR_CHARS = ['🦊','🐼','🦁','🐸','🐙','🦄','🐲','🤖','👾','🐯','🐨','🐵','🐰','🦖','🐳','🦉','🐧','🐝','🦋','👽','🐶','🐱','🦝','🦈'];
const AVATAR_COLORS = ['#ff7eb6','#ffb347','#ffd23f','#3ddc97','#4cc9f0','#7b8cff','#b388ff','#ff5d5d','#2ec4b6','#f7f7ff','#1f2a44','#8d6e63'];
const AVATAR_ACCS = ['', '👑','🎩','🧢','🕶️','🎧','⭐','🌸','🎀','⚡','🔥','🌈','🪐','🎓'];

const MASCOT = { name: 'Lumi', avatar: { e: '🦉', c: '#ffd23f', a: '🎓' } };

/* Escala de "clima interno" usada nos check-ins */
const MOODS = [
  { v: 1, e: '⛈️', label: 'Tempestade' },
  { v: 2, e: '🌧️', label: 'Chuvoso' },
  { v: 3, e: '⛅', label: 'Nublado' },
  { v: 4, e: '🌤️', label: 'Solzinho' },
  { v: 5, e: '☀️', label: 'Ensolarado' }
];

const LEVEL_TITLES = ['Semente','Broto','Explorador(a)','Aventureiro(a)','Navegador(a)','Guardião(ã)','Sábio(a)','Mestre da Calma','Lenda da Ilha'];

/* Conquistas: check(profile) => boolean */
const BADGES = [
  { id: 'primeiro',  emoji: '🚀', name: 'Primeiro Passo',     desc: 'Completou o primeiro jogo.',                 check: p => p.history.length >= 1 },
  { id: 'cinco',     emoji: '🏅', name: 'Ritmo Bom',          desc: 'Completou 5 jogos.',                         check: p => p.history.length >= 5 },
  { id: 'vinte',     emoji: '🏆', name: 'Campeão(ã) da Ilha', desc: 'Completou 20 jogos.',                        check: p => p.history.length >= 20 },
  { id: 'respira',   emoji: '🎈', name: 'Pulmão de Balão',    desc: 'Fez 3 sessões de respiração.',               check: p => (p.plays.balao || 0) >= 3 },
  { id: 'vulcao',    emoji: '🌋', name: 'Domador de Vulcões', desc: 'Jogou 2 jogos do módulo Raiva.',             check: p => countModule(p, 'raiva') >= 2 },
  { id: 'detetive',  emoji: '🔍', name: 'Detetive da Mente',  desc: 'Caçou pensamentos com 3 estrelas.',          check: p => (p.stars.cacador || 0) >= 3 },
  { id: 'jardineiro',emoji: '🌻', name: 'Jardineiro(a)',      desc: 'Tem 6 flores no Jardim da Gratidão.',        check: p => (p.garden || []).length >= 6 },
  { id: 'heroi',     emoji: '🦸', name: 'Herói Revelado',     desc: 'Criou seu cartão de superpoderes.',          check: p => !!p.heroCard },
  { id: 'dupla',     emoji: '🤝', name: 'Dupla Dinâmica',     desc: 'Jogou 3 vezes no modo com psicólogo(a).',    check: p => p.history.filter(h => h.mode === 'multi').length >= 3 },
  { id: 'explorador',emoji: '🧭', name: 'Explorador(a)',      desc: 'Jogou em 5 módulos diferentes.',             check: p => modulesPlayed(p) >= 5 },
  { id: 'estrelas',  emoji: '🌟', name: 'Chuva de Estrelas',  desc: 'Juntou 25 estrelas.',                        check: p => totalStars(p) >= 25 },
  { id: 'sequencia', emoji: '🔥', name: 'Foguinho',           desc: 'Visitou a ilha 3 dias seguidos.',            check: p => (p.streak || 0) >= 3 },
  { id: 'ninja',     emoji: '🥷', name: 'Mente Ninja',        desc: '3 estrelas no Ninja da Atenção.',            check: p => (p.stars.ninja || 0) >= 3 },
  { id: 'clima',     emoji: '🌈', name: 'Meteorologista',     desc: 'Registrou o clima interno 5 vezes.',         check: p => (p.moods || []).length >= 5 }
];

function countModule(p, mod) {
  return p.history.filter(h => { const g = Games.get(h.game); return g && g.modules.includes(mod); }).length;
}
function modulesPlayed(p) {
  const set = new Set();
  p.history.forEach(h => { const g = Games.get(h.game); if (g) g.modules.forEach(m => set.add(m)); });
  return set.size;
}
function totalStars(p) { return p.history.reduce((s, h) => s + (h.stars || 0), 0); }
