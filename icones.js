'use strict';
/* Ícones de linha próprios (24x24), no lugar de emojis. */
const TRACOS = {
  escada: 'M3 20h5v-5h5v-5h5V5h3', cores: 'M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2.2-.6-1.4.3-2.8 2-2.8H18a3 3 0 003-3c0-5.5-4-10-9-10zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
  relampago: 'M13 2L4 14h7l-1 8 9-12h-7z', lados: 'M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18',
  freio: 'M8.5 3h7L21 8.500v7L15.500 21h-7L3 15.500v-7zM8 12h8', eco: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  mochila: 'M6 9a6 6 0 0112 0v12H6zM9 4V3h6v1M9 13h6v4H9z', regra: 'M4 9a8 8 0 0114-3l2 2M20 4v4h-4M20 15a8 8 0 01-14 3l-2-2M4 20v-4h4',
  conta: 'M5 7h6M8 4v6M14 7h6M5 15l6 6M11 15l-6 6M14 16h6M14 20h6', intrusa: 'M4 7V5h16v2M12 5v14M9 19h6',
  radar: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5M11 8v6M8 11h6', comando: 'M3 10v4h4l9 5V5l-9 5zM19 9a4 4 0 010 6',
  inicio: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', treinos: 'M9 4h6v3H9zM9 5H5v16h14V5h-4M8 12h8M8 16h5',
  jogos: 'M7 7h10a5 5 0 015 5v2a3 3 0 01-5.500 1.700L15 14H9l-1.500 1.700A3 3 0 012 14v-2a5 5 0 015-5zM7 10v3M5.500 11.500h3M16 11h.01M18 13h.01',
  resultados: 'M3 3v18h18M7 15l4-5 3 3 6-7', ranking: 'M7 4h10v5a5 5 0 01-10 0zM7 6H4v1a4 4 0 004 4M17 6h3v1a4 4 0 01-4 4M12 14v4M8 21h8M9 18h6',
  pessoa: 'M12 3a4.500 4.500 0 100 9 4.500 4.500 0 000-9zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7', enviar: 'M21 3L10 14M21 3l-7 18-4-7-7-4z',
  estrela: 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200-5.600-3.100L6.400 20l1.200-6.200L3 9.500l6.300-.8z',
  cerebro: 'M12 5a3.500 3.500 0 00-6.500 1.500A3.500 3.500 0 004 12a3.500 3.500 0 002 5.500A3.500 3.500 0 0012 19zm0 0a3.500 3.500 0 016.500 1.500A3.500 3.500 0 0120 12a3.500 3.500 0 01-2 5.500A3.500 3.500 0 0112 19',
  alvo: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12h.01', camera: 'M3 8h4l2-3h6l2 3h4v12H3zM12 10a4 4 0 100 8 4 4 0 000-8z',
  sino: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', check: 'M4 12l5 5L20 6', chama: 'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2 1-4 2.500-5 0 2 1 3 2 3 1-2 .5-6 1.500-9z',
  folha: 'M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8', foguete: 'M12 3c4 2 5 7 4 12H8C7 10 8 5 12 3zM8 13l-3 3v3l4-2M16 13l3 3v3l-4-2M12 8h.01M10 19l2 3 2-3',
  pasta: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16', sofa: 'M5 11V7h14v4M3 11h3v4h12v-4h3v8H3zM6 19v2M18 19v2', trofeu: 'M7 4h10v5a5 5 0 01-10 0zM12 14v4M8 21h8M9 18h6', mais: 'M4 12h16M12 4v16'
};
const ic = (nome, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRACOS[nome] || TRACOS.alvo}"/></svg>`;
Object.keys(GAMES).forEach(id => GAMES[id].icon = ic(id));
const ICONE_PUBLICO = { 'Alto Rendimento': 'trofeu', 'Para Ativar': 'chama', '50+': 'folha', 'Crianças e Adolescentes': 'foguete', 'Produtividade': 'pasta', 'No Sofá': 'sofa', 'Saúde Cognitiva': 'cerebro' };
TREINOS.forEach(t => t.icon = ic(ICONE_PUBLICO[t.pub]));
