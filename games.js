'use strict';
/* Jogos originais do Treinos Sensoriais.
   run(stage, opcoes, api): opcoes.lv é o nível (0-2). Todo tempo passa por api.after, que respeita a pausa. */
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const CORES = [['VERMELHO', '#e11d48'], ['AZUL', '#2563eb'], ['VERDE', '#16a34a'], ['AMARELO', '#eab308'], ['ROXO', '#9333ea'], ['LARANJA', '#ea580c']];
const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); fn(el); });
const pace = (o, list) => list[o.lv] * (o.vel || 1);

function quiz(stage, api, next) {
  const ask = () => {
    const q = next();
    stage.innerHTML = `${q.hint ? `<div class="hint">${q.hint}</div>` : ''}<div class="${q.size || 'huge'}" style="color:${q.color || 'var(--tx)'}">${q.text}</div>
      <div class="opts">${q.options.map(o => `<button class="opt">${o}</button>`).join('')}</div>`;
    stage.querySelectorAll('.opt').forEach((b, i) => tap(b, () => { q.options[i] === q.answer ? api.hit() : api.miss(); ask(); }));
  };
  ask();
}

// quadro usado no exemplo: o que aparece na tela e o que fazer
const fr = (tela, legenda) => ({ tela, legenda });
const txt = (t, c = 'var(--tx)') => `<div class="big" style="color:${c}">${t}</div>`;
const btns = (a, certo) => `<div class="mini">${a.map(x => `<span class="${x === certo ? 'ok' : ''}">${x}</span>`).join('')}</div>`;

const THEMES = {
  esporte: ['Bola', 'Rede', 'Trave', 'Chuteira', 'Apito', 'Raquete'], luta: ['Boxe', 'Judô', 'Caratê', 'Taekwondo', 'Esgrima', 'Jiu-jítsu'],
  agua: ['Natação', 'Remo', 'Surfe', 'Canoagem', 'Mergulho', 'Vela'], frutas: ['Banana', 'Manga', 'Uva', 'Pera', 'Abacaxi', 'Melão'],
  animais: ['Cachorro', 'Gato', 'Cavalo', 'Coelho', 'Vaca', 'Ovelha'], corpo: ['Joelho', 'Ombro', 'Cotovelo', 'Punho', 'Tornozelo', 'Quadril'],
  ferramentas: ['Martelo', 'Serrote', 'Alicate', 'Furadeira', 'Trena', 'Enxada'], musica: ['Violão', 'Piano', 'Flauta', 'Bateria', 'Violino', 'Pandeiro'],
  transporte: ['Carro', 'Moto', 'Ônibus', 'Caminhão', 'Trem', 'Avião'], cozinha: ['Garfo', 'Colher', 'Faca', 'Concha', 'Espátula', 'Panela']
};

const GAMES = {
  escada: { nome: 'Escada de Números', icon: '🔢', cat: 'Atenção', desc: 'Toque nos números na ordem pedida.',
    how: o => [o.ordem === 'desc' ? 'Toque nos números do MAIOR para o menor.' : 'Toque nos números do menor para o MAIOR.', 'Errou a ordem? Os números mudam de lugar.', 'Limpou a tela, vem outra.'],
    demo: o => { const s = o.ordem === 'desc' ? [41, 17, 8] : [8, 17, 41]; const d = done => [17, 41, 8].map(n => `<span class="${done.includes(n) ? 'ok' : ''}">${n}</span>`).join(''); return s.map((n, i) => fr(`<div class="mini round">${d(s.slice(0, i + 1))}</div>`, `${i + 1}º toque: ${n}`)); },
    run(stage, o, api) {
      const board = () => {
        const q = o.q || [8, 12, 16][o.lv];
        let pool = Array.from({ length: 99 }, (_, i) => i + 1);
        if (o.filtro === 'par') pool = pool.filter(n => !(n % 2));
        if (o.filtro === 'impar') pool = pool.filter(n => n % 2);
        const nums = shuffle(pool).slice(0, q).sort((a, b) => o.ordem === 'desc' ? b - a : a - b);
        let next = 0;
        const place = () => {
          const w = stage.clientWidth, h = stage.clientHeight, cols = Math.max(4, Math.floor(w / 78)), rows = Math.max(Math.ceil(q / cols), Math.floor(h / 78));
          const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i));
          stage.querySelectorAll('.dot').forEach((d, i) => {
            d.style.left = (cells[i] % cols) * (w / cols) + (w / cols - 62) / 2 + 'px';
            d.style.top = Math.floor(cells[i] / cols) * (h / rows) + (h / rows - 62) / 2 + 'px';
          });
        };
        stage.innerHTML = shuffle(nums).map(n => `<button class="dot" data-n="${n}" style="--c:${o.mono ? '#1d4ed8' : pick(CORES)[1]}">${n}</button>`).join('');
        stage.querySelectorAll('.dot').forEach(d => tap(d, () => {
          if (d.classList.contains('done')) return;
          if (+d.dataset.n !== nums[next]) { api.miss(); place(); return; }
          d.classList.add('done'); api.hit(); if (++next === nums.length) board(); else if (o.mexe) place();
        }));
        place();
      };
      board();
    } },

  cores: { nome: 'Cor Trocada', icon: '🎨', cat: 'Atenção', desc: 'Atenção dividida entre o movimento e as cores.',
    how: o => [{ tinta: 'Fale em voz alta a cor da TINTA, não a palavra.', palavra: 'Fale a PALAVRA escrita, ignore a cor da tinta.', fundo: 'Fale a cor do FUNDO, ignore a palavra.', mista: 'Leia o aviso em cima: às vezes é a TINTA, às vezes a PALAVRA.' }[o.modo || 'tinta'], 'Depois toque em ✓ se acertou ou ✗ se errou.', 'Não pare o exercício para pensar.'],
    demo: o => { const m = o.modo || 'tinta', ok = { tinta: 'AZUL', palavra: 'VERMELHO', fundo: 'VERDE', mista: 'AZUL' }[m];
      const tela = m === 'fundo' ? `<div class="big chipbg" style="background:#16a34a;color:#fff">VERMELHO</div>` : (m === 'mista' ? '<div class="hint">diga a TINTA</div>' : '') + txt('VERMELHO', '#2563eb');
      return [fr(tela, 'Aparece a palavra'), fr(tela + txt(`"${ok}"`), `Diga: ${ok}`), fr(tela + btns(['✗', '✓'], '✓'), 'Toque em ✓')]; },
    run(stage, o, api) {
      const show = () => {
        const word = pick(CORES), ink = pick(CORES.filter(c => c !== word)), bg = pick(CORES.filter(c => c !== word && c !== ink));
        const modo = o.modo || 'tinta';
        const aviso = modo === 'mista' ? `<div class="hint">diga a ${pick(['TINTA', 'PALAVRA'])}</div>` : '';
        const main = modo === 'fundo' ? `<div class="huge chipbg" style="background:${bg[1]};color:#fff">${word[0]}</div>` : `<div class="huge" style="color:${ink[1]}">${word[0]}</div>`;
        stage.innerHTML = `${aviso}${main}<div class="opts"><button class="opt">✗ Errou</button><button class="opt">✓ Acertou</button></div>`;
        let done = false;
        const go = ok => { if (done) return; done = true; if (ok !== null) ok ? api.hit() : api.miss(); show(); };
        const b = stage.querySelectorAll('.opt'); tap(b[0], () => go(false)); tap(b[1], () => go(true));
        api.after(pace(o, [3500, 2500, 1600]), () => go(null));
      };
      show();
    } },

  relampago: { nome: 'Alvo Relâmpago', icon: '⚡', cat: 'Reação', desc: 'O alvo aparece e some. Toque antes que fuja.',
    how: o => ['Deixe o aparelho à sua frente.', o.falso ? 'Toque no ⚡ e NUNCA no ✖ (alvo falso).' : 'Toque no alvo assim que ele aparecer.', 'Volte à posição inicial entre um toque e outro.'],
    demo: o => [fr('<div class="mini round"><span>·</span></div>', 'Espere na posição'), fr(`<div class="mini round"><span class="ok">⚡</span>${o.falso ? '<span>✖</span>' : ''}</div>`, o.falso ? 'Toque só no ⚡' : 'Apareceu: toque!'), fr('<div class="mini round"><span>✓</span></div>', 'Volte à posição')],
    run(stage, o, api) {
      const show = () => {
        const s = o.tam || [100, 80, 62][o.lv], W = stage.clientWidth, H = stage.clientHeight, half = W / 2;
        const pos = (x0, w) => `left:${x0 + rnd(Math.max(1, w - s))}px;top:${rnd(Math.max(1, H - s))}px;width:${s}px;height:${s}px`;
        const side = rnd(2);
        stage.innerHTML = `<button class="dot" style="--c:#f59e0b;${o.falso ? pos(side * half, half) : pos(0, W)}">⚡</button>${o.falso ? `<button class="dot" style="--c:#64748b;${pos((1 - side) * half, half)}">✖</button>` : ''}`;
        const t = api.now(); let done = false;
        const end = r => {
          if (done) return; done = true;
          if (r === 'ok') { api.react(api.now() - t); api.hit(); } else api.miss();
          stage.innerHTML = ''; api.after(300 + rnd(900), show);
        };
        stage.querySelectorAll('.dot').forEach((d, i) => tap(d, () => end(i ? 'no' : 'ok')));
        api.after(pace(o, [2200, 1500, 1000]), () => end('lento'));
      };
      api.after(700, show);
    } },

  lados: { nome: 'Lado Certo', icon: '↔️', cat: 'Reação', desc: 'Desloque-se e toque o lado certo.',
    how: o => ['Coloque o aparelho numa mesa, com espaço dos dois lados.', { seta: 'Toque no lado para onde a seta aponta.', palavra: 'Leia a palavra e toque no lado escrito.', inverso: 'Toque no lado CONTRÁRIO da seta.', mista: 'Seta VERDE: mesmo lado. Seta VERMELHA: lado contrário.', posicao: 'Toque no lado para onde a seta APONTA, não onde ela está.' }[o.modo || 'seta'], 'Volte ao centro depois de cada toque.'],
    demo: o => { const m = o.modo || 'seta', inv = m === 'inverso' || m === 'mista'; const tela = m === 'palavra' ? txt('ESQUERDA') : txt('⬅', m === 'mista' ? '#e11d48' : '#16a34a'); const certo = m === 'mista' || m === 'inverso' ? 'Direita' : 'Esquerda';
      return [fr(tela + btns(['Esquerda', 'Direita']), 'Aparece o comando'), fr(tela + btns(['Esquerda', 'Direita'], certo), `${inv ? 'Ao contrário! ' : ''}Vá e toque: ${certo}`), fr('<div class="hint">centro</div>', 'Volte ao centro')]; },
    run(stage, o, api) {
      const show = () => {
        const dir = rnd(2), modo = o.modo || 'seta';
        const inv = modo === 'inverso' || (modo === 'mista' && Math.random() < .45);
        const where = modo === 'posicao' ? rnd(2) : dir;
        stage.innerHTML = '<div class="sides"><button class="pad"></button><button class="pad"></button></div>';
        const pads = stage.querySelectorAll('.pad');
        pads[modo === 'palavra' ? rnd(2) : where].innerHTML = modo === 'palavra' ? `<b style="font-size:30px">${dir ? 'DIREITA' : 'ESQUERDA'}</b>` : `<span style="color:${inv ? '#e11d48' : '#16a34a'};font-size:90px">${dir ? '➜' : '⬅'}</span>`;
        const t = api.now(); let done = false;
        const end = side => {
          if (done) return; done = true;
          if (side === (inv ? 1 - dir : dir)) { api.react(api.now() - t); api.hit(); } else api.miss();
          stage.innerHTML = '<div class="hint">volte ao centro</div>'; api.after(pace(o, [1500, 1100, 800]), show);
        };
        pads.forEach((p, i) => tap(p, () => end(i)));
        api.after(pace(o, [4000, 2800, 2000]), () => end(-1));
      };
      show();
    } },

  freio: { nome: 'Freio de Mão', icon: '✋', cat: 'Controle de impulso', desc: 'Toque quando puder, segure quando não puder.',
    how: o => [{ cor: 'VERDE: toque rápido. VERMELHO: não toque.', invertido: 'Ao contrário: toque no VERMELHO e segure no VERDE.', par: 'Toque só nos números PARES.', fruta: 'Toque só quando for uma FRUTA.', bola: 'Toque na ⚽. Não toque nas outras bolas.' }[o.modo || 'cor'], 'Seja rápido, mas pense antes.', 'Segurar o toque na hora certa também vale ponto.'],
    demo: o => { const m = o.modo || 'cor', yes = { cor: '🟢', invertido: '🔴', par: '8', fruta: '🍌', bola: '⚽' }[m], no = { cor: '🔴', invertido: '🟢', par: '7', fruta: '🚗', bola: '🏀' }[m];
      return [fr(txt(yes), 'Este pode'), fr(txt(yes) + btns(['Toque'], 'Toque'), 'Toque!'), fr(txt(no), 'Este não: não toque')]; },
    run(stage, o, api) {
      const show = () => {
        const go = Math.random() < [.75, .7, .65][o.lv], m = o.modo || 'cor';
        let face = '', bg = '#1d4ed8';
        if (m === 'cor') { bg = go ? '#16a34a' : '#dc2626'; face = go ? 'VAI' : 'PARE'; }
        else if (m === 'invertido') { bg = go ? '#dc2626' : '#16a34a'; }
        else if (m === 'par') face = 2 * rnd(49) + (go ? 2 : 1);
        else if (m === 'fruta') face = go ? pick(['🍌', '🍎', '🍇', '🍉']) : pick(['🚗', '⚽', '🐶', '🔨']);
        else face = go ? '⚽' : pick(['🏀', '🏐', '🎾', '⚾']);
        stage.innerHTML = `<button class="pad lit" style="--c:${bg};width:220px;height:220px;border-radius:50%;color:#fff;font-size:70px">${face}</button>`;
        const t = api.now(); let done = false;
        const end = touched => {
          if (done) return; done = true;
          if (touched === go) { if (go) api.react(api.now() - t); api.hit(); } else api.miss();
          stage.innerHTML = ''; api.after(500 + rnd(600), show);
        };
        tap(stage.firstChild, () => end(true));
        api.after(pace(o, [1600, 1150, 850]), () => end(false));
      };
      api.after(600, show);
    } },

  eco: { nome: 'Eco de Cores', icon: '🧠', cat: 'Memória', desc: 'Repita a sequência que acende.',
    how: o => ['Observe os quadrados acenderem.', o.inverso ? 'Repita a sequência AO CONTRÁRIO.' : 'Repita a sequência na mesma ordem.', 'Cada acerto aumenta a sequência.'],
    demo: o => { const g = lit => `<div class="mini sq">${[0, 1, 2, 3].map(i => `<span style="background:${CORES[i][1]};opacity:${i === lit ? 1 : .25}"> </span>`).join('')}</div>`; const s = o.inverso ? [2, 0] : [0, 2];
      return [fr(g(0), 'Acende a 1ª'), fr(g(2), 'Acende a 2ª'), fr(g(s[0]), 'Você toca: 1º'), fr(g(s[1]), 'Você toca: 2º')]; },
    run(stage, o, api) {
      const N = o.pads || 4;
      let len = o.len || [2, 3, 3][o.lv];
      const round = () => {
        const seq = Array.from({ length: len }, () => rnd(N));
        stage.innerHTML = `<div class="hint">observe</div><div class="pads" style="grid-template-columns:repeat(${N > 4 ? 3 : 2},1fr)">${CORES.slice(0, N).map(c => `<button class="pad" style="--c:${c[1]}"></button>`).join('')}</div>`;
        const pads = stage.querySelectorAll('.pad'), label = stage.firstChild;
        const expected = o.inverso ? [...seq].reverse() : seq;
        let pos = -1;
        pads.forEach((p, i) => tap(p, () => {
          if (pos < 0) return;
          p.classList.add('lit'); api.after(180, () => p.classList.remove('lit')); api.beep(300 + i * 110);
          if (i !== expected[pos]) { pos = -1; api.miss(); len = Math.max(2, len - 1); api.after(700, round); return; }
          if (++pos === expected.length) { pos = -1; api.hit(len); len++; api.after(700, round); }
        }));
        const step = pace(o, [850, 750, 550]);
        seq.forEach((n, i) => {
          api.after(600 + i * step, () => { pads[n].classList.add('lit'); api.beep(300 + n * 110); });
          api.after(600 + i * step + step * .65, () => pads[n].classList.remove('lit'));
        });
        api.after(600 + len * step, () => { pos = 0; label.textContent = o.inverso ? 'agora ao contrário' : 'sua vez'; });
      };
      round();
    } },

  mochila: { nome: 'Memória na Mochila', icon: '🎒', cat: 'Memória', desc: 'Guarde, faça o movimento e responda.',
    how: o => ['Memorize o que aparece na tela.', 'Faça o exercício enquanto guarda na cabeça.', o.ordem === 'inv' ? 'Escolha a sequência AO CONTRÁRIO.' : o.ordem === 'cresc' ? 'Escolha a sequência em ordem CRESCENTE.' : 'Escolha a sequência certa.'],
    demo: o => { const right = o.ordem === 'inv' ? '2 9 5' : o.ordem === 'cresc' ? '2 5 9' : '5 9 2';
      return [fr(txt('5 9 2'), 'Memorize'), fr(txt('3×'), 'Faça o exercício'), fr(btns(['9 5 2', right], right), `Escolha: ${right}`)]; },
    run(stage, o, api) {
      const sets = { num: '0123456789', letra: 'ABCDEFGHJKLMNPRSTUVZ', emoji: ['⚽', '🏀', '🎾', '🏐', '🥊', '🏓', '🏆', '🚲', '🏊', '🥇'] };
      const src = [...sets[o.tipo || 'num']];
      const round = () => {
        const n = o.q || [3, 4, 5][o.lv], seq = Array.from({ length: n }, () => pick(src));
        stage.innerHTML = `<div class="hint">memorize</div><div class="huge" style="font-size:min(12vw,70px)">${seq.join(' ')}</div>`;
        api.after(900 + n * 500, () => {
          stage.innerHTML = `<div class="big">${o.tarefa || '3 agachamentos'}</div>`;
          api.after(5000, () => {
            const ans = o.ordem === 'inv' ? [...seq].reverse() : o.ordem === 'cresc' ? [...seq].sort() : seq, right = ans.join(' ');
            const set = new Set([right]);
            while (set.size < 4) { const a = [...ans]; if (rnd(2)) a[rnd(n)] = pick(src); set.add((rnd(2) ? shuffle(a) : a).join(' ')); }
            stage.innerHTML = `<div class="hint">qual é a certa?</div><div class="opts">${shuffle([...set]).map(x => `<button class="opt">${x}</button>`).join('')}</div>`;
            stage.querySelectorAll('.opt').forEach(b => tap(b, () => { b.textContent === right ? api.hit(3) : api.miss(); round(); }));
          });
        });
      };
      round();
    } },

  regra: { nome: 'Regra Vira-Vira', icon: '🔄', cat: 'Flexibilidade', desc: 'A regra muda no meio do jogo. Acompanhe.',
    how: o => { const r = RULES[o.par || 'a']; return ['Leia a regra no topo antes de responder.', `Regra 1: ${r[0].hint}`, `Regra 2: ${r[1].hint}`]; },
    demo: o => { const r = RULES[o.par || 'a'], a = r[0].ex, b = r[1].ex;
      return [a, b].flatMap(([v, opts, ans], i) => [fr(`<div class="hint">${r[i].hint}</div>` + txt(v, r[i].cor), i ? 'A regra mudou!' : 'Leia a regra'), fr(`<div class="hint">${r[i].hint}</div>` + txt(v, r[i].cor) + btns(opts, ans), `Resposta: ${ans}`)]); },
    run(stage, o, api) {
      const r = RULES[o.par || 'a'];
      let cur = 0, n = 0;
      quiz(stage, api, () => {
        if (++n % (o.troca || [5, 3, 2][o.lv]) === 0) cur = 1 - cur;
        const q = r[cur].gen();
        return { hint: r[cur].hint, color: r[cur].cor, ...q };
      });
    } },

  conta: { nome: 'Conta no Fôlego', icon: '➗', cat: 'Raciocínio', desc: 'Contas rápidas com o corpo em movimento.',
    how: o => ['Faça o exercício indicado sem parar.', o.alvo ? 'Descubra o número que FALTA na conta.' : 'Resolva a conta e toque na resposta.', 'Respire e não trave o movimento.'],
    demo: o => { const q = o.alvo ? '7 + ? = 12' : `8 ${(o.ops || ['+'])[0]} 4`; const op = (o.ops || ['+'])[0], ans = o.alvo ? 5 : op === '-' ? 4 : op === '×' ? 32 : 12;
      return [fr(txt(q), 'Aparece a conta'), fr(txt(q) + btns([ans - 2, ans, ans + 3], ans), `Toque em ${ans}`)]; },
    run(stage, o, api) {
      quiz(stage, api, () => {
        const op = pick(o.ops || (o.lv === 0 ? ['+', '-'] : ['+', '-', '×'])), max = o.max || [10, 30, 60][o.lv];
        let a = 1 + rnd(max), b = 1 + rnd(max);
        if (op === '-' && b > a) [a, b] = [b, a];
        if (op === '×') { a = 2 + rnd(o.lv < 2 ? 8 : 11); b = 2 + rnd(o.lv < 2 ? 8 : 11); }
        const r = op === '+' ? a + b : op === '-' ? a - b : a * b;
        const ans = o.alvo ? b : r;
        const set = new Set([ans]); while (set.size < 4) set.add(Math.abs(ans + rnd(13) - 6));
        return { text: o.alvo ? `${a} ${op} ? = ${r}` : `${a} ${op} ${b}`, size: o.alvo ? 'big' : 'huge', options: shuffle([...set]), answer: ans };
      });
    } },

  intrusa: { nome: 'Fora do Time', icon: '🔤', cat: 'Linguagem', desc: 'Ache a palavra que não é do grupo.',
    how: () => ['Quatro palavras aparecem.', 'Três são do mesmo grupo.', 'Toque na que ficou de fora.'],
    demo: () => [fr(btns(['Uva', 'Pera', 'Carro', 'Manga']), 'Quatro palavras'), fr(btns(['Uva', 'Pera', 'Carro', 'Manga'], 'Carro'), 'Carro não é fruta')],
    run(stage, o, api) {
      const main = o.tema;
      quiz(stage, api, () => {
        const keys = shuffle(Object.keys(THEMES)), a = main || keys[0], b = keys.find(k => k !== a);
        const odd = pick(THEMES[b]);
        return { text: 'Qual não combina?', size: 'big', options: shuffle([...shuffle(THEMES[a]).slice(0, o.lv === 0 ? 2 : 3), odd]), answer: odd };
      });
    } },

  radar: { nome: 'Radar de Códigos', icon: '🔍', cat: 'Atenção', desc: 'Encontre os códigos escondidos na grade.',
    how: () => ['Procure na grade os códigos mostrados em cima.', 'Toque no primeiro e no último caractere de cada um.', 'Podem estar na horizontal, vertical ou diagonal.'],
    demo: () => { const g = s => `<div class="tags"><b>GOL</b></div><div class="mini sq3">${[...'GOLXBTAKM'].map((c, i) => `<span class="${s.includes(i) ? 'ok' : ''}">${c}</span>`).join('')}</div>`;
      return [fr(g([]), 'Procure: GOL'), fr(g([0]), 'Toque no G'), fr(g([0, 1, 2]), 'Toque no L: achou!')]; },
    run(stage, o, api) {
      const board = () => {
        const N = o.n || [6, 7, 8][o.lv], abc = o.abc || 'ABCDEF0123456789', grid = Array(N * N).fill(''), codes = [];
        const dirs = [[1, 0], [0, 1], [1, 1]].slice(0, o.lv + 1);
        for (let tries = 0; codes.length < (o.q || 3) && tries < 500; tries++) {
          const len = o.len || 3 + (o.lv > 0 ? rnd(2) : 0), [dx, dy] = pick(dirs);
          const x = rnd(N - (dx ? len - 1 : 0)), y = rnd(N - (dy ? len - 1 : 0));
          const cells = Array.from({ length: len }, (_, i) => (y + dy * i) * N + x + dx * i);
          if (cells.some(c => grid[c])) continue;
          cells.forEach(c => grid[c] = abc[rnd(abc.length)]);
          codes.push({ cells, found: false });
        }
        grid.forEach((c, i) => { if (!c) grid[i] = abc[rnd(abc.length)]; });
        codes.forEach(c => c.text = c.cells.map(i => grid[i]).join(''));
        stage.innerHTML = `<div class="tags">${codes.map(c => `<b>${c.text}</b>`).join('')}</div>
          <div class="codes" style="grid-template-columns:repeat(${N},1fr)">${grid.map(c => `<button>${c}</button>`).join('')}</div>`;
        const cells = stage.querySelectorAll('.codes button'), tags = stage.querySelectorAll('.tags b');
        let first = null;
        const line = (a, b) => {
          const ax = a % N, ay = Math.floor(a / N), bx = b % N, by = Math.floor(b / N);
          if (bx - ax && by - ay && Math.abs(bx - ax) !== Math.abs(by - ay)) return [];
          const dx = Math.sign(bx - ax), dy = Math.sign(by - ay), len = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
          return Array.from({ length: len + 1 }, (_, i) => (ay + dy * i) * N + ax + dx * i);
        };
        cells.forEach((el, i) => tap(el, () => {
          if (first === null) { first = i; el.classList.add('sel'); return; }
          const path = line(first, i), word = path.map(k => grid[k]).join(''), back = [...word].reverse().join('');
          cells[first].classList.remove('sel'); first = null;
          const k = codes.findIndex(c => !c.found && path.length > 1 && (c.text === word || c.text === back));
          if (k < 0) { api.miss(); return; }
          codes[k].found = true; tags[k].classList.add('ok'); path.forEach(c => cells[c].classList.add('ok')); api.hit(3);
          if (codes.every(c => c.found)) api.after(500, board);
        }));
      };
      board();
    } },

  comando: { nome: 'Comando de Quadra', icon: '📣', cat: 'Movimento', desc: 'O aparelho comanda, o aluno executa.',
    how: o => [`Marque ${o.cones || 4} cones (ou objetos) no chão e numere.`, { num: 'O aparelho mostra e fala o número do cone.', conta: 'O aparelho mostra uma CONTA: o resultado é o número do cone.', cor: 'Cada cone tem uma cor. Vá no cone da cor falada.', dupla: 'Aparecem DOIS cones: toque nos dois na ordem.', inverso: 'Vá no cone OPOSTO: 1 troca com o último, 2 com o penúltimo.' }[o.modo || 'num'], 'Toque no cone e volte ao centro. Aumente o volume para ouvir.'],
    demo: o => { const m = o.modo || 'num', t = { num: '2', conta: '1+1', cor: 'AZUL', dupla: '2 → 1', inverso: '1' }[m], go = { num: 'Vá ao cone 2', conta: 'Resultado 2: vá ao cone 2', cor: 'Vá ao cone azul', dupla: 'Cone 2, depois cone 1', inverso: 'Vá ao cone oposto' }[m];
      const cones = `<div class="mini round"><span>1</span><span class="ok">2</span></div>`;
      return [fr(txt(t, '#1d4ed8'), 'Aparece e fala'), fr(txt(t, '#1d4ed8') + cones, go), fr('<div class="hint">centro</div>', 'Volte ao centro')]; },
    run(stage, o, api) {
      const N = o.cones || 4, m = o.modo || 'num', names = CORES.slice(0, N);
      const show = () => {
        const c = 1 + rnd(N);
        let big = c, say = `${c}`, color = '#1d4ed8';
        if (m === 'conta') { const a = rnd(c); big = `${a}+${c - a}`; say = `${a} mais ${c - a}`; }
        if (m === 'cor') { big = names[c - 1][0]; say = big.toLowerCase(); color = names[c - 1][1]; }
        if (m === 'dupla') { const d = 1 + rnd(N); big = `${c} → ${d}`; say = `${c}, depois ${d}`; }
        if (m === 'inverso') say = `oposto de ${c}`;
        const jump = o.extra && Math.random() < .25;
        stage.innerHTML = `<div class="huge" style="color:${color};font-size:${String(big).length > 2 ? '16vw' : '42vw'};max-height:60%">${big}</div><div class="big">${jump ? o.extra.toUpperCase() + ' + IR' : m === 'inverso' ? 'CONE OPOSTO' : 'VAI!'}</div>`;
        api.say(jump ? `${o.extra}, ${say}` : say); api.beep(); api.count();
        api.after(pace(o, [4000, 3000, 2000]), show);
      };
      api.after(500, show);
    } }
};

const num = () => 1 + rnd(99);
const VOG = 'AEIOU';
const R = {
  par: { hint: 'PAR ou ÍMPAR?', cor: '#1d4ed8', ex: [8, ['Par', 'Ímpar'], 'Par'], gen: () => { const v = num(); return { text: v, options: ['Par', 'Ímpar'], answer: v % 2 ? 'Ímpar' : 'Par' }; } },
  cinq: { hint: 'MAIOR ou MENOR que 50?', cor: '#ea580c', ex: [73, ['Menor', 'Maior'], 'Maior'], gen: () => { let v; do v = num(); while (v === 50); return { text: v, options: ['Menor', 'Maior'], answer: v > 50 ? 'Maior' : 'Menor' }; } },
  vogal: { hint: 'VOGAL ou CONSOANTE?', cor: '#9333ea', ex: ['A', ['Vogal', 'Consoante'], 'Vogal'], gen: () => { const v = pick([...'AEIOUBCDFGLMNPRST']); return { text: v, options: ['Vogal', 'Consoante'], answer: VOG.includes(v) ? 'Vogal' : 'Consoante' }; } },
  metade: { hint: 'Antes ou depois do M no alfabeto?', cor: '#0d9488', ex: ['C', ['Antes', 'Depois'], 'Antes'], gen: () => { const v = pick([...'ABCDEFGHIJKLNOPQRSTUVWXYZ']); return { text: v, options: ['Antes', 'Depois'], answer: v < 'M' ? 'Antes' : 'Depois' }; } },
  forma: { hint: 'Qual é a FORMA?', cor: '#2563eb', ex: ['■', ['Quadrado', 'Círculo'], 'Quadrado'], gen: () => { const i = rnd(3); return { text: '●■▲'[i], color: pick(CORES)[1], options: ['Círculo', 'Quadrado', 'Triângulo'], answer: ['Círculo', 'Quadrado', 'Triângulo'][i] }; } },
  cor: { hint: 'Qual é a COR?', cor: '#e11d48', ex: ['▲', ['Vermelho', 'Azul'], 'Vermelho'], gen: () => { const i = rnd(3); return { text: '●■▲'[rnd(3)], color: CORES[i][1], options: ['Vermelho', 'Azul', 'Verde'], answer: ['Vermelho', 'Azul', 'Verde'][i] }; } }
};
const RULES = { a: [R.par, R.cinq], b: [R.vogal, R.metade], c: [R.forma, R.cor], d: [R.par, R.vogal].map((r, i) => r) , e: [R.cinq, R.metade] };
