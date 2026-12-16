/* Mecánicas de repaso de Sociales (fichas 37 y 38): «Ruleta», «Tarjetas flash», «Cartas al azar» y «Explotaglobos».
   Se apoyan en el motor común (motor.js); el contenido vive en /ciencias/datos/<id>.json. Todo funciona con toque, ratón y teclado, sin arrastrar. */
(function(){
'use strict';
var M = window.EspanolMotor, MEC = M.MEC, E = M.E, $ = M.$, $$ = M.$$, esc = M.esc, baraja = M.baraja;
['ruleta', 'flash', 'azar', 'globos'].forEach(function(k){ M.CONJUNTO[k] = 1; });
Object.assign(M.NOMBRE, {ruleta: 'Ruleta', flash: 'Tarjetas flash', azar: 'Cartas al azar', globos: 'Explotaglobos'});
Object.assign(M.INSTR, {
  ruleta: 'Toca «Girar». Cuando la ruleta pare, lee lo que salió y contéstalo o coméntalo con tu grupo. Puedes quitar la casilla o girar otra vez.',
  flash: 'Lee la pregunta, piensa y toca «Voltear» para ver la respuesta. Luego elige «La sabía» o «Repasar»: las de repasar vuelven al final.',
  azar: 'Toca «Sacar carta» para ver una situación. Piensa qué harías y elige una respuesta; después lee por qué ayuda o no.',
  globos: 'Lee la pista de arriba y toca el globo que tiene la respuesta correcta. Los globos suben despacio, sin prisa.'
});
function alive(box){ return box.isConnected && !!document.body.contains(box); }
M.EXTRA = M.EXTRA || {};

/* ---------- Ruleta ---------- */
var COL = ['#FFC928', '#2AB7CA', '#FF8A3D', '#8BD450', '#E0409A', '#7B61D1', '#2A9DF4', '#E8503A', '#35B86A', '#A0693C', '#F7A8C8', '#9AA3B2'];
MEC.ruleta = function(box, casillas, c){
  var vivas = casillas.map(function(x, i){ return i; }), ang = 0, gira = false, vistas = 0, sel = -1;
  box.innerHTML = '<div class="nr"><div class="nr-w"><i class="nr-p" aria-hidden="true"></i><svg id="nr-sv" viewBox="-100 -100 200 200" role="img" aria-label="Ruleta con ' + casillas.length + ' casillas"></svg></div>'
    + '<div class="nr-card" id="nr-card" role="status" aria-live="polite">Toca «Girar» para empezar.</div>'
    + '<div class="n5-ac"><button type="button" class="btn dark" id="nr-g">Girar</button><button type="button" class="btn" id="nr-q" hidden>Quitar esta casilla</button><button type="button" class="btn" id="nr-f">¡Terminé!</button></div><p class="n4-cnt" id="nr-cnt" aria-live="polite"></p></div>';
  var sv = $('#nr-sv', box), card = $('#nr-card', box), bg = $('#nr-g', box), bq = $('#nr-q', box), cnt = $('#nr-cnt', box);
  function dib(){
    var n = vivas.length, a = 360 / n, h = '';
    vivas.forEach(function(ix, k){
      var a0 = (k * a - 90) * Math.PI / 180, a1 = ((k + 1) * a - 90) * Math.PI / 180, am = (a0 + a1) / 2;
      var p = n === 1 ? '<circle r="96" fill="' + COL[ix % COL.length] + '" stroke="#202D4A" stroke-width="2.5"/>' : '<path d="M0 0L' + (96 * Math.cos(a0)).toFixed(2) + ' ' + (96 * Math.sin(a0)).toFixed(2) + 'A96 96 0 0 1 ' + (96 * Math.cos(a1)).toFixed(2) + ' ' + (96 * Math.sin(a1)).toFixed(2) + 'Z" fill="' + COL[ix % COL.length] + '" stroke="#202D4A" stroke-width="2.5"/>';
      var e = casillas[ix].emoji || String(ix + 1);
      h += p + '<text x="' + (64 * Math.cos(am)).toFixed(2) + '" y="' + (64 * Math.sin(am) + 5).toFixed(2) + '" text-anchor="middle" font-size="' + (n > 8 ? 14 : 18) + '" font-weight="800" fill="#202D4A" aria-hidden="true">' + e + '</text>';
    });
    sv.innerHTML = '<g id="nr-g1" style="transition:transform 3.2s cubic-bezier(.12,.7,.2,1);transform:rotate(' + ang + 'deg)">' + h + '<circle r="9" fill="#fff" stroke="#202D4A" stroke-width="2.5"/></g>';
  }
  function pinta(){ cnt.textContent = 'Casillas en la ruleta: ' + vivas.length + ' · Giros: ' + vistas; }
  function para(){
    gira = false; bg.disabled = false; bg.textContent = 'Otra vez';
    var n = vivas.length, a = 360 / n, pos = ((-ang % 360) + 360) % 360, k = Math.min(n - 1, Math.floor(pos / a));
    sel = vivas[k]; var cs = casillas[sel]; vistas++;
    card.innerHTML = '<b>' + (cs.emoji ? '<span aria-hidden="true">' + cs.emoji + '</span> ' : '') + esc(cs.texto) + '</b>' + (cs.respuesta ? '<button type="button" class="btn" id="nr-v">Ver respuesta</button><span id="nr-r" hidden class="nr-r">' + esc(cs.respuesta) + '</span>' : '');
    var v = $('#nr-v', box); if (v) v.addEventListener('click', function(){ $('#nr-r', box).hidden = false; v.hidden = true; });
    bq.hidden = n <= 1; c.suena('bien'); pinta();
  }
  bg.addEventListener('click', function(){
    if (gira || E.pausado) return; gira = true; bg.disabled = true; bq.hidden = true; c.suena('clic'); card.textContent = 'Girando…';
    var n = vivas.length, a = 360 / n, k = Math.floor(Math.random() * n), objetivo = -(k * a + a * (.15 + Math.random() * .7));
    ang = ang - (ang % 360) - 360 * 4 + objetivo; var g = $('#nr-g1', box); g.style.transform = 'rotate(' + ang + 'deg)';
    var s = E.sesion, red = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function(){ if (alive(box) && s === E.sesion) para(); }, red ? 50 : 3300);
  });
  bq.addEventListener('click', function(){ if (gira || vivas.length <= 1) return; vivas = vivas.filter(function(i){ return i !== sel; }); bq.hidden = true; card.textContent = 'Quitaste esa casilla. Gira otra vez.'; dib(); pinta(); });
  $('#nr-f', box).addEventListener('click', function(){ M.RULETA = {giros: vistas}; c.fin(casillas.length); });
  M.EXTRA.ruleta = function(){ return {html: '<p>Giraste la ruleta <b>' + (vistas) + '</b> veces. ¡Gracias por participar!</p>'}; };
  dib(); pinta();
};

/* ---------- Tarjetas flash ---------- */
MEC.flash = function(box, tarjetas, c){
  var pila = tarjetas.map(function(x, i){ return i; }), sabidas = 0, primera = 0, vistas = {}, vuelta = false;
  box.innerHTML = '<div class="nf"><p class="n4-cnt" id="nf-cnt" aria-live="polite"></p><button type="button" class="nf-t" id="nf-t" aria-label="Tarjeta: toca para voltear"><span class="nf-i" id="nf-i"></span></button>'
    + '<div class="n5-ac"><button type="button" class="btn dark" id="nf-v">Voltear</button><button type="button" class="btn nf-ok" id="nf-ok" hidden>✓ La sabía</button><button type="button" class="btn nf-re" id="nf-re" hidden>↻ Repasar</button></div></div>';
  var t = $('#nf-t', box), i = $('#nf-i', box), cnt = $('#nf-cnt', box), bv = $('#nf-v', box), bok = $('#nf-ok', box), bre = $('#nf-re', box);
  function muestra(){
    if (!pila.length){ M.FLASH = {p: primera}; c.fin(tarjetas.length); return; }
    var x = tarjetas[pila[0]]; vuelta = false; t.classList.remove('vuelta'); t.classList.remove('atras');
    i.innerHTML = (x.img ? '<span class="nf-e" aria-hidden="true">' + x.img + '</span>' : '') + '<small>Pregunta</small>' + esc(x.frente);
    bv.hidden = false; bok.hidden = bre.hidden = true; cnt.textContent = 'Tarjetas por aprender: ' + pila.length + ' · La sabías: ' + sabidas + ' de ' + tarjetas.length;
  }
  function voltea(){
    if (vuelta || E.pausado) return; vuelta = true; var x = tarjetas[pila[0]]; c.suena('clic'); t.classList.add('atras');
    i.innerHTML = '<small>Respuesta</small>' + esc(x.atras); bv.hidden = true; bok.hidden = bre.hidden = false;
  }
  function sig(sabia){
    if (!vuelta) return; var k = pila.shift();
    if (sabia){ sabidas++; if (!vistas[k]) primera++; c.suena('bien'); } else { pila.push(k); c.suena('pop'); }
    vistas[k] = 1; muestra();
  }
  bv.addEventListener('click', voltea); t.addEventListener('click', voltea);
  bok.addEventListener('click', function(){ sig(true); }); bre.addEventListener('click', function(){ sig(false); });
  M.EXTRA.flash = function(){ return {html: '<p>Supiste <b>' + (M.FLASH ? M.FLASH.p : 0) + '</b> de ' + tarjetas.length + ' tarjetas a la primera. Las demás las repasaste. ¡Así se aprende!</p>'}; };
  muestra();
};

/* ---------- Cartas al azar ---------- */
MEC.azar = function(box, cartas, c){
  var mazo = baraja(cartas.map(function(x, i){ return i; })), hist = [], act = -1, elegida = false, vistas = 0;
  box.innerHTML = '<div class="nz"><div class="nz-mesa"><div class="nz-mazo" aria-hidden="true"><b>?</b></div><div class="nz-carta" id="nz-c" role="region" aria-live="polite" aria-label="Carta"><p>Toca «Sacar carta».</p></div></div>'
    + '<div class="n5-ac"><button type="button" class="btn dark" id="nz-s">Sacar carta</button><button type="button" class="btn" id="nz-a" disabled>↶ Carta anterior</button><button type="button" class="btn" id="nz-m">Mezclar</button><button type="button" class="btn" id="nz-f">¡Terminé!</button></div><p class="n4-cnt" id="nz-cnt" aria-live="polite"></p></div>';
  var ca = $('#nz-c', box), bs = $('#nz-s', box), ba = $('#nz-a', box), cnt = $('#nz-cnt', box);
  function pinta(){ cnt.textContent = 'Cartas vistas: ' + vistas + ' de ' + cartas.length; ba.disabled = hist.length < 2; }
  function muestra(ix){
    var x = cartas[ix]; elegida = false; ca.classList.remove('gira'); void ca.offsetWidth; ca.classList.add('gira');
    ca.innerHTML = '<span class="nz-e" aria-hidden="true">' + (x.emoji || '🃏') + '</span><p class="nz-s">' + esc(x.situacion) + '</p><p class="nz-q">¿Qué harías tú?</p>'
      + '<div class="nz-op">' + x.opciones.map(function(o, k){ return '<button type="button" class="btn nz-o" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="nz-x" id="nz-x" hidden></p>';
    $$('.nz-o', ca).forEach(function(b){ b.addEventListener('click', function(){
      if (elegida) return; elegida = true; var k = +b.dataset.k, mejor = k === x.mejor; c.suena(mejor ? 'bien' : 'clic');
      $$('.nz-o', ca).forEach(function(z){ z.disabled = true; if (+z.dataset.k === x.mejor) z.classList.add('ok'); }); if (!mejor) b.classList.add('otro');
      var px = $('#nz-x', ca); px.hidden = false; px.innerHTML = (mejor ? '<b>¡Buena idea!</b> ' : '<b>Pensemos juntos.</b> ') + esc(x.explica);
    }); });
  }
  function saca(){
    if (E.pausado) return; if (!mazo.length) mazo = baraja(cartas.map(function(x, i){ return i; }).filter(function(i){ return i !== act; }));
    act = mazo.pop(); hist.push(act); vistas = Math.min(cartas.length, Math.max(vistas, hist.length > cartas.length ? cartas.length : new Set(hist).size)); c.suena('pop'); muestra(act); pinta();
  }
  bs.addEventListener('click', saca);
  ba.addEventListener('click', function(){ if (hist.length < 2) return; hist.pop(); act = hist[hist.length - 1]; muestra(act); pinta(); });
  $('#nz-m', box).addEventListener('click', function(){ mazo = baraja(cartas.map(function(x, i){ return i; })); c.msg('Mezclaste el mazo.', 'ok'); c.suena('clic'); });
  $('#nz-f', box).addEventListener('click', function(){ M.AZAR = {v: vistas}; c.fin(cartas.length); });
  M.EXTRA.azar = function(){ return {html: '<p>Conversaste sobre <b>' + (M.AZAR ? M.AZAR.v : 0) + '</b> situaciones. Escuchar y pensar en los demás nos ayuda a convivir mejor.</p>'}; };
  pinta();
};

/* ---------- Explotaglobos ---------- */
var GCOL = ['#FF8A3D', '#2AB7CA', '#E0409A', '#8BD450', '#7B61D1', '#FFC928', '#2A9DF4'];
MEC.globos = function(box, pistas, c){
  var red = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, D = E.datos, g = M.gradoDe(D), vel = [.045, .06, .075, .09, .1, .11][Math.max(0, Math.min(5, g))], r = 0, ok = 0, fallo = false, bs = [], fin = false, ult = 0, cerr = false;
  box.innerHTML = '<div class="ng2"><p class="n4-cons" id="nb-p"></p><div class="ng2-cielo" id="nb-c" aria-label="Cielo con globos"></div><p class="n4-cnt" id="nb-cnt" aria-live="polite"></p></div>';
  var cielo = $('#nb-c', box), pp = $('#nb-p', box), cnt = $('#nb-cnt', box);
  function pinta(){ cnt.textContent = 'Pista ' + Math.min(r + 1, pistas.length) + ' de ' + pistas.length + ' · Aciertos a la primera: ' + ok; }
  function ronda(k){
    r = k; fallo = false; cielo.innerHTML = ''; bs = []; var P = pistas[k]; pp.textContent = P.pista;
    var ops = baraja([{t: P.correcta, ok: 1}].concat(P.incorrectas.map(function(t){ return {t: t}; }))), n = ops.length;
    ops.forEach(function(o, q){
      var el = document.createElement('button'); el.type = 'button'; el.className = 'ng2-g'; el.style.setProperty('--k', GCOL[(q + k) % GCOL.length]);
      el.innerHTML = '<span>' + esc(o.t) + '</span>'; el.setAttribute('aria-label', 'Globo: ' + o.t);
      var b = {el: el, o: o, x: (q + .5) / n * 100, y: red ? 12 + q * 22 : 100 + q * 28, f: Math.random() * 6.28}; el.style.left = b.x + '%'; cielo.appendChild(el); bs.push(b);
      if (red) el.style.top = b.y + '%'; el.addEventListener('click', function(){ pincha(b); });
    });
    pinta();
  }
  function pincha(b){
    if (fin || cerr || E.pausado || b.hecho) return; b.hecho = true; b.el.classList.add('pop');
    if (b.o.ok){
      cerr = true; if (!fallo) ok++; c.suena('bien'); c.msg(pistas[r].explica || '¡Muy bien! ' + pistas[r].correcta + '.', 'ok'); pinta();
      var s = E.sesion; setTimeout(function(){ if (!alive(box) || s !== E.sesion) return; cerr = false; if (r + 1 >= pistas.length){ fin = true; M.GLOBOS = {ok: ok}; c.fin(ok); } else ronda(r + 1); }, 1300);
    } else { fallo = true; c.error(); c.suena('pop'); c.msg('Ese no. ' + (pistas[r].nota || 'Lee la pista otra vez y prueba con otro globo.'), 'no'); }
  }
  function anima(t){
    if (!alive(box) || fin) return; if (!ult) ult = t; var dt = Math.min(60, t - ult); ult = t;
    if (!E.pausado){
      var h = cielo.clientHeight || 300;
      bs.forEach(function(b){
        if (b.hecho) return; b.y -= vel * dt * (100 / h) * 3; if (b.y < -22) b.y = 105 + Math.random() * 15;
        b.f += dt / 900; b.el.style.top = b.y + '%'; b.el.style.transform = 'translate(-50%,0) translateX(' + (Math.sin(b.f) * 7).toFixed(1) + 'px)';
      });
    }
    requestAnimationFrame(anima);
  }
  M.EXTRA.globos = function(){ return {html: '<p>Reventaste el globo correcto a la primera en <b>' + (M.GLOBOS ? M.GLOBOS.ok : 0) + '</b> de ' + pistas.length + ' pistas.</p>' + (D.sabias ? '<p class="n4-sab"><b>¿Sabías que…?</b> ' + esc(D.sabias) + '</p>' : '')}; };
  ronda(0); if (red) bs.forEach(function(b){ b.el.style.top = b.y + '%'; }); else requestAnimationFrame(anima);
};
})();
