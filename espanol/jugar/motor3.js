/* Tercera tanda de mecánicas de Español (fichas 25 y 26): quiz de arrastre y de selección con 5 estrellas,
   carrera de palabras, hecho u opinión, sílaba faltante, leer palabra, encuentra la letra, zoo de sílabas y rompecabezas de letras. */
(function(){
'use strict';
var M = window.EspanolMotor, MEC = M.MEC, E = M.E, $ = M.$, $$ = M.$$, esc = M.esc, baraja = M.baraja, norm = M.norm, arrastrable = M.arrastrable;
Object.assign(M.NOMBRE, {completa: 'Completa la oración', seleccion: 'Encuentra la palabra', palabras: 'Carrera de palabras', 'hecho-opinion': 'Hecho u opinión', silaba: 'Sílaba faltante', leer: 'Leer la palabra', letra: 'Encuentra la letra', zoo: 'Zoo de sílabas', rompe: 'Rompecabezas de letras', tesoro: 'Tesoro de palabras', alinea: 'Tesoros alineados'});
Object.assign(M.INSTR, {
  completa: 'Arrastra la palabra correcta al hueco (o toca la palabra y luego el hueco). Cinco estrellas seguidas son una racha.',
  seleccion: 'Lee la oración y toca la palabra que pide la consigna.',
  palabras: 'Mira la palabra de arriba y toca el carril con la tarjeta correcta.',
  'hecho-opinion': 'Decide si la frase es un hecho (se puede comprobar) o una opinión (depende de gustos).',
  silaba: 'Mira el dibujo y toca la sílaba que falta.',
  leer: 'Escucha la palabra con el altavoz y toca la tarjeta correcta.',
  letra: 'Escucha la letra con el altavoz y toca la piedra donde está.',
  zoo: 'Arrastra las sílabas a los huecos (o tócalas) para formar el nombre del animal.',
  alinea: 'Cambia dos tesoros vecinos para alinear 3 o más iguales. Tienes poco tiempo: ¡suma todos los puntos que puedas!',
  tesoro: 'Encuentra la palabra de la clase pedida. Cinco seguidas abren el cofre.',
  rompe: 'Toca dos piezas para cambiarlas de lugar y arma la imagen de la letra.'
});
var color = ['#F2574E', '#2FA0E6', '#F5A700', '#27B386', '#8366E0', '#F2709A'];

/* Voz del navegador (opcional): si no existe, el juego funciona leyendo el texto. */
function habla(t){ try { if (!window.speechSynthesis || M.mudo && M.mudo()) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = .85; speechSynthesis.speak(u); } catch(e){} }
/* Arrastrar con ratón o dedo, y también activar con teclado (Enter o espacio). */
function dd(el, onTap, onDrop){ arrastrable(el, onTap, onDrop); el.addEventListener('click', function(e){ if (e.detail === 0) onTap(el); }); }
function altavoz(box, texto){
  var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sol altv'; b.innerHTML = '🔊 Escuchar'; b.setAttribute('aria-label', 'Escuchar');
  b.addEventListener('click', function(){ habla(texto); }); box.insertBefore(b, box.firstChild); return b;
}

/* ---------- racha de 5 estrellas y puntaje en % (compartido por completa y selección) ---------- */
var R = {s: -1, racha: 0, int: 0, ok: 0};
function racha(){ if (R.s !== E.sesion) R = {s: E.sesion, racha: 0, int: 0, ok: 0}; return R; }
function cabecera(){
  var r = racha(), st = ''; for (var i = 0; i < 5; i++) st += '<span class="' + (i < r.racha ? 'on' : '') + '" aria-hidden="true">★</span>';
  return '<div class="qh"><span class="est" role="img" aria-label="Racha: ' + r.racha + ' de 5">' + st + '</span><span class="pct">Puntaje: ' + (r.int ? Math.round(100 * r.ok / r.int) : 0) + '%</span></div>';
}
function acierta(box, c){
  var r = racha(); r.int++; r.ok++; r.racha++;
  var h = $('.qh', box); if (h) h.outerHTML = cabecera();
  if (r.racha === 5){ c.msg('⭐ ¡Cinco estrellas seguidas! Juega el bonus: «Tesoros alineados» (menú Español).', 'ok'); r.racha = 0; }
}
function falla(box, c){ var r = racha(); r.int++; r.racha = 0; c.error(); c.suena('mal'); var h = $('.qh', box); if (h) h.outerHTML = cabecera(); }

/* ---------------- 25-A · Quiz de arrastre: completa la oración ---------------- */
MEC.completa = function(box, it, c){
  var partes = it.oracion.split('___'), ops = baraja(it.opciones.map(function(o, i){ return {o: o, ok: i === it.correcta}; })), listo = false, sel = null;
  box.innerHTML = cabecera() + '<p class="oracion">' + esc(partes[0]) + '<button type="button" class="hueco" id="hu" aria-label="Hueco de la oración"></button>' + esc(partes[1] || '') + '</p>'
    + (it.pista ? '<p class="pista2">💡 ' + esc(it.pista) + '</p>' : '') + '<div class="fpal" id="fp"></div>';
  var hu = $('#hu', box), fp = $('#fp', box);
  ops.forEach(function(x, i){ var b = document.createElement('button'); b.type = 'button'; b.className = 'fch'; b.textContent = x.o; b.dataset.i = i; fp.appendChild(b); dd(b, function(){ if (listo) return; c.suena('clic'); $$('.fch', fp).forEach(function(y){ y.classList.remove('sel'); }); b.classList.add('sel'); sel = b; c.msg('Ahora toca el hueco.'); }, function(el, t){ if (t && t.closest && t.closest('#hu')) intento(b); }); });
  hu.addEventListener('click', function(){ if (sel) intento(sel); else c.msg('Primero toca una palabra.'); });
  function intento(b){
    if (listo || E.bloq) return; var x = ops[+b.dataset.i]; sel = null; hu.textContent = x.o;
    if (x.ok){ listo = true; hu.classList.add('bien'); b.classList.add('usada'); acierta(box, c); habla(partes[0] + x.o + (partes[1] || '')); c.resuelve(true, '¡Muy bien! «' + x.o + '» completa la oración.'); }
    else { falla(box, c); hu.classList.add('mal'); b.classList.add('usada'); b.disabled = true; c.msg('Todavía no. Mira la pista y prueba otra palabra.', 'no'); setTimeout(function(){ hu.textContent = ''; hu.classList.remove('mal'); $$('.fch', fp).forEach(function(y){ y.classList.remove('sel'); }); }, 900); }
  }
};

/* ---------------- 25-B · Quiz de selección: encuentra la palabra ---------------- */
MEC.seleccion = function(box, it, c){
  var ops = baraja(it.palabras.map(function(p, i){ return {p: p, ok: i === it.correcta}; })), listo = false;
  box.innerHTML = cabecera() + '<p class="consigna">' + esc(c.datos().consigna || 'Encuentra la palabra') + '</p><p class="txt">' + esc(it.oracion) + '</p><div class="opc4">'
    + ops.map(function(x, i){ return '<button type="button" data-i="' + i + '">' + esc(x.p) + '</button>'; }).join('') + '</div>';
  $$('.opc4 button', box).forEach(function(b){ b.addEventListener('click', function(){
    if (listo || E.bloq || b.disabled) return; var x = ops[+b.dataset.i]; c.suena('clic');
    if (x.ok){ listo = true; b.classList.add('bien'); acierta(box, c); c.resuelve(true, '¡Correcto! «' + x.p + '».' + (it.por_que ? ' ' + it.por_que : '')); }
    else { falla(box, c); b.classList.add('mal'); b.disabled = true; c.msg('Esa no es. Vuelve a leer la oración e inténtalo otra vez.', 'no'); }
  }); });
};

/* ---------------- 25-C · Carrera de sinónimos y antónimos ---------------- */
MEC.palabras = function(box, it, c){
  var ops = baraja([it.correcta].concat(it.distractores).map(function(p){ return {p: p, ok: p === it.correcta}; })), listo = false, k = E.idx + 1;
  box.innerHTML = '<div class="meta"><span>' + esc(c.datos().modo === 'antonimos' ? 'Busca el antónimo (lo contrario) de:' : 'Busca el sinónimo (significa lo mismo) de:') + '</span><b class="objetivo">' + esc(it.objetivo) + '</b></div>'
    + '<div class="pista3"><i class="avance" style="width:' + (100 * (k - 1) / E.total) + '%"></i></div>'
    + '<div class="carriles">' + ops.map(function(x, i){ return '<button type="button" class="carril" data-i="' + i + '"><span class="kart" aria-hidden="true">' + ['🛹', '🚲', '🛴'][i] + '</span><span class="tarj3">' + esc(x.p) + '</span></button>'; }).join('') + '</div>';
  $$('.carril', box).forEach(function(b){ b.addEventListener('click', function(){
    if (listo || E.bloq || b.disabled) return; var x = ops[+b.dataset.i]; c.suena('clic');
    if (x.ok){ listo = true; b.classList.add('bien'); $('.avance', box).style.width = (100 * k / E.total) + '%'; c.resuelve(true, '¡Muy bien! «' + it.objetivo + '» y «' + it.correcta + '» ' + (c.datos().modo === 'antonimos' ? 'son contrarios.' : 'significan lo mismo.')); }
    else { c.error(); c.suena('mal'); b.classList.add('mal'); b.disabled = true; c.msg('Esa no es. Prueba otro carril.', 'no'); }
  }); });
};

/* ---------------- 25-D · Hecho u opinión (con el porqué) ---------------- */
MEC['hecho-opinion'] = function(box, it, c){
  box.innerHTML = '<p class="txt">' + esc(it.texto) + '</p><div class="vfb"><button type="button" class="v" data-v="hecho">📏 Hecho</button><button type="button" class="f" data-v="opinion">💭 Opinión</button></div>'
    + '<p class="pistaHO">Hecho: se puede comprobar. Opinión: depende de gustos o creencias («creo», «mejor», «bonito»).</p>';
  var bs = $$('.vfb button', box);
  bs.forEach(function(b){ b.addEventListener('click', function(){
    if (E.bloq) return; c.suena('clic'); var ok = b.dataset.v === it.respuesta;
    bs.forEach(function(x){ if (x.dataset.v === it.respuesta) x.classList.add('bien'); else x.classList.add('apag'); });
    c.resuelve(ok, (ok ? '¡Correcto! ' : 'Era ' + (it.respuesta === 'hecho' ? 'un hecho. ' : 'una opinión. ')) + (it.por_que || ''));
  }); });
};

/* ---------------- 26-A · Sílabas encantadas: la sílaba que falta ---------------- */
MEC.silaba = function(box, it, c){
  var ops = baraja([it.correcta].concat(it.distractores).map(function(p){ return {p: p, ok: p === it.correcta}; })), grande = false, listo = false;
  box.innerHTML = '<div class="sl"><div class="sl-img" id="si" aria-hidden="true">' + esc(it.imagen) + '</div><p class="patron" id="pa" aria-label="Palabra incompleta">' + esc(it.patron) + '</p></div>'
    + '<div class="carriles">' + ops.map(function(x, i){ return '<button type="button" class="carril silb" data-i="' + i + '"><span class="tarj3">' + esc(x.p) + '</span></button>'; }).join('') + '</div>';
  var comp = it.patron.replace('__', it.correcta);
  altavoz(box, 'Palabra incompleta. Busca la sílaba que falta.');
  $$('.silb', box).forEach(function(b){ b.addEventListener('click', function(){
    if (listo || E.bloq || b.disabled) return; var x = ops[+b.dataset.i]; c.suena('clic');
    if (x.ok){ listo = true; b.classList.add('bien'); $('#pa', box).textContent = comp; habla(comp); c.resuelve(true, '¡Muy bien! La palabra es «' + comp + '».'); }
    else { c.error(); c.suena('mal'); b.classList.add('mal'); b.disabled = true; if (!grande){ grande = true; $('#si', box).classList.add('crece'); } c.msg('Casi. Mira bien el dibujo y prueba otra sílaba.', 'no'); }
  }); });
};

/* ---------------- 26-B · Rodeo de palabras: escucha y lee ---------------- */
MEC.leer = function(box, it, c){
  var ops = baraja([it.correcta].concat(it.distractores).map(function(p){ return {p: p, ok: p === it.correcta}; })), listo = false, ayuda = c.datos().consigna === 'imagen';
  box.innerHTML = '<div class="sl">' + (ayuda ? '<div class="sl-img" aria-hidden="true">' + esc(it.imagen || '') + '</div>' : '<p class="patron">¿Cuál palabra escuchaste?</p>') + '</div>'
    + '<div class="carriles">' + ops.map(function(x, i){ return '<button type="button" class="carril" data-i="' + i + '"><span class="tarj3">' + esc(x.p) + '</span></button>'; }).join('') + '</div>';
  altavoz(box, it.correcta); setTimeout(function(){ habla(it.correcta); }, 350);
  $$('.carril', box).forEach(function(b){ b.addEventListener('click', function(){
    if (listo || E.bloq || b.disabled) return; var x = ops[+b.dataset.i]; c.suena('clic');
    if (x.ok){ listo = true; b.classList.add('bien'); c.resuelve(true, '¡Muy bien! Es «' + it.correcta + '».'); }
    else { c.error(); c.suena('mal'); b.classList.add('mal'); b.disabled = true; $('.sl', box).insertAdjacentHTML('beforeend', ayuda ? '' : '<div class="sl-img pequena" aria-hidden="true">' + esc(it.imagen || '') + '</div>'); c.msg('Esa no es. Escucha otra vez con el altavoz.', 'no'); }
  }); });
};

/* ---------------- 26-C · Ruta de piedras: encuentra la letra ---------------- */
MEC.letra = function(box, it, c){
  var ops = baraja([it.correcta].concat(it.distractores).map(function(p){ return {p: p, ok: p === it.correcta}; })), listo = false, may = !!it.mayuscula;
  var dice = it.voz || ('la letra ' + it.correcta);
  box.innerHTML = '<p class="consigna">' + esc(it.consigna || 'Escucha o lee la letra y salta a la piedra correcta') + '</p><div class="rio">'
    + ops.map(function(x, i){ return '<button type="button" class="piedra" data-i="' + i + '" aria-label="Piedra ' + esc(x.p) + '">' + esc(may ? x.p.toUpperCase() : x.p) + '</button>'; }).join('') + '</div>';
  var a = altavoz(box, dice); a.innerHTML = '🔍 Escuchar';
  setTimeout(function(){ habla(dice); }, 350);
  $$('.piedra', box).forEach(function(b){ b.addEventListener('click', function(){
    if (listo || E.bloq || b.disabled) return; var x = ops[+b.dataset.i]; c.suena('clic');
    if (x.ok){ listo = true; b.classList.add('bien'); c.resuelve(true, '¡Muy bien! Esa es la «' + it.correcta + '».'); }
    else { c.error(); c.suena('mal'); b.classList.add('mal'); b.disabled = true; c.msg('Resbalaste, pero no pasa nada. Prueba otra piedra.', 'no'); }
  }); });
};

/* ---------------- 26-D · Zoo de sílabas: armar la palabra ---------------- */
MEC.zoo = function(box, it, c){
  var sil = it.silabas, n = sil.length, ord = baraja(sil.map(function(s, i){ return {s: s, i: i}; })), puesto = [], errores = 0, listo = false, sel = null;
  box.innerHTML = '<div class="zoo"><div class="medallon" aria-label="Animal">' + esc(it.imagen) + '</div><p class="consigna">Forma el nombre del animal</p><div class="huecos" id="hz"></div><div class="fichas2" id="fz"></div></div>';
  var hz = $('#hz', box), fz = $('#fz', box);
  function pinta(){
    hz.innerHTML = ''; fz.innerHTML = '';
    for (var k = 0; k < n; k++){ (function(k){ var h = document.createElement('button'); h.type = 'button'; h.className = 'hz' + (puesto[k] != null ? ' llena' : ''); h.dataset.k = k; h.textContent = puesto[k] != null ? sil[puesto[k]] : ''; h.setAttribute('aria-label', 'Hueco ' + (k + 1));
      h.addEventListener('click', function(){ if (listo) return; if (puesto[k] != null){ puesto[k] = null; c.suena('pop'); pinta(); } }); hz.appendChild(h); })(k); }
    ord.forEach(function(o){ if (puesto.indexOf(o.i) >= 0) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'fch' + (sel === o.i ? ' sel' : ''); b.textContent = o.s; b.dataset.i = o.i; fz.appendChild(b);
      dd(b, function(){ if (listo) return; var libre = puesto.indexOf(null); if (libre >= 0) pon(o.i, libre); },
        function(el, t){ var h = t && t.closest && t.closest('.hz'); if (h) pon(o.i, +h.dataset.k); }); });
  }
  function pon(i, k){ if (puesto[k] != null) return; puesto[k] = i; sel = null; c.suena('clic'); pinta(); if (hz.querySelectorAll('.hz.llena').length === n) revisa(); }
  function revisa(){
    var w = puesto.map(function(i){ return sil[i]; }).join('');
    if (w === sil.join('')){ listo = true; $$('.hz', hz).forEach(function(h){ h.classList.add('bien'); }); habla(it.palabra); c.resuelve(true, '¡Correcto! La palabra armada es «' + it.palabra + '».'); }
    else { errores++; c.error(); c.suena('mal'); hz.classList.add('shake'); c.msg('Esa no forma el animal. Las sílabas vuelven a su sitio.', 'no'); setTimeout(function(){ hz.classList.remove('shake'); puesto = []; sel = null; pinta(); if (errores >= 2) c.msg('Pista: empieza por «' + sil[0] + '».'); }, 2000); }
  }
  for (var q = 0; q < n; q++) puesto.push(null);
  pinta(); c.msg('Toca las sílabas en orden o arrástralas a los huecos.');
};

/* ---------------- 26-E · Rompecabezas de letras ---------------- */
MEC.rompe = function(box, it, c){
  var t = c.datos().tam || 2, S = Math.min(300, Math.max(210, Math.floor((Math.min(window.innerWidth, 560) - 90) / 1))), p = Math.floor(S / t), tot = p * t, orden = [], i, sel = null, listo = false;
  for (i = 0; i < t * t; i++) orden.push(i);
  do { orden = baraja(orden); } while (orden.every(function(v, k){ return v === k; }) || t * t < 2);
  box.innerHTML = '<div class="rz"><div class="modelo" aria-hidden="true"><b>' + esc(it.letra) + '</b><span>' + esc(it.imagen) + '</span><small>' + esc(it.palabra) + '</small></div><div class="tablero" id="tb" style="width:' + tot + 'px;height:' + tot + 'px;grid-template-columns:repeat(' + t + ',' + p + 'px)"></div></div>';
  var tb = $('#tb', box);
  function cara(v){
    var r = Math.floor(v / t), cc = v % t;
    return '<div class="lamina" style="width:' + tot + 'px;height:' + tot + 'px;left:' + (-cc * p) + 'px;top:' + (-r * p) + 'px"><b style="font-size:' + (tot * .34) + 'px">' + esc(it.letra) + '</b><span style="font-size:' + (tot * .34) + 'px">' + esc(it.imagen) + '</span><small style="font-size:' + (tot * .1) + 'px">' + esc(it.palabra) + '</small></div>';
  }
  function pinta(){
    tb.innerHTML = '';
    orden.forEach(function(v, k){ var b = document.createElement('button'); b.type = 'button'; b.className = 'pz' + (sel === k ? ' sel' : '') + (listo ? ' ok' : ''); b.style.width = b.style.height = p + 'px'; b.innerHTML = cara(v); b.setAttribute('aria-label', 'Pieza ' + (k + 1));
      b.addEventListener('click', function(){
        if (listo) return; c.suena('clic');
        if (sel == null){ sel = k; pinta(); return; }
        var a = orden[sel]; orden[sel] = orden[k]; orden[k] = a; sel = null; pinta();
        if (orden.every(function(x, q){ return x === q; })){ listo = true; pinta(); habla(it.letra.charAt(0) + '. ' + it.palabra); c.resuelve(true, '¡Armaste la ' + it.letra + ' de ' + it.palabra + '!'); }
      }); tb.appendChild(b); });
  }
  pinta(); c.msg('Toca una pieza y luego otra para cambiarlas.');
};
/* ---------------- 25-E · Tesoro de palabras: cofre que pide 5 seguidas ---------------- */
MEC.tesoro = function(box, it, c){
  var d = c.datos(), cat = d.categoria, ops = baraja(it.palabras.map(function(x){ return {p: x[0], clase: x[1]}; })), listo = false, r = racha();
  var ani = ['¡Buen trabajo! Sigue buscando.', '¡Excelente! Cada vez estás más cerca del tesoro.', '¡Muy bien! Ya casi.', 'Solo falta uno más. ¡Puedes lograrlo!'];
  var pts = ''; for (var i = 0; i < 5; i++) pts += '<i class="' + (i < r.racha ? 'on' : '') + '"></i>';
  box.innerHTML = '<div class="cofre"><div class="joya" aria-hidden="true">' + esc(d.joya || '💎') + '</div><p class="consigna">Encuentra ' + esc(d.articulo || 'el') + ' <b>' + esc(cat) + '</b>. Cinco seguidos abren el cofre.</p><div class="puntos" role="img" aria-label="Racha: ' + r.racha + ' de 5">' + pts + '</div></div>'
    + '<div class="opc4">' + ops.map(function(x, i){ return '<button type="button" data-i="' + i + '">' + esc(x.p) + '</button>'; }).join('') + '</div>';
  $$('.opc4 button', box).forEach(function(b){ b.addEventListener('click', function(){
    if (listo || E.bloq || b.disabled) return; var x = ops[+b.dataset.i]; c.suena('clic');
    if (x.clase === cat){ listo = true; b.classList.add('bien'); r.racha++; if (r.racha >= 5){ r.racha = 0; c.msg('¡Lo lograste! Abriste el cofre y ganaste la joya ' + (d.joya || '💎'), 'ok'); c.resuelve(true, '¡Lo lograste! Abriste el cofre y ganaste la joya ' + (d.joya || '💎')); E.total = E.idx; return; }
      c.resuelve(true, ani[Math.min(r.racha - 1, ani.length - 1)]); }
    else { r.racha = 0; c.error(); c.suena('mal'); b.classList.add('mal'); b.disabled = true; $$('.puntos i', box).forEach(function(q){ q.classList.remove('on'); }); c.msg('Inténtalo otra vez. Necesitas ' + (d.articulo || 'el') + ' ' + cat + '. «' + x.p + '» es ' + (x.clase === 'adjetivo' || x.clase === 'sustantivo' ? 'un ' : 'un ') + x.clase + '.', 'no'); }
  }); });
};

/* ---------------- 25-F · Bonificación: tesoros alineados (tres en línea) ---------------- */
MEC.alinea = function(box, items, c){
  var d = c.datos(), F = d.filas || 6, K = d.columnas || 6, ico = d.iconos || ['🍎', '🌟', '📖', '🎈', '🔔'], T0 = d.segundos || 57, meta = d.meta || 60;
  var g = [], sel = null, ocupado = false, pts = 0, t = T0, ses = E.sesion, fin = false;
  E.total = meta;
  function azar(){ return Math.floor(Math.random() * ico.length); }
  function linea(a, r, k, dr, dk){ var v = a[r][k]; return v != null && r + 2 * dr < F && k + 2 * dk < K && a[r + dr][k + dk] === v && a[r + 2 * dr][k + 2 * dk] === v; }
  function marcas(a){
    var m = {}, r, k;
    for (r = 0; r < F; r++) for (k = 0; k < K; k++){
      if (linea(a, r, k, 0, 1)){ var v = a[r][k], q = k; while (q < K && a[r][q] === v){ m[r + ',' + q] = 1; q++; } }
      if (linea(a, r, k, 1, 0)){ var w = a[r][k], p = r; while (p < F && a[p][k] === w){ m[p + ',' + k] = 1; p++; } }
    }
    return Object.keys(m).map(function(x){ return x.split(',').map(Number); });
  }
  function hayJugada(a){
    for (var r = 0; r < F; r++) for (var k = 0; k < K; k++) [[0, 1], [1, 0]].forEach(function(dd){ });
    for (r = 0; r < F; r++) for (k = 0; k < K; k++){
      var vec = [[0, 1], [1, 0]];
      for (var i = 0; i < 2; i++){ var r2 = r + vec[i][0], k2 = k + vec[i][1]; if (r2 >= F || k2 >= K) continue;
        var x = a[r][k]; a[r][k] = a[r2][k2]; a[r2][k2] = x; var ok = marcas(a).length > 0; x = a[r][k]; a[r][k] = a[r2][k2]; a[r2][k2] = x; if (ok) return true; }
    }
    return false;
  }
  function nuevo(){ do { g = []; for (var r = 0; r < F; r++){ g.push([]); for (var k = 0; k < K; k++) g[r].push(azar()); } } while (marcas(g).length || !hayJugada(g)); }
  nuevo();
  box.innerHTML = '<div class="al"><div class="al-h"><span class="pill" id="al-t">Tiempo ' + fmtT(t) + '</span><span class="pill ok" id="al-p">Puntos 0</span><span class="pill" id="al-m"></span></div><div class="al-g" id="al-g" style="grid-template-columns:repeat(' + K + ',1fr)" role="grid" aria-label="Tablero de tesoros"></div></div>';
  function fmtT(s){ return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  var G = $('#al-g', box), P = $('#al-p', box), TT = $('#al-t', box);
  try { var mj = JSON.parse(localStorage.getItem('sc_esp_mejor') || '{}')[E.juego.id]; $('#al-m', box).textContent = 'Mejor ' + (mj ? mj.a : 0); } catch(e){ $('#al-m', box).textContent = 'Mejor 0'; }
  function pinta(quitar){
    G.innerHTML = '';
    for (var r = 0; r < F; r++) for (var k = 0; k < K; k++){ (function(r, k){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'al-c' + (sel && sel[0] === r && sel[1] === k ? ' sel' : '') + (quitar && quitar[r + ',' + k] ? ' quita' : ''); b.dataset.r = r; b.dataset.k = k;
      b.textContent = g[r][k] == null ? '' : ico[g[r][k]]; b.setAttribute('aria-label', 'Casilla ' + (r + 1) + ',' + (k + 1) + ' ' + (g[r][k] == null ? '' : ico[g[r][k]]));
      b.addEventListener('click', function(){ toca(r, k); }); G.appendChild(b); })(r, k); }
  }
  function sube(){ P.textContent = 'Puntos ' + pts; E.aciertos = pts; M.hud(); }
  function ciclo(){
    var m = marcas(g);
    if (!m.length){
      if (!hayJugada(g)){ nuevo(); c.msg('Sin jugadas: barajé los tesoros.'); }
      ocupado = false; pinta(); return;
    }
    var q = {}; m.forEach(function(x){ q[x[0] + ',' + x[1]] = 1; }); pinta(q); c.suena('bien');
    setTimeout(function(){
      if (ses !== E.sesion || fin) return;
      pts += m.length; sube();
      m.forEach(function(x){ g[x[0]][x[1]] = null; });
      for (var k = 0; k < K; k++){ var col = []; for (var r = F - 1; r >= 0; r--) if (g[r][k] != null) col.push(g[r][k]); while (col.length < F) col.push(azar()); for (r = F - 1; r >= 0; r--) g[r][k] = col[F - 1 - r]; }
      pinta(); setTimeout(function(){ if (ses === E.sesion && !fin) ciclo(); }, 260);
    }, 320);
  }
  function toca(r, k){
    if (ocupado || fin || E.pausado) return; c.suena('clic');
    if (!sel){ sel = [r, k]; pinta(); return; }
    var d1 = Math.abs(sel[0] - r) + Math.abs(sel[1] - k);
    if (d1 !== 1){ sel = [r, k]; pinta(); return; }
    var a = sel; sel = null; ocupado = true;
    var x = g[a[0]][a[1]]; g[a[0]][a[1]] = g[r][k]; g[r][k] = x;
    if (marcas(g).length){ pinta(); ciclo(); }
    else { c.suena('mal'); pinta(); setTimeout(function(){ x = g[a[0]][a[1]]; g[a[0]][a[1]] = g[r][k]; g[r][k] = x; ocupado = false; pinta(); c.msg('Ese cambio no forma una línea de 3. Prueba otro.', 'no'); }, 350); }
  }
  pinta(); c.msg('Toca un tesoro y luego el de al lado para alinear 3 o más iguales.');
  var tic = setInterval(function(){
    if (ses !== E.sesion || !box.isConnected){ clearInterval(tic); return; }
    if (E.pausado || fin) return; t--; TT.textContent = 'Tiempo ' + fmtT(Math.max(t, 0)); TT.classList.toggle('mal', t <= 5);
    if (t <= 0){ fin = true; clearInterval(tic); c.fin(pts); }
  }, 1000);
};
})();
