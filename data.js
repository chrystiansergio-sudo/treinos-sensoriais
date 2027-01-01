'use strict';
/* 10 opções para cada jogo e 10 treinos para cada público. */

// [nome da opção, exercício, nível, segundos, ajustes do jogo]
const OPCOES = {
  escada: [
    ['Primeiros Degraus', 'sentado', 0, 60, {}], ['Subida com Marcha', 'marcha', 1, 60, {}], ['Descida', 'parado', 1, 60, { ordem: 'desc' }],
    ['Só os Pares', 'polichinelo', 1, 60, { filtro: 'par' }], ['Só os Ímpares', 'agachamento', 1, 60, { filtro: 'impar' }], ['Troca-Troca', 'corrida', 1, 90, { mexe: true }],
    ['Uma Cor Só', 'equilibrio', 1, 60, { mono: true }], ['Escada Gigante', 'parado', 2, 90, { q: 20 }], ['Descida Relâmpago', 'lateral', 2, 60, { ordem: 'desc', mexe: true }], ['Desafio do Atleta', 'afundo', 2, 120, { q: 18, mono: true, mexe: true }]],
  cores: [
    ['Agachamento das Cores', 'agachamento', 0, 45, {}], ['Flexão das Cores', 'flexao', 1, 30, {}], ['Polichinelo Colorido', 'polichinelo', 1, 45, {}],
    ['Corrida das Palavras', 'corrida', 1, 60, { modo: 'palavra' }], ['Prancha Pensante', 'prancha', 1, 30, { modo: 'fundo' }], ['Avanço Misturado', 'afundo', 1, 60, { modo: 'mista' }],
    ['Boxe de Cores', 'boxe', 1, 60, {}], ['Equilíbrio Colorido', 'equilibrio', 0, 45, { modo: 'fundo' }], ['Salto e Cor', 'salto', 2, 45, {}], ['Vira-Vira Total', 'lateral', 2, 60, { modo: 'mista' }]],
  relampago: [
    ['Primeiro Reflexo', 'sentado', 0, 45, {}], ['Agacha e Toca', 'agachamento', 1, 60, {}], ['Prancha Alcança', 'prancha', 1, 45, {}],
    ['Flexão e Toque', 'flexao', 1, 45, { vel: 1.8 }], ['Alvo Miúdo', 'parado', 1, 60, { tam: 52 }], ['Alvo Falso', 'marcha', 1, 60, { falso: true }],
    ['Saída Rápida', 'corrida', 2, 60, {}], ['Goleiro', 'lateral', 2, 60, { tam: 74 }], ['Jab e Direto', 'boxe', 2, 45, { falso: true }], ['Reflexo de Elite', 'salto', 2, 90, { falso: true, tam: 58 }]],
  lados: [
    ['Siga a Seta', 'lateral', 0, 60, {}], ['Leia o Lado', 'lateral', 0, 60, { modo: 'palavra' }], ['Do Contra', 'lateral', 1, 60, { modo: 'inverso' }],
    ['Verde ou Vermelho', 'lateral', 1, 60, { modo: 'mista' }], ['Seta Enganosa', 'marcha', 1, 60, { modo: 'posicao' }], ['Passada Lateral', 'agachamento', 1, 90, {}],
    ['Defesa de Vôlei', 'salto', 2, 60, { modo: 'mista' }], ['Marcação no Futsal', 'corrida', 2, 90, { modo: 'posicao' }], ['Esquiva do Boxe', 'boxe', 2, 60, { modo: 'inverso' }], ['Lado de Elite', 'afundo', 2, 90, { modo: 'mista', vel: .8 }]],
  freio: [
    ['Semáforo Calmo', 'sentado', 0, 60, {}], ['Semáforo Correndo', 'corrida', 1, 60, {}], ['Semáforo ao Contrário', 'marcha', 1, 60, { modo: 'invertido' }],
    ['Só os Pares', 'polichinelo', 1, 60, { modo: 'par' }], ['Feira de Frutas', 'agachamento', 0, 60, { modo: 'fruta' }], ['Só Futebol', 'drible', 1, 60, { modo: 'bola' }],
    ['Freio no Salto', 'salto', 2, 45, {}], ['Contrário Veloz', 'lateral', 2, 60, { modo: 'invertido' }], ['Bola Certa no Ataque', 'afundo', 2, 60, { modo: 'bola' }], ['Freio de Elite', 'corrida', 2, 90, { modo: 'par', vel: .85 }]],
  eco: [
    ['Eco Suave', 'sentado', 0, 60, {}], ['Eco na Marcha', 'marcha', 0, 90, {}], ['Eco Agachado', 'agachamento', 1, 90, {}],
    ['Eco ao Contrário', 'parado', 1, 90, { inverso: true }], ['Seis Cores', 'parado', 1, 90, { pads: 6 }], ['Eco na Prancha', 'prancha', 1, 60, {}],
    ['Eco Veloz', 'polichinelo', 2, 90, { vel: .7 }], ['Equilibrista', 'equilibrio', 1, 90, { len: 3 }], ['Seis ao Contrário', 'afundo', 2, 120, { pads: 6, inverso: true }], ['Memória de Elite', 'corrida', 2, 120, { pads: 6, len: 4 }]],
  mochila: [
    ['Três Números', 'sentado', 0, 90, {}], ['Mochila de Letras', 'marcha', 0, 90, { tipo: 'letra', tarefa: '10 passos no lugar' }], ['Bolas e Troféus', 'parado', 0, 90, { tipo: 'emoji', tarefa: '5 palmas' }],
    ['De Trás pra Frente', 'agachamento', 1, 90, { ordem: 'inv' }], ['Em Ordem', 'polichinelo', 1, 90, { ordem: 'cresc', tarefa: '8 polichinelos' }], ['Letras Invertidas', 'flexao', 1, 90, { tipo: 'letra', ordem: 'inv', tarefa: '3 flexões' }],
    ['Esportes na Memória', 'afundo', 1, 90, { tipo: 'emoji', q: 4, tarefa: '6 avanços' }], ['Mochila Cheia', 'salto', 2, 120, { q: 6, tarefa: '4 saltos' }], ['Letras em Ordem', 'corrida', 2, 120, { tipo: 'letra', ordem: 'cresc', tarefa: 'corra 5 segundos' }], ['Mochila de Elite', 'prancha', 2, 120, { q: 6, ordem: 'inv', tarefa: 'segure a prancha' }]],
  regra: [
    ['Par ou Maior', 'parado', 0, 60, { par: 'a' }], ['Letras Trocadas', 'marcha', 0, 60, { par: 'b' }], ['Forma ou Cor', 'sentado', 0, 60, { par: 'c' }],
    ['Número ou Letra', 'agachamento', 1, 60, { par: 'd' }], ['Cinquenta ou M', 'polichinelo', 1, 60, { par: 'e' }], ['Vira Rápido', 'corrida', 1, 60, { par: 'a', troca: 2 }],
    ['Forma Relâmpago', 'lateral', 1, 60, { par: 'c', troca: 2 }], ['Alfabeto em Giro', 'afundo', 2, 90, { par: 'b', troca: 2 }], ['Capitão do Time', 'drible', 2, 90, { par: 'd', troca: 2 }], ['Virada de Elite', 'salto', 2, 120, { par: 'e', troca: 1 }]],
  conta: [
    ['Somas Leves', 'sentado', 0, 60, { ops: ['+'] }], ['Tirando de Letra', 'marcha', 0, 60, { ops: ['-'] }], ['Soma e Tira', 'agachamento', 1, 60, { ops: ['+', '-'] }],
    ['Tabuada no Pulo', 'polichinelo', 1, 60, { ops: ['×'] }], ['Número que Falta', 'parado', 1, 90, { ops: ['+'], alvo: true }], ['Corrida das Contas', 'corrida', 1, 90, {}],
    ['Troco do Dia', 'afundo', 2, 60, { ops: ['-'], max: 100 }], ['Falta Quanto?', 'equilibrio', 2, 90, { ops: ['-'], alvo: true }], ['Tabuada de Boxe', 'boxe', 2, 60, { ops: ['×'] }], ['Calculadora Humana', 'salto', 2, 120, { max: 99 }]],
  intrusa: Object.entries({ esporte: 'Material de Jogo', frutas: 'Na Feira', animais: 'Bichos', corpo: 'Anatomia', luta: 'No Tatame', agua: 'Na Água', musica: 'Na Banda', transporte: 'No Trânsito', cozinha: 'Na Cozinha', ferramentas: 'Na Oficina' })
    .map(([tema, nome], i) => [nome, ['sentado', 'marcha', 'agachamento', 'polichinelo', 'parado', 'boxe', 'equilibrio', 'corrida', 'afundo', 'lateral'][i], i < 3 ? 0 : i < 7 ? 1 : 2, 60, { tema }]),
  radar: [
    ['Radar Inicial', 'sentado', 0, 90, { n: 5 }], ['Só Números', 'parado', 0, 90, { abc: '0123456789' }], ['Só Letras', 'marcha', 0, 90, { abc: 'ABCDEFGHJKLM' }],
    ['Códigos Deitados', 'prancha', 0, 60, {}], ['Em Pé e Deitado', 'equilibrio', 1, 90, {}], ['Quatro Alvos', 'agachamento', 1, 90, { q: 4 }],
    ['Senha Longa', 'parado', 2, 120, { len: 5 }], ['Binário', 'polichinelo', 2, 120, { abc: '01AB', len: 4 }], ['Grade Grande', 'corrida', 2, 120, { n: 9, q: 4 }], ['Radar de Elite', 'afundo', 2, 150, { n: 9, q: 5 }]],
  comando: [
    ['Dois Cones', 'lateral', 0, 60, { cones: 2 }], ['Triângulo', 'lateral', 0, 60, { cones: 3 }], ['Quadrado', 'corrida', 1, 90, {}],
    ['Cores na Quadra', 'corrida', 1, 90, { modo: 'cor' }], ['Conta e Corre', 'corrida', 1, 90, { modo: 'conta' }], ['Dupla Missão', 'corrida', 1, 90, { modo: 'dupla', vel: 1.4 }],
    ['Cone Oposto', 'lateral', 2, 90, { modo: 'inverso', vel: 1.2 }], ['Defesa de Futebol', 'drible', 2, 120, { extra: 'gira' }], ['Bloqueio de Vôlei', 'salto', 2, 90, { cones: 3, extra: 'salta' }], ['Pivô de Futsal', 'agachamento', 2, 120, { cones: 5, modo: 'conta', extra: 'agacha' }]]
};
const opcao = (jogo, i) => { const [nome, mov, lv, secs, o] = OPCOES[jogo][i]; return { jogo, i, nome, mov, secs, o: { ...o, lv } }; };

// público: [ícone, descrição curta, jogos usados, nível das opções, nomes]
const PUBLICOS = {
  'Alto Rendimento': ['🏆', 'Reação e decisão para quem compete.', ['lados', 'comando', 'freio', 'relampago', 'regra', 'cores'], 2,
    ['Olho de Craque', 'Leitura de Jogo', 'Contra-Ataque', 'Muralha', 'Último Lance', 'Pressão Alta', 'Tempo de Bola', 'Virada', 'Camisa 10', 'Final de Campeonato']],
  'Para Ativar': ['🔥', 'Aquecimento do cérebro antes do treino.', ['relampago', 'freio', 'lados', 'escada', 'cores'], 1,
    ['Liga o Cérebro', 'Primeiro Apito', 'Aquecimento A', 'Aquecimento B', 'Despertar', 'Faísca', 'Pré-Jogo', 'Ligado no 220', 'Largada', 'Modo Atenção']],
  '50+': ['🌿', 'Ritmo tranquilo e movimentos seguros.', ['escada', 'intrusa', 'eco', 'mochila', 'conta'], 0,
    ['Mente Ativa', 'Álbum de Memória', 'Boa Prosa', 'Jardim', 'Caminhada Esperta', 'Domingo', 'Lembrança Boa', 'Passo Firme', 'Café e Cabeça', 'Vida Leve']],
  'Crianças e Adolescentes': ['🚀', 'Brincadeira com atenção e movimento.', ['relampago', 'eco', 'lados', 'freio', 'intrusa'], 0,
    ['Missão Foguete', 'Caça ao Alvo', 'Super Reflexo', 'Ilha do Tesouro', 'Pula-Pula', 'Heróis', 'Safári', 'Videogame Vivo', 'Recreio', 'Campeãozinho']],
  'Produtividade': ['💼', 'Foco antes do estudo ou do trabalho.', ['escada', 'radar', 'regra', 'conta', 'mochila'], 1,
    ['Foco Total', 'Segunda-Feira', 'Antes da Prova', 'Reunião Afiada', 'Pausa Ativa', 'Mente Clara', 'Sem Distração', 'Fim de Tarde', 'Raciocínio Rápido', 'Alta Concentração']],
  'No Sofá': ['🛋️', 'Sem sair do lugar.', ['escada', 'conta', 'intrusa', 'radar', 'eco', 'regra'], 0,
    ['Sofá 1', 'Antes de Dormir', 'Intervalo da Novela', 'Fim de Semana', 'Chuva Lá Fora', 'Relax Esperto', 'Cinco Minutos', 'Poltrona Ativa', 'Café da Tarde', 'Só Descontrair']],
  'Saúde Cognitiva': ['🧩', 'Corpo e cabeça ao mesmo tempo.', ['cores', 'conta', 'mochila', 'eco', 'intrusa', 'comando'], 1,
    ['Dupla Tarefa 1', 'Dupla Tarefa 2', 'Dupla Tarefa 3', 'Coordenação', 'Circuito da Memória', 'Equilíbrio e Foco', 'Ritmo e Razão', 'Passo a Passo', 'Cérebro em Forma', 'Constância']]
};
const TREINOS = Object.entries(PUBLICOS).flatMap(([pub, [icon, desc, jogos, lv, nomes]], p) => nomes.map((nome, n) => {
  const partes = [0, 1, 2].map(k => {
    const jogo = jogos[(n + k * (n < jogos.length ? 1 : 2)) % jogos.length];
    const alvo = Math.min(9, lv * 3 + (n + k) % 4);
    return [jogo, alvo];
  });
  return { id: `p${p}t${n}`, nome, pub, icon, desc, partes };
}));

/* Exercícios: nome, instrução e duas posições do boneco.
   Pose: cabeça, pescoço, quadril, cotovelo E, mão E, cotovelo D, mão D, joelho E, pé E, joelho D, pé D */
const EM_PE = [60,18, 60,30, 60,66, 48,46, 44,62, 72,46, 76,62, 54,88, 50,110, 66,88, 70,110];
const pose = (base, muda) => base.map((v, i) => i in muda ? muda[i] : v);
const AGACHADO = [60,38, 60,50, 52,80, 74,56, 90,54, 76,60, 94,60, 74,84, 56,110, 80,86, 68,110];
const FLEX_A = [98,62, 88,68, 58,82, 90,88, 88,108, 84,90, 82,108, 40,92, 20,106, 42,94, 24,108];
const MOVS = {
  parado: ['Parado, em pé', 'Em pé, pés na largura do quadril. Só a cabeça trabalha.', EM_PE, pose(EM_PE, { 1: 20, 3: 32 })],
  sentado: ['Sentado', 'Sente com a coluna reta e os pés no chão.', [52,34, 52,46, 52,80, 60,62, 74,70, 62,64, 78,72, 82,82, 82,110, 84,86, 86,110], [52,36, 52,48, 52,80, 60,64, 74,70, 62,66, 78,72, 82,82, 82,110, 84,86, 86,110]],
  marcha: ['Marcha no lugar', 'Levante um joelho de cada vez, sem correr.', pose(EM_PE, { 14: 78, 15: 74, 16: 76, 17: 92 }), pose(EM_PE, { 18: 42, 19: 74, 20: 44, 21: 92 })],
  corrida: ['Corrida no lugar', 'Corra no lugar, na ponta dos pés.', [60,16, 60,28, 60,62, 46,40, 50,24, 74,50, 80,62, 80,66, 72,88, 56,86, 48,106], [60,16, 60,28, 60,62, 46,50, 40,62, 74,40, 70,24, 64,86, 72,106, 40,66, 48,88]],
  agachamento: ['Agachamento', 'Quadril para trás, joelhos na linha dos pés, peito aberto.', EM_PE, AGACHADO],
  flexao: ['Flexão (pode apoiar os joelhos)', 'Corpo em linha, desça o peito e empurre o chão.', FLEX_A, [100,80, 90,86, 58,94, 76,88, 88,108, 70,90, 82,108, 40,100, 20,106, 42,102, 24,108]],
  prancha: ['Prancha', 'Antebraços no chão, barriga firme, corpo em linha.', [100,74, 90,80, 58,88, 88,106, 106,106, 84,108, 100,108, 40,96, 20,106, 42,98, 24,108], [100,76, 90,82, 58,90, 88,106, 106,106, 84,108, 100,108, 40,98, 20,106, 42,100, 24,108]],
  polichinelo: ['Polichinelo', 'Abra pernas e braços ao mesmo tempo e volte.', pose(EM_PE, { 7: 46, 9: 62, 13: 46, 11: 62 }), [60,14, 60,26, 60,62, 40,18, 48,2, 80,18, 72,2, 44,86, 28,108, 76,86, 92,108]],
  afundo: ['Avanço', 'Dê um passo à frente e desça os dois joelhos. Alterne.', EM_PE, [60,36, 60,48, 60,82, 50,64, 56,80, 70,64, 64,80, 86,84, 88,110, 46,104, 24,108]],
  lateral: ['Deslocamento lateral', 'Passos curtos para os lados, joelhos levemente dobrados.', [40,26, 40,38, 40,72, 26,52, 22,66, 54,52, 58,66, 30,90, 20,110, 52,90, 58,110], [80,26, 80,38, 80,72, 66,52, 62,66, 94,52, 98,66, 68,90, 62,110, 90,90, 100,110]],
  salto: ['Saltos curtos', 'Salte baixo e caia macio, joelhos soltos.', [60,32, 60,44, 60,76, 46,58, 40,72, 74,58, 80,72, 50,94, 52,112, 70,94, 68,112], [60,6, 60,18, 60,52, 46,14, 40,2, 74,14, 80,2, 54,72, 52,94, 66,72, 68,94]],
  equilibrio: ['Equilíbrio em um pé', 'Fique em um pé só. Troque de perna na metade do tempo.', pose(EM_PE, { 6: 30, 7: 38, 8: 14, 9: 34, 10: 90, 11: 38, 12: 106, 13: 34, 18: 78, 19: 82, 20: 66, 21: 94 }), pose(EM_PE, { 6: 30, 7: 38, 8: 14, 9: 42, 10: 90, 11: 38, 12: 106, 13: 28, 18: 80, 19: 78, 20: 70, 21: 92 })],
  boxe: ['Socos no ar', 'Base de luta, soque alternando e proteja o rosto.', pose(EM_PE, { 6: 44, 7: 46, 8: 52, 9: 30, 10: 84, 11: 32, 12: 108, 13: 30, 15: 44, 19: 76 }), pose(EM_PE, { 6: 40, 7: 36, 8: 16, 9: 32, 10: 78, 11: 44, 12: 70, 13: 30, 15: 44, 19: 76 })],
  drible: ['Toques de bola', 'Toque a bola (ou imagine) alternando os pés.', pose(EM_PE, { 14: 74, 15: 84, 16: 88, 17: 96 }), pose(EM_PE, { 18: 46, 19: 84, 20: 32, 21: 96 })]
};
function figura(mov) {
  const path = p => { const [hx, hy, nx, ny, qx, qy, e1, e2, e3, e4, d1, d2, d3, d4, k1, k2, f1, f2, k3, k4, f3, f4] = p;
    return [`M${nx} ${ny}L${qx} ${qy}M${nx} ${ny}L${e1} ${e2}L${e3} ${e4}M${nx} ${ny}L${d1} ${d2}L${d3} ${d4}M${qx} ${qy}L${k1} ${k2}L${f1} ${f2}M${qx} ${qy}L${k3} ${k4}L${f3} ${f4}`, hx, hy]; };
  const [, , a, b] = MOVS[mov], A = path(a), B = path(b), dur = mov === 'sentado' || mov === 'prancha' || mov === 'parado' || mov === 'equilibrio' ? '2.6s' : '1.3s';
  const an = (attr, x, y) => `<animate attributeName="${attr}" dur="${dur}" repeatCount="indefinite" values="${x};${y};${x}"/>`;
  return `<svg class="boneco" viewBox="0 0 120 122" role="img" aria-label="${MOVS[mov][0]}"><path d="M6 116H114" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
    <path d="${A[0]}" fill="none" stroke="#1d4ed8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${an('d', A[0], B[0])}</path>
    <circle cx="${A[1]}" cy="${A[2]}" r="10" fill="#f59e0b">${an('cx', A[1], B[1])}${an('cy', A[2], B[2])}</circle></svg>`;
}
