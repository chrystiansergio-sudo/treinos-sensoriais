'use strict';
/* Jogos originais do Treinos Sensoriais.
   Cada jogo recebe (stage, nivel 0-2, api). Todo tempo passa por api.after, que respeita a pausa. */
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const CORES = [['VERMELHO', '#ef4444'], ['AZUL', '#3b82f6'], ['VERDE', '#22c55e'], ['AMARELO', '#facc15'], ['ROXO', '#a855f7'], ['LARANJA', '#f97316']];
const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); fn(el); });

// perguntas de múltipla escolha em sequência (usado por vários jogos)
function quiz(stage, api, next) {
  const ask = () => {
    const q = next();
    stage.innerHTML = `${q.hint ? `<div class="mut">${q.hint}</div>` : ''}<div class="${q.size || 'huge'}" style="color:${q.color || '#fff'}">${q.text}</div>
      <div class="opts">${q.options.map(o => `<button class="opt">${o}</button>`).join('')}</div>`;
    stage.querySelectorAll('.opt').forEach((b, i) => tap(b, () => {
      q.options[i] === q.answer ? api.hit() : api.miss();
      ask();
    }));
  };
  ask();
}

const GAMES = {
  escada: { nome: 'Escada de Números', icon: '🔢', cat: 'Atenção', desc: 'Toque nos números do menor para o maior.',
    how: ['Toque nos números em ordem crescente.', 'Errou a ordem? Os números mudam de lugar.', 'Limpe quantas telas conseguir.'],
    run(stage, lv, api) {
      const board = () => {
        const q = [8, 12, 16][lv];
        const nums = shuffle(Array.from({ length: 99 }, (_, i) => i + 1)).slice(0, q).sort((a, b) => a - b);
        let next = 0;
        const place = () => {
          const w = stage.clientWidth, h = stage.clientHeight, cols = Math.max(4, Math.floor(w / 78)), rows = Math.max(4, Math.floor(h / 78));
          const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i));
          stage.querySelectorAll('.dot').forEach((d, i) => {
            d.style.left = (cells[i] % cols) * (w / cols) + (w / cols - 62) / 2 + 'px';
            d.style.top = Math.floor(cells[i] / cols) * (h / rows) + (h / rows - 62) / 2 + 'px';
          });
        };
        stage.innerHTML = nums.map(n => `<button class="dot" data-n="${n}" style="--c:${pick(CORES)[1]}55">${n}</button>`).join('');
        stage.querySelectorAll('.dot').forEach(d => tap(d, () => {
          if (d.classList.contains('done')) return;
          if (+d.dataset.n !== nums[next]) { api.miss(); place(); return; }
          d.classList.add('done'); api.hit(); if (++next === nums.length) board();
        }));
        place();
      };
      board();
    } },

  cores: { nome: 'Cor Trocada', icon: '🎨', cat: 'Atenção', desc: 'Diga a cor da tinta, não a palavra. Combine com um exercício.',
    how: ['Escolha um exercício: flexão, agachamento, corrida no lugar.', 'Aparece o nome de uma cor pintado de outra cor.', 'Fale em voz alta a cor da TINTA. O personal confere: toque em ✓ ou ✗.'],
    run(stage, lv, api) {
      const show = () => {
        const word = pick(CORES), ink = pick(CORES.filter(c => c !== word));
        stage.innerHTML = `<div class="huge" style="color:${ink[1]}">${word[0]}</div><div class="opts"><button class="opt">✗ Errou</button><button class="opt">✓ Acertou</button></div>`;
        let done = false;
        const go = ok => { if (done) return; done = true; if (ok !== null) ok ? api.hit() : api.miss(); show(); };
        const b = stage.querySelectorAll('.opt'); tap(b[0], () => go(false)); tap(b[1], () => go(true));
        api.after([3500, 2500, 1600][lv], () => go(null));
      };
      show();
    } },

  relampago: { nome: 'Alvo Relâmpago', icon: '⚡', cat: 'Reação', desc: 'O alvo aparece e some. Toque antes que fuja.',
    how: ['Apoie o tablet ou celular à sua frente.', 'Toque no alvo assim que ele aparecer.', 'Volte à posição inicial entre um toque e outro.'],
    run(stage, lv, api) {
      const show = () => {
        const s = [100, 80, 62][lv];
        stage.innerHTML = `<button class="dot" style="--c:#ff8a1e;width:${s}px;height:${s}px;left:${rnd(Math.max(1, stage.clientWidth - s))}px;top:${rnd(Math.max(1, stage.clientHeight - s))}px">⚡</button>`;
        const t = api.now(); let done = false;
        const end = hit => {
          if (done) return; done = true;
          if (hit) { api.react(api.now() - t); api.hit(); } else api.miss();
          stage.innerHTML = ''; api.after(300 + rnd(900), show);
        };
        tap(stage.firstChild, () => end(true));
        api.after([2200, 1500, 1000][lv], () => end(false));
      };
      api.after(700, show);
    } },

  lados: { nome: 'Lado Certo', icon: '↔️', cat: 'Reação', desc: 'Desloque-se e toque o lado que acender.',
    how: ['Coloque o aparelho no chão ou numa mesa, com espaço dos dois lados.', 'Seta VERDE: toque no mesmo lado. Seta VERMELHA: toque no lado contrário (no nível fácil, só verdes).', 'Volte ao centro depois de cada toque.'],
    run(stage, lv, api) {
      const show = () => {
        const dir = rnd(2), inverse = lv > 0 && Math.random() < .4;
        stage.innerHTML = '<div class="sides"><button class="pad"></button><button class="pad"></button></div>';
        const pads = stage.querySelectorAll('.pad');
        pads[dir].innerHTML = `<span style="color:${inverse ? '#ef4444' : '#22c55e'};font-size:90px">${dir ? '➜' : '⬅'}</span>`;
        const t = api.now(); let done = false;
        const end = side => {
          if (done) return; done = true;
          if (side === (inverse ? 1 - dir : dir)) { api.react(api.now() - t); api.hit(); } else api.miss();
          stage.innerHTML = '<div class="mut">volte ao centro</div>'; api.after([1500, 1100, 800][lv], show);
        };
        pads.forEach((p, i) => tap(p, () => end(i)));
        api.after([4000, 2800, 2000][lv], () => end(-1));
      };
      show();
    } },

  freio: { nome: 'Freio de Mão', icon: '✋', cat: 'Controle de impulso', desc: 'Toque no verde. Segure no vermelho.',
    how: ['Círculo verde: toque o mais rápido que puder.', 'Círculo vermelho: não toque.', 'Quer dificultar? Corra no lugar enquanto joga.'],
    run(stage, lv, api) {
      const show = () => {
        const go = Math.random() < [.75, .7, .65][lv];
        stage.innerHTML = `<button class="pad lit" style="--c:${go ? '#16a34a' : '#dc2626'};width:220px;height:220px;border-radius:50%">${go ? 'VAI' : 'PARE'}</button>`;
        const t = api.now(); let done = false;
        const end = touched => {
          if (done) return; done = true;
          if (touched === go) { if (go) api.react(api.now() - t); api.hit(); } else api.miss();
          stage.innerHTML = ''; api.after(500 + rnd(600), show);
        };
        tap(stage.firstChild, () => end(true));
        api.after([1600, 1150, 850][lv], () => end(false));
      };
      api.after(600, show);
    } },

  eco: { nome: 'Eco de Cores', icon: '🧠', cat: 'Memória', desc: 'Repita a sequência que acende.',
    how: ['Observe os quadrados acenderem.', 'Repita a sequência na mesma ordem (no nível difícil, ao contrário).', 'Cada acerto aumenta a sequência.'],
    run(stage, lv, api) {
      let len = [2, 3, 3][lv];
      const round = () => {
        const seq = Array.from({ length: len }, () => rnd(4));
        stage.innerHTML = `<div class="mut">observe</div><div class="pads">${[0, 1, 2, 3].map(i => `<button class="pad" style="--c:${CORES[i][1]}"></button>`).join('')}</div>`;
        const pads = stage.querySelectorAll('.pad'), label = stage.firstChild;
        const expected = lv === 2 ? [...seq].reverse() : seq;
        let pos = -1;
        pads.forEach((p, i) => tap(p, () => {
          if (pos < 0) return;
          p.classList.add('lit'); api.after(180, () => p.classList.remove('lit'));
          if (i !== expected[pos]) { pos = -1; api.miss(); len = Math.max(2, len - 1); api.after(700, round); return; }
          if (++pos === expected.length) { pos = -1; api.hit(len); len++; api.after(700, round); }
        }));
        seq.forEach((n, i) => {
          api.after(600 + i * 750, () => pads[n].classList.add('lit'));
          api.after(1100 + i * 750, () => pads[n].classList.remove('lit'));
        });
        api.after(600 + len * 750, () => { pos = 0; label.textContent = lv === 2 ? 'agora ao contrário' : 'sua vez'; });
      };
      round();
    } },

  mochila: { nome: 'Números na Mochila', icon: '🎒', cat: 'Memória', desc: 'Guarde os números, faça o movimento e responda.',
    how: ['Memorize os números que aparecem.', 'Faça 3 agachamentos enquanto guarda.', 'Escolha a sequência certa (no difícil, ao contrário).'],
    run(stage, lv, api) {
      const round = () => {
        const n = [3, 4, 5][lv], seq = Array.from({ length: n }, () => rnd(10));
        stage.innerHTML = `<div class="mut">memorize</div><div class="huge">${seq.join(' ')}</div>`;
        api.after(900 + n * 500, () => {
          stage.innerHTML = '<div class="big">3 agachamentos 🏋️</div>';
          api.after(5000, () => {
            const right = (lv === 2 ? [...seq].reverse() : seq).join(' ');
            const options = new Set([right]);
            while (options.size < 4) { const a = right.split(' '); a[rnd(n)] = String(rnd(10)); options.add(shuffle([0, 1])[0] ? a.join(' ') : shuffle(a).join(' ')); }
            stage.innerHTML = `<div class="mut">${lv === 2 ? 'ao contrário' : 'qual era?'}</div><div class="opts">${shuffle([...options]).map(o => `<button class="opt">${o}</button>`).join('')}</div>`;
            stage.querySelectorAll('.opt').forEach(b => tap(b, () => { b.textContent === right ? api.hit(3) : api.miss(); round(); }));
          });
        });
      };
      round();
    } },

  regra: { nome: 'Regra Vira-Vira', icon: '🔄', cat: 'Flexibilidade', desc: 'A regra muda no meio do jogo. Acompanhe.',
    how: ['Leia a regra no topo antes de responder.', 'Fundo AZUL: o número é par ou ímpar?', 'Fundo LARANJA: o número é maior ou menor que 50?'],
    run(stage, lv, api) {
      let rule = 0, n = 0;
      quiz(stage, api, () => {
        if (++n % [5, 3, 2][lv] === 0 || (lv === 2 && Math.random() < .4)) rule = 1 - rule;
        let v; do v = 1 + rnd(99); while (v === 50);
        return rule ? { hint: 'MAIOR ou MENOR que 50?', text: v, color: '#ff8a1e', options: ['Menor', 'Maior'], answer: v > 50 ? 'Maior' : 'Menor' }
          : { hint: 'PAR ou ÍMPAR?', text: v, color: '#60a5fa', options: ['Par', 'Ímpar'], answer: v % 2 ? 'Ímpar' : 'Par' };
      });
    } },

  conta: { nome: 'Conta no Fôlego', icon: '➗', cat: 'Raciocínio', desc: 'Contas rápidas com o corpo em movimento.',
    how: ['Faça polichinelos ou corrida no lugar.', 'Resolva a conta e toque na resposta.', 'Não pare o movimento para pensar.'],
    run(stage, lv, api) {
      quiz(stage, api, () => {
        const op = pick(lv === 0 ? ['+', '-'] : ['+', '-', '×']), max = [10, 30, 60][lv];
        let a = 1 + rnd(max), b = 1 + rnd(max);
        if (op === '-' && b > a) [a, b] = [b, a];
        if (op === '×') { a = 2 + rnd(lv === 1 ? 8 : 11); b = 2 + rnd(lv === 1 ? 8 : 11); }
        const r = op === '+' ? a + b : op === '-' ? a - b : a * b;
        const set = new Set([r]); while (set.size < 4) set.add(Math.abs(r + rnd(13) - 6));
        return { text: `${a} ${op} ${b}`, options: shuffle([...set]), answer: r };
      });
    } },

  intrusa: { nome: 'Fora do Time', icon: '🔤', cat: 'Linguagem', desc: 'Ache a palavra que não pertence ao grupo.',
    how: ['Quatro palavras aparecem.', 'Três são do mesmo grupo.', 'Toque na que ficou de fora.'],
    run(stage, lv, api) {
      const G = [
        ['Bola', 'Rede', 'Trave', 'Chuteira', 'Apito'], ['Banana', 'Manga', 'Uva', 'Pera', 'Abacaxi'], ['Cachorro', 'Gato', 'Cavalo', 'Coelho', 'Vaca'],
        ['Joelho', 'Ombro', 'Cotovelo', 'Punho', 'Tornozelo'], ['Natação', 'Remo', 'Surfe', 'Canoagem', 'Polo aquático'], ['Boxe', 'Judô', 'Caratê', 'Taekwondo', 'Esgrima'],
        ['Martelo', 'Serrote', 'Alicate', 'Furadeira', 'Chave de fenda'], ['Violão', 'Piano', 'Flauta', 'Bateria', 'Violino'], ['Carro', 'Moto', 'Ônibus', 'Caminhão', 'Bicicleta'],
        ['Garfo', 'Colher', 'Faca', 'Concha', 'Espátula']];
      quiz(stage, api, () => {
        const [a, b] = shuffle(G), odd = pick(b);
        return { text: 'Qual não combina?', size: 'big', options: shuffle([...shuffle(a).slice(0, 3), odd]), answer: odd };
      });
    } },

  radar: { nome: 'Radar de Códigos', icon: '🔍', cat: 'Atenção', desc: 'Encontre os códigos escondidos na grade.',
    how: ['Procure na grade os códigos mostrados em cima.', 'Toque no primeiro e no último caractere de cada um.', 'Eles podem estar na horizontal, vertical ou diagonal.'],
    run(stage, lv, api) {
      const board = () => {
        const N = [6, 7, 8][lv], abc = 'ABCDEF0123456789', grid = Array(N * N).fill(''), codes = [];
        while (codes.length < 3) {
          const len = 3 + (lv > 0 ? rnd(2) : 0), [dx, dy] = pick([[1, 0], [0, 1], [1, 1]].slice(0, lv + 1));
          const x = rnd(N - (dx ? len - 1 : 0)), y = rnd(N - (dy ? len - 1 : 0));
          const cells = Array.from({ length: len }, (_, i) => (y + dy * i) * N + x + dx * i);
          if (cells.some(c => grid[c])) continue;
          cells.forEach(c => grid[c] = abc[rnd(16)]);
          codes.push({ cells, found: false });
        }
        grid.forEach((c, i) => { if (!c) grid[i] = abc[rnd(16)]; });
        codes.forEach(c => c.text = c.cells.map(i => grid[i]).join(''));
        stage.innerHTML = `<div class="tags">${codes.map(c => `<b>${c.text}</b>`).join('')}</div>
          <div class="codes" style="grid-template-columns:repeat(${N},1fr)">${grid.map(c => `<button>${c}</button>`).join('')}</div>`;
        const cells = stage.querySelectorAll('.codes button'), tags = stage.querySelectorAll('.tags b');
        let first = null;
        // qualquer linha reta que leia o código vale, não só a posição sorteada
        const line = (a, b) => {
          const ax = a % N, ay = Math.floor(a / N), bx = b % N, by = Math.floor(b / N);
          const dx = Math.sign(bx - ax), dy = Math.sign(by - ay), len = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
          if (bx - ax && by - ay && Math.abs(bx - ax) !== Math.abs(by - ay)) return [];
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

  comando: { nome: 'Comando de Quadra', icon: '📣', cat: 'Movimento', desc: 'O aparelho comanda o deslocamento. O aluno executa.',
    how: ['Marque 4 cones no chão: 1, 2, 3 e 4 (no fácil, use só 2).', 'O aparelho mostra e fala o número e a cor.', 'Vá até o cone, toque nele e volte ao centro. Cor vermelha: faça um salto antes.'],
    run(stage, lv, api) {
      const show = () => {
        const cone = 1 + rnd([2, 3, 4][lv]), jump = lv > 0 && Math.random() < .25, cor = jump ? CORES[0] : pick(CORES.slice(1, 4));
        stage.innerHTML = `<div class="huge" style="color:${cor[1]};font-size:46vw;max-height:60%">${cone}</div><div class="big">${jump ? 'SALTE + ' : ''}CONE ${cone}</div>`;
        api.say(`${jump ? 'salta, ' : ''}${cone}`); api.beep(); api.hit(0);
        api.after([4000, 3000, 2000][lv], show);
      };
      api.after(500, show);
    } }
};

/* Treinos: sequências de jogos. [jogo, segundos] */
const TREINOS = [
  ['aquece', 'Liga o Cérebro', 'Pré-treino', 'Aquecimento curto antes do físico.', [['relampago', 60], ['freio', 60], ['lados', 60]]],
  ['quadra', 'Olho de Craque', 'Alto Rendimento', 'Reação e decisão para quem compete.', [['lados', 90], ['comando', 120], ['freio', 60], ['relampago', 60]]],
  ['tatico', 'Leitura de Jogo', 'Alto Rendimento', 'Atenção e troca de regra sob cansaço.', [['comando', 90], ['regra', 90], ['cores', 90], ['radar', 90]]],
  ['ouro', 'Mente Ativa', '50+', 'Ritmo tranquilo, movimentos seguros.', [['escada', 90], ['intrusa', 90], ['eco', 90]]],
  ['memoria', 'Álbum de Memória', '50+', 'Foco em guardar e lembrar.', [['eco', 120], ['mochila', 120], ['intrusa', 60]]],
  ['kids', 'Missão Foguete', 'Crianças e Adolescentes', 'Brincadeira com atenção e movimento.', [['relampago', 60], ['eco', 90], ['lados', 60]]],
  ['foco', 'Foco Total', 'Produtividade', 'Concentração antes do estudo ou trabalho.', [['escada', 60], ['radar', 90], ['regra', 60]]],
  ['sofa', 'Treino no Sofá', 'Para Fazer no Sofá', 'Sem sair do lugar.', [['escada', 60], ['conta', 60], ['intrusa', 60], ['radar', 90]]],
  ['duplo', 'Dupla Tarefa', 'Saúde Cognitiva', 'Corpo e cabeça ao mesmo tempo.', [['cores', 90], ['conta', 90], ['mochila', 90]]]
];
