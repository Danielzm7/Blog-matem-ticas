/* Mecánicas del Recreo (ficha 35): «Dibujemos» (lienzo libre) y «Contemos con colores» (contar y clasificar).
   Se apoyan en el motor común (motor.js); el contenido vive en /ciencias/datos/<id>.json. Todo se juega con toque o ratón. */
(function(){
'use strict';
var M = window.EspanolMotor, MEC = M.MEC, E = M.E, $ = M.$, $$ = M.$$, esc = M.esc, baraja = M.baraja;
M.CONJUNTO.lienzo = 1;
Object.assign(M.NOMBRE, {lienzo: 'Dibujemos', contar: 'Contemos con colores'});
Object.assign(M.INSTR, {
  lienzo: 'Elige una herramienta y un color, y dibuja con el dedo o el ratón. Cuando termines, toca «¡Terminé!».',
  contar: 'Toca las frutas del color que pide el animal hasta completar la cantidad. Cada color tiene su símbolo.'
});
function alive(box){ return box.isConnected && !!document.body.contains(box); }

/* ---------- Contemos con colores ---------- */
var COLS = [{n: 'rojo', f: 'rojas', c: '#E8503A', s: '●'}, {n: 'azul', f: 'azules', c: '#2A9DF4', s: '▲'}, {n: 'verde', f: 'verdes', c: '#35B86A', s: '■'}, {n: 'amarillo', f: 'amarillas', c: '#FFC928', s: '★'}, {n: 'rosado', f: 'rosadas', c: '#E0409A', s: '◆'}];
var NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
function manzana(k){ return '<svg viewBox="0 0 64 64" class="n5-fr" aria-hidden="true"><path d="M32 18C22 11 9 17 10 33C11 47 21 58 32 54C43 58 53 47 54 33C55 17 42 11 32 18Z" fill="' + k.c + '" stroke="#202D4A" stroke-width="3" stroke-linejoin="round"/><path d="M32 18Q31 9 38 5" fill="none" stroke="#202D4A" stroke-width="3" stroke-linecap="round"/><path d="M36 10Q44 6 48 12Q42 16 36 10Z" fill="#35B86A" stroke="#202D4A" stroke-width="2.5" stroke-linejoin="round"/><text x="32" y="43" text-anchor="middle" font-size="20" font-weight="800" fill="#202D4A">' + k.s + '</text></svg>'; }
MEC.contar = function(box, it, c){
  var D = E.datos, fruta = D.fruta || 'manzanas', n = it.n, k = COLS[it.cid], llevo = 0, fin = false, TOTAL = Math.max(12, n + 3);
  var obj = [], t = Math.min(TOTAL - 2, n + Math.floor(Math.random() * 3)), i, otros = COLS.map(function(x, j){ return j; }).filter(function(j){ return j !== it.cid; });
  for (i = 0; i < t; i++) obj.push(it.cid);
  while (obj.length < TOTAL) obj.push(otros[Math.floor(Math.random() * otros.length)]);
  obj = baraja(obj);
  box.innerHTML = '<div class="n5-ct"><div class="n5-cl"><span class="n5-an" aria-hidden="true">' + esc(D.animal || '🐰') + '</span><p class="n5-pide" role="status">Quiero <b>' + n + '</b> (' + NUM[n] + ') ' + esc(fruta) + ' <b style="color:' + (k.c === '#FFC928' ? '#B8860B' : k.c) + '">' + k.f + '</b> <span class="n5-sim" aria-hidden="true">' + k.s + '</span></p></div>'
    + '<div class="n5-arb" id="n5-arb">' + obj.map(function(j, q){ return '<button type="button" class="n5-f" data-j="' + j + '" aria-label="' + esc(fruta.replace(/s$/, '')) + ' ' + COLS[j].n + '">' + manzana(COLS[j]) + '</button>'; }).join('') + '</div>'
    + '<div class="n5-cesta"><span class="n5-cs" aria-hidden="true">🧺</span><p class="n5-cnt" id="n5-cnt" aria-live="polite">Llevas 0 de ' + n + '</p></div></div>';
  var cnt = $('#n5-cnt', box);
  $('#n5-arb', box).addEventListener('click', function(e){
    var b = e.target.closest('.n5-f'); if (!b || fin || b.disabled || E.pausado) return; var j = +b.dataset.j;
    if (j === it.cid){
      llevo++; b.disabled = true; b.classList.add('in'); c.suena('pop'); cnt.textContent = 'Llevas ' + llevo + ' de ' + n; c.msg(NUM[llevo].charAt(0).toUpperCase() + NUM[llevo].slice(1) + '…', 'ok');
      if (llevo >= n){ fin = true; $$('.n5-f', box).forEach(function(x){ x.disabled = true; }); c.resuelve(true, '¡Listo! ' + n + ' ' + fruta + ' ' + k.f + ' (' + NUM[n] + ').'); }
    } else {
      c.error(); c.suena('clic'); b.classList.add('no'); setTimeout(function(){ b.classList.remove('no'); }, 500);
      c.msg('Esa es ' + COLS[j].n + ' ' + COLS[j].s + '. Busca las ' + k.f + ' ' + k.s + '.', 'no');
    }
  });
};

/* ---------- Dibujemos (lienzo libre) ---------- */
var PAL = ['#202D4A', '#E8503A', '#FF8A3D', '#FFC928', '#8BD450', '#35B86A', '#2AB7CA', '#2A9DF4', '#7B61D1', '#E0409A', '#A0693C', '#9AA3B2'];
var PLANT = {
  sol: function(x){ x.beginPath(); x.arc(400, 280, 90, 0, 7); for (var a = 0; a < 12; a++){ var r = a * Math.PI / 6; x.moveTo(400 + Math.cos(r) * 115, 280 + Math.sin(r) * 115); x.lineTo(400 + Math.cos(r) * 170, 280 + Math.sin(r) * 170); } },
  casa: function(x){ x.rect(240, 270, 320, 220); x.moveTo(215, 275); x.lineTo(400, 120); x.lineTo(585, 275); x.closePath(); x.rect(360, 370, 80, 120); x.rect(270, 310, 60, 60); x.rect(470, 310, 60, 60); },
  flor: function(x){ x.arc(400, 230, 50, 0, 7); for (var a = 0; a < 8; a++){ var r = a * Math.PI / 4, cx = 400 + Math.cos(r) * 95, cy = 230 + Math.sin(r) * 95; x.moveTo(cx + 46, cy); x.arc(cx, cy, 46, 0, 7); } x.moveTo(400, 330); x.lineTo(400, 520); x.moveTo(400, 440); x.quadraticCurveTo(480, 400, 520, 430); x.quadraticCurveTo(470, 470, 400, 440); },
  pez: function(x){ x.moveTo(180, 280); x.quadraticCurveTo(330, 120, 520, 280); x.quadraticCurveTo(330, 440, 180, 280); x.moveTo(520, 280); x.lineTo(630, 190); x.lineTo(630, 370); x.closePath(); x.moveTo(250, 255); x.arc(250, 255, 10, 0, 7); },
  estrella: function(x){ for (var i = 0; i < 10; i++){ var r = i % 2 ? 90 : 200, a = -Math.PI / 2 + i * Math.PI / 5; x[i ? 'lineTo' : 'moveTo'](400 + Math.cos(a) * r, 290 + Math.sin(a) * r); } x.closePath(); }
};
MEC.lienzo = function(box, items, c){
  var D = E.datos, W = 800, H = 560, tool = 'crayon', color = PAL[1], size = 2, dib = false, ult = null, hist = [], plantillas = D.plantillas || ['sol', 'casa', 'flor', 'pez', 'estrella'];
  box.innerHTML = '<div class="n5-lz"><div class="n5-tb" role="toolbar" aria-label="Herramientas">'
    + [['crayon', '🖍️', 'Crayón'], ['marcador', '🖊️', 'Marcador'], ['pincel', '🖌️', 'Pincel'], ['borrador', '🧽', 'Borrador']].map(function(t){ return '<button type="button" class="n5-t" data-t="' + t[0] + '" aria-pressed="' + (t[0] === tool) + '"><span aria-hidden="true">' + t[1] + '</span><b>' + t[2] + '</b></button>'; }).join('')
    + '<span class="n5-sep"></span>' + [1, 2, 3].map(function(g){ return '<button type="button" class="n5-g" data-g="' + g + '" aria-pressed="' + (g === size) + '" aria-label="Grosor ' + g + '"><i style="width:' + (6 + g * 6) + 'px;height:' + (6 + g * 6) + 'px"></i></button>'; }).join('') + '</div>'
    + '<div class="n5-pal" role="group" aria-label="Colores">' + PAL.map(function(p, i){ return '<button type="button" class="n5-c" data-c="' + p + '" style="--k:' + p + '" aria-label="Color ' + (i + 1) + '" aria-pressed="' + (p === color) + '"></button>'; }).join('') + '</div>'
    + '<div class="n5-cv"><canvas id="n5-plt" width="' + W + '" height="' + H + '"></canvas><canvas id="n5-dib" width="' + W + '" height="' + H + '" aria-label="Lienzo para dibujar"></canvas></div>'
    + '<div class="n5-ac"><button type="button" class="btn" id="n5-und">↶ Deshacer</button><button type="button" class="btn" id="n5-clr">Borrar todo</button><label class="n5-sel">Plantilla <select id="n5-tp"><option value="">Lienzo en blanco</option>' + plantillas.map(function(p){ return '<option value="' + p + '">' + p.charAt(0).toUpperCase() + p.slice(1) + '</option>'; }).join('') + '</select></label>'
    + '<button type="button" class="btn" id="n5-sav">Guardar como imagen</button><button type="button" class="btn dark" id="n5-fin">¡Terminé!</button></div></div>';
  var dc = $('#n5-dib', box), pc = $('#n5-plt', box), x = dc.getContext('2d');
  function fija(){ x.lineCap = 'round'; x.lineJoin = 'round'; x.globalCompositeOperation = tool === 'borrador' ? 'destination-out' : 'source-over'; x.strokeStyle = color;
    var w = {crayon: 3, marcador: 7, pincel: 6, borrador: 8}[tool] * size; x.lineWidth = tool === 'marcador' ? w * 1.5 : w; x.globalAlpha = tool === 'marcador' ? .55 : tool === 'crayon' ? .9 : 1; }
  function punto(e){ var r = dc.getBoundingClientRect(); return {x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height}; }
  function guarda(){ try { hist.push(x.getImageData(0, 0, W, H)); if (hist.length > 25) hist.shift(); } catch(_){} }
  dc.addEventListener('pointerdown', function(e){ if (E.pausado) return; e.preventDefault(); try { dc.setPointerCapture(e.pointerId); } catch(_){} guarda(); dib = true; ult = punto(e); fija(); x.beginPath(); x.moveTo(ult.x, ult.y); x.lineTo(ult.x + .1, ult.y + .1); x.stroke(); });
  dc.addEventListener('pointermove', function(e){ if (!dib) return; var p = punto(e); fija(); x.beginPath(); x.moveTo(ult.x, ult.y); x.lineTo(p.x, p.y); x.stroke(); ult = p; });
  function suelta(){ if (!dib) return; dib = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  dc.addEventListener('pointerup', suelta); dc.addEventListener('pointercancel', suelta);
  box.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t){ tool = b.dataset.t; $$('.n5-t', box).forEach(function(z){ z.setAttribute('aria-pressed', z === b); }); c.suena('clic'); }
    else if (b.dataset.g){ size = +b.dataset.g; $$('.n5-g', box).forEach(function(z){ z.setAttribute('aria-pressed', z === b); }); }
    else if (b.dataset.c){ color = b.dataset.c; if (tool === 'borrador'){ tool = 'crayon'; $$('.n5-t', box).forEach(function(z){ z.setAttribute('aria-pressed', z.dataset.t === 'crayon'); }); } $$('.n5-c', box).forEach(function(z){ z.setAttribute('aria-pressed', z === b); }); }
    else if (b.id === 'n5-und'){ var h = hist.pop(); if (h) x.putImageData(h, 0, 0); }
    else if (b.id === 'n5-clr'){ guarda(); x.clearRect(0, 0, W, H); }
    else if (b.id === 'n5-sav'){ var s = document.createElement('canvas'); s.width = W; s.height = H; var q = s.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.drawImage(pc, 0, 0); q.drawImage(dc, 0, 0);
      s.toBlob(function(bl){ if (!bl) return; var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'mi-dibujo.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000); c.msg('Tu dibujo se guardó en este dispositivo.', 'ok'); }); }
    else if (b.id === 'n5-fin'){ c.fin(1); }
  });
  $('#n5-tp', box).addEventListener('change', function(e){
    var q = pc.getContext('2d'); q.clearRect(0, 0, W, H); var f = PLANT[e.target.value]; if (!f) return;
    q.strokeStyle = '#9AA3B2'; q.lineWidth = 5; q.lineCap = 'round'; q.lineJoin = 'round'; q.setLineDash([14, 10]); q.beginPath(); f(q); q.stroke();
  });
};

/* ---------- Topos súper locos (reflejos): 9 huecos, 60 s, puntos por personaje ---------- */
var TIPOS = [{e: '', p: 10, w: 50}, {e: '⛑️', p: 20, w: 24}, {e: '🧢', p: 30, w: 14}, {e: '👷', p: 40, w: 8}];
M.CONJUNTO.topos = 1; Object.assign(M.NOMBRE, {topos: 'Gusanitos súper locos', pixel: 'Pixel art'}); M.CONJUNTO.pixel = 1;
Object.assign(M.INSTR, {topos: 'Toca a los gusanitos para ganar puntos: los que llevan sombrero valen más. ¡Cuidado con la nube de lluvia!', pixel: 'Elige un color y toca los cuadritos, o arrastra para pintar varios. Cuando termines, toca «¡Terminé!».'});
MEC.topos = function(box, items, c){
  var D = E.datos, g = M.gradoDe(D), seg = D.segundos || 60, nube = D.nube !== false && g > 0, rest = seg * 1000, pts = 0, ok = 0, fin = false, activos = {}, prox = 0, HU = 9;
  var cada = [1500, 1300, 1100, 950, 850, 750][Math.max(0, Math.min(5, g))], vida = [2600, 2300, 2000, 1800, 1600, 1400][Math.max(0, Math.min(5, g))], maxA = g <= 1 ? 2 : 3;
  box.innerHTML = '<div class="n4-ata n8 n8t"><p class="n4-cons">Toca a los gusanitos. Más sombrero, más puntos' + (nube ? '; la nube ☁️ quita puntos' : '') + '.</p><div class="n8-bar"><i id="n8-bar"></i></div><div class="n8-hoy t3">'
    + Array.apply(null, {length: HU}).map(function(x, i){ return '<button type="button" class="n8-h" data-h="' + i + '" aria-label="Hueco ' + (i + 1) + '"><span class="n8-pj"><span class="n8-cart"></span>' + M.GUS + '</span><span class="n8-tierra"></span></button>'; }).join('')
    + '</div><p class="n4-cnt" id="n8-cnt" aria-live="polite"></p></div>';
  var hs = $$('.n8-h', box), bar = $('#n8-bar', box), cnt = $('#n8-cnt', box);
  function pinta(){ cnt.textContent = 'Puntos: ' + pts + ' · Tiempo: ' + Math.ceil(rest / 1000) + ' s'; }
  function quita(h){ hs[h].classList.remove('on', 'salta', 'no'); delete activos[h]; }
  function aparece(){
    var libres = hs.map(function(x, i){ return i; }).filter(function(i){ return !activos[i]; }); if (!libres.length) return;
    var h = libres[Math.floor(Math.random() * libres.length)], b = hs[h], a;
    if (nube && Math.random() < .14) a = {nube: true, p: -100, e: '☁️'};
    else { var r = Math.random() * 100, acc = 0; a = TIPOS[0]; TIPOS.forEach(function(t){ if (r >= acc) a = t; acc += t.w; }); a = {p: a.p, e: a.e}; }
    $('.n8-cart', b).innerHTML = (a.e ? '<span class="n8-e" aria-hidden="true">' + a.e + '</span>' : '') + '<b>' + (a.p > 0 ? '+' : '−') + Math.abs(a.p) + '</b>';
    b.classList.add('on'); b.setAttribute('aria-label', a.nube ? 'Nube de lluvia, quita 100 puntos' : 'Gusanito, ' + a.p + ' puntos'); a.vida = vida; activos[h] = a; c.suena('pop');
  }
  function tic(){
    if (fin) return; if (!alive(box)){ clearInterval(reloj); return; } if (E.pausado) return;
    rest -= 100; Object.keys(activos).forEach(function(h){ var a = activos[h]; a.vida -= 100; if (a.vida <= 0) quita(h); });
    prox -= 100; if (prox <= 0 && Object.keys(activos).length < maxA){ aparece(); prox = cada * (.7 + Math.random() * .6); }
    bar.style.width = Math.max(0, 100 * rest / (seg * 1000)) + '%'; pinta();
    if (rest <= 0){ fin = true; clearInterval(reloj); Object.keys(activos).forEach(quita); var meta = D.meta || 400, f = pts / meta, est = f >= .8 ? 3 : f >= .45 ? 2 : 1; E.tp = {pts: pts, ok: ok}; c.fin(est); }
  }
  box.addEventListener('click', function(e){
    var b = e.target.closest('.n8-h'); if (!b || fin || E.pausado || !b.classList.contains('on') || b.classList.contains('salta') || b.classList.contains('no')) return; var h = +b.dataset.h, a = activos[h]; if (!a) return;
    if (a.nube){ pts = Math.max(0, pts + a.p); b.classList.add('no'); c.suena('clic'); c.msg('¡Uy, una nube! Perdiste 100 puntos. Sigue, tú puedes.', 'no'); }
    else { pts += a.p; ok++; b.classList.add('salta'); c.suena('bien'); c.msg('+' + a.p, 'ok'); }
    a.vida = 450; pinta();
  });
  M.EXTRA.topos = function(){ var t = E.tp || {pts: 0, ok: 0}; return {html: '<p>Hiciste <b>' + t.pts + ' puntos</b> y atrapaste <b>' + t.ok + '</b> gusanitos.</p>'}; };
  var reloj = setInterval(tic, 100); pinta();
};

/* ---------- Pixel art ---------- */
var PX = ['#7B61D1', '#2A9DF4', '#7FDBFF', '#BFE6FF', '#9BE04A', '#35B86A', '#FFF1C9', '#FFC928', '#A0693C', '#FF8A3D', '#F7A8C8', '#E8503A', '#8E2B4A', '#9AA3B2', '#FFFFFF', '#202D4A'];
MEC.pixel = function(box, items, c){
  var N = (E.datos.cuadricula || 16), col = PX[11], pint = false, g = [];
  box.innerHTML = '<div class="n5-lz"><div class="n5-pal" role="group" aria-label="Colores">' + PX.map(function(p, i){ return '<button type="button" class="n5-c" data-c="' + p + '" style="--k:' + p + '" aria-label="Color ' + (i + 1) + '" aria-pressed="' + (p === col) + '"></button>'; }).join('') + '</div>'
    + '<div class="n5-px" id="n5-px" style="--n:' + N + '" role="grid" aria-label="Lienzo de cuadritos">' + Array.apply(null, {length: N * N}).map(function(x, i){ return '<i data-i="' + i + '" style="background:#fff"></i>'; }).join('') + '</div>'
    + '<div class="n5-ac"><button type="button" class="btn" id="n5-nue">Nuevo</button><button type="button" class="btn" id="n5-sav">Guardar como imagen</button><button type="button" class="btn dark" id="n5-fin">¡Terminé!</button></div></div>';
  var cv = $('#n5-px', box), cs = $$('i', cv);
  function pinta(el){ if (el && el.tagName === 'I') el.style.background = col; }
  cv.addEventListener('pointerdown', function(e){ if (E.pausado) return; e.preventDefault(); pint = true; pinta(e.target); });
  cv.addEventListener('pointermove', function(e){ if (!pint) return; pinta(document.elementFromPoint(e.clientX, e.clientY)); });
  addEventListener('pointerup', function(){ pint = false; });
  box.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c){ col = b.dataset.c; $$('.n5-c', box).forEach(function(z){ z.setAttribute('aria-pressed', z === b); }); }
    else if (b.id === 'n5-nue'){ cs.forEach(function(i){ i.style.background = '#fff'; }); }
    else if (b.id === 'n5-sav'){ var s = document.createElement('canvas'), z = 24; s.width = s.height = N * z; var q = s.getContext('2d'); cs.forEach(function(i, k){ q.fillStyle = i.style.background || '#fff'; q.fillRect((k % N) * z, Math.floor(k / N) * z, z, z); });
      s.toBlob(function(bl){ if (!bl) return; var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'mi-pixel-art.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000); c.msg('Tu dibujo se guardó en este dispositivo.', 'ok'); }); }
    else if (b.id === 'n5-fin'){ c.fin(1); }
  });
};
})();
