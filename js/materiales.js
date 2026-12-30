/* Página pública de materiales: lista lo que la docente marcó como «Todos» en su biblioteca. */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); }, cfg = window.SEMILLAS_SUPABASE, sb;
  var ICO = {pdf: '📕', imagen: '🖼️', video: '🎬', documento: '📝', presentacion: '📊', otro: '📎'};
  function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function tam(b){ return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function msg(t){ $('msg').textContent = t || ''; $('msg').hidden = !t; }
  function abrir(ruta){
    var w = window.open('', '_blank');
    sb.storage.from('biblioteca').createSignedUrl(ruta, 600).then(function(r){
      if (r.error || !r.data) { if (w) w.close(); msg('No se pudo abrir el archivo. Intenta de nuevo.'); return; }
      if (w) w.location.href = r.data.signedUrl; else location.href = r.data.signedUrl;
    });
  }
  if (!window.supabase || !cfg) { $('lista').textContent = ''; msg('No se pudo cargar. Revisa tu conexión.'); return; }
  sb = window.supabase.createClient(cfg.url, cfg.clave, {auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false}});
  sb.rpc('materiales_publicos').then(function(r){
    var box = $('lista'); box.textContent = '';
    if (r.error) { msg('No se pudieron cargar los materiales. Intenta de nuevo en un momento.'); return; }
    var l = r.data || []; if (!l.length) { box.appendChild(el('p', 'sub', 'Pronto habrá materiales aquí.')); return; }
    var g = {}, orden = [];
    l.forEach(function(a){ var k = a.carpeta || 'Otros materiales'; if (!g[k]) { g[k] = []; orden.push(k); } g[k].push(a); });
    orden.forEach(function(k){
      var s = el('section', 'grupo'); s.appendChild(el('h2', '', k));
      g[k].forEach(function(a){
        var f = el('article', 'mat'); f.appendChild(el('span', 'ic', ICO[a.tipo] || ICO.otro)); f.lastChild.setAttribute('aria-hidden', 'true');
        var t = el('div', 'tx'); t.appendChild(el('b', '', a.nombre)); t.appendChild(el('small', '', tam(a.tamano))); f.appendChild(t);
        var b = el('button', '', 'Abrir'); b.type = 'button'; b.setAttribute('aria-label', 'Abrir ' + a.nombre); b.addEventListener('click', function(){ abrir(a.ruta); }); f.appendChild(b);
        s.appendChild(f);
      });
      box.appendChild(s);
    });
  }, function(){ $('lista').textContent = ''; msg('No pudimos conectar. Revisa tu internet.'); });
})();
