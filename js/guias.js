/* Portada · «Guías de trabajo»: muestra los archivos que la docente marcó como «Todos»
   dentro de la carpeta GUIAS DE TRABAJO de su biblioteca. Sin librerías: usa la API REST de Supabase. */
(function(){
  'use strict';
  var CARPETA = 'guias de trabajo';
  var cfg = window.SEMILLAS_SUPABASE, box = document.getElementById('gt-g');
  if (!box) return;
  function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function tam(b){ return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function sinTildes(t){ return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function titulo(n){ return String(n || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/\(\d+\)/g, '').replace(/[_\s]+/g, ' ').trim(); }
  function aviso(t){ box.textContent = ''; box.appendChild(el('p', 'gt-m', t)); }
  function h(){ return {apikey: cfg.clave, Authorization: 'Bearer ' + cfg.clave, 'Content-Type': 'application/json'}; }
  function icono(){
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('class', 'gt-i'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<g stroke="#202D4A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M14 6H40L52 18V58H14Z" fill="#fff"/><path d="M40 6V18H52" fill="#FFD66B"/><rect x="8" y="30" width="34" height="16" rx="4" fill="#FF827C"/><path d="M22 52H44" fill="none"/></g><text x="25" y="42" font-family="Arial,sans-serif" font-weight="900" font-size="10" fill="#fff" text-anchor="middle">PDF</text>';
    return s;
  }
  function abrir(ruta, btn){
    var w = window.open('', '_blank'), txt = btn.textContent;
    btn.disabled = true; btn.textContent = 'Abriendo…';
    fetch(cfg.url + '/storage/v1/object/sign/biblioteca/' + ruta.split('/').map(encodeURIComponent).join('/'),
      {method: 'POST', headers: h(), body: JSON.stringify({expiresIn: 600})})
      .then(function(r){ return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function(d){
        var u = d && (d.signedURL || d.signedUrl); if (!u) throw 0;
        u = cfg.url + '/storage/v1' + (u.charAt(0) === '/' ? '' : '/') + u;
        if (w) w.location.href = u; else location.href = u;
      })
      .catch(function(){ if (w) w.close(); alertar(); })
      .then(function(){ btn.disabled = false; btn.textContent = txt; });
  }
  function alertar(){
    var p = box.parentNode.querySelector('.gt-err'); if (!p) { p = el('p', 'gt-m gt-err'); box.parentNode.appendChild(p); }
    p.textContent = 'No se pudo abrir la guía. Intenta de nuevo en un momento.';
  }
  if (!cfg || !window.fetch) { aviso('No se pudieron cargar las guías.'); return; }
  fetch(cfg.url + '/rest/v1/rpc/materiales_publicos', {method: 'POST', headers: h(), body: '{}'})
    .then(function(r){ return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function(l){
      l = (l || []).filter(function(a){ return sinTildes(a.carpeta) === CARPETA; });
      if (!l.length) { aviso('Pronto habrá guías aquí.'); return; }
      box.textContent = '';
      l.forEach(function(a){
        var c = el('article', 'gt-c'), t = el('div');
        c.appendChild(icono());
        t.appendChild(el('b', '', titulo(a.nombre)));
        t.appendChild(el('small', '', (a.tipo === 'pdf' ? 'PDF · ' : '') + tam(a.tamano)));
        c.appendChild(t);
        var b = el('button', 'btn sm', 'Abrir guía'); b.type = 'button';
        b.setAttribute('aria-label', 'Abrir la guía ' + titulo(a.nombre));
        b.addEventListener('click', function(){ abrir(a.ruta, b); });
        c.appendChild(b); box.appendChild(c);
      });
    })
    .catch(function(){ aviso('No se pudieron cargar las guías. Intenta de nuevo en un momento.'); });
})();
