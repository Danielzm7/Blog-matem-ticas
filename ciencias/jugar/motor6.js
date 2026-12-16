/* Mecánicas de Navidad (ficha 36): «Atrapa regalos» (objetos que caen), «Puzzle deslizante» y «Láminas para colorear».
   Se apoyan en el motor común (motor.js); el contenido vive en /ciencias/datos/<id>.json. Todo funciona con toque, ratón y teclado. */
(function(){
'use strict';
var M = window.EspanolMotor, MEC = M.MEC, E = M.E, $ = M.$, $$ = M.$$, esc = M.esc, baraja = M.baraja;
['regalos', 'puzzle', 'laminas'].forEach(function(k){ M.CONJUNTO[k] = 1; });
Object.assign(M.NOMBRE, {regalos: 'Atrapa regalos', puzzle: 'Puzzle deslizante', laminas: 'Láminas para colorear'});
Object.assign(M.INSTR, {
  regalos: 'Mueve el cesto con las flechas, arrastrándolo o con los botones grandes. Atrapa solo los regalos que cumplen la consigna.',
  puzzle: 'Toca una ficha junto al hueco para deslizarla y deja todo en orden. Puedes mirar el modelo cuando quieras.',
  laminas: 'Elige una lámina, escoge un color y toca cada parte para rellenarla. Cuando termines, toca «¡Terminé!».'
});
function alive(box){ return box.isConnected && !!document.body.contains(box); }
M.EXTRA = M.EXTRA || {};

/* ---------- Atrapa regalos ---------- */
MEC.regalos = function(box, rondas, c){
  var D = E.datos, g = M.gradoDe(D), sin = D.sinTiempo != null ? !!D.sinTiempo : g === 0, seg = D.segundos || 60, porRonda = Math.round(seg * 1000 / rondas.length);
  var cada = [1500, 1300, 1100, 950, 850, 750][Math.max(0, Math.min(5, g))], vel = [80, 100, 120, 140, 160, 180][Math.max(0, Math.min(5, g))] / 100;
  var r = -1, t = 0, prox = 0, bx = .5, dir = 0, items = [], bolsaB = [], bolsaM = [], pts = 0, caza = 0, vistos = 0, malos = 0, fin = false, aviso = 0, lim = 5, cierre = 0;
  box.innerHTML = '<div class="n4-ata ng"><p class="n4-cons" id="ng-cons"></p><div class="n8-bar"><i id="ng-bar"></i></div><div class="ng-campo" id="ng-campo" tabindex="0" aria-label="Campo de juego: usa las flechas izquierda y derecha"><div class="ng-cesto" id="ng-cesto" aria-hidden="true">🧺</div><div class="n8-aviso" id="ng-av" hidden></div></div>'
    + '<div class="ng-bt"><button type="button" class="btn" id="ng-izq" aria-label="Mover el cesto a la izquierda">◀</button><button type="button" class="btn" id="ng-der" aria-label="Mover el cesto a la derecha">▶</button></div><p class="n4-cnt" id="ng-cnt" aria-live="polite"></p></div>';
  var campo = $('#ng-campo', box), cesto = $('#ng-cesto', box), cons = $('#ng-cons', box), bar = $('#ng-bar', box), cnt = $('#ng-cnt', box), av = $('#ng-av', box);
  function pinta(){ cnt.textContent = 'Ronda ' + (Math.max(r, 0) + 1) + ' de ' + rondas.length + ' · Regalos: ' + pts + (sin ? ' · Sin reloj' : ''); cesto.style.left = (bx * 100) + '%'; }
  function ronda(k){
    r = k; var R = rondas[r]; items.forEach(function(i){ i.el.remove(); }); items = []; bolsaB = []; bolsaM = []; t = 0; prox = 0; caza = 0; vistos = 0; cons.textContent = R.consigna; bar.style.width = '100%';
    av.hidden = false; av.innerHTML = '<b>Ronda ' + (r + 1) + ' de ' + rondas.length + '</b><span>' + esc(R.consigna) + '</span>'; aviso = 2000; pinta();
  }
  function sacar(b, f){ if (!b.length) Array.prototype.push.apply(b, baraja(f.slice())); return b.pop(); }
  function cae(){
    var R = rondas[r], buena = Math.random() < .55, x = M.opN(buena ? sacar(bolsaB, R.correctas) : sacar(bolsaM, R.incorrectas)), el = document.createElement('div');
    el.className = 'ng-it'; el.innerHTML = '<span aria-hidden="true">🎁</span><b>' + esc(x.t) + '</b>'; var px = .1 + Math.random() * .8; el.style.left = (px * 100) + '%'; campo.appendChild(el);
    items.push({el: el, x: px, y: -.1, ok: buena, d: x}); if (buena) vistos++;
  }
  function fotos(){ var h = campo.clientHeight || 360; items.forEach(function(i){ i.el.style.transform = 'translate(-50%,' + (i.y * h) + 'px)'; }); }
  function cierraRonda(){
    var R = rondas[r]; c.msg((R.explica ? R.explica + ' ' : '') + 'Atrapaste ' + caza + ' de ' + vistos + '.', 'ok'); items.forEach(function(i){ i.el.remove(); }); items = []; cierre = 2400;
  }
  function tic(){
    if (fin) return; if (!alive(box)){ clearInterval(reloj); document.removeEventListener('keydown', tecla); return; } if (E.pausado) return;
    if (cierre > 0){ cierre -= 50; if (cierre <= 0){ if (r + 1 < rondas.length) ronda(r + 1); else termina(); } return; }
    if (aviso > 0){ aviso -= 50; if (aviso <= 0) av.hidden = true; return; }
    if (dir){ bx = Math.max(.07, Math.min(.93, bx + dir * .02)); }
    var w = (campo.clientWidth || 300), h = campo.clientHeight || 360, tope = .86; t += 50;
    items.forEach(function(i){ i.y += .0048 * vel * (50 / 16); });
    items = items.filter(function(i){
      if (i.y >= tope - .04 && i.y <= tope + .08 && Math.abs(i.x - bx) < Math.max(.1, 36 / w)){
        if (i.ok){ caza++; pts++; c.suena('bien'); c.msg('+1', 'ok'); } else { malos++; pts = Math.max(0, pts - 1); c.error(); c.suena('clic'); c.msg(i.d.nota || 'Ese no cumple la consigna: es carbón de azúcar. −1', 'no'); }
        i.el.remove(); return false; }
      if (i.y > 1.02){ i.el.remove(); return false; } return true; });
    if (sin){ prox -= 50; if (prox <= 0 && items.length < 2 && caza < lim){ cae(); prox = 1100; } bar.style.width = (100 - 100 * caza / lim) + '%'; if (caza >= lim && !items.length) cierraRonda(); }
    else { bar.style.width = Math.max(0, 100 * (1 - t / porRonda)) + '%'; prox -= 50; if (prox <= 0 && t < porRonda - 2500){ cae(); prox = cada * (.7 + Math.random() * .6); } if (t >= porRonda && !items.length) cierraRonda(); else if (t >= porRonda + 3500) cierraRonda(); }
    fotos(); pinta();
  }
  function termina(){ if (fin) return; fin = true; clearInterval(reloj); document.removeEventListener('keydown', tecla); var f = E.rv ? 0 : 0; var tv = rondas.__vt || 0; E.rg = {pts: pts, malos: malos}; var c3 = Math.max(1, Math.min(3, pts >= (sin ? 12 : 14) ? 3 : pts >= (sin ? 6 : 7) ? 2 : 1)); c.fin(c3); }
  function tecla(e){ if (fin) return; if (e.key === 'ArrowLeft'){ dir = -1; e.preventDefault(); } else if (e.key === 'ArrowRight'){ dir = 1; e.preventDefault(); } }
  document.addEventListener('keydown', tecla);
  document.addEventListener('keyup', function(e){ if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dir = 0; });
  function mueve(e){ var rc = campo.getBoundingClientRect(); bx = Math.max(.07, Math.min(.93, (e.clientX - rc.left) / rc.width)); }
  var arr = false; campo.addEventListener('pointerdown', function(e){ arr = true; mueve(e); try { campo.setPointerCapture(e.pointerId); } catch(_){} });
  campo.addEventListener('pointermove', function(e){ if (arr) mueve(e); }); campo.addEventListener('pointerup', function(){ arr = false; }); campo.addEventListener('pointercancel', function(){ arr = false; });
  [['ng-izq', -1], ['ng-der', 1]].forEach(function(b){ var el = $('#' + b[0], box); el.addEventListener('pointerdown', function(e){ e.preventDefault(); dir = b[1]; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(n){ el.addEventListener(n, function(){ dir = 0; }); });
    el.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ bx = Math.max(.07, Math.min(.93, bx + b[1] * .08)); e.preventDefault(); } }); });
  M.EXTRA.regalos = function(){ var q = E.rg || {pts: 0, malos: 0}; return {html: '<p>Atrapaste <b>' + q.pts + '</b> regalos buenos' + (q.malos ? ' y tocaste ' + q.malos + ' carbones de azúcar' : '') + '.</p>' + (E.datos.sabias ? '<p class="n4-sab"><b>¿Sabías que…?</b> ' + esc(E.datos.sabias) + '</p>' : '')}; };
  var reloj = setInterval(tic, 50); ronda(0);
};

/* ---------- Puzzle deslizante ---------- */
function uri(svg){ return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
MEC.puzzle = function(box, pzs, c){
  var k = 0, hechos = 0, movs = 0, reloj = null;
  function juega(){
    var P = pzs[k], N = P.n, tot = N * N, lab = P.etiquetas || null, pos = [], i, vacio = tot - 1, ver = false;
    for (i = 0; i < tot; i++) pos.push(i);
    var prev = -1; for (i = 0; i < 40 * N; i++){ var v = vecinos(vacio, N).filter(function(q){ return q !== prev; }), q = v[Math.floor(Math.random() * v.length)]; pos[vacio] = pos[q]; pos[q] = tot - 1; prev = vacio; vacio = q; }
    if (pos.every(function(x, j){ return x === j; })){ var q0 = vecinos(vacio, N)[0]; pos[vacio] = pos[q0]; pos[q0] = tot - 1; vacio = q0; }
    movs = 0; var img = P.img ? uri(P.img) : null;
    box.innerHTML = '<div class="np"><p class="n4-cnt" id="np-i" aria-live="polite"></p><div class="np-tab" id="np-tab" style="--n:' + N + '" role="group" aria-label="Tablero del puzzle"></div><div class="n5-ac"><button type="button" class="btn" id="np-ver">Ver el modelo</button><button type="button" class="btn" id="np-mez">Mezclar de nuevo</button></div>'
      + (img ? '<div class="np-mod" id="np-mod" hidden><div style="background-image:' + img.replace(/"/g, '&quot;') + '" aria-label="Modelo del puzzle"></div></div>' : '') + '</div>';
    var tab = $('#np-tab', box), inf = $('#np-i', box);
    function tile(j){ var v = pos[j]; if (v === tot - 1) return '<span class="np-t vac" aria-hidden="true"></span>';
      var r = Math.floor(v / N), cc = v % N, st = img ? 'background-image:' + img.replace(/"/g, '&quot;') + ';background-size:' + (N * 100) + '% ' + (N * 100) + '%;background-position:' + (N > 1 ? cc * 100 / (N - 1) : 0) + '% ' + (N > 1 ? r * 100 / (N - 1) : 0) + '%' : '';
      return '<button type="button" class="np-t' + (img ? ' im' : '') + '" data-j="' + j + '" style="' + st + '" aria-label="Ficha ' + (lab ? lab[v] : v + 1) + '">' + (img ? '' : '<b>' + esc(lab ? lab[v] : v + 1) + '</b>') + '</button>'; }
    function pinta(){ tab.innerHTML = pos.map(function(x, j){ return tile(j); }).join(''); inf.textContent = 'Puzzle ' + (k + 1) + ' de ' + pzs.length + ' · Movimientos: ' + movs; }
    tab.addEventListener('click', function(e){
      var b = e.target.closest('.np-t'); if (!b || b.classList.contains('vac') || E.pausado) return; var j = +b.dataset.j;
      if (vecinos(vacio, N).indexOf(j) < 0){ c.msg('Esa ficha no está junto al hueco.', 'no'); return; }
      pos[vacio] = pos[j]; pos[j] = tot - 1; vacio = j; movs++; c.suena('clic'); pinta(); c.msg('');
      if (pos.every(function(x, q){ return x === q; })){ hechos++; c.suena('bien'); c.msg('¡Lo lograste en ' + movs + ' movimientos!', 'ok'); tab.classList.add('hecho'); if (img) tab.classList.add('im-ok'); setTimeout(function(){ if (!alive(box)) return; k++; if (k >= pzs.length) c.fin(hechos); else juega(); }, 1700); }
    });
    $('#np-ver', box).addEventListener('click', function(){ var m = $('#np-mod', box); if (m){ m.hidden = !m.hidden; } else { c.msg('Debes dejar las fichas en orden: ' + (lab ? lab.slice(0, 4).join(', ') + '…' : '1, 2, 3…'), 'ok'); } });
    $('#np-mez', box).addEventListener('click', function(){ juega(); });
    pinta();
  }
  function vecinos(v, N){ var r = Math.floor(v / N), cc = v % N, a = []; if (r > 0) a.push(v - N); if (r < N - 1) a.push(v + N); if (cc > 0) a.push(v - 1); if (cc < N - 1) a.push(v + 1); return a; }
  juega();
};

/* ---------- Láminas para colorear (rellenar con un toque) ---------- */
var PAL = ['#E8503A', '#FF8A3D', '#FFC928', '#8BD450', '#35B86A', '#2AB7CA', '#2A9DF4', '#7B61D1', '#E0409A', '#A0693C', '#9AA3B2', '#FFFFFF'];
MEC.laminas = function(box, laminas, c){
  var col = PAL[0], act = -1, hist = [];
  function galeria(){
    box.innerHTML = '<div class="nl-gal" role="list">' + laminas.map(function(l, i){ return '<button type="button" class="nl-th" data-i="' + i + '" role="listitem"><svg viewBox="0 0 400 400" aria-hidden="true">' + l.formas.map(function(d){ return '<path d="' + d + '" fill="#fff" stroke="#202D4A" stroke-width="5" stroke-linejoin="round"/>'; }).join('') + '</svg><b>' + esc(l.nombre) + '</b></button>'; }).join('') + '</div>';
    $$('.nl-th', box).forEach(function(b){ b.addEventListener('click', function(){ abre(+b.dataset.i); }); });
  }
  function abre(i){
    act = i; hist = []; var L = laminas[i];
    box.innerHTML = '<div class="n5-lz"><div class="n5-pal" role="group" aria-label="Colores">' + PAL.map(function(p, q){ return '<button type="button" class="n5-c" data-c="' + p + '" style="--k:' + p + '" aria-label="Color ' + (q + 1) + (p === '#FFFFFF' ? ' (borrar)' : '') + '" aria-pressed="' + (p === col) + '"></button>'; }).join('') + '</div>'
      + '<svg class="nl-sv" id="nl-sv" viewBox="0 0 400 400" role="group" aria-label="Lámina ' + esc(L.nombre) + '">' + L.formas.map(function(d, q){ return '<path d="' + d + '" data-q="' + q + '" fill="#fff" stroke="#202D4A" stroke-width="5" stroke-linejoin="round" tabindex="0" role="button" aria-label="Parte ' + (q + 1) + '"/>'; }).join('') + '</svg>'
      + '<div class="n5-ac"><button type="button" class="btn" id="nl-und">↶ Deshacer</button><button type="button" class="btn" id="nl-sav">Guardar como imagen</button><button type="button" class="btn" id="nl-vol">Otra lámina</button><button type="button" class="btn dark" id="nl-fin">¡Terminé!</button></div></div>';
    var sv = $('#nl-sv', box);
    function rellena(p){ if (!p || p.tagName !== 'path') return; hist.push([p, p.getAttribute('fill')]); p.setAttribute('fill', col); c.suena('pop'); }
    sv.addEventListener('click', function(e){ rellena(e.target); });
    sv.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); rellena(e.target); } });
    box.querySelector('.n5-pal').addEventListener('click', function(e){ var b = e.target.closest('.n5-c'); if (!b) return; col = b.dataset.c; $$('.n5-c', box).forEach(function(z){ z.setAttribute('aria-pressed', z === b); }); });
    $('#nl-und', box).addEventListener('click', function(){ var h = hist.pop(); if (h) h[0].setAttribute('fill', h[1]); });
    $('#nl-vol', box).addEventListener('click', galeria);
    $('#nl-fin', box).addEventListener('click', function(){ c.fin(1); });
    $('#nl-sav', box).addEventListener('click', function(){
      var s = new XMLSerializer().serializeToString(sv).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" '), im = new Image();
      im.onload = function(){ var cv = document.createElement('canvas'); cv.width = cv.height = 800; var q = cv.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 800, 800); q.drawImage(im, 0, 0, 800, 800);
        cv.toBlob(function(bl){ if (!bl) return; var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'mi-lamina.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000); c.msg('Tu lámina se guardó en este dispositivo.', 'ok'); }); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  galeria();
};
})();
