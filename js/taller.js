/* Entrada de estudiantes con código (etapa 5). Sin cuenta ni datos personales: solo se envía el código a una función de la base de datos. */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); }, cfg = window.SEMILLAS_SUPABASE, sb;
  function msg(t){ $('msg').textContent = t || ''; $('msg').hidden = !t; }
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function seguro(u){ return /^(\/(?!\/)[A-Za-z0-9\-_\/.?=&#%]*|https:\/\/[^\s]+)$/.test(u); }
  function abrir(ruta, ventana){
    sb.storage.from('biblioteca').createSignedUrl(ruta, 600).then(function(r){
      if (r.error || !r.data) { if (ventana) ventana.close(); msg('No se pudo abrir el archivo. Pide ayuda a tu docente.'); return; }
      if (ventana) ventana.location.href = r.data.signedUrl; else location.href = r.data.signedUrl;
    });
  }
  var CODIGO = '', APODO = '', HECHOS = {}, RETRO = null;
  function marcar(id, hecho, btn, d){
    btn.disabled = true;
    sb.rpc('marcar_avance', {p_codigo: CODIGO, p_apodo: APODO, p_item: id, p_hecho: hecho}).then(function(r){
      btn.disabled = false; if (r.error || !r.data || !r.data.ok) { msg('No se pudo guardar. Intenta de nuevo.'); return; }
      HECHOS[id] = hecho; pintar(btn, d, hecho);
    }, function(){ btn.disabled = false; msg('No se pudo guardar. Revisa tu internet.'); });
  }
  function pintar(btn, d, hecho){ btn.textContent = hecho ? '✓ Hecho (toca para deshacer)' : 'Marcar como hecho'; btn.setAttribute('aria-pressed', hecho ? 'true' : 'false'); d.classList.toggle('ok', hecho); }
  function mostrar(t){
    $('entrada').hidden = true; $('taller').hidden = false; msg('');
    $('t-who').textContent = APODO ? 'Hola, ' + APODO + '. Lo que marques queda guardado.' : 'Entraste sin apodo: lo que marques aquí no se guardará para la próxima vez.'; 
    $('t-tit').textContent = t.titulo; $('t-des').textContent = t.descripcion || ''; $('t-des').hidden = !t.descripcion;
    var rb = $('t-retro'); rb.textContent = ''; rb.hidden = !RETRO;
    if (RETRO) { rb.appendChild(el('b', '', 'Mensaje de tu docente' + (RETRO.nota ? ' · Nota: ' + RETRO.nota : ''))); if (RETRO.comentario) rb.appendChild(el('p', '', RETRO.comentario)); }
    var cont = $('t-items'); cont.textContent = '';
    (t.items || []).forEach(function(i){
      var d = el('article', 'it');
      if (i.titulo) d.appendChild(el('h2', '', i.titulo));
      if (i.tipo === 'texto') d.appendChild(el('p', '', i.contenido));
      else if (i.tipo === 'enlace') {
        if (seguro(i.contenido)) { var a = el('a', 'ab', 'Abrir'); a.href = i.contenido; if (/^https:/.test(i.contenido)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } d.appendChild(a); }
      } else if (i.tipo === 'archivo') {
        if (!i.archivo) d.appendChild(el('p', 'nd', 'Este archivo todavía no está disponible.'));
        else {
          d.appendChild(el('p', '', i.archivo.nombre));
          var b = el('button', 'ab', i.archivo.tipo === 'imagen' ? 'Ver imagen' : 'Abrir archivo'); b.type = 'button';
          b.addEventListener('click', function(){ var w = window.open('', '_blank'); abrir(i.archivo.ruta, w); });
          d.appendChild(b);
        }
      }
      var bh = el('button', 'hecho', ''); bh.type = 'button'; d.appendChild(bh); pintar(bh, d, !!HECHOS[i.id]);
      bh.addEventListener('click', function(){ marcar(i.id, !HECHOS[i.id], bh, d); });
      cont.appendChild(d);
    });
    if (!(t.items || []).length) cont.appendChild(el('p', 'sub', 'Este taller aún no tiene actividades.'));
    window.scrollTo(0, 0);
  }
  function entrar(codigo){
    APODO = $('apo').value.replace(/[<>"&]/g, '').trim().slice(0, 20);
    var c = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 8) { msg('El código tiene 8 letras y números. Revísalo.'); return; }
    msg(''); $('go').disabled = true;
    sb.rpc('taller_por_codigo', {p_codigo: c}).then(function(r){
      $('go').disabled = false;
      if (r.error) { msg('No pudimos conectar. Intenta de nuevo en un momento.'); return; }
      var d = r.data;
      if (!d || d.error === 'codigo') { msg('Ese código no funciona. Revisa que esté bien escrito o pídele otro a tu docente.'); return; }
      if (d.error === 'espera') { msg('Hay muchos intentos. Espera un minuto y vuelve a probar.'); return; }
      try { sessionStorage.setItem('sc_taller_codigo', c); sessionStorage.setItem('sc_taller_apodo', APODO); } catch (_) {}
      CODIGO = c; HECHOS = {};
      sb.rpc('avances_de', {p_codigo: c, p_apodo: APODO}).then(function(q){ (q.data || []).forEach(function(x){ HECHOS[x] = true; }); return sb.rpc('retro_de', {p_codigo: c, p_apodo: APODO}); }).then(function(q){ RETRO = q && q.data; mostrar(d); }, function(){ mostrar(d); });
    }, function(){ $('go').disabled = false; msg('No pudimos conectar. Revisa tu internet.'); });
  }
  if (!window.supabase || !cfg) { msg('No se pudo cargar. Revisa tu conexión.'); return; }
  sb = window.supabase.createClient(cfg.url, cfg.clave, {auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false}});
  sb.rpc('anuncios_publicos').then(function(r){
    var l = r && r.data; if (!l || !l.length) return; var box = $('avisos'); box.hidden = false; box.textContent = '';
    l.slice(0, 5).forEach(function(a){ var d = el('div', 'aviso'); d.appendChild(el('b', '', a.titulo)); if (a.texto) d.appendChild(el('p', '', a.texto)); box.appendChild(d); });
  }, function(){});
  $('f').addEventListener('submit', function(e){ e.preventDefault(); entrar($('cod').value); });
  $('otro').addEventListener('click', function(){ try { sessionStorage.removeItem('sc_taller_codigo'); } catch (_) {} $('taller').hidden = true; $('entrada').hidden = false; $('cod').value = ''; $('cod').focus(); });
  try { $('apo').value = sessionStorage.getItem('sc_taller_apodo') || ''; } catch (_) {}
  var q = (location.search.match(/[?&]c=([A-Za-z0-9]+)/) || [])[1], g = ''; try { g = sessionStorage.getItem('sc_taller_codigo') || ''; } catch (_) {}
  if (q) { $('cod').value = q; history.replaceState(null, '', '/taller/'); entrar(q); } else if (g) { $('cod').value = g; entrar(g); }
})();
