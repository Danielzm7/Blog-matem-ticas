/* Encabezados de sección con ilustración propia por materia (solo decoración).
   Busca elementos .sh[data-materia][data-art] y les agrega un dibujo SVG; si este archivo no carga,
   el encabezado se ve igual de bien, solo sin el dibujo. No toca ningún elemento funcional. */
(function(){
'use strict';
var K = '#202D4A', C = {y:'#FFD66B', b:'#59B9E9', r:'#FF827C', m:'#83D7BC', l:'#B9A5F1', p:'#F7C8D9', w:'#fff', c:'#FFF1C9', g:'#B7E86B', t:'#E8A87C'};
var ST = ' stroke="' + K + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
var txt = function(t, y, s, f){ return '<text y="' + y + '" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="' + s + '" fill="' + (f || K) + '">' + t + '</text>'; };
var tile = function(t, f, s){ return '<rect x="-24" y="-24" width="48" height="48" rx="11" fill="' + (f || C.w) + '"' + ST + '/>' + txt(t, (s || 32) * .36, s || 32); };
var DOTS = {1:[[0,0]], 2:[[-10,-10],[10,10]], 3:[[-12,-12],[0,0],[12,12]], 4:[[-10,-10],[10,-10],[-10,10],[10,10]], 5:[[-11,-11],[11,-11],[0,0],[-11,11],[11,11]], 6:[[-10,-12],[10,-12],[-10,0],[10,0],[-10,12],[10,12]]};
/* piezas: se dibujan en un cuadro de -30 a 30 */
var P = {
  num: function(a){ return tile(a[0], a[1]); },
  letra: function(a){ return tile(a[0], a[1], a[0].length > 1 ? 24 : 34); },
  dado: function(a){ return '<rect x="-24" y="-24" width="48" height="48" rx="11" fill="' + a[1] + '"' + ST + '/>' + DOTS[a[0]].map(function(d){ return '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="4.2" fill="' + K + '"/>'; }).join(''); },
  tri: function(a){ return '<polygon points="-27,22 27,22 0,-26" fill="' + a[0] + '"' + ST + '/>'; },
  circ: function(a){ return '<circle r="24" fill="' + a[0] + '"' + ST + '/>'; },
  cuad: function(a){ return '<rect x="-23" y="-23" width="46" height="46" rx="6" fill="' + a[0] + '"' + ST + '/>'; },
  estrella: function(a){ return '<polygon points="0,-27 8,-9 27,-8 12,5 17,25 0,14 -17,25 -12,5 -27,-8 -8,-9" fill="' + a[0] + '"' + ST + '/>'; },
  abaco: function(){ var s = '<rect x="-30" y="-25" width="60" height="50" rx="7" fill="' + C.c + '"' + ST + '/>'; [[-14,[C.r,C.r,C.y]],[0,[C.b,C.m,C.m,C.b]],[14,[C.l,C.y]]].forEach(function(r){ s += '<line x1="-23" y1="' + r[0] + '" x2="23" y2="' + r[0] + '" stroke="' + K + '" stroke-width="2.5"/>'; r[1].forEach(function(f, i){ s += '<circle cx="' + (-16 + i * 11) + '" cy="' + r[0] + '" r="5" fill="' + f + '"' + ST.replace('3"', '2.4"') + '/>'; }); }); return s; },
  mas: function(a){ return '<path d="M-8-26h16v18h18v16h-18v18h-16V8h-18v-16h18z" fill="' + a[0] + '"' + ST + '/>'; },
  menos: function(a){ return '<rect x="-26" y="-9" width="52" height="18" rx="6" fill="' + a[0] + '"' + ST + '/>'; },
  igual: function(a){ return '<rect x="-26" y="-20" width="52" height="14" rx="5" fill="' + a[0] + '"' + ST + '/><rect x="-26" y="6" width="52" height="14" rx="5" fill="' + a[0] + '"' + ST + '/>'; },
  bloques: function(){ return '<rect x="-30" y="2" width="28" height="28" rx="5" fill="' + C.r + '"' + ST + '/><rect x="2" y="2" width="28" height="28" rx="5" fill="' + C.b + '"' + ST + '/><rect x="-14" y="-28" width="28" height="28" rx="5" fill="' + C.y + '"' + ST + '/><circle cx="-16" cy="16" r="4" fill="#fff"/><circle cx="16" cy="16" r="4" fill="#fff"/><circle cx="0" cy="-14" r="4" fill="#fff"/>'; },
  reloj: function(){ return '<circle r="26" fill="#fff"' + ST + '/><path d="M0 0V-15M0 0l11 7" stroke="' + K + '" stroke-width="4" stroke-linecap="round" fill="none"/><circle r="3" fill="' + C.r + '"/>'; },
  regla: function(){ var s = '<rect x="-32" y="-11" width="64" height="22" rx="5" fill="' + C.y + '"' + ST + '/>'; for (var i = -24; i <= 24; i += 8) s += '<line x1="' + i + '" y1="-11" x2="' + i + '" y2="' + (i % 16 === 0 ? -1 : -5) + '" stroke="' + K + '" stroke-width="2.4"/>'; return s; },
  puzzle: function(a){ return '<path d="M-24-24h18a8 8 0 1 1 12 0h18v18a8 8 0 1 0 0 12v18h-18a8 8 0 1 0-12 0h-18z" fill="' + a[0] + '"' + ST + '/>'; },
  rueda: function(){ var cs = [C.r, C.y, C.m, C.b, C.l, C.p], s = ''; for (var i = 0; i < 6; i++){ var a0 = i * 60 * Math.PI / 180, a1 = (i + 1) * 60 * Math.PI / 180; s += '<path d="M0 0L' + (27 * Math.sin(a0)).toFixed(1) + ' ' + (-27 * Math.cos(a0)).toFixed(1) + 'A27 27 0 0 1 ' + (27 * Math.sin(a1)).toFixed(1) + ' ' + (-27 * Math.cos(a1)).toFixed(1) + 'Z" fill="' + cs[i] + '"' + ST.replace('3"', '2.4"') + '/>'; } return s + '<circle r="6" fill="#fff"' + ST + '/>'; },
  medalla: function(){ return '<path d="M-14-28l9 22M14-28l-9 22" stroke="' + K + '" stroke-width="3" fill="none"/><path d="M-16-28h12l-4 12zM16-28h-12l4 12z" fill="' + C.r + '"' + ST.replace('3"', '2.4"') + '/><circle cy="10" r="19" fill="' + C.y + '"' + ST + '/>' + txt('1', 21, 22); },
  pantalla: function(){ return '<rect x="-30" y="-22" width="60" height="42" rx="8" fill="#fff"' + ST + '/><polygon points="-8,-10 14,0 -8,10" fill="' + C.r + '"' + ST + '/><path d="M-12 28h24" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>'; },
  hoja: function(a){ return '<path d="M-22-28h30l14 14v42h-44z" fill="#fff"' + ST + '/><path d="M8-28v14h14" fill="' + C.c + '"' + ST + '/><path d="M-14-6h26M-14 4h26M-14 14h16" stroke="' + K + '" stroke-width="2.6" stroke-linecap="round"/>' + (a && a[0] ? '<circle cx="14" cy="16" r="9" fill="' + a[0] + '"' + ST.replace('3"', '2.4"') + '/>' : ''); },
  lapiz: function(){ return '<g transform="rotate(-40)"><rect x="-8" y="-30" width="16" height="48" fill="' + C.y + '"' + ST + '/><polygon points="-8,18 8,18 0,32" fill="' + C.c + '"' + ST + '/><rect x="-8" y="-30" width="16" height="9" fill="' + C.p + '"' + ST + '/></g>'; },
  calendario: function(a){ return '<rect x="-26" y="-24" width="52" height="50" rx="8" fill="#fff"' + ST + '/><path d="M-26-8h52" stroke="' + K + '" stroke-width="3"/><rect x="-26" y="-24" width="52" height="16" rx="8" fill="' + C.r + '"' + ST + '/>' + txt(a && a[0] || '7', 18, 26); },
  manos: function(){ return '<path d="M0 22C-30 4-28-14-14-18c8-2 12 2 14 6 2-4 6-8 14-6 14 4 16 22-14 40z" fill="' + C.r + '"' + ST + '/>'; },
  /* Español */
  libro: function(){ return '<path d="M-30-18c10-4 20-4 30 2v36c-10-6-20-6-30-2z" fill="#fff"' + ST + '/><path d="M30-18c-10-4-20-4-30 2v36c10-6 20-6 30-2z" fill="' + C.c + '"' + ST + '/><path d="M-22-8c6-1 12 0 17 3M-22 2c6-1 12 0 17 3M22-8c-6-1-12 0-17 3M22 2c-6-1-12 0-17 3" stroke="' + K + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>'; },
  globo: function(a){ return '<path d="M-28-18h56a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H-6l-12 12v-12h-10a6 6 0 0 1-6-6v-22a6 6 0 0 1 6-6z" fill="#fff"' + ST + '/>' + txt(a && a[0] || '¡Hola!', 5, a && a[0] && a[0].length > 3 ? 15 : 22); },
  signos: function(a){ return tile(a && a[0] || '¿?', a && a[1] || C.l, 28); },
  cartas: function(){ return '<g transform="rotate(-14)"><rect x="-22" y="-26" width="34" height="48" rx="7" fill="' + C.p + '"' + ST + '/></g><g transform="rotate(10)"><rect x="-12" y="-24" width="34" height="48" rx="7" fill="#fff"' + ST + '/><path d="M-4-10h18M-4 0h18M-4 10h10" stroke="' + K + '" stroke-width="2.4" stroke-linecap="round"/></g>'; },
  lupa: function(a){ return '<circle cx="-4" cy="-4" r="17" fill="' + (a && a[0] || '#fff') + '"' + ST + '/><path d="M9 9l17 17" stroke="' + K + '" stroke-width="7" stroke-linecap="round"/><path d="M-12-10a10 10 0 0 1 8-6" stroke="' + K + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>'; },
  pergamino: function(){ return '<path d="M-22-24h40a8 8 0 0 1 0 16h-6v28a8 8 0 0 1-16 0H-22a8 8 0 0 1 0-16h4V-8a8 8 0 0 1 4-16z" fill="' + C.c + '"' + ST + '/><path d="M-8-12h16M-8-2h16M-8 8h10" stroke="' + K + '" stroke-width="2.4" stroke-linecap="round"/>'; },
  /* Naturales */
  hoja2: function(a){ return '<path d="M-24 22C-28-8-8-28 24-26 26 6 6 28-24 22z" fill="' + (a && a[0] || C.g) + '"' + ST + '/><path d="M-24 22C-8 8 6-4 20-20" stroke="' + K + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>'; },
  brote: function(){ return '<path d="M0 28V4" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/><path d="M0 8C-4-8-16-14-28-10 -26 4-14 12 0 8z" fill="' + C.m + '"' + ST + '/><path d="M0 4C2-14 14-22 28-18 28-2 14 6 0 4z" fill="' + C.g + '"' + ST + '/><path d="M-12 28h24" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>'; },
  flor: function(a){ var s = '<path d="M0 8V30" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/>'; for (var i = 0; i < 5; i++){ var an = i * 72 * Math.PI / 180; s += '<circle cx="' + (13 * Math.sin(an)).toFixed(1) + '" cy="' + (-10 - 13 * Math.cos(an)).toFixed(1) + '" r="9" fill="' + (a && a[0] || C.p) + '"' + ST.replace('3"', '2.4"') + '/>'; } return s + '<circle cy="-10" r="7" fill="' + C.y + '"' + ST.replace('3"', '2.4"') + '/>'; },
  gota: function(a){ return '<path d="M0-28C-14-10-22-2-22 8a22 22 0 0 0 44 0C22-2 14-10 0-28z" fill="' + (a && a[0] || C.b) + '"' + ST + '/><path d="M-10 10a10 10 0 0 0 8 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'; },
  celula: function(){ return '<ellipse rx="30" ry="24" fill="' + C.m + '"' + ST + '/><circle cx="-4" cy="-2" r="10" fill="' + C.l + '"' + ST + '/><circle cx="-4" cy="-2" r="3.5" fill="' + K + '"/><circle cx="16" cy="8" r="4" fill="' + C.y + '"' + ST.replace('3"', '2"') + '/><circle cx="14" cy="-10" r="3" fill="' + C.r + '"' + ST.replace('3"', '2"') + '/>'; },
  matraz: function(){ return '<path d="M-8-28h16M-6-28v18L-24 18a6 6 0 0 0 5 10h38a6 6 0 0 0 5-10L6-10v-18" fill="#fff"' + ST + '/><path d="M-17 8h34l7 12a3 3 0 0 1-3 5h-42a3 3 0 0 1-3-5z" fill="' + C.m + '"/><circle cx="-4" cy="2" r="2.5" fill="' + K + '"/><circle cx="6" cy="-4" r="2" fill="' + K + '"/>'; },
  sol: function(){ var s = '<circle r="15" fill="' + C.y + '"' + ST + '/>'; for (var i = 0; i < 8; i++){ var an = i * 45 * Math.PI / 180; s += '<line x1="' + (21 * Math.sin(an)).toFixed(1) + '" y1="' + (-21 * Math.cos(an)).toFixed(1) + '" x2="' + (29 * Math.sin(an)).toFixed(1) + '" y2="' + (-29 * Math.cos(an)).toFixed(1) + '" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>'; } return s; },
  mariposa: function(){ return '<path d="M0-4C-10-30-34-26-28-6-26 4-12 6 0 0 12 6 26 4 28-6 34-26 10-30 0-4z" fill="' + C.l + '"' + ST + '/><path d="M0-6V16" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/><path d="M0-6C-4-16-8-20-12-22M0-6C4-16 8-20 12-22" stroke="' + K + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="-14" cy="-8" r="4" fill="#fff"/><circle cx="14" cy="-8" r="4" fill="#fff"/>'; },
  pez: function(){ return '<path d="M-26 0C-12-20 12-20 24 0 12 20-12 20-26 0zM24 0l14-14v28z" fill="' + C.b + '"' + ST + '/><circle cx="-12" cy="-3" r="3" fill="' + K + '"/>'; },
  /* Sociales */
  planeta: function(){ return '<circle r="26" fill="' + C.b + '"' + ST + '/><path d="M-14-14c10 2 12 10 4 14s-2 12-10 12M12-18c-2 8 6 10 10 8M6 8c6-2 12 4 10 10" fill="' + C.g + '" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/>'; },
  mapa: function(){ return '<path d="M-30-18l20 6 20-6 20 6v36l-20-6-20 6-20-6z" fill="' + C.c + '"' + ST + '/><path d="M-10-12v36M10-18v36" stroke="' + K + '" stroke-width="2.4"/><path d="M-22 6c6-8 10 4 16-4M14-6c4 8 10-2 14 4" stroke="' + C.r + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="1 5"/>'; },
  pin: function(){ return '<path d="M0 30C-16 12-22 4-22-6a22 22 0 0 1 44 0c0 10-6 18-22 36z" fill="' + C.r + '"' + ST + '/><circle cy="-6" r="8" fill="#fff"' + ST + '/>'; },
  brujula: function(){ return '<circle r="26" fill="#fff"' + ST + '/><circle r="19" fill="' + C.c + '" stroke="' + K + '" stroke-width="2"/><polygon points="0,-17 6,0 -6,0" fill="' + C.r + '"' + ST.replace('3"', '2"') + '/><polygon points="0,17 6,0 -6,0" fill="' + K + '"/>'; },
  monumento: function(){ return '<path d="M-28 28h56M-22 28V-4M-8 28V-4M8 28V-4M22 28V-4" stroke="' + K + '" stroke-width="5" stroke-linecap="round" fill="none"/><polygon points="-30,-6 0,-28 30,-6" fill="' + C.y + '"' + ST + '/><rect x="-30" y="26" width="60" height="6" rx="2" fill="' + C.c + '"' + ST.replace('3"', '2.4"') + '/>'; },
  bandera: function(a){ return '<path d="M-18 30V-28" stroke="' + K + '" stroke-width="4.5" stroke-linecap="round"/><path d="M-18-26c10-6 18 6 28 0s14-4 16 0v22c-2-4-6-4-16 0s-18-6-28 0z" fill="' + (a && a[0] || C.r) + '"' + ST + '/>'; },
  barco: function(){ return '<path d="M-28 10h56l-8 16h-40z" fill="' + C.r + '"' + ST + '/><path d="M0 8V-26" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/><path d="M2-24c14 6 18 18 18 28H2z" fill="#fff"' + ST + '/><path d="M-4-14c-8 6-12 12-12 18h12z" fill="' + C.y + '"' + ST + '/>'; },
  casas: function(){ return '<rect x="-30" y="-2" width="26" height="28" fill="' + C.y + '"' + ST + '/><polygon points="-33,-2 -17,-18 -1,-2" fill="' + C.r + '"' + ST + '/><rect x="2" y="-12" width="28" height="38" fill="' + C.b + '"' + ST + '/><polygon points="-1,-12 16,-28 33,-12" fill="' + C.m + '"' + ST + '/><rect x="-21" y="10" width="8" height="16" fill="#fff"' + ST.replace('3"', '2"') + '/><rect x="10" y="2" width="9" height="9" fill="#fff"' + ST.replace('3"', '2"') + '/>'; },
  chispa: function(a){ return '<path d="M0-12C1-4 4-1 12 0 4 1 1 4 0 12-1 4-4 1-12 0-4-1-1-4 0-12z" fill="' + (a && a[0] || C.y) + '"' + ST.replace('3"', '2"') + '/>'; }
};
/* composición: [pieza, x, y, escala, giro, ...argumentos] en un lienzo de 260×160 */
var R = {
  mate: {
    mundos: [['abaco',150,90,1.9,-5],['dado',40,38,.62,-10,3,C.y],['tri',234,34,.55,10,C.m],['num',34,134,.5,8,7,C.b]],
    juegos: [['puzzle',120,88,2,-8,C.y],['dado',232,48,.7,10,5,C.b],['mas',40,128,.5,-6,C.m],['estrella',44,34,.42,0,C.l]],
    ruleta: [['rueda',130,88,1.9,0],['dado',238,40,.6,12,6,C.p],['estrella',30,134,.5,0,C.y]],
    reto: [['calendario',142,88,1.9,-4,'7'],['estrella',34,38,.55,10,C.y],['num',234,128,.55,8,'?',C.l]],
    logros: [['medalla',140,90,1.9,-4],['estrella',44,40,.6,10,C.y],['estrella',234,128,.45,-10,C.r]],
    videos: [['pantalla',138,90,1.9,-3],['tri',234,38,.55,8,C.y],['circ',36,130,.42,0,C.m]],
    materiales: [['hoja',110,88,1.8,-6,C.y],['lapiz',204,96,1.5,6],['num',38,36,.5,-8,5,C.m]],
    libre: [['bloques',144,90,1.9,0],['tri',38,38,.5,-8,C.r],['circ',236,128,.42,0,C.l]],
    familias: [['manos',140,90,1.8,-4],['dado',42,38,.55,8,4,C.y],['estrella',234,40,.5,0,C.m]]
  },
  espanol: {
    mundos: [['libro',142,92,1.9,-3],['letra',44,40,.7,-8,'A',C.y],['globo',230,38,.66,0,'\u00a1Hola!'],['signos',236,134,.42,-10,'\u00bf?',C.l]],
    juegos: [['letra',126,90,1.9,-6,'A',C.y],['letra',226,48,.7,8,'b',C.p],['lapiz',40,128,.9,10]],
    ruleta: [['rueda',130,88,1.9,0],['letra',238,40,.6,8,'Z',C.y],['signos',34,134,.45,-6,'\u00bf?',C.l]],
    reto: [['calendario',142,88,1.9,-4,'7'],['globo',228,40,.66,0,'\u00bfQu\u00e9?'],['letra',34,130,.5,-8,'\u00d1',C.p]],
    logros: [['medalla',140,90,1.9,-4],['estrella',44,40,.6,10,C.y],['letra',234,128,.5,8,'A',C.m]],
    videos: [['pantalla',138,90,1.9,-3],['letra',236,40,.6,8,'Aa',C.y],['libro',36,130,.5,0]],
    materiales: [['hoja',110,88,1.8,-6,C.y],['lapiz',204,96,1.4,6],['letra',40,38,.5,-8,'b',C.p]],
    libre: [['pergamino',142,90,1.8,4],['chispa',40,40,.9,0,C.l],['letra',236,128,.5,6,'p',C.y]],
    familias: [['libro',140,92,1.9,-4],['manos',234,40,.6,6],['estrella',36,130,.45,0,C.m]]
  },
  naturales: {
    mundos: [['flor',150,90,1.9,0,C.p],['mariposa',40,40,.6,8],['pez',234,132,.55,0],['gota',236,38,.5,0,C.b]],
    juegos: [['matraz',130,90,1.9,6],['hoja2',232,48,.7,-10,C.g],['celula',40,128,.5,-6]],
    ruleta: [['rueda',130,88,1.9,0],['sol',236,40,.6,0],['gota',34,134,.45,0,C.b]],
    reto: [['calendario',142,88,1.9,-4,'7'],['mariposa',234,40,.6,8],['hoja2',38,130,.5,-10,C.g]],
    logros: [['medalla',140,90,1.9,-4],['estrella',44,40,.6,10,C.y],['flor',234,128,.45,0,C.p]],
    videos: [['pantalla',138,90,1.9,-3],['sol',234,38,.55,0],['hoja2',36,130,.45,-10,C.g]],
    materiales: [['hoja',110,88,1.8,-6,C.g],['lupa',204,96,1.4,0],['mariposa',40,38,.5,8]],
    libre: [['brote',140,92,1.8,0],['sol',40,40,.5,0],['gota',236,128,.45,0,C.b]],
    familias: [['manos',140,90,1.8,-4],['flor',40,38,.55,0,C.p],['mariposa',234,40,.5,8]],
    aprende: [['brote',130,92,1.9,0],['mariposa',232,40,.6,8],['gota',38,40,.5,-8,C.b],['hoja2',232,132,.5,-10,C.g]],
    juega: [['matraz',140,90,1.8,4],['celula',40,44,.6,-6],['sol',234,40,.6,0]],
    hero: [['brote',150,96,2,0],['sol',232,38,.7,0],['mariposa',40,60,.6,8],['gota',234,138,.4,0,C.b]]
  },
  sociales: {
    aprende: [['planeta',130,88,1.9,-6],['pin',232,50,.7,8],['brujula',36,38,.5,0]],
    juega: [['monumento',140,90,1.8,0],['bandera',232,48,.8,4,C.r],['chispa',36,40,.9,0,C.y]],
    hero: [['mapa',140,92,1.9,4],['pin',232,40,.7,10],['brujula',38,40,.55,0],['casas',234,136,.5,0]]
  }
};
var TINT = {sky:'#DDF1FC', sun:'#FFF1C9', rose:'#FCE3EC', mint:'#DDF5EC', lilac:'#ECE6FC'};
function render(el){
  var m = el.getAttribute('data-materia'), a = el.getAttribute('data-art'), rec = R[m] && R[m][a];
  if (!rec || el.querySelector('.sh-art')) return;
  var c = TINT[el.getAttribute('data-c')] || TINT.sky, s = '<svg viewBox="0 0 260 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">'
    + '<ellipse cx="130" cy="84" rx="112" ry="68" fill="' + c + '" opacity=".9"/><ellipse cx="130" cy="146" rx="84" ry="8" fill="' + K + '" opacity=".1"/>';
  rec.forEach(function(r, i){
    var f = P[r[0]]; if (!f) return;
    s += '<g class="f" style="animation-delay:-' + (i * 1.3).toFixed(1) + 's;transform-origin:' + r[1] + 'px ' + r[2] + 'px"><g transform="translate(' + r[1] + ' ' + r[2] + ') rotate(' + (r[4] || 0) + ') scale(' + (r[3] || 1) + ')">' + f(r.slice(5)) + '</g></g>';
  });
  var d = document.createElement('div'); d.className = 'sh-art'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = s + '</svg>';
  el.appendChild(d);
}
function init(){ Array.prototype.forEach.call(document.querySelectorAll('.sh[data-materia][data-art]'), render); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
window.Encabezados = {render: render, init: init};
})();
