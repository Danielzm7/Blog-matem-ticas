/* Página de actividad: muestra una actividad de la biblioteca (window.MATERIALES) en su versión interactiva.
   Dirección: /matematicas/actividad/?a=<id>&e=<edad> */
(function(){
'use strict';
var M = window.MATERIALES, EDADES = [3, 4, 5, 6, 7];
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function guardado(k, d){ try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } }
function guarda(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
function baraja(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function cercano(lista, v){ return lista.reduce(function(m, x){ return Math.abs(x - v) < Math.abs(m - v) ? x : m; }, lista[0]); }

/* ---------- figuras SVG ---------- */
function forma(f){
  var fill = f.fill || 'none', st = f.stroke ? ' stroke="' + f.stroke + '" stroke-width="' + (f.sw || 2) + '" stroke-linejoin="round" stroke-linecap="round"' : '';
  if (f.t === 'circle') return '<circle cx="' + f.cx + '" cy="' + f.cy + '" r="' + f.r + '" fill="' + fill + '"' + st + '/>';
  if (f.t === 'rect') return '<rect x="' + f.x + '" y="' + f.y + '" width="' + f.w + '" height="' + f.h + '" rx="' + (f.r || 0) + '" fill="' + fill + '"' + st + '/>';
  if (f.t === 'line') return '<polyline points="' + f.pts.map(function(p){ return p.join(','); }).join(' ') + '" fill="none"' + st + '/>';
  return '<polygon points="' + f.pts.map(function(p){ return p.join(','); }).join(' ') + '" fill="' + fill + '"' + st + '/>';
}
function svgFig(formas, cls){ return '<svg class="' + (cls || 'f') + '" viewBox="0 0 100 100" aria-hidden="true">' + formas.map(forma).join('') + '</svg>'; }
function icono(nombre){ return svgFig(M.figuras[nombre], 'f'); }
function iconos(nombre, n){ var s = ''; for (var i = 0; i < n; i++) s += icono(nombre); return s; }
function centro(f){
  if (f.t === 'circle') return [f.cx, f.cy, f.r * 2];
  if (f.t === 'rect') return [f.x + f.w / 2, f.y + f.h / 2, Math.min(f.w, f.h)];
  var xs = f.pts.map(function(p){ return p[0]; }), ys = f.pts.map(function(p){ return p[1]; });
  var cx = xs.reduce(function(a, b){ return a + b; }) / xs.length, cy = ys.reduce(function(a, b){ return a + b; }) / ys.length;
  if (f.pts.length === 3) cy = (cy * 2 + Math.max.apply(null, ys)) / 3;
  return [cx, cy, Math.min(Math.max.apply(null, xs) - Math.min.apply(null, xs), Math.max.apply(null, ys) - Math.min.apply(null, ys))];
}

/* ---------- estado ---------- */
var qs = new URLSearchParams(location.search);
var act = M.actividades.filter(function(a){ return a.id === qs.get('a'); })[0] || M.actividades[0];
var edad = +qs.get('e') || +guardado('sc_mate_edad', 0) || 5;
if (act.edades.indexOf(edad) < 0) edad = cercano(act.edades, edad);
var errores = 0, items = 1, terminada = false, sesion = 0;

function pdfUrl(){ return act.pdf[String(edad)]; }
function nombreCorto(a){ return a.nombre; }

/* ---------- cabecera, edad, instrucción ---------- */
function pintaEdad(){
  $('#edad').innerHTML = '<b>Edad</b>' + EDADES.map(function(e){
    var ok = act.edades.indexOf(e) >= 0;
    return '<button type="button" data-e="' + e + '" aria-pressed="' + (e === edad) + '"' + (ok ? '' : ' disabled title="Esta actividad no tiene versión para ' + e + ' años"') + ' aria-label="' + e + ' años">' + e + '</button>';
  }).join('');
}
function pintaCab(){
  document.title = act.nombre + ' · ' + edad + ' años | Semillas de Conocimiento';
  $('#cab').innerHTML = '<div><span class="tipo">' + esc(act.tipo) + ' · ' + edad + ' años</span><h1>' + esc(act.nombre) + '</h1></div>'
    + '<div class="acc"><a class="btn sol" href="' + pdfUrl() + '" download><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Descargar PDF</a></div>';
}
function pintaInstr(){
  var t = act.instr[String(edad)];
  var cab = $('#cab');
  var el = $('#instr'); if (el) el.remove();
  var d = document.createElement('div'); d.className = 'instr'; d.id = 'instr';
  d.innerHTML = '<span class="n">1</span><p>' + esc(t) + '</p><button type="button" id="oir" aria-label="Escuchar la instrucción"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  cab.parentNode.insertBefore(d, $('#juego'));
  $('#oir').addEventListener('click', function(){ hablar(t); });
}
function hablar(t){
  try {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = 'es-CO'; u.rate = .9;
    var v = speechSynthesis.getVoices().filter(function(x){ return /^es/i.test(x.lang); })[0]; if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch(e){}
}
function pintaPie(){
  $('#pie').innerHTML = '<button class="btn" type="button" id="otra"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Empezar de nuevo</button>'
    + '<a class="btn" id="vol" href="/matematicas/#materiales">Volver a la biblioteca</a>';
  $('#otra').addEventListener('click', inicia);
  $('#vol').addEventListener('click', volver);
}
function volver(e){
  try { if (window.opener && !window.opener.closed && window.opener.location.origin === location.origin){ e.preventDefault(); window.opener.focus(); window.close(); } } catch(err){}
}

/* ---------- mensajes, progreso y fin ---------- */
function msg(t, tipo){ var m = $('#msg'); if (m){ m.textContent = t || ''; m.className = 'msg' + (tipo ? ' ' + tipo : ''); } }
function fallo(t){ errores++; msg(t, 'no'); }
function estrellasDe(){ return errores === 0 ? 3 : errores <= Math.max(2, Math.ceil(items * .35)) ? 2 : 1; }
function guardaEstrellas(n){
  var P = guardado('sc_mate_prog', null); if (!P || typeof P !== 'object') P = {};
  P.stars = +P.stars || 0; P.best = P.best || {}; P.plays = +P.plays || 0; P.cats = P.cats || {}; P.reto = P.reto || {}; P.favs = P.favs || [];
  var k = 'mat-' + act.id + '-' + edad, antes = +P.best[k] || 0, gana = Math.max(0, n - antes);
  P.best[k] = Math.max(antes, n); P.stars += gana; P.plays++; P.cats.materiales = 1;
  guarda('sc_mate_prog', P);
  return {gana: gana, total: P.stars};
}
var SEMI = '<svg class="sem" viewBox="0 0 120 120" aria-hidden="true"><g stroke="#2A1A4A" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M60 40Q58 24 46 18Q40 32 52 42z" fill="#4ADE80"/><path d="M60 40Q64 22 80 16Q84 34 68 42z" fill="#7CFF9C"/><path d="M60 38V46" fill="none"/><path d="M60 44C86 44 98 66 96 88C94 108 78 114 60 114C42 114 26 108 24 88C22 66 34 44 60 44z" fill="#FFD84A"/><ellipse cx="46" cy="76" rx="6" ry="8" fill="#fff"/><ellipse cx="74" cy="76" rx="6" ry="8" fill="#fff"/><circle cx="47" cy="78" r="3" fill="#2A1A4A" stroke="none"/><circle cx="75" cy="78" r="3" fill="#2A1A4A" stroke="none"/><path d="M50 94Q60 104 70 94" fill="none"/><circle cx="36" cy="92" r="5" fill="#FF8FB1" stroke="none" opacity=".7"/><circle cx="84" cy="92" r="5" fill="#FF8FB1" stroke="none" opacity=".7"/></g></svg>';
function estrella(on){ return '<svg viewBox="0 0 64 64" class="' + (on ? 'on' : '') + '" aria-hidden="true"><path d="M32 5l7.4 17.6 19 1.6-14.4 12.4 4.4 18.5L32 44.8 15.6 55.1l4.4-18.5L5.6 24.2l19-1.6z" fill="' + (on ? '#FFC83D' : '#E6E9F2') + '" stroke="#202D4A" stroke-width="3" stroke-linejoin="round"/></svg>'; }
function confeti(){
  var col = ['#F2574E', '#2FA0E6', '#F5A700', '#27B386', '#8366E0', '#F2709A'];
  for (var i = 0; i < 46; i++){
    var c = document.createElement('i'); c.className = 'conf';
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = col[i % col.length];
    c.style.animationDelay = Math.random() * .7 + 's'; c.style.animationDuration = 2 + Math.random() * 1.6 + 's';
    document.body.appendChild(c); setTimeout(function(x){ x.remove(); }.bind(null, c), 4500);
  }
}
function termina(){
  if (terminada) return; terminada = true;
  var n = estrellasDe(), r = guardaEstrellas(n), idx = M.actividades.indexOf(act);
  var sig = null;
  for (var k = 1; k <= M.actividades.length; k++){ var a = M.actividades[(idx + k) % M.actividades.length]; if (a !== act && a.edades.indexOf(edad) >= 0){ sig = a; break; } }
  var f = $('#fin');
  f.innerHTML = '<div class="tarj">' + SEMI + '<h2 id="fin-t">' + (n === 3 ? '¡Perfecto!' : n === 2 ? '¡Muy bien!' : '¡Lo lograste!') + '</h2>'
    + '<div class="est">' + [1, 2, 3].map(function(i){ return estrella(i <= n); }).join('') + '</div>'
    + '<p>' + (r.gana ? 'Ganaste ' + r.gana + (r.gana === 1 ? ' estrella' : ' estrellas') + ' para tu plantita. Ya llevas ' + r.total + '.' : 'Ya tenías estas estrellas. ¡Sigue practicando!') + '</p>'
    + '<div class="acs"><button class="btn verde" type="button" id="f-otra">Jugar otra vez</button>'
    + (sig ? '<a class="btn" href="?a=' + sig.id + '&e=' + edad + '">Siguiente: ' + esc(sig.nombre) + '</a>' : '')
    + '<a class="btn sol" href="' + pdfUrl() + '" download>Descargar el PDF</a>'
    + '<a class="btn" id="f-vol" href="/matematicas/#materiales">Volver a la biblioteca</a></div></div>';
  f.hidden = false; confeti();
  $('#f-otra').addEventListener('click', function(){ f.hidden = true; inicia(); });
  $('#f-vol').addEventListener('click', volver);
  $('#f-otra').focus();
}
function prog(n, hechas){ var s = ''; for (var i = 0; i < n; i++) s += '<i class="' + (i < hechas ? 'on' : '') + '"></i>'; return '<div class="prog" aria-hidden="true">' + s + '</div>'; }
function ganar(){ msg('¡Muy bien! Lo completaste.', 'ok'); setTimeout(termina, 900); }

/* =========================================================== actividades */
var R = {};

/* ---- une los puntos ---- */
R.puntos = function(box, d){
  var n = d.pts.length, sig = 0, col = M.colores[d.color];
  var cx = d.pts.reduce(function(a, p){ return a + p[0]; }, 0) / n, cy = d.pts.reduce(function(a, p){ return a + p[1]; }, 0) / n;
  items = n;
  var pts = d.pts.map(function(p, i){
    var vx = p[0] - cx, vy = p[1] - cy, l = Math.hypot(vx, vy) || 1, ox = p[0] + vx / l * 6.5, oy = p[1] + vy / l * 6.5 + 1.6;
    return '<g class="pt" data-i="' + i + '" tabindex="0" role="button" aria-label="Punto ' + d.etiquetas[i] + '"><circle r="7" cx="' + p[0] + '" cy="' + p[1] + '" fill="transparent"/><circle class="v" cx="' + p[0] + '" cy="' + p[1] + '" r="3.4"/><text x="' + ox.toFixed(1) + '" y="' + oy.toFixed(1) + '" text-anchor="middle">' + d.etiquetas[i] + '</text></g>';
  }).join('');
  box.innerHTML = '<svg class="pts" viewBox="0 0 100 100" role="group" aria-label="Dibujo para unir con puntos"><polygon class="relleno" points="' + d.pts.map(function(p){ return p.join(','); }).join(' ') + '" fill="' + col + '" stroke="none"/><polyline class="tr" points=""/>' + pts + '</svg><p class="msg" id="msg"></p>';
  var svg = $('svg.pts', box), tr = $('.tr', svg);
  function marca(){ $$('.pt', svg).forEach(function(g, i){ g.classList.toggle('hecho', i < sig); g.classList.toggle('sig', i === sig); }); }
  marca(); msg('Empieza en el número ' + d.etiquetas[0] + '.');
  function toca(g){
    var i = +g.dataset.i;
    if (i < sig) return;
    if (i === sig){
      sig++; var ps = d.pts.slice(0, sig).map(function(p){ return p.join(','); });
      if (sig === n){ ps.push(d.pts[0].join(',')); }
      tr.setAttribute('points', ps.join(' ')); marca();
      if (sig === n){ svg.classList.add('listo'); msg('¡Es ' + d.art + ' ' + d.nombre.replace(/^(un|una) /, '') + '!', 'ok'); setTimeout(termina, 1500); }
      else msg('');
    } else { g.classList.add('shake'); setTimeout(function(){ g.classList.remove('shake'); }, 400); fallo('Busca el número ' + d.etiquetas[sig] + '.'); }
  }
  svg.addEventListener('click', function(e){ var g = e.target.closest('.pt'); if (g) toca(g); });
  svg.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pt')){ e.preventDefault(); toca(e.target); } });
};

/* ---- cuenta y relaciona ---- */
R.cuenta = function(box, d){
  items = d.filas.length;
  var hechas = {}, pend = null, total = 0;
  var filas = d.filas.map(function(f, i){ return '<div class="fila" data-i="' + i + '" role="button" tabindex="0" aria-label="Grupo de ' + f.n + '">' + iconos(f.fig, f.n) + '<span class="asa" data-asa="' + i + '"></span></div>'; }).join('');
  var nums = d.numeros.map(function(v){ return '<div class="num" data-v="' + v + '" role="button" tabindex="0" aria-label="Número ' + v + '"><span class="asa"></span><span class="nv">' + v + '</span></div>'; }).join('');
  box.innerHTML = '<div class="rel" id="rel"><div class="col">' + filas + '</div><div class="col">' + nums + '</div><svg class="cables" id="cab2"></svg></div><p class="msg" id="msg"></p>';
  var rel = $('#rel'), cab = $('#cab2'), lineas = [];
  function centroEl(el){ var r = el.getBoundingClientRect(), b = rel.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; }
  function linea(a, b, ok){ var l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); if (ok) l.setAttribute('class', 'ok'); cab.appendChild(l); return l; }
  function repinta(){ cab.innerHTML = ''; lineas.forEach(function(p){ linea(centroEl($('.fila[data-i="' + p[0] + '"] .asa', rel)), centroEl($('.num[data-v="' + p[1] + '"] .asa', rel)), true); }); }
  function intenta(i, v){
    if (hechas[i]) return;
    var f = $('.fila[data-i="' + i + '"]', rel), nu = $('.num[data-v="' + v + '"]', rel);
    if (nu.classList.contains('hecho')){ msg('Ese número ya tiene su pareja.'); return; }
    if (d.filas[i].n === +v){
      hechas[i] = 1; total++; f.classList.remove('sel'); f.classList.add('hecho'); nu.classList.add('hecho'); lineas.push([i, v]); repinta();
      msg(total === items ? '' : '¡Bien! Sigue con el siguiente grupo.', 'ok');
      if (total === items) ganar();
    } else { f.classList.remove('sel'); f.classList.add('shake'); setTimeout(function(){ f.classList.remove('shake'); }, 400); fallo('Cuenta otra vez los dibujos. ¡Tú puedes!'); }
    pend = null;
  }
  // tocar fila y luego número
  rel.addEventListener('click', function(e){
    if (e.target.closest('.asa') && e.target.closest('.fila') && e.detail === 0) return;
    var f = e.target.closest('.fila'), nu = e.target.closest('.num');
    if (f && !hechas[f.dataset.i]){ $$('.fila.sel', rel).forEach(function(x){ x.classList.remove('sel'); }); f.classList.add('sel'); pend = +f.dataset.i; msg('Ahora toca su número.'); }
    else if (nu && pend !== null){ intenta(pend, nu.dataset.v); }
    else if (nu){ msg('Primero toca un grupo de dibujos.'); }
  });
  // arrastrar desde el punto verde
  var arr = null;
  rel.addEventListener('pointerdown', function(e){
    var a = e.target.closest('.fila .asa'); if (!a) return;
    var f = a.closest('.fila'); if (hechas[f.dataset.i]) return;
    e.preventDefault(); a.setPointerCapture(e.pointerId);
    arr = {i: +f.dataset.i, ini: centroEl(a), l: null, mov: false};
    arr.l = linea(arr.ini, arr.ini, false);
  });
  rel.addEventListener('pointermove', function(e){
    if (!arr) return; arr.mov = true;
    var b = rel.getBoundingClientRect(); arr.l.setAttribute('x2', e.clientX - b.left); arr.l.setAttribute('y2', e.clientY - b.top);
  });
  function suelta(e){
    if (!arr) return;
    var a = arr; arr = null; a.l.remove();
    if (!a.mov){ return; }
    var el = document.elementFromPoint(e.clientX, e.clientY), nu = el && el.closest('.num');
    if (nu) intenta(a.i, nu.dataset.v);
  }
  rel.addEventListener('pointerup', suelta); rel.addEventListener('pointercancel', function(){ if (arr){ arr.l.remove(); arr = null; } });
  window.addEventListener('resize', repinta);
  rel.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.target.click(); } });
  msg('Cuenta cada grupo y únelo con su número.');
};

/* ---- ¿dónde hay más? ---- */
R.comparar = function(box, d){
  items = d.items.length; var hechas = 0;
  box.innerHTML = '<div class="cmp">' + d.items.map(function(it, i){
    var q = it.q === 'mas' ? 'MÁS' : 'MENOS';
    return '<div class="it" data-i="' + i + '"><p class="q"><b>' + (i + 1) + '</b>¿Dónde hay ' + q + '?</p><div class="opc' + (d.hayIgual ? '' : ' sin') + '">'
      + '<button type="button" class="g" data-r="a" aria-label="Grupo de la izquierda, ' + it.a + '">' + iconos(it.fig, it.a) + '</button>'
      + (d.hayIgual ? '<button type="button" class="eq" data-r="igual">Igual</button>' : '')
      + '<button type="button" class="g" data-r="b" aria-label="Grupo de la derecha, ' + it.b + '">' + iconos(it.fig, it.b) + '</button></div></div>';
  }).join('') + '</div><p class="msg" id="msg"></p>';
  box.addEventListener('click', function(e){
    var b = e.target.closest('button[data-r]'); if (!b) return;
    var cont = b.closest('.it'); if (cont.classList.contains('hecho')) return;
    var it = d.items[+cont.dataset.i];
    if (b.dataset.r === it.ok){
      b.classList.add('bien'); cont.classList.add('hecho'); $$('button', cont).forEach(function(x){ x.disabled = true; }); hechas++;
      msg(hechas === items ? '' : '¡Correcto!', 'ok'); if (hechas === items) ganar();
    } else { b.classList.add('mal'); setTimeout(function(){ b.classList.remove('mal'); }, 450); fallo(b.dataset.r === 'igual' ? 'No son iguales: cuenta cada grupo.' : 'Cuenta cada grupo con calma e inténtalo otra vez.'); }
  });
  msg('Toca el grupo correcto.');
};

/* ---- series numéricas ---- */
R.series = function(box, d){
  var huecos = 0; d.filas.forEach(function(f){ huecos += f.huecos.length; }); items = huecos;
  box.innerHTML = '<div class="ser">' + d.filas.map(function(f, i){
    return '<div class="fila"><b>' + (i + 1) + '</b><div class="cels">' + f.vals.map(function(v, j){
      return f.huecos.indexOf(j) >= 0 ? '<div class="cel hueco"><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Fila ' + (i + 1) + ', casilla ' + (j + 1) + '" data-f="' + i + '" data-j="' + j + '" maxlength="4"></div>' : '<div class="cel">' + v + '</div>';
    }).join('') + '</div></div>';
  }).join('') + '</div><p class="msg" id="msg"></p><div style="text-align:center;margin-top:14px"><button class="btn verde" type="button" id="rev">Revisar mis respuestas</button></div>';
  var ins = $$('input', box);
  ins.forEach(function(x, k){ x.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); if (ins[k + 1]) ins[k + 1].focus(); else revisa(); } }); x.addEventListener('input', function(){ x.value = x.value.replace(/\D/g, ''); x.classList.remove('mal'); }); });
  function revisa(){
    var mal = 0, vacias = 0, bien = 0;
    ins.forEach(function(x){
      if (x.classList.contains('bien')){ bien++; return; }
      var esp = d.filas[+x.dataset.f].vals[+x.dataset.j];
      if (x.value === ''){ vacias++; return; }
      if (+x.value === esp){ x.classList.remove('mal'); x.classList.add('bien'); x.readOnly = true; bien++; }
      else { x.classList.add('mal'); mal++; }
    });
    if (bien === items){ ganar(); return; }
    if (mal){ errores += mal; msg('Algunas no son. Mira cuánto cambia de un número al siguiente e inténtalo otra vez.', 'no'); }
    else if (vacias){ msg('Todavía faltan casillas por completar.'); }
  }
  $('#rev', box).addEventListener('click', revisa);
  msg('Escribe los números que faltan.');
  if (ins[0] && !('ontouchstart' in window)) ins[0].focus();
};

/* ---- problemas con historia ---- */
R.problemas = function(box, d){
  items = d.problemas.length; var hechos = 0;
  box.innerHTML = '<div class="prb">' + d.problemas.map(function(p, i){
    var vis = edad <= 5 ? '<div class="vis" aria-hidden="true">' + iconos(p.fig, p.a) + (p.op === '+' ? '<span class="op">+</span>' + iconos(p.fig, p.b) : '') + '</div>' : '';
    var resp = d.escribe ? '<div class="resp"><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4" aria-label="Tu respuesta al problema ' + (i + 1) + '"><button class="btn verde" type="button" data-ok="' + i + '">Comprobar</button></div>'
      : '<div class="resp opcs">' + p.opciones.map(function(o){ return '<button type="button" data-o="' + o + '">' + o + '</button>'; }).join('') + '</div>';
    return '<div class="p" data-i="' + i + '"><div class="t"><b>' + (i + 1) + '</b><span>' + esc(p.texto) + '</span></div>' + vis + resp + '<small></small></div>';
  }).join('') + '</div><p class="msg" id="msg"></p>';
  function resuelve(card, ok, btn){
    var p = d.problemas[+card.dataset.i], sm = $('small', card);
    if (ok){ card.classList.add('hecho'); if (btn) btn.classList.add('bien'); $$('button,input', card).forEach(function(x){ x.disabled = true; }); sm.textContent = '¡Correcto! La respuesta es ' + p.resp + '.'; sm.style.color = 'var(--ok)'; hechos++; msg(hechos === items ? '' : '¡Muy bien!', 'ok'); if (hechos === items) ganar(); }
    else { if (btn){ btn.classList.add('mal'); setTimeout(function(){ btn.classList.remove('mal'); }, 450); } errores++; sm.textContent = 'Casi. Vuelve a leer el problema y piensa si se junta, se quita o se reparte.'; sm.style.color = 'var(--mal)'; }
  }
  box.addEventListener('click', function(e){
    var o = e.target.closest('button[data-o]'), c = e.target.closest('button[data-ok]');
    if (o){ var card = o.closest('.p'); resuelve(card, +o.dataset.o === d.problemas[+card.dataset.i].resp, o); }
    if (c){ var card2 = c.closest('.p'), inp = $('input', card2); if (inp.value === ''){ $('small', card2).textContent = 'Escribe tu respuesta.'; return; } resuelve(card2, +inp.value === d.problemas[+card2.dataset.i].resp); }
  });
  box.addEventListener('keydown', function(e){ if (e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); $('button[data-ok]', e.target.closest('.p')).click(); } });
  box.addEventListener('input', function(e){ if (e.target.tagName === 'INPUT') e.target.value = e.target.value.replace(/\D/g, ''); });
  msg(edad <= 5 ? 'Toca la respuesta correcta.' : 'Escribe la respuesta y toca “Comprobar”.');
};

/* ---- sopa de letras ---- */
R.sopa = function(box, d){
  var n = d.n, encontradas = {}, nEnc = 0, ini = null, pendiente = null, arrastrando = false;
  items = d.palabras.length;
  var cs = 'clamp(32px,calc((100vw - 96px) / ' + n + '),' + (n === 6 ? 58 : 48) + 'px)';
  var celdas = '';
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) celdas += '<div class="c" data-r="' + r + '" data-c="' + c + '">' + d.grid[r][c] + '</div>';
  box.innerHTML = '<div class="sp"><div class="tab" id="tab" style="--cs:' + cs + ';grid-template-columns:repeat(' + n + ',var(--cs))" role="group" aria-label="Sopa de letras">' + celdas + '</div>'
    + '<div class="lista"><h3>Busca ' + (d.tipo === 'numeros' ? 'estos números' : 'estas palabras') + ':</h3>' + d.palabras.map(function(p){ return '<span data-w="' + p.w + '">' + p.w + '</span>'; }).join('') + '</div></div><p class="msg" id="msg"></p>';
  var tab = $('#tab', box);
  function celda(r, c){ return tab.children[r * n + c]; }
  function linea(a, b){
    var dr = b[0] - a[0], dc = b[1] - a[1];
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))){
      if (Math.abs(dr) > Math.abs(dc) * 1.5) dc = 0; else if (Math.abs(dc) > Math.abs(dr) * 1.5) dr = 0; else { var m = Math.max(Math.abs(dr), Math.abs(dc)); dr = Math.sign(dr) * m; dc = Math.sign(dc) * m; }
    }
    var len = Math.max(Math.abs(dr), Math.abs(dc)), sr = Math.sign(dr), sc = Math.sign(dc), out = [];
    for (var i = 0; i <= len; i++){ var rr = a[0] + sr * i, cc = a[1] + sc * i; if (rr < 0 || rr >= n || cc < 0 || cc >= n) break; out.push([rr, cc]); }
    return out;
  }
  function pinta(cs_){ $$('.c.sel', tab).forEach(function(x){ x.classList.remove('sel'); }); cs_.forEach(function(p){ celda(p[0], p[1]).classList.add('sel'); }); }
  function comprueba(cs_){
    pinta([]);
    if (cs_.length < 2) return;
    var s = cs_.map(function(p){ return d.grid[p[0]][p[1]]; }).join(''), rev = s.split('').reverse().join('');
    var w = d.palabras.filter(function(p){ return !encontradas[p.w] && (p.w === s || p.w === rev); })[0];
    if (w){
      encontradas[w.w] = 1; nEnc++;
      cs_.forEach(function(p){ celda(p[0], p[1]).classList.add('enc'); });
      $('.lista span[data-w="' + w.w + '"]', box).classList.add('ok');
      msg(nEnc === items ? '' : '¡Encontraste ' + w.w + '!', 'ok'); if (nEnc === items) ganar();
    } else { fallo('Ahí no hay una palabra de la lista. Prueba otra vez.'); }
  }
  function celdaDe(e){ var el = document.elementFromPoint(e.clientX, e.clientY); el = el && el.closest('.c'); return el && tab.contains(el) ? [+el.dataset.r, +el.dataset.c] : null; }
  tab.addEventListener('pointerdown', function(e){
    var p = celdaDe(e); if (!p) return; e.preventDefault();
    arrastrando = true; ini = pendiente || p; if (pendiente){ comprueba(linea(pendiente, p)); pendiente = null; arrastrando = false; ini = null; return; }
    pinta([p]);
  });
  tab.addEventListener('pointermove', function(e){ if (!arrastrando || !ini) return; var p = celdaDe(e); if (p) pinta(linea(ini, p)); });
  function fin(e){
    if (!arrastrando) return; arrastrando = false;
    var p = celdaDe(e) || ini; if (!p || !ini) { pinta([]); ini = null; return; }
    if (p[0] === ini[0] && p[1] === ini[1]){ pendiente = ini; pinta([ini]); msg('Ahora toca la última letra de la palabra.'); }
    else comprueba(linea(ini, p));
    ini = null;
  }
  tab.addEventListener('pointerup', fin); tab.addEventListener('pointercancel', function(){ arrastrando = false; ini = null; pinta([]); });
  msg('Arrastra el dedo o el mouse sobre la palabra. También puedes tocar la primera y la última letra.');
};

/* ---- pinta por números ---- */
R.pinta = function(box, d){
  items = d.regiones.length; var elegido = null, hechas = 0;
  var regs = d.regiones.map(function(r, i){
    var f = r.forma, c = centro(f), tam = Math.max(4.5, Math.min(11, c[2] * (r.label ? .34 : .6)));
    var el = forma({t: f.t, pts: f.pts, cx: f.cx, cy: f.cy, r: f.r, x: f.x, y: f.y, w: f.w, h: f.h, fill: '#FFFFFF', stroke: '#202D4A', sw: 1.2});
    return '<g class="reg" data-i="' + i + '" tabindex="0" role="button" aria-label="Espacio ' + (r.label || r.k) + '">' + el + '<text x="' + c[0].toFixed(1) + '" y="' + (c[1] + tam * .34).toFixed(1) + '" style="font-size:' + tam.toFixed(1) + 'px">' + esc(r.label || r.k) + '</text></g>';
  }).join('');
  var clave = d.paleta.map(function(p){ return '<button type="button" data-n="' + p.n + '" aria-pressed="false" style="--c:' + M.colores[p.c] + '"><i>' + p.n + '</i>' + p.c + '</button>'; }).join('');
  box.innerHTML = '<div class="pin"><svg class="escena" viewBox="0 0 100 100" role="group" aria-label="' + esc(d.titulo) + '">' + regs + '</svg><div class="clave"><h3>Clave de colores</h3>' + clave + '</div></div><p class="msg" id="msg"></p>';
  var cl = $('.clave', box);
  cl.addEventListener('click', function(e){
    var b = e.target.closest('button[data-n]'); if (!b) return;
    elegido = +b.dataset.n; $$('button', cl).forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); msg('');
  });
  function pinta(g){
    if (g.classList.contains('hecha')) return;
    var r = d.regiones[+g.dataset.i];
    if (elegido === null){ msg('Primero elige un color de la clave.'); return; }
    if (elegido === r.k){
      var p = d.paleta.filter(function(x){ return x.n === r.k; })[0];
      $$('polygon,circle,rect', g).forEach(function(s){ s.setAttribute('fill', M.colores[p.c]); });
      g.classList.add('hecha'); hechas++; msg(hechas === items ? '' : '¡Muy bien!', 'ok'); if (hechas === items) ganar();
    } else { g.classList.add('shake'); setTimeout(function(){ g.classList.remove('shake'); }, 400); fallo(r.label ? 'Resuelve la suma ' + r.label + ' y busca ese número en la clave.' : 'Ese espacio lleva el número ' + r.k + '. Mira la clave.'); }
  }
  box.querySelector('svg.escena').addEventListener('click', function(e){ var g = e.target.closest('.reg'); if (g) pinta(g); });
  box.querySelector('svg.escena').addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('reg')){ e.preventDefault(); pinta(e.target); } });
  msg('Elige un color y toca el espacio que tenga su número.');
};

/* ---- cazadores de figuras ---- */
R.figuras = function(box, d){
  var ronda = 0; items = d.rondas.reduce(function(a, r){ return a + r.total; }, 0);
  function lados(g){ return M.geoLados[g]; }
  function ronda_(){
    var r = d.rondas[ronda], halladas = 0;
    var es = function(g){ return r.tipo === 'forma' ? g === r.valor : lados(g) === r.valor; };
    var sv = r.figuras.map(function(f, i){
      var s = f.s * 1.0;
      return '<svg class="forma" data-i="' + i + '" x="' + (f.x - s / 2).toFixed(1) + '" y="' + (f.y - s / 2).toFixed(1) + '" width="' + s + '" height="' + s + '" viewBox="0 0 100 100" tabindex="0" role="button" aria-label="' + esc(M.geoNombre[f.g]) + '"><rect width="100" height="100" fill="transparent"/>' + M.geo[f.g].map(forma).join('') + '</svg>';
    }).join('');
    box.innerHTML = prog(d.rondas.length, ronda) + '<div class="fig"><p class="msg" style="margin:0 0 10px;font-size:22px">' + esc(r.texto) + '</p><div class="tab"><svg viewBox="0 0 100 62" role="group" aria-label="Figuras">' + sv + '</svg></div><p class="cuenta" id="cuenta">Faltan por encontrar: ' + r.total + '</p></div><p class="msg" id="msg"></p>';
    var svg = $('svg', box.querySelector('.tab'));
    function toca(el){
      if (el.classList.contains('hallada')) return;
      var f = r.figuras[+el.dataset.i];
      if (es(f.g)){
        el.classList.add('hallada'); el.style.filter = 'drop-shadow(0 0 1.6px #1E9E6B)'; $$('path,polygon,circle,rect:not([fill="transparent"])', el).forEach(function(x){ x.setAttribute('stroke', '#1E9E6B'); x.setAttribute('stroke-width', '4'); });
        halladas++; $('#cuenta', box).textContent = halladas === r.total ? '¡Las encontraste todas! Había ' + r.total + '.' : 'Faltan por encontrar: ' + (r.total - halladas);
        if (halladas === r.total){ msg('¡Muy bien!', 'ok'); setTimeout(function(){ ronda++; if (ronda >= d.rondas.length) ganar(); else ronda_(); }, 1100); }
      } else { el.classList.add('no'); setTimeout(function(){ el.classList.remove('no'); }, 450); fallo(r.tipo === 'forma' ? 'Esa no es. Mira bien su forma.' : 'Esa no cumple. Cuenta sus lados.'); }
    }
    svg.addEventListener('click', function(e){ var el = e.target.closest('.forma'); if (el) toca(el); });
    svg.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('forma')){ e.preventDefault(); toca(e.target); } });
  }
  ronda_();
};

/* ---- memoria ---- */
function cara(f){
  if (f.k === 'num') return '<span class="n">' + f.v + '</span>';
  if (f.k === 'op') return '<span class="o">' + esc(f.v) + '</span>';
  if (f.k === 'txt') return '<span class="t">' + esc(f.v) + '</span>';
  if (f.k === 'geo') return svgFig(M.geo[f.g], 'geo');
  return '<div class="gr">' + iconos(f.fig, f.n) + '</div>';
}
R.memoria = function(box, d){
  var cartas = []; d.pares.forEach(function(p, i){ cartas.push({id: i, f: p.a}); cartas.push({id: i, f: p.b}); });
  cartas = baraja(cartas); items = d.pares.length;
  var cols = cartas.length <= 6 ? 3 : 4, hechas = 0, abiertas = [], bloqueo = false;
  box.innerHTML = '<div class="mem" style="--cols:' + cols + ';--maxw:' + (cols === 3 ? 560 : 760) + 'px">' + cartas.map(function(c, i){
    return '<button type="button" class="carta" data-i="' + i + '" aria-label="Carta ' + (i + 1) + ', boca abajo"><span class="in"><span class="rev">?</span><span class="cara">' + cara(c.f) + '</span></span></button>';
  }).join('') + '</div><p class="msg" id="msg"></p>';
  var cont = $('.mem', box);
  cont.addEventListener('click', function(e){
    var b = e.target.closest('.carta'); if (!b || bloqueo || b.classList.contains('volt') || b.classList.contains('par')) return;
    b.classList.add('volt'); abiertas.push(b);
    if (abiertas.length < 2) return;
    var a = abiertas[0], c = abiertas[1]; abiertas = [];
    if (cartas[+a.dataset.i].id === cartas[+c.dataset.i].id){
      a.classList.remove('volt'); c.classList.remove('volt'); a.classList.add('par'); c.classList.add('par'); hechas++;
      msg(hechas === items ? '' : '¡Pareja encontrada!', 'ok'); if (hechas === items) ganar();
    } else {
      bloqueo = true; errores++; msg('Casi. Recuerda dónde estaban.', 'no');
      setTimeout(function(){ a.classList.remove('volt'); c.classList.remove('volt'); bloqueo = false; }, 1000);
    }
  });
  msg('Voltea dos cartas y busca las parejas.');
};

/* =========================================================== arranque */
function inicia(){
  errores = 0; terminada = false; sesion++;
  var box = $('#juego'); box.innerHTML = '';
  R[act.id](box, act.datos[String(edad)]);
  box.scrollTop = 0;
}
function cambiaEdad(e){
  if (e === edad || act.edades.indexOf(e) < 0) return;
  edad = e; guarda('sc_mate_edad', e);
  try { var u = new URL(location.href); u.searchParams.set('e', e); history.replaceState(null, '', u); } catch(x){}
  pintaEdad(); pintaCab(); pintaInstr(); inicia();
}
$('#edad').addEventListener('click', function(ev){ var b = ev.target.closest('button[data-e]'); if (b && !b.disabled) cambiaEdad(+b.dataset.e); });
$('#atras').addEventListener('click', volver);
guarda('sc_mate_edad', edad);
pintaEdad(); pintaCab(); pintaInstr(); pintaPie(); inicia();
})();
