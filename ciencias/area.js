/* Portada de cada área de Ciencias: lista las páginas para aprender y los juegos, con filtro por grado. */
(function(){
'use strict';
var AREA = document.body.dataset.area, C = window.CIENCIAS;
var P = (C.piezas || []).filter(function(x){ return x.area === AREA; }), J = (C.juegos || []).filter(function(x){ return x.area === AREA; });
var TIPO = {experimento: ['Experimento', '#DDF5EC'], actividad: ['Actividad', '#FFF1C9'], ficha: ['Ficha', '#DDF1FC'], articulo: ['Artículo', '#ECE6FC'], libro: ['Libro interactivo', '#FCE3EC']};
var MEC = {cuestionario:'Comprensión','verdadero-falso':'Verdadero o falso',ahorcado:'Ahorcado con globos',anagrama:'Anagrama',une:'Une las parejas',sopa:'Sopa de letras',magneticas:'Palabras magnéticas',abrecajas:'Abrecajas',rueda:'Rueda de preguntas',cartas:'Cartas al azar',observar:'Observar y recordar',completa:'Completa la oración',seleccion:'Encuentra la palabra','hecho-opinion':'Hecho u opinión',tesoro:'Tesoro',alinea:'Tres en línea'};
var COL = ['#BFE3F7', '#C3EBDC', '#FCE4A6', '#D9D0F6', '#FBC4C0', '#FAD3AE'];
var GR = ['Todos', 'Preescolar', '1º', '2º', '3º', '4º', '5º'], g = 'Todos';
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function ok(x){ return g === 'Todos' || x.grado.indexOf(g) >= 0 || /Todos/.test(x.grado); }
function pinta(){
  document.getElementById('grados').innerHTML = GR.map(function(x){ return '<button type="button" data-g="' + x + '" aria-pressed="' + (x === g) + '">' + x + '</button>'; }).join('');
  var p = P.filter(ok), j = J.filter(ok);
  document.getElementById('piezas').innerHTML = p.map(function(x){ var t = TIPO[x.tipo] || TIPO.articulo;
    return '<a class="jc" style="--t:' + t[1] + '" href="/ciencias/pieza/?p=' + x.id + '"><div class="art" aria-hidden="true">' + esc(x.icono) + '</div><div class="bd"><div class="chips"><span>' + t[0] + '</span><span>' + esc(x.grado) + '</span></div><h3>' + esc(x.titulo) + '</h3><p>' + esc(x.desc) + '</p><span class="btn sol">Leer y aprender</span></div></a>'; }).join('') || '<p>Todavía no hay páginas para este grado.</p>';
  document.getElementById('juegos').innerHTML = j.map(function(x, i){
    return '<article class="jc" style="--t:' + COL[i % COL.length] + '"><div class="art" aria-hidden="true">' + esc(x.icono) + '</div><div class="bd"><h3>' + esc(x.titulo) + '</h3><p>' + esc(x.desc) + '</p><div class="chips"><span>' + esc(MEC[x.mecanica] || 'Juego') + '</span><span>' + esc(x.grado) + '</span></div><a class="btn dark" href="/ciencias/jugar/?j=' + x.id + '">Jugar</a></div></article>'; }).join('') || '<p>Todavía no hay juegos para este grado.</p>';
}
document.getElementById('grados').addEventListener('click', function(e){ var b = e.target.closest('button'); if (b){ g = b.dataset.g; pinta(); } });
pinta();
})();
