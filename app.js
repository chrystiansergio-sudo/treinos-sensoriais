'use strict';
const KEY = 'treinos-sensoriais-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NIVEIS = ['Fácil', 'Médio', 'Difícil'];
const COR_CAT = { 'Atenção': '#38bdf8', 'Reação': '#ff8a1e', 'Controle de impulso': '#f43f5e', 'Memória': '#a78bfa', 'Flexibilidade': '#34d399', 'Raciocínio': '#facc15', 'Linguagem': '#f472b6', 'Movimento': '#4ade80' };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

let db = { alunos: ['Aluno 1'], atual: 'Aluno 1', fav: [], niveis: {}, hist: [], som: true };
try { Object.assign(db, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { console.error(e); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.error(e); } };

const ui = { tab: 'inicio', cat: '', busca: '', periodo: 'semana' };
const meus = () => db.hist.filter(h => h.aluno === db.atual);

/* ---------- telas ---------- */
const star = id => `<button class="star ${db.fav.includes(id) ? 'on' : ''}" data-act="fav" data-v="${id}" aria-label="Favoritar">★</button>`;
const gameTile = id => { const g = GAMES[id]; return `<div class="tile" style="--c:${COR_CAT[g.cat]}">${star(id)}<button class="go" data-act="jogo" data-v="${id}"><em>${g.icon}</em><b>${g.nome}</b><p>${g.desc}</p><small>${g.cat}</small></button></div>`; };
const mins = t => Math.round(t[4].reduce((s, x) => s + x[1], 0) / 60);
const treinoTile = t => `<div class="tile" style="--c:#ff8a1e">${star(t[0])}<button class="go" data-act="treino" data-v="${t[0]}"><em>${GAMES[t[4][0][0]].icon}</em><b>${t[1]}</b><p>${t[3]}</p><small>${t[2]} · ${mins(t)} min · ${t[4].length} jogos</small></button></div>`;
const chips = (items, cur, act) => `<div class="chips">${items.map(([v, t]) => `<button class="chip ${v === cur ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;

function vInicio() {
  const doDia = TREINOS[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % TREINOS.length];
  const feitos = new Set(meus().map(h => h.data));
  const hoje = new Date();
  const semana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((l, i) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - hoje.getDay() + i);
    return `<div class="${feitos.has(day(d)) ? 'done' : ''}"><i>${feitos.has(day(d)) ? '✓' : d.getDate()}</i>${l}</div>`;
  }).join('');
  const favs = db.fav.map(id => GAMES[id] ? gameTile(id) : TREINOS.filter(t => t[0] === id).map(treinoTile).join('')).join('');
  return `<button class="hero" data-act="treino" data-v="${doDia[0]}"><small>TREINO DO DIA</small><b>${doDia[1]}</b>${doDia[3]} ${mins(doDia)} min.<br><span>Começar ▶</span></button>
    <div class="week">${semana}</div>
    ${favs ? `<h2>Seus favoritos</h2><div class="grid">${favs}</div>` : ''}
    <h2>Destaques</h2><div class="grid">${['cores', 'comando', 'escada', 'lados'].map(gameTile).join('')}</div>`;
}

const match = (txt) => txt.toLowerCase().includes(ui.busca.trim().toLowerCase());
function lista() {
  if (ui.tab === 'treinos') {
    const l = TREINOS.filter(t => (!ui.cat || t[2] === ui.cat) && match(t[1] + t[2] + t[3]));
    return l.length ? `<div class="grid">${l.map(treinoTile).join('')}</div>` : '<p class="mut">Nenhum treino encontrado.</p>';
  }
  const l = Object.keys(GAMES).filter(k => (!ui.cat || GAMES[k].cat === ui.cat) && match(GAMES[k].nome + GAMES[k].cat + GAMES[k].desc));
  return l.length ? `<div class="grid">${l.map(gameTile).join('')}</div>` : '<p class="mut">Nenhum jogo encontrado.</p>';
}
function vLista(titulo, cats) {
  return `<h1>${titulo}</h1><input id="busca" placeholder="Pesquisar" value="${esc(ui.busca)}">${chips([['', 'Todos'], ...cats.map(c => [c, c])], ui.cat, 'cat')}<div id="lista">${lista()}</div>`;
}

function vResultados() {
  const h = meus();
  if (!h.length) return `<h1>Resultados</h1><div class="card">${esc(db.atual)} ainda não jogou. Escolha um jogo para começar.</div>`;
  const total = h.reduce((s, x) => s + x.pontos, 0), dias = new Set(h.map(x => x.data)).size;
  const porJogo = {};
  h.forEach(x => (porJogo[x.jogo] = porJogo[x.jogo] || []).push(x));
  return `<h1>Resultados</h1><div class="card"><div class="row"><span>Partidas</span><b>${h.length}</b></div><div class="row"><span>Dias de treino</span><b>${dias}</b></div><div class="row"><span>Pontos</span><b>${total}</b></div></div>
    <div class="card"><b>Últimas partidas</b><div class="bars" style="margin-top:10px">${h.slice(-14).map(x => `<i style="height:${x.pontos / Math.max(1, ...h.slice(-14).map(y => y.pontos)) * 100}%"></i>`).join('')}</div></div>
    ${Object.entries(porJogo).filter(([k]) => GAMES[k]).map(([k, l]) => {
      const reac = l.filter(x => x.reacao);
      const acertos = l.reduce((s, x) => s + x.acertos, 0), erros = l.reduce((s, x) => s + x.erros, 0);
      const prec = acertos + erros ? Math.round(acertos / (acertos + erros) * 100) : 0;
      return `<div class="card"><div class="row"><b>${GAMES[k].icon} ${GAMES[k].nome}</b><span>Recorde ${Math.max(...l.map(x => x.pontos))}</span></div>
        <div class="mut">${l.length} partida(s) · precisão ${prec}%${reac.length ? ` · reação média ${Math.round(reac.reduce((s, x) => s + x.reacao, 0) / reac.length)} ms` : ''}</div><div class="meter"><i style="width:${prec}%"></i></div></div>`;
    }).join('')}`;
}

function vRanking() {
  const limite = ui.periodo === 'semana' ? day(new Date(Date.now() - 6 * 864e5)) : '';
  const r = db.alunos.map(a => ({ a, p: db.hist.filter(h => h.aluno === a && h.data >= limite).reduce((s, h) => s + h.pontos, 0) })).sort((x, y) => y.p - x.p);
  return `<h1>Ranking</h1>${chips([['semana', 'Últimos 7 dias'], ['tudo', 'Geral']], ui.periodo, 'periodo')}
    <div class="card">${r.map((x, i) => `<div class="row"><span>${['🥇', '🥈', '🥉'][i] || i + 1 + 'º'} ${esc(x.a)}</span><b>${x.p} pts</b></div>`).join('')}</div>
    <p class="mut">O ranking compara os alunos cadastrados neste aparelho.</p>`;
}

function vAlunos() {
  return `<h1>Quem vai treinar?</h1><div class="card">${db.alunos.map((a, i) => `<div class="row"><button class="chip ${a === db.atual ? 'on' : ''}" data-act="usar" data-v="${i}">${esc(a)}</button>${db.alunos.length > 1 ? `<button class="mut" data-act="remover" data-v="${i}">remover</button>` : ''}</div>`).join('')}</div>
    <form id="novo"><input name="nome" placeholder="Nome do novo aluno" maxlength="30" required autocomplete="off"><button class="btn full">Adicionar aluno</button></form>
    <button class="btn ghost full" data-act="som">Som e voz: ${db.som ? 'ligados' : 'desligados'}</button>`;
}

const TABS = { inicio: ['🏠', 'Início'], treinos: ['📋', 'Treinos'], jogos: ['🎮', 'Jogos'], resultados: ['📈', 'Resultados'], ranking: ['🏆', 'Ranking'] };
function render() {
  $('#top').innerHTML = `<img src="icon-192.png" alt=""><div><b>Treinos <span>Sensoriais</span></b><small>corpo e mente em jogo</small></div><button class="who" data-act="tab" data-v="alunos">👤 ${esc(db.atual)}</button>`;
  $('#view').innerHTML = {
    inicio: vInicio, resultados: vResultados, ranking: vRanking, alunos: vAlunos,
    treinos: () => vLista('Treinos', [...new Set(TREINOS.map(t => t[2]))]),
    jogos: () => vLista('Jogos', [...new Set(Object.values(GAMES).map(g => g.cat))])
  }[ui.tab]();
  $('#nav').innerHTML = Object.entries(TABS).map(([k, [i, t]]) => `<button class="${k === ui.tab ? 'on' : ''}" data-act="tab" data-v="${k}"><em>${i}</em>${t}</button>`).join('');
}

/* ---------- motor de jogo ---------- */
let audio, session = null;
function beep(freq = 880, dur = .08) {
  if (!db.som) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; g.gain.value = .12; o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* sem áudio neste aparelho */ }
}
function say(text) {
  if (!db.som || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'pt-BR'; u.rate = 1.2; speechSynthesis.speak(u);
}

const play = () => $('#play');
const show = html => { play().innerHTML = `<div id="stage"><div class="panel">${html}</div></div>`; };
function stop() {
  if (session && session.timer) clearInterval(session.timer);
  if (session) session.timer = null;
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function close() { stop(); session = null; play().hidden = true; document.body.style.overflow = ''; render(); }

// fila: [[jogo, segundos], ...]
function open(queue, nome) {
  session = { queue, nome, i: 0, timer: null };
  play().hidden = false; document.body.style.overflow = 'hidden';
  intro();
}
function intro() {
  stop();
  const [id, secs] = session.queue[session.i], g = GAMES[id], lv = db.niveis[id] ?? 1;
  session.secs = secs;
  show(`${session.queue.length > 1 ? `<p class="mut" style="text-align:center">${session.nome} · jogo ${session.i + 1} de ${session.queue.length}</p>` : ''}
    <h1>${g.icon} ${g.nome}</h1><ol>${g.how.map(x => `<li>${x}</li>`).join('')}</ol>
    <b>Dificuldade</b><div class="seg">${NIVEIS.map((n, i) => `<button class="chip ${i === lv ? 'on' : ''}" data-play="nivel" data-v="${i}">${n}</button>`).join('')}</div>
    <b>Tempo</b><div class="seg">${[30, 60, 90, 120].map(s => `<button class="chip ${s === secs ? 'on' : ''}" data-play="tempo" data-v="${s}">${s}s</button>`).join('')}</div>
    <button class="btn full" data-play="start">Começar</button><button class="btn ghost full" data-play="sair">Voltar</button>`);
}
function countdown() {
  beep(440);
  let n = 3;
  const tick = () => show(`<p class="mut" style="text-align:center">prepare-se</p><div class="count" style="text-align:center">${n}</div>`);
  tick();
  session.timer = setInterval(() => {
    if (--n > 0) { tick(); beep(440); } else { stop(); beep(880, .2); run(); }
  }, 900);
}
function run() {
  const [id] = session.queue[session.i], lv = db.niveis[id] ?? 1;
  play().innerHTML = `<div class="hud"><span id="tempo"></span><span id="pontos">0</span><button data-play="pause" aria-label="Pausar">❚❚</button></div><div id="stage"></div>`;
  const s = session;
  Object.assign(s, { time: 0, timers: [], hits: 0, misses: 0, points: 0, reac: [], paused: false });
  const stage = $('#stage');
  const flash = c => { stage.classList.remove('good', 'bad'); void stage.offsetWidth; stage.classList.add(c); };
  const hud = () => {
    const left = Math.max(0, Math.ceil(s.secs - s.time / 1000));
    $('#tempo').textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('#pontos').textContent = s.points + ' pts';
  };
  const api = {
    now: () => s.time,
    after: (ms, fn) => s.timers.push({ at: s.time + ms, fn }),
    hit: (peso = 1) => { if (!peso) return; s.hits++; s.points += 10 * peso; flash('good'); beep(990, .05); hud(); },
    miss: () => { s.misses++; s.points = Math.max(0, s.points - 5); flash('bad'); beep(220, .15); hud(); },
    react: ms => s.reac.push(ms), beep, say
  };
  let last = performance.now();
  s.timer = setInterval(() => {
    const t = performance.now(), delta = Math.min(t - last, 250); last = t;
    if (s.paused) return;
    s.time += delta;
    if (s.time >= s.secs * 1000) return finish();
    const due = s.timers.filter(x => x.at <= s.time).sort((a, b) => a.at - b.at);
    s.timers = s.timers.filter(x => x.at > s.time);
    due.forEach(x => x.fn());
    hud();
  }, 40);
  hud();
  GAMES[id].run(stage, lv, api);
}
function finish() {
  const s = session, [id] = s.queue[s.i];
  stop(); beep(660, .3);
  const reac = s.reac.length ? Math.round(s.reac.reduce((a, b) => a + b, 0) / s.reac.length) : 0;
  db.hist.push({ aluno: db.atual, jogo: id, data: day(), pontos: s.points, acertos: s.hits, erros: s.misses, reacao: reac, nivel: db.niveis[id] ?? 1 });
  db.hist = db.hist.slice(-2000); save();
  const prox = s.i + 1 < s.queue.length;
  show(`<h1>Muito bem! 🎉</h1><div class="card">${id === 'comando' ? '<div class="row"><span>Deslocamentos concluídos</span><b>✓</b></div>' : `
    <div class="row"><span>Pontos</span><b>${s.points}</b></div><div class="row"><span>Acertos</span><b>${s.hits}</b></div><div class="row"><span>Erros</span><b>${s.misses}</b></div>
    ${reac ? `<div class="row"><span>Reação média</span><b>${reac} ms</b></div>` : ''}`}</div>
    <b>Como foi?</b><div class="seg"><button class="chip" data-play="ajuste" data-v="1">Fácil demais</button><button class="chip" data-play="ajuste" data-v="0">Na medida</button><button class="chip" data-play="ajuste" data-v="-1">Difícil demais</button></div>
    ${prox ? '<button class="btn full" data-play="proximo">Próximo jogo ▶</button>' : '<button class="btn full" data-play="repetir">Jogar de novo</button>'}
    <button class="btn ghost full" data-play="sair">Sair</button>`);
}
function pause() {
  session.paused = true;
  const p = document.createElement('div');
  p.id = 'pausa'; p.style.cssText = 'position:absolute;inset:0;background:#0e0d14;display:flex;z-index:2';
  p.innerHTML = '<div class="panel" style="padding:20px"><h1>Pausa</h1><button class="btn full" data-play="continuar">Continuar</button><button class="btn ghost full" data-play="reiniciar">Reiniciar</button><button class="btn ghost full" data-play="sair">Sair</button></div>';
  play().appendChild(p);
}

const PLAY = {
  nivel: v => { db.niveis[session.queue[session.i][0]] = +v; save(); intro(); },
  tempo: v => { session.queue[session.i] = [session.queue[session.i][0], +v]; intro(); },
  start: () => countdown(),
  pause: () => pause(),
  continuar: () => { session.paused = false; $('#pausa').remove(); },
  reiniciar: () => intro(),
  sair: () => close(),
  ajuste: (v, el) => {
    const id = session.queue[session.i][0];
    session.base = session.base || {};
    const base = session.base[session.i] ?? (session.base[session.i] = db.niveis[id] ?? 1);
    db.niveis[id] = Math.min(2, Math.max(0, base + +v)); save();
    el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el));
  },
  proximo: () => { session.i++; intro(); },
  repetir: () => { session.base = null; intro(); }
};

/* ---------- eventos ---------- */
const ACT = {
  tab: v => { ui.tab = v; ui.cat = ''; ui.busca = ''; window.scrollTo(0, 0); },
  cat: v => ui.cat = v,
  periodo: v => ui.periodo = v,
  fav: v => { db.fav = db.fav.includes(v) ? db.fav.filter(x => x !== v) : [...db.fav, v]; save(); },
  usar: v => { db.atual = db.alunos[+v]; save(); ui.tab = 'inicio'; },
  remover: v => {
    const nome = db.alunos[+v];
    if (!confirm(`Remover ${nome} e todos os resultados? Não dá para desfazer.`)) return;
    db.alunos.splice(+v, 1); db.hist = db.hist.filter(h => h.aluno !== nome);
    if (db.atual === nome) db.atual = db.alunos[0]; save();
  },
  som: () => { db.som = !db.som; save(); }
};
document.addEventListener('click', e => {
  const p = e.target.closest('[data-play]');
  if (p && session) return PLAY[p.dataset.play](p.dataset.v, p);
  const el = e.target.closest('[data-act]'); if (!el) return;
  const { act, v } = el.dataset;
  if (act === 'jogo') return open([[v, 60]], GAMES[v].nome);
  if (act === 'treino') { const t = TREINOS.find(x => x[0] === v); return open(t[4].map(x => [...x]), t[1]); }
  ACT[act](v); render();
});
document.addEventListener('input', e => { if (e.target.id === 'busca') { ui.busca = e.target.value; $('#lista').innerHTML = lista(); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  const nome = new FormData(e.target).get('nome').trim();
  if (!nome) return;
  if (!db.alunos.includes(nome)) db.alunos.push(nome);
  db.atual = nome; save(); ui.tab = 'inicio'; render();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && session && session.timer && session.paused === false && $('#tempo')) pause(); });

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
