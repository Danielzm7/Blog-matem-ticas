/* Cuarta tanda de mecánicas de Ciencias naturales (ficha 32): ordenar por grupo (N2), cuestionario con explicación (N3),
   diagrama con etiquetas (N1), memoria de parejas (N5), orden correcto (N6), acertijo visual (N4) y atrapa la respuesta (N8).
   Todo se juega tocando (sin arrastrar). Se apoya en el motor común de motor.js; el contenido vive en /ciencias/datos/<id>.json */
(function(){
'use strict';
var M = window.EspanolMotor, MEC = M.MEC, E = M.E, $ = M.$, $$ = M.$$, esc = M.esc, baraja = M.baraja;
['grupos', 'secuencia', 'diagrama', 'memoria', 'atrapa', 'pareja'].forEach(function(k){ M.CONJUNTO[k] = 1; });
Object.assign(M.NOMBRE, {grupos: 'Ordena por grupo', quiz: 'Cuestionario', diagrama: 'Diagrama con etiquetas', memoria: 'Memoria de parejas', secuencia: 'Orden correcto', acertijo: 'Acertijo visual', pareja: 'Cada uno con su pareja', atrapa: 'Atrapa la respuesta'});
Object.assign(M.INSTR, {
  grupos: 'Toca una tarjeta y luego toca el grupo donde va. Cuando termines pulsa «Revisar».',
  quiz: 'Lee la pregunta y elige la respuesta. Si te equivocas, te explicamos por qué.',
  diagrama: 'Toca una etiqueta y luego el punto del dibujo que le corresponde (o al revés).',
  memoria: 'Voltea dos cartas y encuentra las parejas.',
  secuencia: 'Toca un paso y luego su lugar en la fila. Pulsa «Revisar» cuando termines.',
  acertijo: 'Las casillas se van abriendo. Cuando creas saber qué es, toca «¡Ya sé!». Entre menos casillas abiertas, más estrellas.',
  pareja: 'Mira lo de arriba y toca la tarjeta que le corresponde.',
  atrapa: 'Toca solo a los gusanitos con la respuesta que cumple la consigna. Si te equivocas, te explicamos.'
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
      else { if (s.p === null) s.p = 0; c.error(); c.suena('clic'); s.mal = true; c.msg('Casi. Prueba en otro grupo.', 'no'); }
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
    } else { intentos[p] = 1; c.error(); c.suena('clic'); c.msg('Casi. Pista: ' + (pts[p].pista || 'mira bien la forma y el lugar.'), 'no'); }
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
    else { fallos++; c.error(); c.suena('clic'); bloq = true; c.msg('Esas no son pareja. ¡Recuerda dónde están!', 'no');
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

/* ---- utilidades de la ficha 33 (acertijo visual y atrapa la respuesta) ---- */
function opN(o){ return typeof o === 'string' ? {t: o, e: ''} : {t: o.t, e: o.e || '', nota: o.nota}; }
function gradoDe(d){
  var gs = d.grados && d.grados.length ? d.grados : [0, 5], lo = Math.min.apply(null, gs), hi = Math.max.apply(null, gs), e = 0;
  try { e = +JSON.parse(localStorage.getItem('sc_nat_edad') || '0'); } catch(x){}
  var g = e >= 5 && e <= 10 ? e - 5 : lo; return Math.max(lo, Math.min(hi, g));
}
function lee(txt){ try { if (!M.mudo() && window.speechSynthesis){ speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(txt); u.lang = 'es-CO'; u.rate = .9; speechSynthesis.speak(u); } } catch(x){} }
function suave(c, bien, texto, pausa){ /* respuesta fallida sin sonido de castigo y con tiempo para leer la explicación */
  var S = M.SON, mal = S.mal, cfg = c.config, pf = cfg.pausaFallo;
  S.mal = function(){ S.clic(); }; if (pausa) cfg.pausaFallo = pausa;
  c.resuelve(bien, texto); S.mal = mal; cfg.pausaFallo = pf;
}
var calma = null;   // null = según el grado; true/false = elegido con el botón
var ESTR = function(n){ return n >= 3 ? '⭐⭐⭐' : n === 2 ? '⭐⭐' : n === 1 ? '⭐' : '☆'; };
M.EXTRA = M.EXTRA || {};

/* N4 · Acertijo visual: cuadrícula 8×5 que se destapa */
MEC.acertijo = function(box, it, c){
  var F = 8, Cc = 5, N = F * Cc, d = E.datos, g = gradoDe(d), sin = calma === null ? g <= 1 : calma;
  if (E.idx === 0) E.ac = {est: []};
  var orden = baraja(Array.apply(null, {length: N}).map(function(x, i){ return i; })), abiertas = 0, fin = false, timer = null;
  var img = /^\s*</.test(it.img) ? it.img : '<span>' + esc(it.img) + '</span>';
  box.innerHTML = '<div class="n4-ac"><div class="n4-vis"><div class="n4-big" aria-hidden="true">' + img + '</div><div class="n4-cas" id="n4-cas"></div></div>'
    + '<p class="n4-cnt" id="n4-info" aria-live="polite"></p><div class="n4-q" id="n4-q"></div>'
    + '<p class="n4-modo"><button type="button" class="n4-sw" id="n4-sw"></button></p></div>';
  var cas = $('#n4-cas', box), qb = $('#n4-q', box), info = $('#n4-info', box), sw = $('#n4-sw', box);
  cas.innerHTML = orden.slice().sort(function(a, b){ return a - b; }).map(function(i){ return '<i data-i="' + i + '"></i>'; }).join('');
  function pinta(){ info.textContent = 'Casillas abiertas: ' + abiertas + ' de ' + N; sw.textContent = sin ? '🐢 Sin tiempo (cambiar a con tiempo)' : '⏱ Con tiempo (cambiar a sin tiempo)'; }
  function abre(k){ for (var j = 0; j < k && orden.length; j++){ var i = orden.pop(); $('i[data-i="' + i + '"]', cas).classList.add('open'); abiertas++; } pinta(); }
  function arranca(){
    clearInterval(timer); if (sin || fin) return;
    timer = setInterval(function(){ if (!alive(box) || fin){ clearInterval(timer); return; } if (E.pausado) return; if (!orden.length){ clearInterval(timer); return; } abre(1); }, Math.round(20000 / N));
  }
  function botones(){
    qb.innerHTML = '<p class="preg">' + esc(it.pregunta || '¿Qué hay detrás de las casillas?') + '</p><button type="button" class="btn sol" id="n4-ya">¡Ya sé!</button>' + (sin ? ' <button type="button" class="btn" id="n4-mas">Mostrar más</button>' : '');
    $('#n4-ya', qb).addEventListener('click', adivina);
    var mas = $('#n4-mas', qb); if (mas) mas.addEventListener('click', function(){ if (!fin) abre(4); });
  }
  sw.addEventListener('click', function(){ if (fin) return; sin = !sin; calma = sin; clearInterval(timer); botones(); pinta(); arranca(); });
  function adivina(){
    if (fin) return; fin = true; clearInterval(timer); c.suena('clic');
    var est = abiertas < N / 2 ? 3 : abiertas <= N * .75 ? 2 : 1;
    var ops = baraja(it.opciones.map(function(o, i){ var x = opN(o); x.ok = i === it.correcta; return x; }));
    qb.innerHTML = '<p class="preg">' + esc(it.pregunta || '¿Qué hay detrás de las casillas?') + ' <button type="button" class="n4-oir" id="n4-oir" aria-label="Escuchar la pregunta y las opciones">🔊</button></p><div class="opc4 n4-tres">'
      + ops.map(function(x, i){ return '<button type="button" data-i="' + i + '">' + (x.e ? '<span class="n4-oe" aria-hidden="true">' + esc(x.e) + '</span>' : '') + '<b>' + esc(x.t) + '</b></button>'; }).join('') + '</div>';
    $('#n4-oir', qb).addEventListener('click', function(){ lee((it.pregunta || '') + ' ' + ops.map(function(x){ return x.t; }).join(', o ') + '.'); });
    $$('.opc4 button', qb).forEach(function(b, i){ b.addEventListener('click', function(){
      if (E.bloq) return; $$('.n4-cas i', box).forEach(function(x){ x.classList.add('open'); });
      $$('.opc4 button', qb).forEach(function(x, j){ x.disabled = true; if (ops[j].ok) x.classList.add('bien'); }); b.classList.add(ops[i].ok ? 'bien' : 'mal');
      var cor = it.opciones[it.correcta]; cor = typeof cor === 'string' ? cor : cor.t;
      E.ac.est.push(ops[i].ok ? est : 0);
      var ex = it.explica ? '<p class="n4-exp">' + esc(it.explica) + '</p>' : '';
      qb.insertAdjacentHTML('beforeend', '<p class="n4-est">' + (ops[i].ok ? ESTR(est) + ' ¡Lo descubriste con ' + abiertas + ' casillas abiertas!' : 'Era «' + esc(cor) + '». ¡Sigue, vas muy bien!') + '</p>' + ex);
      if (ops[i].ok) c.resuelve(true, ESTR(est) + ' ¡Muy bien! Es ' + cor + '.'); else suave(c, false, 'Era ' + cor + '.', 5200);
    }); });
  }
  M.EXTRA.acertijo = function(){
    var e = (E.ac && E.ac.est) || [], n = E.total || e.length, prom = n ? e.reduce(function(a, b){ return a + b; }, 0) / n : 0;
    return {estr: prom >= 2.5 ? '🌟🌟🌟' : prom >= 1.5 ? '🌟🌟' : '🌟', html: (E.datos.sabias ? '<p class="n4-sab"><b>¿Sabías que…?</b> ' + esc(E.datos.sabias) + '</p>' : '')};
  };
  abre(2); botones(); arranca();
};

/* N8 · Atrapa la respuesta: 12 huecos (4×3), gusanitos de huerta con letrero */
var GUS = '<svg class="n8-svg" viewBox="0 0 60 64" aria-hidden="true"><ellipse cx="30" cy="52" rx="19" ry="11" fill="#9bd86f" stroke="#2f5d1a" stroke-width="3"/><ellipse cx="30" cy="38" rx="17" ry="11" fill="#a9e07b" stroke="#2f5d1a" stroke-width="3"/><circle cx="30" cy="22" r="16" fill="#bdea8c" stroke="#2f5d1a" stroke-width="3"/><circle cx="24" cy="21" r="3.6" fill="#fff" stroke="#2f5d1a" stroke-width="1.6"/><circle cx="36" cy="21" r="3.6" fill="#fff" stroke="#2f5d1a" stroke-width="1.6"/><circle cx="24.8" cy="21.6" r="1.6" fill="#2f5d1a"/><circle cx="36.8" cy="21.6" r="1.6" fill="#2f5d1a"/><path d="M23 29 q7 6 14 0" fill="none" stroke="#2f5d1a" stroke-width="2.6" stroke-linecap="round"/><path d="M30 7 q-1 -7 7 -6 q1 7 -7 6z" fill="#5fae3b" stroke="#2f5d1a" stroke-width="2"/></svg>';
M.GUS = GUS; M.opN = opN; M.gradoDe = gradoDe;
var NIV = [{max: 2, vida: 3600, cada: 2000}, {max: 2, vida: 3000, cada: 1700}, {max: 3, vida: 2500, cada: 1400}, {max: 3, vida: 2200, cada: 1200}, {max: 4, vida: 1900, cada: 1000}, {max: 4, vida: 1600, cada: 900}];
MEC.atrapa = function(box, rondas, c){
  var d = E.datos, g = gradoDe(d), sin = (d.sinTiempo != null ? !!d.sinTiempo : g === 0), cfg = NIV[Math.max(0, Math.min(5, g))];
  var seg = d.segundos || 54, porRonda = Math.max(14, Math.round(seg / rondas.length)) * 1000, conImg = d.conImagen !== false;
  E.at = null;
  var HU = 12, r = -1, t = 0, prox = 0, activos = {}, pausaIni = 0, fin = false, bolsaB = [], bolsaM = [], vistas = 0, ok = 0, err = 0, tv = 0, tok = 0, lim = 0, pasadas = 0, cierre = 0;
  box.innerHTML = '<div class="n4-ata n8"><p class="n4-cons" id="n8-cons"></p><div class="n8-bar"><i id="n8-bar"></i></div><div class="n8-hoy">'
    + Array.apply(null, {length: HU}).map(function(x, i){ return '<button type="button" class="n8-h" data-h="' + i + '" aria-label="Hueco ' + (i + 1) + '"><span class="n8-pj"><span class="n8-cart"></span>' + GUS + '</span><span class="n8-tierra"></span></button>'; }).join('')
    + '</div><p class="n4-cnt" id="n8-cnt"></p><div class="n8-aviso" id="n8-av" hidden></div></div>';
  var hs = $$('.n8-h', box), cons = $('#n8-cons', box), bar = $('#n8-bar', box), cnt = $('#n8-cnt', box), av = $('#n8-av', box);
  function pinta(){ cnt.textContent = 'Ronda ' + (Math.max(r, 0) + 1) + ' de ' + rondas.length + ' · Atrapados: ' + tok + (err ? ' · Confusiones: ' + err : '') + (sin ? ' · Sin tiempo' : ''); }
  function sacar(bolsa, fuente){ if (!bolsa.length) Array.prototype.push.apply(bolsa, baraja(fuente.slice())); return bolsa.pop(); }
  function ronda(k){
    r = k; var R = rondas[r]; bolsaB = []; bolsaM = []; vistas = 0; ok = 0; t = 0; lim = sin ? Math.min(6, R.correctas.length) : 0; prox = 0;
    cons.textContent = R.consigna; bar.style.width = '100%'; pinta();
    av.hidden = false; av.innerHTML = '<b>Ronda ' + (r + 1) + ' de ' + rondas.length + '</b><span>' + esc(R.consigna) + '</span>'; pausaIni = 2200; c.suena('bien');
  }
  function quita(h){ var b = hs[h]; b.classList.remove('on', 'salta', 'no'); delete activos[h]; }
  function aparece(){
    var R = rondas[r], libres = hs.map(function(x, i){ return i; }).filter(function(i){ return !activos[i]; }); if (!libres.length) return;
    var buena = sin ? Math.random() < .7 : Math.random() < .55;
    var x = opN(buena ? sacar(bolsaB, R.correctas) : sacar(bolsaM, R.incorrectas)), h = libres[Math.floor(Math.random() * libres.length)], b = hs[h];
    $('.n8-cart', b).innerHTML = (conImg && x.e ? '<span class="n8-e" aria-hidden="true">' + esc(x.e) + '</span>' : '') + '<b>' + esc(x.t) + '</b>';
    b.classList.add('on'); b.setAttribute('aria-label', x.t); activos[h] = {ok: buena, x: x, vida: sin ? (buena ? 1e9 : 7000) : cfg.vida}; if (buena){ vistas++; tv++; }
    c.suena('pop');
  }
  function cierraRonda(){
    var R = rondas[r], pct = vistas ? ok / vistas : 0; if (pct >= .7) pasadas++;
    c.msg((R.explica ? R.explica + ' ' : '') + 'Atrapaste ' + ok + ' de ' + vistas + '.', pct >= .7 ? 'ok' : '');
    Object.keys(activos).forEach(quita); cierre = 2600;
  }
  function tic(){
    if (fin) return; if (!alive(box)){ clearInterval(reloj); return; } if (E.pausado) return;
    if (cierre > 0){ cierre -= 100; if (cierre <= 0){ if (r + 1 < rondas.length) ronda(r + 1); else termina(); } return; }
    if (pausaIni > 0){ pausaIni -= 100; if (pausaIni <= 0) av.hidden = true; return; }
    t += 100; Object.keys(activos).forEach(function(h){ var a = activos[h]; a.vida -= 100; if (a.vida <= 0) quita(h); });
    if (sin){
      bar.style.width = '100%';
      if (Object.keys(activos).length === 0){ prox -= 100; if (prox <= 0){ if (vistas >= lim){ cierraRonda(); return; } aparece(); prox = 600; } }
    } else {
      bar.style.width = Math.max(0, 100 * (1 - t / porRonda)) + '%';
      if (t >= porRonda){ cierraRonda(); return; }
      prox -= 100; if (prox <= 0 && Object.keys(activos).length < cfg.max){ aparece(); prox = cfg.cada * (.7 + Math.random() * .6); }
    }
  }
  box.addEventListener('click', function(e){
    var b = e.target.closest('.n8-h'); if (!b || !b.classList.contains('on') || fin || E.pausado) return; var h = +b.dataset.h, a = activos[h]; if (!a || b.classList.contains('salta') || b.classList.contains('no')) return;
    var R = rondas[r];
    if (a.ok){ ok++; tok++; c.suena('bien'); b.classList.add('salta'); a.vida = 450; a.ok = false; c.msg('', ''); }
    else { err++; c.error(); c.suena('clic'); b.classList.add('no'); a.vida = 900; c.msg((a.x.nota || R.explica || 'Ese no cumple la consigna.'), 'no'); a.ok = false; }
    pinta();
  });
  function termina(){
    if (fin) return; fin = true; clearInterval(reloj); E.at = {ok: tok, vistas: tv, err: err, rondas: rondas.length};
    c.fin(pasadas);
  }
  M.EXTRA.atrapa = function(){
    var a = E.at || {ok: 0, vistas: 0, err: 0}, pct = a.vistas ? a.ok / a.vistas : 0, pts = 3 * pct - .25 * a.err, n = Math.max(1, Math.min(3, Math.round(pts)));
    return {estr: n >= 3 ? '🌟🌟🌟' : n === 2 ? '🌟🌟' : '🌟', html: '<p>Atrapaste <b>' + a.ok + ' de ' + a.vistas + '</b> personajes correctos' + (a.err ? ' y te confundiste ' + a.err + (a.err === 1 ? ' vez' : ' veces') : '') + '.</p>' + (E.datos.sabias ? '<p class="n4-sab"><b>¿Sabías que…?</b> ' + esc(E.datos.sabias) + '</p>' : '')};
  };
  var reloj = setInterval(tic, 100);
  ronda(0);
};

/* Cada uno con su pareja (ficha 34, motor 4): una silueta o pista arriba y tarjetas de respuesta abajo */
MEC.pareja = function(box, pares, c){
  var n = pares.length, resp = baraja(pares.map(function(p, i){ return i; })), orden = baraja(pares.map(function(p, i){ return i; })), hechas = {}, k = 0, errores = 0, seguidos = 0, limpias = 0, fin = false, bloq = false, estrellas = 3, falloActual = false;
  box.innerHTML = '<div class="n4-par"><div class="n4-sil" id="n4-sil" aria-live="polite"></div><p class="n4-cnt" id="n4-pc"></p><div class="n4-ptj" id="n4-ptj"></div></div>';
  var sil = $('#n4-sil', box), pt = $('#n4-ptj', box), pc = $('#n4-pc', box);
  pt.innerHTML = resp.map(function(i){ var r = pares[i].respuesta; return '<button type="button" class="n4-pc" data-i="' + i + '">' + (r.img ? '<span aria-hidden="true">' + esc(r.img) + '</span>' : '') + '<b>' + esc(r.texto) + '</b></button>'; }).join('');
  function actual(){ return orden[k]; }
  function pinta(hint){
    var p = pares[actual()].prompt, estr = '⭐'.repeat(Math.max(0, Math.floor(estrellas)));
    sil.innerHTML = '<div class="n4-s">' + (p.img ? '<span class="' + (p.tipo === 'silueta' ? 'n4-sh' : '') + '" aria-hidden="true">' + esc(p.img) + '</span>' : '') + (p.texto ? '<b>' + esc(p.texto) + '</b>' : '') + '</div>';
    sil.setAttribute('aria-label', p.texto || 'Silueta ' + (k + 1) + ' de ' + n);
    pc.textContent = 'Pareja ' + (k + 1) + ' de ' + n + ' · Estrellas de ayuda: ' + (estr || '0');
    $$('.n4-pc', pt).forEach(function(b){ b.classList.toggle('pista', !!hint && +b.dataset.i === actual() && !hechas[b.dataset.i]); });
  }
  pt.addEventListener('click', function(e){
    var b = e.target.closest('.n4-pc'); if (!b || fin || bloq || E.pausado || hechas[b.dataset.i]) return; var i = +b.dataset.i, P = pares[actual()];
    if (i === actual()){
      bloq = true; c.suena('bien'); hechas[i] = 1; b.classList.add('ok'); b.disabled = true;
      sil.innerHTML = '<div class="n4-s rev">' + (P.respuesta.img ? '<span aria-hidden="true">' + esc(P.respuesta.img) + '</span>' : '') + '<b>' + esc(P.respuesta.texto) + '</b></div>';
      if (!falloActual) limpias++; falloActual = false; seguidos = 0; c.msg('¡Muy bien! Es ' + P.respuesta.texto + '.', 'ok');
      setTimeout(function(){ if (!alive(box)) return; k++; bloq = false; if (k >= n){ fin = true; E.pr = {errores: errores, n: n}; c.fin(limpias); } else { pinta(); c.msg(''); } }, 1100);
    } else {
      errores++; seguidos++; falloActual = true; estrellas = Math.max(0, estrellas - .25); c.error(); c.suena('clic'); b.classList.add('no'); setTimeout(function(){ b.classList.remove('no'); }, 500);
      c.msg('Casi: esa es ' + pares[i].respuesta.texto + '. ¡Mira otra vez!', 'no'); pinta(seguidos >= 3);
    }
  });
  M.EXTRA.pareja = function(){ var e = E.pr ? E.pr.errores : 0, n3 = Math.max(1, Math.round(3 - e * .25)); return {estr: n3 >= 3 ? '🌟🌟🌟' : n3 === 2 ? '🌟🌟' : '🌟', html: (E.datos.sabias ? '<p class="n4-sab"><b>¿Sabías que…?</b> ' + esc(E.datos.sabias) + '</p>' : '')}; };
  pinta();
};
})();
