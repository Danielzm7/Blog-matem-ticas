/* Piezas comunes de los juegos de Matemáticas.
   1) Pantalla de carga (la misma semillita de las páginas de juego) al abrir un juego de la portada en pestaña nueva.
   2) Estrellas: al terminar una partida, el juego le suma estrellas a "Mi plantita" de la portada
      (misma memoria del navegador que usa la portada: sc_mate_prog).
   3) El enlace "Volver a Matemáticas" cierra esta pestaña y regresa a la que ya estaba abierta. */
(function(){
  'use strict';
  var KEY = 'sc_mate_prog';
  var enJuego = /\/matematicas\/juegos\//.test(location.pathname);
  var enPortada = /[?&]jugar=/.test(location.search);
  var root = document.documentElement;

  /* ---------- pantalla de carga (solo al abrir un juego de la portada; las páginas de juego ya traen la suya) ---------- */
  var cargaEl = null, t0 = Date.now();
  var SEMI = '<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="#2A1A4A" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M60 40Q58 24 46 18Q40 32 52 42z" fill="#4ADE80"/><path d="M60 40Q64 22 80 16Q84 34 68 42z" fill="#7CFF9C"/><path d="M60 38V46" fill="none"/><path d="M60 44C86 44 98 66 96 88C94 108 78 114 60 114C42 114 26 108 24 88C22 66 34 44 60 44z" fill="#FFD84A"/><ellipse cx="46" cy="76" rx="6" ry="8" fill="#fff"/><ellipse cx="74" cy="76" rx="6" ry="8" fill="#fff"/><circle cx="47" cy="78" r="3" fill="#2A1A4A" stroke="none"/><circle cx="75" cy="78" r="3" fill="#2A1A4A" stroke="none"/><path d="M50 94Q60 104 70 94" fill="none"/><circle cx="36" cy="92" r="5" fill="#FF8FB1" stroke="none" opacity=".7"/><circle cx="84" cy="92" r="5" fill="#FF8FB1" stroke="none" opacity=".7"/></g></svg>';
  function crearCarga(titulo){
    if (cargaEl || !enPortada) return;
    var st = document.createElement('style');
    st.textContent =
      '#sc-carga-p{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(circle at 50% 35%,#4a2a8a,#12082e);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;font:800 22px "Fredoka","Nunito",system-ui,sans-serif;text-align:center;padding:20px;transition:opacity .35s}' +
      '#sc-carga-p.fuera{opacity:0;pointer-events:none}' +
      '#sc-carga-p svg{width:120px;height:120px;animation:scpsalta .8s ease-in-out infinite alternate}@keyframes scpsalta{to{transform:translateY(-12px)}}' +
      '#sc-carga-p .bar{width:min(70vw,320px);height:18px;border-radius:99px;border:3px solid #fff;overflow:hidden;background:rgba(255,255,255,.15)}' +
      '#sc-carga-p .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7CFF9C,#FFD84A)}' +
      '#sc-carga-p small{font:700 15px "Nunito",system-ui,sans-serif;opacity:.85}' +
      '@media(prefers-reduced-motion:reduce){#sc-carga-p svg{animation:none}}' +
      '';
    cargaEl = document.createElement('div');
    cargaEl.id = 'sc-carga-p'; cargaEl.setAttribute('role', 'status');
    cargaEl.innerHTML = SEMI + '<div>Cargando…</div><div class="bar"><i></i></div><small></small>';
    cargaEl.querySelector('small').textContent = titulo || '';
    root.appendChild(st); root.appendChild(cargaEl);
    var barra = cargaEl.querySelector('i'), ini = performance.now();
    (function paso(now){ var f = Math.min(1, (now - ini) / 1100); barra.style.width = Math.round(f * 100) + '%'; if (f < 1) requestAnimationFrame(paso); })(ini);
  }
  function quitarCarga(){
    if (!cargaEl) return;
    var falta = Math.max(0, 1150 - (Date.now() - t0)), el = cargaEl; cargaEl = null;
    setTimeout(function(){ el.classList.add('fuera'); setTimeout(function(){ if (el.parentNode) el.parentNode.removeChild(el); }, 450); }, falta);
  }
  window.JuegoComun = {
    cargando: function(t){ if (cargaEl){ var h = cargaEl.querySelector('small'); if (h && t) h.textContent = t; return; } t0 = Date.now(); crearCarga(t); },
    listo: quitarCarga
  };
  if (enPortada){ crearCarga(''); setTimeout(quitarCarga, 7000); }

  /* ---------- estrellas ---------- */
  function leer(){ var P = null; try { P = JSON.parse(localStorage.getItem(KEY)); } catch(e){} if (!P || typeof P !== 'object') P = {}; P.stars = +P.stars || 0; P.best = P.best || {}; P.plays = +P.plays || 0; P.cats = P.cats || {}; P.reto = P.reto || {}; P.favs = P.favs || []; return P; }
  function juegoActual(){
    var D = window.DATOS_MATE, gs = D && D.games || [], ruta = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    for (var i = 0; i < gs.length; i++) if (gs[i].url && gs[i].url.replace(/\/?$/, '/') === ruta) return gs[i];
    return null;
  }
  var CSS_TOAST = '#sc-estrellas{position:fixed;left:50%;top:70px;transform:translate(-50%,-30px);opacity:0;z-index:2147482000;display:flex;align-items:center;gap:12px;max-width:min(92vw,440px);background:#fff;color:#202D4A;border:2.5px solid #202D4A;border-radius:22px;padding:12px 18px;box-shadow:0 6px 0 rgba(32,45,74,.25);font:700 16px/1.3 Figtree,system-ui,sans-serif;transition:transform .4s cubic-bezier(.3,1.5,.5,1),opacity .3s;pointer-events:none}' +
      '#sc-estrellas.on{transform:translate(-50%,0);opacity:1}#sc-estrellas b{font-family:"Bricolage Grotesque",Figtree,system-ui,sans-serif}#sc-estrellas .st{font-size:26px;line-height:1;letter-spacing:2px}';
  function avisar(html){
    if (!document.getElementById('sc-estrellas-css')){ var st = document.createElement('style'); st.id = 'sc-estrellas-css'; st.textContent = CSS_TOAST; (document.head || root).appendChild(st); }
    var t = document.getElementById('sc-estrellas');
    if (!t){ t = document.createElement('div'); t.id = 'sc-estrellas'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html; void t.offsetWidth; t.classList.add('on');
    clearTimeout(avisar.h); avisar.h = setTimeout(function(){ t.classList.remove('on'); }, 4800);
  }
  function registrar(estrellas){
    var g = juegoActual(); if (!g || !estrellas) return;
    var P = leer(), antes = +P.best[g.id] || 0, gana = Math.max(0, estrellas - antes);
    P.best[g.id] = Math.max(antes, estrellas); P.stars += gana; P.plays++; if (g.cat) P.cats[g.cat] = 1;
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch(e){}
    var fila = ''; for (var i = 0; i < 3; i++) fila += i < P.best[g.id] ? '★' : '☆';
    avisar('<span class="st" style="color:#E8A800">' + fila + '</span><span>' + (gana ? '<b>¡+' + gana + (gana === 1 ? ' estrella!' : ' estrellas!') + '</b> Ya van ' + P.stars + ' en tu plantita.' : '<b>Tu mejor marca aquí es ' + P.best[g.id] + ' de 3.</b> ¡Sigue practicando!') + '</span>');
  }
  function sg(k){ try { return typeof S !== 'undefined' && S ? S[k] : undefined; } catch(e){ return undefined; } }
  function porErrores(e){ return e == null ? 2 : e === 0 ? 3 : e <= 2 ? 2 : 1; }
  function errores(textoA){
    var e = sg('errores'); if (typeof e === 'number') return e;
    e = sg('fallos'); if (typeof e === 'number') return e;
    var i = sg('intentos'), h = sg('hechas'); if (typeof i === 'number' && typeof h === 'number') return Math.max(0, i - h);
    var m = /(\d+)\s*de\s*(\d+)/.exec(String(textoA || '')); if (m) return Math.max(0, +m[2] - +m[1]);
    return null;
  }
  function enganchar(){
    if (typeof window.mostrarFin === 'function'){
      var o1 = window.mostrarFin;
      window.mostrarFin = function(tit, a, b, c, victoria){
        var r = o1.apply(this, arguments);
        try { if (victoria !== false) registrar(porErrores(errores(a))); } catch(e){}
        return r;
      };
    }
    if (typeof window.fin === 'function'){
      var o2 = window.fin;
      window.fin = function(){
        var r = o2.apply(this, arguments);
        try {
          var v = sg('vidas');
          if (typeof v === 'number' && v > 0){
            var tot = 3; try { if (typeof CFG !== 'undefined' && CFG.VIDAS) tot = CFG.VIDAS; } catch(e){}
            registrar(porErrores(Math.max(0, tot - v)));
          }
        } catch(e){}
        return r;
      };
    }
  }
  if (enJuego) window.addEventListener('load', enganchar);

  /* ---------- volver cierra la pestaña ---------- */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.volver'); if (!a) return;
    try { if (window.opener && !window.opener.closed && window.opener.location.origin === location.origin){ e.preventDefault(); window.opener.focus(); window.close(); } } catch(err){}
  });
})();
