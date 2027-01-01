'use strict';
const KEY = 'treinos-sensoriais-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NIVEIS = ['Fácil', 'Médio', 'Difícil'];
const COR_CAT = { 'Atenção': '#2563eb', 'Reação': '#ea580c', 'Controle de impulso': '#e11d48', 'Memória': '#7c3aed', 'Flexibilidade': '#0d9488', 'Raciocínio': '#ca8a04', 'Linguagem': '#db2777', 'Movimento': '#16a34a' };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

let db = { alunos: ['Aluno 1'], atual: 'Aluno 1', fav: [], hist: [], som: true };
try { Object.assign(db, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { console.error(e); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.error(e); } };

const ui = { tab: 'inicio', cat: '', busca: '', periodo: 'semana', jogo: '' };
const meus = () => db.hist.filter(h => h.aluno === db.atual);
function toast(t) {
  const el = $('#toast'); el.textContent = t; el.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2500);
}

/* ---------- enviar para o aluno ---------- */
const baseUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
async function enviar(texto, url) {
  if (navigator.share) {
    try { await navigator.share({ text: texto, url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(texto + (url ? '\n' + url : ''))}`, '_blank', 'noopener');
}
const enviarApp = () => enviar('Seu app de Treinos Sensoriais 🧠💪\nAbra o link e adicione à tela de início para treinar em casa.', baseUrl());
const enviarOpcao = (jogo, i) => enviar(`Seu exercício de hoje: ${GAMES[jogo].nome} - ${opcao(jogo, i).nome} 🧠💪\nToque no link, veja o exemplo e comece.`, `${baseUrl()}#j=${jogo}.${i}`);
const enviarTreino = t => enviar(`Seu treino de hoje: ${t.nome} 🧠💪\nToque no link, veja o exemplo e comece.`, `${baseUrl()}#t=${t.id}`);

/* ---------- telas ---------- */
const star = id => `<button class="star ${db.fav.includes(id) ? 'on' : ''}" data-act="fav" data-v="${id}" aria-label="Favoritar">★</button>`;
const gameCard = id => { const g = GAMES[id]; return `<div class="tile" style="--c:${COR_CAT[g.cat]}">${star(id)}<button class="go" data-act="jogo" data-v="${id}"><em>${g.icon}</em><b>${g.nome}</b><p>${g.desc}</p><span class="pill">10 opções ▶</span></button></div>`; };
const minutos = t => Math.max(1, Math.round(t.partes.reduce((s, [j, i]) => s + opcao(j, i).secs, 0) / 60));
const treinoCard = t => `<div class="tile" style="--c:#1d4ed8">${star(t.id)}<button class="go" data-act="treino" data-v="${t.id}"><em>${t.icon}</em><b>${t.nome}</b><p>${t.partes.map(([j]) => GAMES[j].nome).join(' · ')}</p><span class="pill">${minutos(t)} min ▶</span></button></div>`;
const chips = (items, cur, act) => `<div class="chips">${items.map(([v, t]) => `<button class="chip ${v === cur ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
const fileira = (titulo, cards) => `<h2>${titulo}</h2><div class="rowx">${cards}</div>`;
const favCard = id => GAMES[id] ? gameCard(id) : TREINOS.filter(t => t.id === id).map(treinoCard).join('');

function vInicio() {
  const doDia = TREINOS[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % TREINOS.length];
  const feitos = new Set(meus().map(h => h.data)), hoje = new Date();
  const semana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((l, i) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - hoje.getDay() + i);
    return `<div class="${feitos.has(day(d)) ? 'done' : ''}"><i>${feitos.has(day(d)) ? '✓' : d.getDate()}</i>${l}</div>`;
  }).join('');
  const favs = db.fav.map(favCard).join('');
  return `<button class="banner teal" data-act="tab" data-v="jogos"><b>Atividades sensoriais</b>12 jogos, 120 opções para treinar corpo e mente.<em>🧠</em></button>
    <button class="banner yellow" data-act="treino" data-v="${doDia.id}"><b>Seu treino do dia!</b>${doDia.nome} · ${minutos(doDia)} min<em>🏃</em></button>
    <button class="banner orange" data-act="enviarApp"><b>Enviar para o aluno</b>Mande o app para treinar em casa.<em>📲</em></button>
    <div class="week">${semana}</div>
    ${favs ? fileira('Seus favoritos', favs) : ''}
    ${fileira('Destaques da semana', ['cores', 'comando', 'escada', 'lados', 'radar'].map(gameCard).join(''))}`;
}

const match = t => t.toLowerCase().includes(ui.busca.trim().toLowerCase());
function lista() {
  if (ui.tab === 'treinos') {
    const s = Object.keys(PUBLICOS).filter(p => !ui.cat || p === ui.cat).map(p => {
      const l = TREINOS.filter(t => t.pub === p && match(t.nome + p + t.partes.map(([j]) => GAMES[j].nome).join(' ')));
      return l.length ? fileira(`${p} <small>${l.length} treinos</small>`, l.map(treinoCard).join('')) : '';
    }).join('');
    return s || '<p class="mut">Nenhum treino encontrado.</p>';
  }
  const cats = [...new Set(Object.values(GAMES).map(g => g.cat))];
  const s = cats.filter(c => !ui.cat || c === ui.cat).map(c => {
    const l = Object.keys(GAMES).filter(k => GAMES[k].cat === c && match(GAMES[k].nome + c + OPCOES[k].map(o => o[0]).join(' ')));
    return l.length ? fileira(c, l.map(gameCard).join('')) : '';
  }).join('');
  return s || '<p class="mut">Nenhum jogo encontrado.</p>';
}
function vLista(titulo, cats) {
  return `<h1>${titulo}</h1><input id="busca" placeholder="Pesquisar" value="${esc(ui.busca)}">${chips([['', 'Todos'], ...cats.map(c => [c, c])], ui.cat, 'cat')}<div id="lista">${lista()}</div>`;
}

function vOpcoes() {
  const id = ui.jogo, g = GAMES[id];
  return `<button class="voltar" data-act="tab" data-v="jogos">‹ Voltar</button><h1>${g.icon} ${g.nome}</h1><p class="mut">Escolha 1 das 10 opções. Toque em 📲 para mandar ao aluno.</p>
    ${OPCOES[id].map((_, i) => { const x = opcao(id, i); return `<div class="opcao" style="--c:${COR_CAT[g.cat]}"><button class="go" data-act="opcao" data-v="${id}.${i}">
      <span class="n">${i + 1}</span><span><b>${x.nome}</b><small>${MOVS[x.mov][0]} · ${NIVEIS[x.o.lv]} · ${x.secs}s</small></span></button>
      <button class="send" data-act="enviarOpcao" data-v="${id}.${i}" aria-label="Enviar ao aluno">📲</button></div>`; }).join('')}`;
}

function vResultados() {
  const h = meus();
  if (!h.length) return `<h1>Resultados</h1><div class="card">${esc(db.atual)} ainda não jogou. Escolha um jogo para começar.</div>`;
  const total = h.reduce((s, x) => s + x.pontos, 0), dias = new Set(h.map(x => x.data)).size;
  const porJogo = {};
  h.forEach(x => (porJogo[x.jogo] = porJogo[x.jogo] || []).push(x));
  const ult = h.slice(-14), max = Math.max(1, ...ult.map(y => y.pontos));
  return `<h1>Resultados</h1><div class="card"><div class="row"><span>Partidas</span><b>${h.length}</b></div><div class="row"><span>Dias de treino</span><b>${dias}</b></div><div class="row"><span>Pontos</span><b>${total}</b></div></div>
    <button class="btn full" data-act="resumo">Enviar resultados ao personal</button>
    <div class="card"><b>Últimas partidas</b><div class="bars">${ult.map(x => `<i style="height:${x.pontos / max * 100}%"></i>`).join('')}</div></div>
    ${Object.entries(porJogo).filter(([k]) => GAMES[k]).map(([k, l]) => {
      const reac = l.filter(x => x.reacao), ac = l.reduce((s, x) => s + x.acertos, 0), er = l.reduce((s, x) => s + x.erros, 0), prec = ac + er ? Math.round(ac / (ac + er) * 100) : 0;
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
    <form id="novo"><input name="nome" placeholder="Nome do aluno" maxlength="30" required autocomplete="off"><button class="btn full">Adicionar</button></form>
    <button class="btn ghost full" data-act="som">Som e voz: ${db.som ? 'ligados' : 'desligados'}</button>
    <button class="btn ghost full" data-act="enviarApp">📲 Enviar o app para um aluno</button>`;
}

const TABS = { treinos: ['📋', 'Treino'], jogos: ['🎮', 'Jogos'], inicio: ['🏠', 'Início'], resultados: ['📈', 'Resultados'], ranking: ['🏆', 'Ranking'] };
function render() {
  $('#top').innerHTML = `<button class="avatar" data-act="tab" data-v="alunos" aria-label="Trocar aluno">👤</button><button class="ola" data-act="tab" data-v="alunos">Olá, ${esc(db.atual)}</button><div class="marca"><img src="icon-192.png?v=2" alt=""><span>Treinos<br>Sensoriais</span></div>`;
  $('#view').innerHTML = {
    inicio: vInicio, resultados: vResultados, ranking: vRanking, alunos: vAlunos, opcoes: vOpcoes,
    treinos: () => vLista('Treinos', Object.keys(PUBLICOS)),
    jogos: () => vLista('Jogos', [...new Set(Object.values(GAMES).map(g => g.cat))])
  }[ui.tab]();
  const cur = ui.tab === 'opcoes' ? 'jogos' : ui.tab;
  $('#nav').innerHTML = Object.entries(TABS).map(([k, [i, t]]) => `<button class="${k === cur ? 'on' : ''}" data-act="tab" data-v="${k}"><em>${i}</em>${t}</button>`).join('');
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
  if (!session) return;
  clearInterval(session.timer); clearInterval(session.demo); session.timer = session.demo = null;
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function close() { stop(); session = null; play().hidden = true; document.body.style.overflow = ''; render(); }

// fila: lista de opções (jogo + ajustes)
function open(queue, nome, treino) {
  stop();
  session = { queue, nome, treino, i: 0 };
  play().hidden = false; document.body.style.overflow = 'hidden';
  intro();
}
const openOpcao = (j, i) => open([opcao(j, i)], GAMES[j].nome);
const openTreino = t => open(t.partes.map(([j, i]) => opcao(j, i)), t.nome, t);

function intro() {
  stop();
  const x = session.queue[session.i], g = GAMES[x.jogo], mov = MOVS[x.mov];
  const frames = g.demo(x.o);
  show(`${session.treino ? `<p class="mut center">${session.nome} · atividade ${session.i + 1} de ${session.queue.length}</p>` : ''}
    <h1>${g.icon} ${x.nome}</h1><p class="mut center">${g.nome} · opção ${x.i + 1} de 10</p>
    <div class="exemplo"><div class="col"><small>O MOVIMENTO</small>${figura(x.mov)}<b>${mov[0]}</b></div>
      <div class="col"><small>NA TELA (exemplo)</small><div class="tela"></div><b class="legenda"></b></div></div>
    <div class="card"><b>Como fazer</b><ol><li>${mov[1]}</li>${g.how(x.o).map(h => `<li>${h}</li>`).join('')}</ol></div>
    <b>Dificuldade</b><div class="seg">${NIVEIS.map((n, i) => `<button class="chip ${i === x.o.lv ? 'on' : ''}" data-play="nivel" data-v="${i}">${n}</button>`).join('')}</div>
    <b>Tempo</b><div class="seg">${[...new Set([30, 45, 60, 90, 120, x.secs])].sort((a, b) => a - b).map(s => `<button class="chip ${s === x.secs ? 'on' : ''}" data-play="tempo" data-v="${s}">${s}s</button>`).join('')}</div>
    <button class="btn full" data-play="start">Começar ▶</button>
    <button class="btn ghost full" data-play="treinar">Praticar 15s sem valer</button>
    <button class="btn ghost full" data-play="enviar">📲 Enviar ao aluno</button>
    <button class="btn ghost full" data-play="sair">Voltar</button>`);
  let n = 0;
  const step = () => {
    const f = frames[n++ % frames.length], tela = play().querySelector('.tela');
    if (!tela) return;
    tela.innerHTML = f.tela; play().querySelector('.legenda').textContent = f.legenda;
  };
  step(); session.demo = setInterval(step, 1500);
}
function countdown(pratica) {
  stop(); beep(440);
  session.pratica = pratica;
  let n = 3;
  const tick = () => show(`<p class="mut center">${pratica ? 'só para praticar' : 'prepare-se'}</p><div class="count">${n}</div><p class="center">${MOVS[session.queue[session.i].mov][0]}</p>`);
  tick();
  session.timer = setInterval(() => {
    if (--n > 0) { tick(); beep(440); } else { stop(); beep(880, .2); run(); }
  }, 900);
}
function run() {
  stop();
  const s = session, x = s.queue[s.i], secs = s.pratica ? 15 : x.secs;
  play().innerHTML = `<div class="hud"><span id="tempo"></span><span class="mov">${MOVS[x.mov][0]}</span><span id="pontos"></span><button data-play="pause" aria-label="Pausar">❚❚</button></div><div id="stage"></div>`;
  Object.assign(s, { time: 0, timers: [], hits: 0, misses: 0, points: 0, moves: 0, reac: [], paused: false });
  const stage = $('#stage');
  const flash = c => { stage.classList.remove('good', 'bad'); void stage.offsetWidth; stage.classList.add(c); };
  const hud = () => {
    const left = Math.max(0, Math.ceil(secs - s.time / 1000));
    $('#tempo').textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('#pontos').textContent = x.jogo === 'comando' ? `${s.moves} idas` : `${s.points} pts`;
  };
  const api = {
    now: () => s.time,
    after: (ms, fn) => s.timers.push({ at: s.time + ms, fn }),
    hit: (peso = 1) => { s.hits++; s.points += 10 * peso; flash('good'); beep(990, .05); hud(); },
    miss: () => { s.misses++; s.points = Math.max(0, s.points - 5); flash('bad'); beep(220, .15); hud(); },
    count: () => { s.moves++; s.points += 5; hud(); },
    react: ms => s.reac.push(ms), beep, say
  };
  let last = performance.now();
  s.timer = setInterval(() => {
    const t = performance.now(), delta = Math.min(t - last, 250); last = t;
    if (s.paused) return;
    s.time += delta;
    if (s.time >= secs * 1000) return finish();
    const due = s.timers.filter(q => q.at <= s.time).sort((a, b) => a.at - b.at);
    s.timers = s.timers.filter(q => q.at > s.time);
    due.forEach(q => q.fn());
    hud();
  }, 40);
  hud();
  GAMES[x.jogo].run(stage, x.o, api);
}
function finish() {
  const s = session, x = s.queue[s.i];
  stop(); beep(660, .3);
  if (s.pratica) { intro(); toast('Entendeu? Agora toque em Começar'); return; }
  const reac = s.reac.length ? Math.round(s.reac.reduce((a, b) => a + b, 0) / s.reac.length) : 0;
  const r = { aluno: db.atual, jogo: x.jogo, opcao: x.i, data: day(), pontos: s.points, acertos: s.hits, erros: s.misses, reacao: reac, nivel: x.o.lv };
  db.hist.push(r); db.hist = db.hist.slice(-2000); save();
  s.ultimo = r;
  const prox = s.i + 1 < s.queue.length;
  show(`<h1>Muito bem! 🎉</h1><div class="card">${x.jogo === 'comando' ? `<div class="row"><span>Deslocamentos</span><b>${s.moves}</b></div>` : `
    <div class="row"><span>Pontos</span><b>${s.points}</b></div><div class="row"><span>Acertos</span><b>${s.hits}</b></div><div class="row"><span>Erros</span><b>${s.misses}</b></div>
    ${reac ? `<div class="row"><span>Reação média</span><b>${reac} ms</b></div>` : ''}`}</div>
    ${prox ? '<button class="btn full" data-play="proximo">Próxima atividade ▶</button>' : '<button class="btn full" data-play="repetir">Fazer de novo</button>'}
    <button class="btn ghost full" data-play="resultado">Enviar resultado ao personal</button>
    <button class="btn ghost full" data-play="sair">Sair</button>`);
}
function pause() {
  if (session.paused) return;
  session.paused = true;
  const p = document.createElement('div');
  p.id = 'pausa';
  p.innerHTML = '<div class="panel"><h1>Pausa</h1><button class="btn full" data-play="continuar">Continuar</button><button class="btn ghost full" data-play="reiniciar">Ver o exemplo de novo</button><button class="btn ghost full" data-play="sair">Sair</button></div>';
  play().appendChild(p);
}

const atual = () => session.queue[session.i];
const PLAY = {
  nivel: v => { atual().o.lv = +v; intro(); },
  tempo: v => { atual().secs = +v; intro(); },
  start: () => countdown(false),
  treinar: () => countdown(true),
  enviar: () => session.treino ? enviarTreino(session.treino) : enviarOpcao(atual().jogo, atual().i),
  pause: () => pause(),
  continuar: () => { session.paused = false; $('#pausa').remove(); },
  reiniciar: () => intro(),
  sair: () => close(),
  proximo: () => { session.i++; intro(); },
  repetir: () => intro(),
  resultado: () => { const r = session.ultimo, x = atual();
    enviar(`Resultado de ${r.aluno}: ${GAMES[r.jogo].nome} - ${x.nome}\nPontos: ${r.pontos} · Acertos: ${r.acertos} · Erros: ${r.erros}${r.reacao ? ` · Reação: ${r.reacao} ms` : ''}`); }
};

/* ---------- eventos ---------- */
const ACT = {
  tab: v => { ui.tab = v; ui.cat = ''; ui.busca = ''; window.scrollTo(0, 0); },
  jogo: v => { ui.jogo = v; ui.tab = 'opcoes'; window.scrollTo(0, 0); },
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
// ações que não redesenham a tela
const OPEN = {
  opcao: v => { const [j, i] = v.split('.'); openOpcao(j, +i); },
  treino: v => openTreino(TREINOS.find(t => t.id === v)),
  enviarApp: () => enviarApp(),
  enviarOpcao: v => { const [j, i] = v.split('.'); enviarOpcao(j, +i); },
  resumo: () => { const h = meus(), hoje = h.filter(x => x.data >= day(new Date(Date.now() - 6 * 864e5)));
    enviar(`Resultados de ${db.atual} (últimos 7 dias)\nAtividades: ${hoje.length}\nDias de treino: ${new Set(hoje.map(x => x.data)).size}\nPontos: ${hoje.reduce((s, x) => s + x.pontos, 0)}`); }
};
document.addEventListener('click', e => {
  const p = e.target.closest('[data-play]');
  if (p && session) return PLAY[p.dataset.play](p.dataset.v);
  const el = e.target.closest('[data-act]'); if (!el) return;
  const { act, v } = el.dataset;
  if (OPEN[act]) return OPEN[act](v);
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
document.addEventListener('visibilitychange', () => { if (document.hidden && session && session.timer && $('#tempo')) pause(); });

// link enviado pelo personal: #j=jogo.opção ou #t=treino
function abrirLink() {
  const j = location.hash.match(/^#j=([a-z]+)\.(\d)$/), t = location.hash.match(/^#t=(p\dt\d)$/);
  if (j && Object.hasOwn(OPCOES, j[1])) openOpcao(j[1], +j[2]);
  else if (t) { const x = TREINOS.find(q => q.id === t[1]); if (x) openTreino(x); }
}
window.addEventListener('hashchange', abrirLink);

render();
abrirLink();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
