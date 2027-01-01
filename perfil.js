'use strict';
/* Cadastro do aluno, plano do dia, foto de treino concluído, lembrete e ranking por código. */
const ESPORTES = ['Nenhum', 'Futebol', 'Futsal', 'Futevôlei', 'Vôlei', 'Basquete', 'Boxe ou luta', 'Tênis ou Beach Tennis', 'Corrida', 'Hyrox', 'Natação', 'Musculação', 'Outro'];
const OBJETIVOS = ['Saúde e memória', 'Performance no esporte', 'Coordenação motora', 'Foco e concentração', 'Emagrecimento e condicionamento', 'Reabilitação com acompanhamento'];
const NIVEL_ALUNO = { iniciante: 'Iniciante', intermediario: 'Intermediário', atleta: 'Atleta de performance' };
const MOV_ESPORTE = { 'Futebol': ['drible', 'lateral', 'corrida'], 'Futsal': ['drible', 'lateral', 'corrida'], 'Futevôlei': ['drible', 'salto', 'lateral'], 'Vôlei': ['salto', 'lateral'], 'Basquete': ['salto', 'lateral', 'corrida'], 'Boxe ou luta': ['boxe', 'lateral'], 'Tênis ou Beach Tennis': ['lateral', 'salto'], 'Corrida': ['corrida', 'afundo'], 'Hyrox': ['afundo', 'agachamento', 'corrida'] };

// grupo do aluno: decide nível e exercícios permitidos
function grupoDe(p) {
  const idade = p.idade, imc = p.peso / ((p.altura / 100) ** 2);
  const leve = ['parado', 'sentado', 'marcha', 'equilibrio', 'lateral'];
  if (idade < 13) return { nome: 'Kids', lv: 0, movs: ['parado', 'marcha', 'polichinelo', 'lateral', 'salto', 'drible', 'equilibrio', 'corrida'] };
  if (idade >= 60 || (idade >= 50 && p.nivel === 'iniciante')) return { nome: 'Melhor idade', lv: 0, movs: leve };
  if (p.restricao === 'sim') return { nome: 'Cuidado especial', lv: 0, movs: leve };
  if (p.nivel === 'atleta') return { nome: 'Performance', lv: idade < 16 || idade >= 50 ? 1 : 2, movs: ['corrida', 'lateral', 'salto', 'drible', 'boxe', 'afundo', 'agachamento', 'polichinelo', 'flexao', 'prancha', 'equilibrio', 'parado'] };
  if (idade < 18) return { nome: 'Adolescente', lv: 1, movs: ['parado', 'marcha', 'polichinelo', 'lateral', 'salto', 'drible', 'equilibrio', 'corrida', 'agachamento'] };
  if (p.nivel === 'iniciante') return { nome: 'Iniciante', lv: 0, movs: imc >= 30 ? leve : [...leve, 'agachamento', 'drible', 'boxe'] };
  return { nome: 'Intermediário', lv: 1, movs: [...leve, 'agachamento', 'polichinelo', 'corrida', 'boxe', 'drible', 'afundo', 'prancha'] };
}

const CAPACIDADES = [
  { id: 'atencao', nome: 'Atenção e Foco', icon: 'alvo', cor: '#2563eb', jogos: ['cores', 'escada', 'radar'] },
  { id: 'reacao', nome: 'Reação e Decisão', icon: 'relampago', cor: '#ea580c', jogos: ['relampago', 'freio', 'lados'] },
  { id: 'memoria', nome: 'Memória e Raciocínio', icon: 'cerebro', cor: '#7c3aed', jogos: ['eco', 'mochila', 'conta', 'regra', 'intrusa'] },
  { id: 'coord', nome: 'Coordenação e Movimento', icon: 'comando', cor: '#16a34a', jogos: ['comando', 'lados', 'cores', 'relampago'] }
];
const diaNumero = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

// uma opção do jogo adequada ao grupo, variando conforme o dia
function opcaoPara(jogo, g, esporte, n) {
  const todas = OPCOES[jogo].map((_, i) => opcao(jogo, i));
  const original = i => OPCOES[jogo][i][2];
  let pool = todas.filter(x => g.movs.includes(x.mov) && (g.lv === 2 ? original(x.i) >= 1 : original(x.i) <= 1));
  if (!pool.length) pool = todas.filter(x => g.movs.includes(x.mov));
  if (!pool.length) pool = todas.slice(0, 1).map(x => ({ ...x, mov: 'parado' }));
  const doEsporte = g.nome === 'Performance' ? pool.filter(x => (MOV_ESPORTE[esporte] || []).includes(x.mov)) : [];
  if (doEsporte.length >= 2) pool = doEsporte;
  const x = pool[n % pool.length];
  x.o.lv = g.lv;
  if (g.lv === 0) { x.secs = Math.min(x.secs, 60); x.o.vel = Math.max(x.o.vel || 1, 1.15); }
  return x;
}
// 4 opções de treino (uma por capacidade) para a data
function planoDoDia(p, data) {
  const g = grupoDe(p), d = diaNumero(data);
  return CAPACIDADES.map((c, k) => {
    const usados = [0, 1].map(j => c.jogos[(d + k + j) % c.jogos.length]);
    return { ...c, chave: c.id, grupo: g.nome, atividades: usados.map((jogo, j) => opcaoPara(jogo, g, p.esporte, Math.floor(d / c.jogos.length) + d + j)) };
  });
}

/* ---------- foto de treino concluído ---------- */
function fotoComSelo(file, titulo) {
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('imagem')); };
    img.onload = () => {
      const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'), s = Math.max(W / img.width, H / img.height);
      x.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
      const g = x.createLinearGradient(0, H - 520, 0, H);
      g.addColorStop(0, 'rgba(8,24,60,0)'); g.addColorStop(1, 'rgba(8,24,60,.94)');
      x.fillStyle = g; x.fillRect(0, H - 520, W, 520);
      x.fillStyle = '#f59e0b'; x.fillRect(64, H - 300, 120, 10);
      x.fillStyle = '#fff'; x.font = '900 76px system-ui,sans-serif'; x.fillText('TREINO SENSORIAL', 64, H - 200);
      x.fillText('FINALIZADO ✓', 64, H - 118);
      x.font = '600 34px system-ui,sans-serif'; x.fillText(`${titulo} · ${new Date().toLocaleDateString('pt-BR')}`, 64, H - 58, W - 128);
      x.font = '800 30px system-ui,sans-serif'; x.fillText('APP TREINOS SENSORIAIS', 64, H - 325);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? ok({ file: new File([b], 'treino-sensorial.jpg', { type: 'image/jpeg' }), url: c.toDataURL('image/jpeg', .85) }) : falha(new Error('canvas')), 'image/jpeg', .9);
    };
    img.src = url;
  });
}
const LEGENDA = 'Treino sensorial finalizado! 🧠💪 #TreinosSensoriais';

/* ---------- lembrete diário (calendário do celular) ---------- */
const HORAS = ['07', '12', '18', '20'];
const MSG_LEMBRETE = 'Oi! Seu treino sensorial do dia está te esperando.';
function linkGoogle(h) {
  const d = new Date(), dia = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const q = new URLSearchParams({ action: 'TEMPLATE', text: MSG_LEMBRETE, details: location.origin + location.pathname, dates: `${dia}T${h}0000/${dia}T${h}1500`, recur: 'RRULE:FREQ=DAILY' });
  return 'https://calendar.google.com/calendar/render?' + q;
}

/* ---------- ranking por código ---------- */
const PREFIXO = 'TSRANK1.';
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const gerarCodigo = r => PREFIXO + b64(JSON.stringify(r));
function lerCodigo(texto) {
  const m = String(texto).match(/TSRANK1\.([A-Za-z0-9+/=]+)/);
  if (!m) return null;
  try {
    const r = JSON.parse(unb64(m[1]));
    const n = v => Number.isFinite(v) && v >= 0;
    return typeof r.nome === 'string' && r.nome.trim() && n(r.semana) && n(r.total) && /^\d{4}-\d{2}-\d{2}$/.test(r.data)
      ? { nome: r.nome.slice(0, 30), semana: r.semana, total: r.total, data: r.data } : null;
  } catch (e) { return null; }
}
