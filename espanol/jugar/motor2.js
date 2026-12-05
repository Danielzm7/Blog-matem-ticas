/* Segunda tanda de mecánicas de Español: sopa con definiciones (E4), abrecajas (E5), palabras magnéticas (E3),
   rueda (E9), cartas (E11) y observar y memorizar (E8). Se apoyan en el motor común de motor.js. */
(function(){
'use strict';
var M = window.EspanolMotor, MEC = M.MEC, E = M.E, $ = M.$, $$ = M.$$, esc = M.esc, baraja = M.baraja, norm = M.norm, arrastrable = M.arrastrable;
Object.assign(M.NOMBRE, {sopa: 'Sopa de letras', magneticas: 'Palabras magnéticas', abrecajas: 'Abrecajas', rueda: 'Rueda de preguntas', cartas: 'Cartas', observar: 'Observar y recordar'});
Object.assign(M.INSTR, {
  sopa: 'Lee las definiciones y busca la palabra en la sopa. Arrastra el dedo sobre ella o toca la primera y la última letra.',
  magneticas: 'Toca las sílabas (o arrástralas) para armar las palabras de la lista y pulsa «Comprobar».',
  abrecajas: 'Toca una tarjeta para abrirla. Léela y cumple la consigna.',
  rueda: 'Pulsa «Girar» y responde la pregunta que salga.',
  cartas: 'Pulsa «Repartir» para sacar una carta. Di la palabra en voz alta.',
  observar: 'Mira con atención lo que va pasando. Después elige lo que viste.'
});
var color = ['#F2574E', '#2FA0E6', '#F5A700', '#27B386', '#8366E0', '#F2709A', '#F58A2D', '#59B9E9', '#83D7BC'];

/* ---------------- E4 · Sopa de letras con definiciones ---------------- */
MEC.sopa = function(box, items, c){
  var pals = items.map(function(it){ return {pal: it.palabra, w: norm(it.palabra).replace(/[^a-zñ]/g, '').toUpperCase(), def: it.definicion}; });
  var dirs = c.datos().direcciones || [[0, 1], [1, 0]];
  var n = Math.max(c.datos().tam || 0, 7, Math.max.apply(null, pals.map(function(p){ return p.w.length; })) + 1);
  var g, puestas;
  function arma(){
    g = []; for (var i = 0; i < n; i++){ g.push([]); for (var j = 0; j < n; j++) g[i].push(''); }
    puestas = [];
    var orden = baraja(pals);
    for (var k = 0; k < orden.length; k++){
      var p = orden[k], ok = false;
      for (var t = 0; t < 200 && !ok; t++){
        var d = dirs[Math.floor(Math.random() * dirs.length)], r = Math.floor(Math.random() * n), cc = Math.floor(Math.random() * n), cel = [], bien = true;
        for (var l = 0; l < p.w.length; l++){
          var rr = r + d[0] * l, c2 = cc + d[1] * l;
          if (rr < 0 || rr >= n || c2 < 0 || c2 >= n || (g[rr][c2] && g[rr][c2] !== p.w[l])){ bien = false; break; } cel.push([rr, c2]);
        }
        if (bien){ cel.forEach(function(q, l){ g[q[0]][q[1]] = p.w[l]; }); puestas.push({p: p, cel: cel}); ok = true; }
      }
      if (!ok) return false;
    }
    return true;
  }
  var tries = 0; while (!arma() && tries++ < 30) {}
  var abc = 'AEIOUAEIOSMRTDCLNPBGHV';
  for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (!g[i][j]) g[i][j] = abc[Math.floor(Math.random() * abc.length)];
  var cs = 'clamp(24px,calc((100vw - 128px) / ' + n + '),' + (n > 8 ? 44 : 52) + 'px)';
  var celdas = ''; for (i = 0; i < n; i++) for (j = 0; j < n; j++) celdas += '<div class="c" data-r="' + i + '" data-c="' + j + '">' + g[i][j] + '</div>';
  box.innerHTML = '<div class="sp"><div class="tab" id="tab" style="--cs:' + cs + ';grid-template-columns:repeat(' + n + ',var(--cs))" role="group" aria-label="Sopa de letras">' + celdas + '</div>'
    + '<ul class="defs">' + pals.map(function(p, i){ return '<li data-w="' + p.w + '"><b>' + (i + 1) + '</b><span>' + esc(p.def) + '</span><em>' + p.w.length + ' letras</em></li>'; }).join('') + '</ul></div>';
  var tab = $('#tab', box), hallados = {}, nh = 0, ini = null, pend = null, arr = false;
  function celda(r, cc){ return tab.children[r * n + cc]; }
  function linea(a, b){
    var dr = b[0] - a[0], dc = b[1] - a[1];
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))){
      if (Math.abs(dr) > Math.abs(dc) * 1.5) dc = 0; else if (Math.abs(dc) > Math.abs(dr) * 1.5) dr = 0; else { var m = Math.max(Math.abs(dr), Math.abs(dc)); dr = Math.sign(dr) * m; dc = Math.sign(dc) * m; }
    }
    var len = Math.max(Math.abs(dr), Math.abs(dc)), sr = Math.sign(dr), sc = Math.sign(dc), out = [];
    for (var l = 0; l <= len; l++){ var rr = a[0] + sr * l, c2 = a[1] + sc * l; if (rr < 0 || rr >= n || c2 < 0 || c2 >= n) break; out.push([rr, c2]); }
    return out;
  }
  function pinta(l){ $$('.c.sel', tab).forEach(function(x){ x.classList.remove('sel'); }); l.forEach(function(q){ celda(q[0], q[1]).classList.add('sel'); }); }
  function comprueba(l){
    pinta([]); if (l.length < 2) return;
    var s = l.map(function(q){ return g[q[0]][q[1]]; }).join(''), rev = s.split('').reverse().join('');
    var p = pals.filter(function(x){ return !hallados[x.w] && (x.w === s || x.w === rev); })[0];
    if (p){ hallados[p.w] = 1; nh++; l.forEach(function(q){ celda(q[0], q[1]).classList.add('enc'); }); $('.defs li[data-w="' + p.w + '"]', box).classList.add('ok'); c.suena('bien'); c.msg('¡Encontraste «' + p.pal + '»!', 'ok'); E.aciertos = nh; M.hud(); if (nh === pals.length) c.fin(nh); }
    else { c.error(); c.suena('mal'); c.msg('Ahí no hay una palabra de la lista. Prueba otra vez.', 'no'); }
  }
  function celdaDe(e){ var el = document.elementFromPoint(e.clientX, e.clientY); el = el && el.closest('.c'); return el && tab.contains(el) ? [+el.dataset.r, +el.dataset.c] : null; }
  tab.addEventListener('pointerdown', function(e){
    var p = celdaDe(e); if (!p) return; e.preventDefault();
    if (pend){ comprueba(linea(pend, p)); pend = null; return; }
    arr = true; ini = p; pinta([p]);
  });
  tab.addEventListener('pointermove', function(e){ if (!arr || !ini) return; var p = celdaDe(e); if (p) pinta(linea(ini, p)); });
  tab.addEventListener('pointerup', function(e){
    if (!arr) return; arr = false; var p = celdaDe(e) || ini;
    if (p[0] === ini[0] && p[1] === ini[1]){ pend = ini; pinta([ini]); c.msg('Ahora toca la última letra de la palabra.'); } else comprueba(linea(ini, p));
    ini = null;
  });
  tab.addEventListener('pointercancel', function(){ arr = false; ini = null; pinta([]); });
  c.msg('Busca la palabra de cada definición.');
};

/* ---------------- E5 · Abrecajas ---------------- */
MEC.abrecajas = function(box, items, c){
  var abiertas = {}, na = 0;
  box.innerHTML = '<div class="cajas">' + items.map(function(it, i){ return '<button type="button" class="caja" data-i="' + i + '" style="--k:' + color[i % color.length] + '" aria-label="Tarjeta ' + it.numero + '">' + it.numero + '</button>'; }).join('') + '</div>';
  function abre(i){
    var it = items[i], v = $('#velo'); c.suena('clic');
    v.hidden = false; v.innerHTML = '<div class="tarj grande"><div class="num" style="background:' + color[i % color.length] + '">' + it.numero + '</div><p class="cont">' + esc(it.contenido) + '</p>' + (it.imagen ? '<div style="font-size:70px" aria-hidden="true">' + esc(it.imagen) + '</div>' : '') + '<div class="acs"><button class="btn verde" id="cerrar" type="button">Listo, cerrar</button></div></div>';
    $('#cerrar').focus();
    $('#cerrar').addEventListener('click', function(){
      v.hidden = true; var b = $('.caja[data-i="' + i + '"]', box); b.classList.add('usada');
      if (!abiertas[i]){ abiertas[i] = 1; na++; E.aciertos = na; M.hud(); c.suena('bien'); }
      if (na === items.length) c.fin(na); else b.blur();
    });
  }
  box.addEventListener('click', function(e){ var b = e.target.closest('.caja'); if (b && !b.classList.contains('usada')) abre(+b.dataset.i); });
  c.msg('Toca una tarjeta para abrirla.');
};

/* ---------------- E3 · Palabras magnéticas ---------------- */
MEC.magneticas = function(box, items, c){
  var fichas = c.datos().fichas, linea = [], hallada = {}, nh = 0;
  box.innerHTML = '<div class="mg"><div class="objs">' + items.map(function(o, i){ return '<span class="obj" data-i="' + i + '"><span aria-hidden="true">' + esc(o.imagen || '') + '</span><i>' + o.palabra.length + '</i></span>'; }).join('') + '</div>'
    + '<div class="lin" id="lin" aria-label="Línea para armar palabras"></div><div class="mfs" id="mfs"></div>'
    + '<div class="acc"><button class="btn verde" type="button" id="ok">Comprobar</button><button class="btn" type="button" id="lim">Limpiar</button></div></div>';
  var lin = $('#lin', box), mfs = $('#mfs', box);
  var colores = ['#FBC4C0', '#BFE3F7', '#FCE4A6', '#C3EBDC', '#D9D0F6', '#F9CADA', '#FAD3AE'];
  function chip(i, enLinea){ var b = document.createElement('button'); b.type = 'button'; b.className = 'mf'; b.dataset.i = i; b.textContent = fichas[i]; b.style.background = colores[i % colores.length]; b.setAttribute('aria-label', 'Sílaba ' + fichas[i]); return b; }
  function dibuja(){
    lin.innerHTML = ''; mfs.innerHTML = '';
    if (!linea.length) lin.innerHTML = '<span class="vacia">Arma aquí tu palabra</span>';
    linea.forEach(function(i, k){ var b = chip(i); b.dataset.k = k; lin.appendChild(b); arrastrable(b, function(){ linea.splice(k, 1); dibuja(); c.suena('clic'); }, function(el, t){ if (!(t && t.closest && t.closest('#lin'))){ linea.splice(k, 1); dibuja(); } }); });
    fichas.forEach(function(f, i){ if (linea.indexOf(i) >= 0) return; var b = chip(i); mfs.appendChild(b); arrastrable(b, function(){ linea.push(i); dibuja(); c.suena('clic'); }, function(el, t){ if (t && t.closest && t.closest('#lin')){ linea.push(i); dibuja(); c.suena('clic'); } }); });
  }
  function comprueba(){
    var w = norm(linea.map(function(i){ return fichas[i]; }).join('')); if (!w){ c.msg('Primero pon algunas sílabas en la línea.'); return; }
    var k = -1; items.forEach(function(o, i){ if (!hallada[i] && norm(o.palabra) === w) k = i; });
    if (k >= 0){ hallada[k] = 1; nh++; $('.obj[data-i="' + k + '"]', box).classList.add('ok'); c.suena('bien'); c.msg('¡Formaste «' + items[k].palabra + '»!', 'ok'); linea = []; dibuja(); E.aciertos = nh; M.hud(); if (nh === items.length) c.fin(nh); }
    else { c.error(); c.suena('mal'); lin.classList.add('shake'); setTimeout(function(){ lin.classList.remove('shake'); }, 450); c.msg(items.some(function(o){ return norm(o.palabra) === w; }) ? 'Esa ya la formaste. Busca otra.' : 'Esa palabra no está en la lista. Mira los dibujos.', 'no'); }
  }
  $('#ok', box).addEventListener('click', comprueba); $('#lim', box).addEventListener('click', function(){ linea = []; dibuja(); c.msg(''); });
  dibuja(); c.msg('Cada dibujo es una palabra; el número dice cuántas letras tiene.');
};

/* ---------------- E9 · Rueda de preguntas ---------------- */
MEC.rueda = function(box, items, c){
  var n = items.length, usados = {}, nu = 0, giro = 0, girando = false;
  var R = 100, paso = 360 / n, sect = '';
  function pt(a, r){ var x = R + r * Math.cos((a - 90) * Math.PI / 180), y = R + r * Math.sin((a - 90) * Math.PI / 180); return x.toFixed(1) + ' ' + y.toFixed(1); }
  for (var i = 0; i < n; i++){
    var a0 = i * paso, a1 = (i + 1) * paso, am = (a0 + a1) / 2, t = pt(am, 62).split(' ');
    sect += '<g class="sg" data-i="' + i + '"><path d="M' + R + ' ' + R + ' L' + pt(a0, 96) + ' A96 96 0 0 1 ' + pt(a1, 96) + ' Z" fill="' + color[i % color.length] + '" stroke="#202D4A" stroke-width="2"/><text x="' + t[0] + '" y="' + t[1] + '" transform="rotate(' + am + ' ' + t[0] + ' ' + t[1] + ')">' + (i + 1) + '</text></g>';
  }
  box.innerHTML = '<div class="rd"><div class="rueda"><svg viewBox="0 0 200 200" id="rsv" aria-hidden="true"><g id="rg">' + sect + '</g><circle cx="100" cy="100" r="12" fill="#fff" stroke="#202D4A" stroke-width="3"/></svg><i class="flecha" aria-hidden="true"></i></div>'
    + '<div class="rd-d"><button class="btn dark" type="button" id="gira">🎡 Girar</button><div class="carta-p" id="pr" aria-live="polite">Pulsa «Girar» y la rueda elegirá una pregunta.</div></div></div>';
  var rg = $('#rg', box), pr = $('#pr', box);
  $('#gira', box).addEventListener('click', function(){
    if (girando || nu >= n) return;
    var libres = []; for (var i = 0; i < n; i++) if (!usados[i]) libres.push(i);
    var k = libres[Math.floor(Math.random() * libres.length)];
    // la flecha está arriba: llevar el centro del sector k hasta arriba
    var destino = 360 * 5 + (360 - (k * paso + paso / 2)); giro = giro - (giro % 360) + destino;
    girando = true; c.suena('clic'); pr.textContent = '…';
    rg.style.transition = 'transform 3.2s cubic-bezier(.12,.7,.15,1)'; rg.style.transform = 'rotate(' + giro + 'deg)';
    var tick = setInterval(function(){ c.suena('clic'); }, 260);
    setTimeout(function(){
      clearInterval(tick); girando = false; usados[k] = 1; nu++;
      $('.sg[data-i="' + k + '"] path', box).setAttribute('opacity', '.32');
      pr.innerHTML = '<b class="n" style="background:' + color[k % color.length] + '">' + (k + 1) + '</b><span>' + esc(items[k].texto) + '</span>';
      c.suena('bien'); E.aciertos = nu; M.hud();
      if (nu === n){ setTimeout(function(){ c.fin(nu); }, 2600); } else c.msg('Responde en voz alta y vuelve a girar.');
    }, 3300);
  });
  c.msg('Gira la rueda y responde en voz alta.');
};

/* ---------------- E11 · Cartas al azar ---------------- */
MEC.cartas = function(box, items, c){
  var mazo = baraja(items), rep = [];
  box.innerHTML = '<div class="ct"><div class="tapete"><button type="button" class="mazo" id="mz" aria-label="Mazo de cartas"><span id="qn"></span></button>'
    + '<div class="rec" id="rec" aria-live="polite"><span class="vacia">Aquí caen las cartas</span></div></div>'
    + '<div class="acc"><button class="btn dark" type="button" id="rpt">Repartir</button><button class="btn" type="button" id="mez">Mezclar</button><button class="btn" type="button" id="des">Deshacer</button></div></div>';
  function dibuja(){
    $('#qn', box).textContent = mazo.length + ' cartas';
    var rec = $('#rec', box);
    if (!rep.length) rec.innerHTML = '<span class="vacia">Aquí caen las cartas</span>';
    else { var it = rep[rep.length - 1]; rec.innerHTML = '<div class="carta-g"><div class="im" aria-hidden="true">' + esc(it.imagen || '') + '</div><div class="tx">' + esc(it.texto) + '</div><small>' + rep.length + ' de ' + items.length + '</small></div>'; }
    $('#rpt', box).disabled = !mazo.length; $('#des', box).disabled = !rep.length; $('#mz', box).classList.toggle('vacio', !mazo.length);
    E.aciertos = rep.length; M.hud();
  }
  function reparte(){ if (!mazo.length) return; rep.push(mazo.shift()); c.suena('clic'); dibuja(); if (!mazo.length){ c.msg('¡Ya salieron todas las cartas!', 'ok'); setTimeout(function(){ c.fin(rep.length); }, 2400); } else c.msg('Di la palabra en voz alta.'); }
  $('#rpt', box).addEventListener('click', reparte); $('#mz', box).addEventListener('click', reparte);
  $('#mez', box).addEventListener('click', function(){ mazo = baraja(mazo); c.suena('pop'); c.msg('Mazo mezclado.'); });
  $('#des', box).addEventListener('click', function(){ if (rep.length){ mazo.unshift(rep.pop()); c.suena('pop'); dibuja(); } });
  dibuja(); c.msg('Pulsa «Repartir» para sacar la primera carta.');
};

/* ---------------- E8 · Observar y recordar (una ronda por pantalla) ---------------- */
MEC.observar = function(box, it, c){
  var vel = c.datos().velocidad || 1500, els = it.elementos, dis = it.distractores, palabras = !!c.datos().palabras, k = 0, sel = {}, fase = 1, tm = null;
  box.innerHTML = '<div class="ob"><p class="aviso">Recuerda ' + els.length + ' elementos</p><div class="cinta" id="cin"><div class="film" id="fil" aria-live="polite"></div></div><p class="fnum" id="fn"></p></div>';
  var fil = $('#fil', box), fn = $('#fn', box);
  function mostrar(){
    if (k >= els.length){ fase2(); return; }
    fil.innerHTML = '<div class="el pasa" style="animation-duration:' + (vel / 1000 * 1.05) + 's">' + (palabras ? '<span class="pw">' + esc(els[k]) + '</span>' : esc(els[k])) + '</div>'; fn.textContent = (k + 1) + ' de ' + els.length; k++;
    c.suena('clic'); tm = setTimeout(mostrar, vel);
  }
  function fase2(){
    fase = 2; var op = baraja(els.concat(dis));
    box.innerHTML = '<div class="ob"><p class="aviso">¿Cuáles viste? Elige ' + els.length + '</p><div class="opsg">' + op.map(function(x, i){ return '<button type="button" class="oe" data-v="' + esc(x) + '">' + (palabras ? '<span class="pw">' + esc(x) + '</span>' : esc(x)) + '</button>'; }).join('') + '</div><div class="acc"><button class="btn verde" type="button" id="cmp">Comprobar</button></div></div>';
    c.msg('Toca lo que viste.');
    $('.opsg', box).addEventListener('click', function(e){ var b = e.target.closest('.oe'); if (!b || E.bloq) return; var v = b.dataset.v;
      if (sel[v]){ delete sel[v]; b.classList.remove('sel'); } else if (Object.keys(sel).length < els.length){ sel[v] = 1; b.classList.add('sel'); c.suena('clic'); } });
    $('#cmp', box).addEventListener('click', function(){
      if (E.bloq) return; if (Object.keys(sel).length < els.length){ c.msg('Elige ' + els.length + ' elementos.'); return; }
      var bien = 0; $$('.oe', box).forEach(function(b){ var es = els.indexOf(b.dataset.v) >= 0; if (b.classList.contains('sel')){ if (es){ bien++; b.classList.add('bien'); } else b.classList.add('mal'); } else if (es) b.classList.add('falto'); });
      c.resuelve(bien === els.length, bien === els.length ? '¡Memoria de campeón!' : 'Acertaste ' + bien + ' de ' + els.length + '. Los que faltaron tienen borde verde.');
    });
  }
  mostrar();
  var limpia = setInterval(function(){ if (!box.isConnected){ clearTimeout(tm); clearInterval(limpia); } }, 500);
};
})();
