/* Contenido editable del sitio (etapa 2).
   Los textos de la página siguen escritos en el HTML. Si la docente publicó un cambio, se aplica encima.
   Si no hay conexión o falla algo, se queda el texto original: nunca se rompe la página.
   Con ?vista=previa dentro del panel docente (mismo dominio), también muestra los borradores que envía el panel. */
(function(){
  'use strict';
  var cfg = window.SEMILLAS_SUPABASE;
  var previa = /[?&]vista=previa\b/.test(location.search) && window.parent !== window;
  var pub = {}, bor = {};
  function els(){ return document.querySelectorAll('[data-ed]'); }
  function aplicar(){
    var l = els(), i, e, k, o;
    for (i = 0; i < l.length; i++){
      e = l[i]; k = e.getAttribute('data-ed');
      if (e.dataset.edOrig === undefined) e.dataset.edOrig = e.textContent;
      o = (previa && bor[k]) || pub[k];
      if (o){
        var t = (o.valor == null || o.valor === '') ? e.dataset.edOrig : o.valor;
        if (e.textContent !== t) e.textContent = t;
        if (o.visible === false) { if (previa) { e.style.opacity = '.35'; e.title = 'Oculto en el sitio público'; } else { e.style.display = 'none'; } }
        else { e.style.opacity = ''; if (!previa) e.style.display = ''; }
      } else if (e.textContent !== e.dataset.edOrig) { e.textContent = e.dataset.edOrig; e.style.opacity = ''; }
    }
  }
  function lista(){
    var l = els(), out = [], i, e;
    for (i = 0; i < l.length; i++){ e = l[i]; if (e.dataset.edOrig === undefined) e.dataset.edOrig = e.textContent;
      out.push({clave: e.getAttribute('data-ed'), grupo: e.getAttribute('data-ed-g') || 'Otros', etiqueta: e.getAttribute('data-ed-l') || e.getAttribute('data-ed'), original: e.dataset.edOrig}); }
    return out;
  }
  function traer(){
    if (!cfg || !window.fetch) return;
    fetch(cfg.url + '/rest/v1/contenido_pub?select=clave,valor,visible', {headers: {apikey: cfg.clave}})
      .then(function(r){ return r.ok ? r.json() : []; })
      .then(function(rows){ rows.forEach(function(r){ pub[r.clave] = r; }); aplicar(); if (previa) avisar(); })
      .catch(function(){});
  }
  function avisar(){ window.parent.postMessage({tipo: 'ed-lista', campos: lista(), pub: pub}, location.origin); }
  if (previa) window.addEventListener('message', function(ev){
    if (ev.origin !== location.origin || !ev.data) return;
    if (ev.data.tipo === 'ed-borradores'){ bor = ev.data.bor || {}; if (ev.data.pub) pub = ev.data.pub; aplicar(); }
    if (ev.data.tipo === 'ed-ir'){ var e = document.querySelector('[data-ed="' + String(ev.data.clave).replace(/"/g, '') + '"]'); if (e) e.scrollIntoView({behavior: 'smooth', block: 'center'}); }
  });
  function iniciar(){
    var l = els(), i; for (i = 0; i < l.length; i++) l[i].dataset.edOrig = l[i].textContent;
    traer(); if (previa) avisar();
    // El inicio dibuja los precios con JavaScript: se vuelve a aplicar por unos segundos.
    if (window.MutationObserver){ var mo = new MutationObserver(function(){ aplicar(); }); mo.observe(document.body, {childList: true, subtree: true}); setTimeout(function(){ mo.disconnect(); }, 4000); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
