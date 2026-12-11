/* Cuarta tanda de mecánicas de Ciencias naturales (ficha 32): ordenar por grupo (N2), cuestionario con explicación (N3),
   diagrama con etiquetas (N1), memoria de parejas (N5), orden correcto (N6), acertijo visual (N4) y atrapa la respuesta (N8).
   Todo se juega tocando (sin arrastrar). Se apoya en el motor común de motor.js; el contenido vive en /ciencias/datos/<id>.json */
(function(){
'use strict';
var M = window.EspanolMotor, MEC = M.MEC, E = M.E, $ = M.$, $$ = M.$$, esc = M.esc, baraja = M.baraja;
['grupos', 'secuencia', 'diagrama', 'memoria'].forEach(function(k){ M.CONJUNTO[k] = 1; });
Object.assign(M.NOMBRE, {grupos: 'Ordena por grupo', quiz: 'Cuestionario', diagrama: 'Diagrama con etiquetas', memoria: 'Memoria de parejas', secuencia: 'Orden correcto', acertijo: 'Acertijo visual', atrapa: 'Atrapa la respuesta'});
Object.assign(M.INSTR, {
  grupos: 'Toca una tarjeta y luego toca el grupo donde va. Cuando termines pulsa «Revisar».',
  quiz: 'Lee la pregunta y elige la respuesta. Si te equivocas, te explicamos por qué.',
  diagrama: 'Toca una etiqueta y luego el punto del dibujo que le corresponde (o al revés).',
  memoria: 'Voltea dos cartas y encuentra las parejas.',
  secuencia: 'Toca un paso y luego su lugar en la fila. Pulsa «Revisar» cuando termines.',
  acertijo: 'Responde para abrir casillas y descubrir la imagen. Cuando lo sepas, toca «Ya sé».',
  atrapa: 'Toca solo lo que cumple la consigna antes de que se esconda.'
});
function alive(box){ return box.isConnected && !!document.body.contains(box); }

/* N2 · Ordenar por grupo */
MEC.grupos = function(box, items, c){
  var G = E.datos.grupos, facil = !!E.datos.facil, n = items.length;
  var st = items.map(function(){ return {g: null, fijo: false, mal: false, p: null}; });
  var ord = baraja(items.map(function(x, i){ return i; })), sel = -1;
  box.innerHTML = '<div class="n4-grp" style="--n:' + G.length + '"></div><div class="n4-pool" id="n4-pool"></div><div class="n4-acc"><button type="button" class="btn dark" id="n4-rev" hidden>Revisar</button></div>';
  var cols = $('.n4-grp', box), pool = $('#n4-pool', box), rev = $('#n4-rev', box);
  function carta(i){ var it = items[i], s = st[i]; return '<button type="button" class="n4-card' + (sel === i ? ' sel' : '') + (s.fijo ? ' ok' : '') + (s.mal ? ' mal' : '') + '" data-i="' + i + '"' + (s.fijo ? ' aria-disabled="true"' : '') + '>' + (it.emoji ? '<span aria-hidden="true">' + esc(it.emoji) + '</span>' : '') + '<b>' + esc(it.texto) + '</b></button>'; }
  function pinta(){
    cols.innerHTML = G.map(function(g, k){ return '<div class="n4-col' + (sel >= 0 ? ' lista' : '') + '" data-k="' + k + '" role="button" tabindex="0" aria-label="Grupo ' + esc(g.nombre) + '"><h3>' + (g.emoji ? '<span aria-hidden="true">' + esc(g.emoji) + '</span> ' : '') + esc(g.nombre) + '</h3><div class="n4-cs">'
      + ord.filter(function(i){ return st[i].g === k; }).map(carta).join('') + '</div></div>'; }).join('');
    var libres = ord.filter(function(i){ return st[i].g === null; });
    pool.innerHTML = libres.map(carta).join('');
    rev.hidden = facil || libres.length > 0 || ord.every(function(i){ return st[i].fijo; });
  }
  function termina(){
    if (!st.every(function(s){ return s.fijo; })) return;
    var bien = st.filter(function(s){ return s.p === 1; }).length;
    c.msg(E.datos.resumen || '¡Todas en su grupo! 🎉', 'ok'); c.fin(bien);
  }
  function pon(i, k){
    var s = st[i], ok = items[i].grupo === G[k].id; sel = -1;
    if (facil){
      if (ok){ s.g = k; s.fijo = true; if (s.p === null) s.p = 1; c.suena('bien'); c.msg('¡Sí! ' + (items[i].texto) + ' va en «' + G[k].nombre + '».', 'ok'); }
      else { if (s.p === null) s.p = 0; c.error(); c.suena('mal'); s.mal = true; c.msg('Casi. Prueba en otro grupo.', 'no'); }
      pinta(); termina();
    } else { s.g = k; s.mal = false; c.suena('clic'); pinta(); }
  }
  box.addEventListener('click', function(e){
    var cd = e.target.closest('.n4-card'), col = e.target.closest('.n4-col');
    if (col && sel >= 0 && (!cd || cd.classList.contains('ok') || st[+cd.dataset.i].g !== null)){ pon(sel, +col.dataset.k); return; }
    if (cd && !cd.classList.contains('ok')){
      var i = +cd.dataset.i;
      if (st[i].g !== null && !st[i].fijo){ st[i].g = null; sel = -1; c.suena('clic'); pinta(); return; }
      sel = sel === i ? -1 : i; st[i].mal = false; c.suena('clic'); pinta(); return;
    }
  });
  box.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('n4-col') && sel >= 0){ e.preventDefault(); pon(sel, +e.target.dataset.k); } });
  rev.addEventListener('click', function(){
    var malas = 0;
    ord.forEach(function(i){ var s = st[i]; if (s.g === null || s.fijo) return;
      if (items[i].grupo === G[s.g].id){ s.fijo = true; if (s.p === null) s.p = 1; } else { malas++; s.mal = true; if (s.p === null) s.p = 0; s.g = null; } });
    c.suena(malas ? 'mal' : 'bien'); if (malas) c.error();
    c.msg(malas ? malas + ' tarjeta' + (malas > 1 ? 's' : '') + ' no iba' + (malas > 1 ? 'n' : '') + ' ahí y volvió' + (malas > 1 ? 'eron' : '') + ' abajo. ¡Prueba otra vez!' : '', malas ? 'no' : 'ok');
    pinta(); termina();
  });
  pinta();
};

/* N3 · Cuestionario con imagen y explicación */
MEC.quiz = function(box, it, c){
  var ord = baraja(it.opciones.map(function(o, i){ return {o: o, ok: i === it.correcta}; }));
  box.innerHTML = (it.img ? '<div class="n4-img" aria-hidden="true">' + esc(it.img) + '</div>' : '') + '<p class="preg">' + esc(it.pregunta) + '</p><div class="opc">'
    + ord.map(function(x, i){ return '<button type="button" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd>' + esc(x.o) + '</button>'; }).join('') + '</div>';
  var bs = $$('.opc button', box);
  function elige(i){
    if (E.bloq) return; var ok = ord[i].ok; c.suena('clic');
    bs.forEach(function(x, j){ x.classList.add(ord[j].ok ? 'bien' : 'apag'); });
    c.resuelve(ok, (ok ? '¡Correcto! ' : 'Era «' + ord.filter(function(x){ return x.ok; })[0].o + '». ') + (it.explica || ''));
  }
  bs.forEach(function(b, i){ b.addEventListener('click', function(){ elige(i); }); });
  box._tecla = function(k){ if (k >= '1' && k <= '3') elige(+k - 1); };
};

/* N1 · Diagrama con etiquetas */
MEC.diagrama = function(box, pts, c){
  var d = E.datos, hechos = {}, intentos = {}, sel = null, tot = pts.length;
  var orden = baraja(pts.map(function(p, i){ return i; }));
  box.innerHTML = '<div class="n4-dg"><div class="n4-lam"><svg viewBox="0 0 400 280" role="img" aria-label="' + esc(d.alt || 'Dibujo') + '">' + d.svg + '</svg>'
    + pts.map(function(p, i){ return '<button type="button" class="n4-pt" data-p="' + i + '" style="left:' + (p.x * 100) + '%;top:' + (p.y * 100) + '%" aria-label="Punto ' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('')
    + '</div><div class="n4-et" id="n4-et">' + orden.map(function(i){ return '<button type="button" class="n4-e" data-e="' + i + '">' + esc(pts[i].etiqueta) + '</button>'; }).join('') + '</div></div>';
  var pb = $$('.n4-pt', box), eb = $$('.n4-e', box);
  function marca(){ pb.forEach(function(b){ b.classList.toggle('sel', sel && sel.t === 'p' && +b.dataset.p === sel.i); }); eb.forEach(function(b){ b.classList.toggle('sel', sel && sel.t === 'e' && +b.dataset.e === sel.i); }); }
  function prueba(p, e){
    if (hechos[p]) return; sel = null;
    if (p === e){
      hechos[p] = 1; var b = pb[p]; b.classList.add('ok'); b.textContent = pts[p].etiqueta; b.disabled = true; $('.n4-e[data-e="' + e + '"]', box).remove();
      c.suena('bien'); c.msg(pts[p].dato || '¡Muy bien!', 'ok');
      if (Object.keys(hechos).length === tot){ var f = pts.filter(function(x, i){ return !intentos[i]; }).length; c.msg((d.sabias ? '¿Sabías que… ' + d.sabias : '¡Completaste el dibujo! 🎉'), 'ok'); c.fin(f); }
    } else { intentos[p] = 1; c.error(); c.suena('mal'); c.msg('Casi. Pista: ' + (pts[p].pista || 'mira bien la forma y el lugar.'), 'no'); }
    marca();
  }
  box.addEventListener('click', function(ev){
    var pt = ev.target.closest('.n4-pt'), et = ev.target.closest('.n4-e');
    if (pt && !pt.disabled){ var p = +pt.dataset.p; if (sel && sel.t === 'e'){ prueba(p, sel.i); } else { sel = {t: 'p', i: p}; c.suena('clic'); marca(); } }
    else if (et){ var e = +et.dataset.e; if (sel && sel.t === 'p'){ prueba(sel.i, e); } else { sel = {t: 'e', i: e}; c.suena('clic'); marca(); } }
  });
};

/* N5 · Memoria de parejas */
MEC.memoria = function(box, pares, c){
  var cartas = []; pares.forEach(function(p, i){ cartas.push({k: i, t: p.a}); cartas.push({k: i, t: p.b}); });
  cartas = baraja(cartas); var abiertas = [], hechas = 0, fallos = 0, bloq = false;
  box.innerHTML = '<div class="n4-mem" style="--c:' + (cartas.length > 12 ? 4 : 3) + '">' + cartas.map(function(x, i){ return '<button type="button" class="n4-m" data-i="' + i + '" aria-label="Carta ' + (i + 1) + ' boca abajo"><span class="f">' + esc(x.t) + '</span><span class="b" aria-hidden="true">?</span></button>'; }).join('') + '</div>';
  var bs = $$('.n4-m', box);
  box.addEventListener('click', function(e){
    var b = e.target.closest('.n4-m'); if (!b || bloq || b.classList.contains('abierta') || b.classList.contains('par')) return;
    b.classList.add('abierta'); c.suena('clic'); abiertas.push(+b.dataset.i);
    if (abiertas.length < 2) return;
    var a = cartas[abiertas[0]], z = cartas[abiertas[1]], ia = abiertas[0], iz = abiertas[1]; abiertas = [];
    if (a.k === z.k){ hechas++; [ia, iz].forEach(function(i){ bs[i].classList.add('par'); }); c.suena('bien'); c.msg('¡Pareja!', 'ok');
      if (hechas === pares.length){ var pts = Math.max(1, pares.length - Math.floor(fallos / 2)); c.msg('¡Encontraste todas las parejas! 🎉', 'ok'); c.fin(pts); } }
    else { fallos++; c.error(); c.suena('mal'); bloq = true; c.msg('Esas no son pareja. ¡Recuerda dónde están!', 'no');
      setTimeout(function(){ if (!alive(box)) return; [ia, iz].forEach(function(i){ bs[i].classList.remove('abierta'); }); bloq = false; c.msg(''); }, 1100); }
  });
};

/* N6 · Orden correcto (secuencias) */
MEC.secuencia = function(box, pasos, c){
  var n = pasos.length, slots = [], fijo = [], primera = null, sel = -1, orden = baraja(pasos.map(function(p, i){ return i; }));
  if (n > 1 && orden.every(function(v, k){ return v === k; })) orden.reverse();
  for (var k = 0; k < n; k++){ slots.push(-1); fijo.push(false); }
  box.innerHTML = '<div class="n4-fila" id="n4-fila"></div><div class="n4-pool" id="n4-pool"></div><div class="n4-acc"><button type="button" class="btn dark" id="n4-rev" hidden>Revisar</button></div>';
  var fila = $('#n4-fila', box), pool = $('#n4-pool', box), rev = $('#n4-rev', box);
  function carta(i, extra){ var p = pasos[i]; return '<button type="button" class="n4-card' + (sel === i ? ' sel' : '') + (extra || '') + '" data-i="' + i + '">' + (p.emoji ? '<span aria-hidden="true">' + esc(p.emoji) + '</span>' : '') + '<b>' + esc(p.texto) + '</b></button>'; }
  function pinta(){
    fila.innerHTML = slots.map(function(v, k){ return '<div class="n4-slot' + (v >= 0 ? ' llena' : '') + '" data-k="' + k + '" role="button" tabindex="0" aria-label="Lugar ' + (k + 1) + '"><i>' + (k + 1) + '</i>' + (v >= 0 ? carta(v, fijo[k] ? ' ok' : '') : '') + '</div>'; }).join('');
    var libres = orden.filter(function(i){ return slots.indexOf(i) < 0; });
    pool.innerHTML = libres.map(function(i){ return carta(i); }).join('');
    rev.hidden = slots.some(function(v){ return v < 0; }) || fijo.every(Boolean);
  }
  function lugar(k){
    if (sel < 0 || fijo[k]) return; var viejo = slots[k]; slots[k] = sel; sel = -1; c.suena('clic'); if (viejo >= 0) { /* vuelve al panel */ } pinta();
  }
  box.addEventListener('click', function(e){
    var cd = e.target.closest('.n4-card');
    if (cd && !cd.classList.contains('ok')){ var i = +cd.dataset.i, k = slots.indexOf(i);
      if (k >= 0 && sel < 0){ slots[k] = -1; c.suena('clic'); pinta(); return; }
      if (k >= 0 && sel >= 0){ lugar(k); return; }
      sel = sel === i ? -1 : i; c.suena('clic'); pinta(); return; }
    var sl = e.target.closest('.n4-slot'); if (sl) lugar(+sl.dataset.k);
  });
  box.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('n4-slot')){ e.preventDefault(); lugar(+e.target.dataset.k); } });
  rev.addEventListener('click', function(){
    var malas = 0, buenas = 0;
    slots.forEach(function(v, k){ if (fijo[k]) return; if (v === k){ fijo[k] = true; buenas++; } else { malas++; slots[k] = -1; } });
    if (primera === null) primera = fijo.filter(Boolean).length;
    c.suena(malas ? 'mal' : 'bien'); if (malas) c.error();
    c.msg(malas ? 'Algunos pasos no van ahí y volvieron abajo. ¡Tú puedes!' : '', malas ? 'no' : 'ok'); pinta();
    if (fijo.every(Boolean)){ c.msg('¡Orden correcto! Mira cómo sigue el ciclo. ' + (E.datos.resumen || ''), 'ok'); c.fin(primera);
      var j = 0, t = setInterval(function(){ if (!alive(box)){ clearInterval(t); return; } $$('.n4-slot', box).forEach(function(s, q){ s.classList.toggle('luz', q === j % n); }); j++; if (j > n * 3) clearInterval(t); }, 700); }
  });
  pinta();
};

/* N4 · Acertijo visual (casillas que se abren) */
MEC.acertijo = function(box, it, c){
  var ab = {}, q = 0, qs = baraja(it.preguntas), nAb = 0, fin = false;
  var celdas = baraja(Array.apply(null, {length: 16}).map(function(x, i){ return i; }));
  box.innerHTML = '<div class="n4-ac"><div class="n4-vis"><div class="n4-big" aria-hidden="true">' + esc(it.img) + '</div><div class="n4-cas" id="n4-cas"></div></div><div class="n4-q" id="n4-q"></div></div>';
  var cas = $('#n4-cas', box), qb = $('#n4-q', box);
  cas.innerHTML = Array.apply(null, {length: 16}).map(function(x, i){ return '<i data-i="' + i + '">' + (i + 1) + '</i>'; }).join('');
  function abre(k){ for (var j = 0; j < k && celdas.length; j++){ var i = celdas.pop(); $('i[data-i="' + i + '"]', cas).classList.add('open'); nAb++; } }
  function pregunta(){
    if (q >= qs.length){ adivina(); return; }
    var p = qs[q]; var ops = baraja(p.opciones.map(function(o, i){ return {o: o, ok: i === p.correcta}; }));
    qb.innerHTML = '<p class="preg">' + esc(p.p) + '</p><div class="opc4">' + ops.map(function(x, i){ return '<button type="button" data-i="' + i + '">' + esc(x.o) + '</button>'; }).join('') + '</div><button type="button" class="btn sol" id="n4-ya">¡Ya sé!</button>';
    $$('.opc4 button', qb).forEach(function(b, i){ b.addEventListener('click', function(){ if (fin) return;
      if (ops[i].ok){ c.suena('bien'); abre(2); c.msg('¡Bien! Se abrieron dos casillas.', 'ok'); } else { c.suena('mal'); c.error(); c.msg('Esa no era. Sigue mirando.', 'no'); }
      q++; setTimeout(function(){ if (alive(box) && !fin) pregunta(); }, 900); }); });
    $('#n4-ya', qb).addEventListener('click', adivina);
  }
  function adivina(){
    var ops = baraja(it.opciones.map(function(o, i){ return {o: o, ok: i === it.correcta}; })); fin = true;
    qb.innerHTML = '<p class="preg">¿Qué hay detrás de las casillas?</p><div class="opc4">' + ops.map(function(x, i){ return '<button type="button" data-i="' + i + '">' + esc(x.o) + '</button>'; }).join('') + '</div>';
    $$('.opc4 button', qb).forEach(function(b, i){ b.addEventListener('click', function(){
      if (E.bloq) return; $$('.n4-cas i', box).forEach(function(x){ x.classList.add('open'); }); b.classList.add(ops[i].ok ? 'bien' : 'mal');
      $$('.opc4 button', qb).forEach(function(x, j){ if (ops[j].ok) x.classList.add('bien'); });
      c.resuelve(ops[i].ok, ops[i].ok ? '¡Lo descubriste! Es ' + it.opciones[it.correcta] + '. ' + (it.dato || '') : 'Era ' + it.opciones[it.correcta] + '. ' + (it.dato || '')); }); });
  }
  abre(2); pregunta();
};

/* N8 · Atrapa la respuesta */
MEC.atrapa = function(box, it, c){
  var CFG = {hoyos: 9, vida: 1700, cada: 900, apariciones: 14};
  var buenas = it.correctas, malas = it.incorrectas, k = 0, vistas = 0, atrapadas = 0, errores = 0, fin = false, ocupados = {};
  box.innerHTML = '<div class="n4-ata"><p class="n4-cons">' + esc(it.consigna) + '</p><div class="n4-hoy">' + Array.apply(null, {length: CFG.hoyos}).map(function(x, i){ return '<button type="button" class="n4-h" data-h="' + i + '" aria-label="Hueco ' + (i + 1) + '"></button>'; }).join('') + '</div><p class="n4-cnt" id="n4-cnt">Atrapadas: 0</p></div>';
  var hs = $$('.n4-h', box), rondas = [];
  for (var i = 0; i < CFG.apariciones; i++){ rondas.push(i % 2 === 0 ? {ok: true, x: buenas[Math.floor(i / 2) % buenas.length]} : {ok: false, x: malas[Math.floor(i / 2) % malas.length]}); }
  rondas = baraja(rondas);
  var meta = rondas.filter(function(r){ return r.ok; }).length;
  function muestra(){
    if (fin || E.pausado) return;
    if (k >= rondas.length){ if (Object.keys(ocupados).length === 0) termina(); return; }
    var libres = hs.map(function(h, i){ return i; }).filter(function(i){ return !ocupados[i]; }); if (!libres.length) return;
    var h = libres[Math.floor(Math.random() * libres.length)], r = rondas[k++], b = hs[h]; ocupados[h] = 1; vistas += r.ok ? 1 : 0;
    b.innerHTML = '<span aria-hidden="true">' + esc(r.x[0]) + '</span><small>' + esc(r.x[1]) + '</small>'; b.className = 'n4-h on'; b.dataset.ok = r.ok ? '1' : '0';
    b._t = setTimeout(function(){ if (b.className.indexOf('on') >= 0){ b.className = 'n4-h'; b.innerHTML = ''; delete ocupados[h]; } }, CFG.vida);
  }
  function termina(){
    if (fin) return; fin = true; clearInterval(tic);
    var bien = atrapadas >= Math.ceil(meta * .7) && errores <= 2;
    c.resuelve(bien, bien ? '¡Muy bien! Atrapaste ' + atrapadas + ' de ' + meta + '.' : 'Atrapaste ' + atrapadas + ' de ' + meta + ' y tocaste ' + errores + ' que no eran. ¡Otra vez!');
  }
  box.addEventListener('click', function(e){
    var b = e.target.closest('.n4-h'); if (!b || b.className.indexOf('on') < 0 || fin) return; var h = +b.dataset.h; clearTimeout(b._t); delete ocupados[h];
    if (b.dataset.ok === '1'){ atrapadas++; c.suena('pop'); b.className = 'n4-h bien'; $('#n4-cnt', box).textContent = 'Atrapadas: ' + atrapadas; }
    else { errores++; c.error(); c.suena('mal'); b.className = 'n4-h mal'; }
    setTimeout(function(){ if (b.className.indexOf('on') < 0){ b.className = 'n4-h'; b.innerHTML = ''; } }, 450);
  });
  var tic = setInterval(function(){ if (!alive(box)){ clearInterval(tic); return; } muestra(); }, CFG.cada);
};
})();
