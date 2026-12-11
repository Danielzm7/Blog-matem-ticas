/* Motor de los juegos de Español: HUD ligero, sonido sintetizado, pausa, pantalla final y las mecánicas.
   Cada mecánica recibe (caja, dato, ctx) y avisa el resultado con ctx.resuelve(bien). El contenido vive en /ciencias/datos/<id>.json */
(function(){
'use strict';
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function baraja(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function norm(s){ return s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'ñ'); }
function lee(k, d){ try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } }
function guarda(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

/* ---------------- configuración (ajustable) ---------------- */
var CONJUNTO = {alinea: 1, une: 1, sopa: 1, magneticas: 1, abrecajas: 1, rueda: 1, cartas: 1};   // juegos de una sola pantalla (el total son los elementos del conjunto)
var EXTRA = {};   // ganchos opcionales por mecánica (estrellas y texto extra en la pantalla final)
var CONFIG = {pausaAcierto: 1400, pausaFallo: 2300, globos: 7};
var NOMBRE = {cuestionario: 'Comprensión lectora', 'verdadero-falso': 'Verdadero o falso', ahorcado: 'Ahorcado con globos', anagrama: 'Anagrama', une: 'Une las parejas'};
var INSTR = {cuestionario: 'Lee el texto y elige la respuesta.', 'verdadero-falso': 'Lee la oración, mira el dibujo y decide si es verdadera.', ahorcado: 'Toca las letras para adivinar la palabra. Cada error revienta un globo.', anagrama: 'Ordena las letras para formar la palabra. Toca o arrastra las fichas.', une: 'Arrastra cada nombre a su pareja, o toca el nombre y luego su casilla. Después toca «Enviar respuestas».'};

/* ---------------- audio sintetizado ---------------- */
var audio = {ctx: null, mudo: lee('sc_cie_mudo', false)};
function tono(f, d, tipo, v, t0){
  if (audio.mudo) return;
  try {
    audio.ctx = audio.ctx || new (window.AudioContext || window.webkitAudioContext)();
    var c = audio.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (t0 || 0);
    o.type = tipo || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d);
  } catch(e){}
}
var SON = {
  clic: function(){ tono(520, .07, 'triangle', .08); },
  bien: function(){ tono(660, .12, 'sine', .14); tono(880, .18, 'sine', .14, .1); },
  mal: function(){ tono(220, .22, 'sawtooth', .08); tono(165, .26, 'sawtooth', .08, .12); },
  pop: function(){ tono(300, .09, 'square', .07); },
  fin: function(){ [523, 659, 784, 1047].forEach(function(f, i){ tono(f, .22, 'triangle', .13, i * .12); }); }
};

/* ---------------- estado ---------------- */
var E = {juego: null, datos: null, items: [], idx: 0, aciertos: 0, errores: 0, seg: 0, pausado: false, timer: null, pend: null, sesion: 0, conjunto: false, total: 0};
var escena = $('#escena'), msgEl = $('#msg');

function msg(t, tipo){ msgEl.textContent = t || ''; msgEl.className = 'msg' + (tipo ? ' ' + tipo : ''); }
function fmt(s){ return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
function hud(){
  var n = E.conjunto ? E.aciertos : Math.min(E.idx + 1, E.total);
  $('#h-n').textContent = n + ' de ' + E.total; $('#h-ok').textContent = '✓ ' + E.aciertos; $('#h-t').textContent = fmt(E.seg);
  $('#barra').style.width = (100 * (E.conjunto ? E.aciertos : E.idx) / E.total) + '%';
}
function arranca(){ clearInterval(E.timer); E.timer = setInterval(function(){ if (!E.pausado){ E.seg++; $('#h-t').textContent = fmt(E.seg); } }, 1000); }
function pausa(v){
  if ($('#velo') && !$('#velo').hidden && !E.pausado) return;
  E.pausado = v; var velo = $('#velo');
  if (v){ velo.hidden = false; velo.innerHTML = '<div class="tarj"><h2>Pausa</h2><p>El tiempo se detuvo.</p><div class="acs"><button class="btn verde" id="v-seguir" type="button">Seguir jugando</button><a class="btn" href="' + VOL + '">Elegir otro juego</a></div></div>'; $('#v-seguir').addEventListener('click', function(){ pausa(false); }); $('#v-seguir').focus(); }
  else velo.hidden = true;
  $('#b-pausa').textContent = v ? '▶' : '⏸';
}

/* ---------------- ciclo del juego ---------------- */
var ctx = {
  resuelve: function(bien, texto){
    if (E.bloq) return; E.bloq = true;
    if (bien){ E.aciertos++; SON.bien(); msg(texto || '¡Muy bien!', 'ok'); } else { E.errores++; SON.mal(); msg(texto || 'Casi. ¡Sigue intentando!', 'no'); }
    hud(); var s = E.sesion;
    E.pend = setTimeout(function(){ if (s === E.sesion) siguiente(); }, bien ? CONFIG.pausaAcierto : CONFIG.pausaFallo);
  },
  suena: function(n){ SON[n] && SON[n](); },
  msg: msg, esc: esc, baraja: baraja, norm: norm, config: CONFIG,
  error: function(){ E.errores++; },
  datos: function(){ return E.datos; },
  fin: function(aciertos){ E.aciertos = aciertos; hud(); setTimeout(final, 1100); }
};
function siguiente(){
  E.bloq = false; msg('');
  if (E.idx >= E.total){ final(); return; }
  hud();
  escena.innerHTML = '<div class="instr"><b>1</b><span>' + esc(INSTR[E.juego.mecanica]) + '</span></div><div id="caja"></div>';
  var caja = $('#caja');
  if (E.conjunto){ MEC[E.juego.mecanica](caja, E.items, ctx); }
  else { MEC[E.juego.mecanica](caja, E.items[E.idx], ctx); E.idx++; $('#h-n').textContent = E.idx + ' de ' + E.total; $('#barra').style.width = (100 * (E.idx - 1) / E.total) + '%'; }
}
function inicia(){
  E.sesion++; clearTimeout(E.pend); E.idx = 0; E.aciertos = 0; E.errores = 0; E.seg = 0; E.bloq = false; E.pausado = false; $('#velo').hidden = true; $('#b-pausa').textContent = '⏸';
  var m = E.juego.mecanica; E.conjunto = !!CONJUNTO[m];
  E.items = E.conjunto ? E.datos.items.slice() : baraja(E.datos.items);
  E.total = E.items.length; arranca(); siguiente();
}
function final(){
  clearInterval(E.timer); SON.fin();
  var k = 'sc_cie_mejor', M = lee(k, {}), id = E.juego.id, antes = M[id] || {a: -1, s: 0};
  var nuevo = E.aciertos > antes.a || (E.aciertos === antes.a && E.seg < antes.s);
  if (nuevo){ M[id] = {a: E.aciertos, s: E.seg}; guarda(k, M); }
  var alin = E.juego.mecanica === 'alinea', estr = alin && E.aciertos >= E.total ? '🌟🌟🌟' : E.aciertos === E.total ? '🌟🌟🌟' : E.aciertos >= E.total * .6 ? '🌟🌟' : '🌟';
  var ex = EXTRA[E.juego.mecanica] ? EXTRA[E.juego.mecanica]() : null; if (ex && ex.estr) estr = ex.estr;
  var velo = $('#velo'); velo.hidden = false;
  velo.innerHTML = '<div class="tarj"><h2>' + (E.aciertos >= E.total ? (alin ? '¡Tiempo!' : '¡Perfecto!') : '¡Terminaste!') + '</h2><div style="font-size:40px" aria-hidden="true">' + estr + '</div>'
    + '<div class="stats"><div><b>' + E.aciertos + ' / ' + E.total + '</b><small>' + (alin ? 'puntos' : 'aciertos') + '</small></div><div><b>' + fmt(E.seg) + '</b><small>tiempo</small></div>' + (E.errores ? '<div><b>' + E.errores + '</b><small>intentos por mejorar</small></div>' : '') + '</div>'
    + (ex && ex.html ? ex.html : '') + (nuevo ? '<p><b>¡Nuevo mejor resultado!</b></p>' : '<p>Tu mejor: ' + M[id].a + ' de ' + E.total + ' en ' + fmt(M[id].s) + '.</p>')
    + '<div class="acs"><button class="btn verde" id="v-rep" type="button">Repetir</button><a class="btn" href="' + VOL + '">Elegir otro juego</a></div></div>';
  $('#v-rep').addEventListener('click', inicia); $('#v-rep').focus();
}

/* ---------------- arrastrar o tocar (fichas del anagrama y etiquetas de «une») ---------------- */
function arrastrable(el, onTap, onDrop){
  el.addEventListener('pointerdown', function(e){
    if (e.button > 0) return; e.preventDefault();
    var r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, arr = false, clon = null;
    try { el.setPointerCapture(e.pointerId); } catch(x){}
    function mueve(ev){
      var dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!arr && Math.hypot(dx, dy) > 8){ arr = true; clon = el.cloneNode(true); clon.classList.add('fantasma'); clon.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;pointer-events:none;margin:0'; document.body.appendChild(clon); el.classList.add('levantada'); }
      if (arr) clon.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    function suelta(ev){
      el.removeEventListener('pointermove', mueve); el.removeEventListener('pointerup', suelta); el.removeEventListener('pointercancel', cancela);
      if (!arr){ onTap(el); return; }
      clon.remove(); el.classList.remove('levantada');
      onDrop(el, document.elementFromPoint(ev.clientX, ev.clientY));
    }
    function cancela(){ el.removeEventListener('pointermove', mueve); el.removeEventListener('pointerup', suelta); el.removeEventListener('pointercancel', cancela); if (clon) clon.remove(); el.classList.remove('levantada'); }
    el.addEventListener('pointermove', mueve); el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', cancela);
  });
}

/* ================================================= mecánicas ================================================= */
var MEC = {};

/* E6 · Cuestionario con 3 opciones */
MEC.cuestionario = function(box, it, c){
  var ord = c.baraja(it.opciones.map(function(o, i){ return {o: o, ok: i === it.correcta}; }));
  box.innerHTML = '<p class="txt">' + esc(it.texto) + '</p><p class="preg">' + esc(it.pregunta) + '</p><div class="opc">'
    + ord.map(function(x, i){ return '<button type="button" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd>' + esc(x.o) + '</button>'; }).join('') + '</div>';
  var bs = $$('.opc button', box);
  function elige(i){
    if (E.bloq) return; var b = bs[i], ok = ord[i].ok; c.suena('clic');
    bs.forEach(function(x, j){ if (ord[j].ok) x.classList.add('bien'); else x.classList.add('apag'); });
    c.resuelve(ok, ok ? '¡Correcto!' : 'La respuesta correcta es: ' + ord.filter(function(x){ return x.ok; })[0].o);
  }
  bs.forEach(function(b, i){ b.addEventListener('click', function(){ elige(i); }); });
  box._tecla = function(k){ if (k >= '1' && k <= '3') elige(+k - 1); };
};

/* E7 · Verdadero o falso con imagen */
MEC['verdadero-falso'] = function(box, it, c){
  box.innerHTML = '<div class="vf"><div class="img" aria-hidden="true">' + esc(it.imagen) + '</div><p class="ora">' + esc(it.oracion) + '</p>'
    + '<div class="vfb"><button type="button" class="v" data-v="1">✔ Verdadero</button><button type="button" class="f" data-v="0">✘ Falso</button></div></div>';
  var bs = $$('.vfb button', box);
  function elige(v){
    if (E.bloq) return; c.suena('clic'); var ok = v === it.esVerdadera;
    bs.forEach(function(b){ if ((b.dataset.v === '1') === it.esVerdadera) b.classList.add('bien'); else b.classList.add('apag'); });
    c.resuelve(ok, ok ? '¡Correcto!' : 'Era ' + (it.esVerdadera ? 'verdadero' : 'falso') + '.');
  }
  bs.forEach(function(b){ b.addEventListener('click', function(){ elige(b.dataset.v === '1'); }); });
  box._tecla = function(k){ if (k === 'v' || k === 'V') elige(true); if (k === 'f' || k === 'F') elige(false); };
};

/* E1 · Ahorcado con globos */
MEC.ahorcado = function(box, it, c){
  var n = c.config.globos, pal = it.palabra, vidas = n, usadas = {}, fin = false;
  var base = norm(pal), letras = 'abcdefghijklmnñopqrstuvwxyz'.split('');
  var colores = ['#F2574E', '#2FA0E6', '#F5A700', '#27B386', '#8366E0', '#F2709A', '#F58A2D'];
  function globo(i){ return '<svg viewBox="0 0 40 56" id="g' + i + '" aria-hidden="true"><ellipse cx="20" cy="19" rx="16" ry="18" fill="' + colores[i % 7] + '" stroke="#202D4A" stroke-width="2.5"/><path d="M20 37l-4 6h8z" fill="' + colores[i % 7] + '" stroke="#202D4A" stroke-width="2"/><path d="M20 43q-5 6 0 12" fill="none" stroke="#202D4A" stroke-width="2"/><ellipse cx="13" cy="12" rx="4" ry="6" fill="#fff" opacity=".5"/></svg>'; }
  var gl = ''; for (var i = 0; i < n; i++) gl += globo(i);
  box.innerHTML = '<div class="ah"><div class="pista">' + esc(it.pista) + (it.imagen ? '<span class="em" aria-hidden="true">' + (E.imagenVisible ? esc(it.imagen) : '❓') + '</span>' : '') + '</div>'
    + '<div><div class="globos" aria-label="Globos que quedan">' + gl + '</div><div class="pal" id="pal" aria-live="polite"></div></div>'
    + '<div class="teclado" id="tec">' + letras.map(function(l){ return '<button type="button" data-l="' + l + '" aria-label="Letra ' + l + '">' + l + '</button>'; }).join('') + '</div></div>';
  function pinta(rev){
    $('#pal', box).innerHTML = pal.split('').map(function(ch){
      if (ch === ' ') return '<span class="l sp"></span>';
      var vis = rev || usadas[norm(ch)] || !/[a-zñáéíóúü]/i.test(ch);
      return '<span class="l' + (rev && !usadas[norm(ch)] ? ' rev' : '') + '">' + (vis ? esc(ch) : '') + '</span>';
    }).join('');
  }
  function completo(){ return pal.split('').every(function(ch){ return !/[a-zñáéíóúü]/i.test(ch) || usadas[norm(ch)]; }); }
  function toca(l){
    if (fin || usadas[l]) return; usadas[l] = 1; var b = $('#tec button[data-l="' + l + '"]', box); b.disabled = true;
    if (base.indexOf(l) >= 0){
      b.classList.add('acierto'); c.suena('clic'); pinta(false);
      if (completo()){ fin = true; c.resuelve(true, '¡Lo lograste! Era «' + pal + '».'); }
    } else {
      vidas--; c.suena('pop'); c.error(); var g = $('#g' + (n - 1 - vidas), box); if (g) g.classList.add('pop');
      if (vidas <= 0){ fin = true; pinta(true); var im = $('.pista .em', box); if (im) im.textContent = it.imagen; c.resuelve(false, 'Se acabaron los globos. La palabra era «' + pal + '».'); }
    }
  }
  $('#tec', box).addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) toca(b.dataset.l); });
  box._tecla = function(k){ k = k.toLowerCase(); if (letras.indexOf(k) >= 0) toca(k); };
  pinta(false);
};
E.imagenVisible = false;

/* E2 · Anagrama con imagen */
MEC.anagrama = function(box, it, c){
  var pal = it.palabra, chars = pal.split(''), huecos = chars.map(function(ch, i){ return ch === ' ' ? -1 : i; }).filter(function(i){ return i >= 0; });
  var orden;
  do { orden = c.baraja(huecos.map(function(i){ return i; })); } while (huecos.length > 1 && orden.every(function(v, k){ return chars[v] === chars[huecos[k]]; }));
  var puesto = {}, errado = false, n = huecos.length;   // puesto[hueco] = índice de ficha
  box.innerHTML = '<div class="an"><div class="img" aria-hidden="true">' + esc(it.imagen) + '</div><div class="zona"><div class="cas" id="cas"></div><div class="fichas" id="fi"></div></div></div>';
  var cas = $('#cas', box), fi = $('#fi', box);
  cas.innerHTML = chars.map(function(ch, i){ return ch === ' ' ? '<span class="c sp"></span>' : '<button type="button" class="c" data-h="' + i + '" aria-label="Casilla ' + (huecos.indexOf(i) + 1) + '"></button>'; }).join('');
  fi.innerHTML = orden.map(function(v, k){ return '<button type="button" class="ficha" data-f="' + k + '" aria-label="Letra ' + esc(chars[v]) + '">' + esc(chars[v]) + '</button>'; }).join('');
  function pinta(){
    $$('.c[data-h]', cas).forEach(function(b){ var h = +b.dataset.h, f = puesto[h]; b.textContent = f === undefined ? '' : chars[orden[f]]; b.classList.toggle('llena', f !== undefined); });
    $$('.ficha', fi).forEach(function(b){ b.classList.toggle('usada', Object.keys(puesto).some(function(h){ return puesto[h] === +b.dataset.f; })); });
  }
  function coloca(f, h){
    if (E.bloq) return;
    if (h === undefined){ h = huecos.filter(function(x){ return puesto[x] === undefined; })[0]; }
    if (h === undefined || puesto[h] !== undefined) return;
    puesto[h] = f; c.suena('clic'); pinta(); compr();
  }
  function compr(){
    if (Object.keys(puesto).length < n) return;
    var ok = huecos.every(function(h){ return chars[orden[puesto[h]]] === chars[h]; });
    if (ok){ $$('.c[data-h]', cas).forEach(function(b){ b.classList.add('bien'); }); c.resuelve(!errado, !errado ? '¡Excelente! «' + pal + '»' : '¡Lo lograste! «' + pal + '»'); }
    else { errado = true; c.error(); c.suena('mal'); c.msg('Esa no es. Inténtalo otra vez.', 'no'); cas.classList.add('shake'); setTimeout(function(){ cas.classList.remove('shake'); puesto = {}; pinta(); c.msg(''); }, 650); }
  }
  $$('.ficha', fi).forEach(function(b){ arrastrable(b, function(){ if (!b.classList.contains('usada')) coloca(+b.dataset.f); },
    function(el, t){ var cs = t && t.closest && t.closest('.c[data-h]'); if (!el.classList.contains('usada')) coloca(+el.dataset.f, cs ? +cs.dataset.h : undefined); }); });
  cas.addEventListener('click', function(e){ var b = e.target.closest('.c[data-h]'); if (!b || E.bloq) return; delete puesto[+b.dataset.h]; pinta(); });
  box._tecla = function(k){ k = k.toLowerCase(); var f = $$('.ficha', fi).filter(function(x){ return !x.classList.contains('usada') && norm(chars[orden[+x.dataset.f]]) === norm(k); })[0]; if (f) coloca(+f.dataset.f); };
};

/* E10 · Une las parejas */
MEC.une = function(box, pares, c){
  var etis = c.baraja(pares.map(function(p, i){ return i; })), colocadas = {}, sel = null, primera = {}, enviado = 0, bien = {};
  box.innerHTML = '<div class="un"><div class="panel" id="pan"><h3>Nombres</h3></div><div class="grid" id="gr">'
    + pares.map(function(p, i){ var t = /^[←-⯿\u{1F000}-\u{1FFFF}]/u.test(p.visual) ? '' : ' t'; return '<div class="par"><div class="vis' + t + '" aria-label="' + esc(p.visual) + '">' + esc(p.visual) + '</div><div class="slot" data-s="' + i + '" role="button" tabindex="0" aria-label="Casilla ' + (i + 1) + '"></div></div>'; }).join('')
    + '</div></div><div class="acc"><button class="btn verde" type="button" id="env">Enviar respuestas</button></div>';
  var pan = $('#pan', box), gr = $('#gr', box);
  function eti(i){ var b = document.createElement('button'); b.type = 'button'; b.className = 'eti'; b.dataset.i = i; b.textContent = pares[i].etiqueta; return b; }
  function dibuja(){
    $$('.eti', box).forEach(function(x){ x.remove(); });
    etis.forEach(function(i){ var b = eti(i); if (sel === i) b.classList.add('sel'); if (bien[i]) b.classList.add('bien');
      var donde = null; Object.keys(colocadas).forEach(function(s){ if (colocadas[s] === i) donde = s; });
      if (donde === null) pan.appendChild(b); else $('.slot[data-s="' + donde + '"]', gr).appendChild(b);
      arrastrable(b, function(){ toca(i); }, function(el, t){ var s = t && t.closest && t.closest('.slot'); if (s) ponEn(i, +s.dataset.s); else quita(i); });
    });
    $$('.slot', gr).forEach(function(s){ s.classList.toggle('on', sel !== null && !s.querySelector('.eti')); });
  }
  function quita(i){ Object.keys(colocadas).forEach(function(s){ if (colocadas[s] === i && !bien[i]) delete colocadas[s]; }); dibuja(); }
  function ponEn(i, s){
    if (bien[i]) return;
    var ocupado = colocadas[s]; if (ocupado !== undefined && bien[ocupado]) return;
    Object.keys(colocadas).forEach(function(k){ if (colocadas[k] === i) delete colocadas[k]; });
    delete colocadas[s]; colocadas[s] = i; sel = null; c.suena('clic'); dibuja();
  }
  function toca(i){
    if (bien[i]) return; var yaEn = null; Object.keys(colocadas).forEach(function(s){ if (colocadas[s] === i) yaEn = s; });
    if (yaEn !== null){ delete colocadas[yaEn]; sel = null; c.suena('clic'); dibuja(); return; }
    sel = sel === i ? null : i; c.suena('clic'); dibuja();
  }
  gr.addEventListener('click', function(e){ var s = e.target.closest('.slot'); if (s && sel !== null && !s.querySelector('.eti')) ponEn(sel, +s.dataset.s); });
  gr.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('slot')){ e.preventDefault(); e.target.click(); } });
  $('#env', box).addEventListener('click', function(){
    var puestos = Object.keys(colocadas).filter(function(s){ return !bien[colocadas[s]]; });
    if (!puestos.length){ c.msg('Primero lleva los nombres a sus casillas.'); return; }
    enviado++; var malas = 0, nuevas = 0;
    puestos.forEach(function(s){ var i = colocadas[s]; if (+s === i){ bien[i] = 1; nuevas++; if (primera[i] === undefined) primera[i] = enviado; } else { malas++; if (primera[i] === undefined) primera[i] = 0; delete colocadas[s]; } });
    var total = Object.keys(bien).length;
    c.suena(malas ? 'mal' : 'bien'); if (malas) c.error();
    dibuja();
    $$('.eti.mal', box).forEach(function(x){ x.classList.remove('mal'); });
    if (total === pares.length){ var firstTry = Object.keys(primera).filter(function(k){ return primera[k] === 1; }).length; c.msg('¡Todas las parejas! 🎉', 'ok'); c.fin(firstTry); }
    else c.msg(malas ? malas + ' no coinciden y volvieron al panel. ¡Prueba de nuevo!' : '¡Muy bien! Faltan ' + (pares.length - total) + '.', malas ? 'no' : 'ok');
  });
  dibuja();
};

window.EspanolMotor = {EXTRA: EXTRA, mudo: function(){ return audio.mudo; }, CONJUNTO: CONJUNTO, MEC: MEC, E: E, CONFIG: CONFIG, NOMBRE: NOMBRE, INSTR: INSTR, SON: SON, $: $, $$: $$, esc: esc, baraja: baraja, norm: norm, arrastrable: arrastrable, fmt: fmt, hud: hud};

/* ---------------- arranque ---------------- */
var VOL = '/naturales/';
var id = new URLSearchParams(location.search).get('j');
var ficha = (window.CIENCIAS.juegos || []).filter(function(j){ return j.id === id; })[0];
if (!ficha){ $('#t-tit').textContent = 'No encontramos este juego'; escena.innerHTML = '<p style="text-align:center"><a class="btn dark" href="' + VOL + '">Ver todos los juegos</a></p>'; }
else {
  VOL = '/' + (ficha.area || 'naturales') + '/'; $('#atras').href = VOL;
  document.title = ficha.titulo + ' | Ciencias | Semillas de Conocimiento';
  $('#t-tit').textContent = ficha.titulo; E.juego = ficha;
  fetch('/ciencias/datos/' + id + '.json').then(function(r){ if (!r.ok) throw 0; return r.json(); }).then(function(d){ $('#t-mec').textContent = NOMBRE[ficha.mecanica] + ' · ' + ficha.grado; E.datos = d; CONFIG.globos = d.globos || CONFIG.globos; inicia(); })
    .catch(function(){ escena.innerHTML = '<p class="msg no">No pudimos cargar el juego. Revisa tu conexión e inténtalo otra vez.</p>'; });
}
/* ---------------- controles ---------------- */
function mudo(v){ audio.mudo = v; guarda('sc_cie_mudo', v); var b = $('#b-mudo'); b.textContent = v ? '🔇' : '🔊'; b.setAttribute('aria-pressed', v); }
mudo(audio.mudo);
$('#b-mudo').addEventListener('click', function(){ mudo(!audio.mudo); });
$('#b-pausa').addEventListener('click', function(){ if (E.juego && E.total) pausa(!E.pausado); });
$('#b-full').addEventListener('click', function(){ try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch(e){} });
document.addEventListener('visibilitychange', function(){ if (document.hidden && E.total && !E.pausado && $('#velo').hidden) pausa(true); });
document.addEventListener('keydown', function(e){
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var letras = E.juego && (E.juego.mecanica === 'ahorcado' || E.juego.mecanica === 'anagrama');   // ahí P y M son letras
  if (!letras && (e.key === 'p' || e.key === 'P')){ if (E.total) pausa(!E.pausado); return; }
  if (!letras && (e.key === 'm' || e.key === 'M')){ mudo(!audio.mudo); return; }
  if (E.pausado || !$('#velo').hidden) return;
  var caja = $('#caja'); if (caja && caja._tecla && e.key.length === 1) caja._tecla(e.key);
});
$('#atras').addEventListener('click', function(e){ try { if (window.opener && !window.opener.closed && window.opener.location.origin === location.origin){ e.preventDefault(); window.opener.focus(); window.close(); } } catch(x){} });
})();
