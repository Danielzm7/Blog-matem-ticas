/* Anuncios para estudiantes y planeador de clases (etapa 9). Solo docente (RLS). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); }, sb, AN = [], PL = [];
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function msg(t, ok){ var e = $('x-msg'); e.textContent = t || ''; e.hidden = !t; e.className = 'msg' + (ok ? ' ok' : ''); if (t && ok) setTimeout(function(){ if (e.textContent === t) e.hidden = true; }, 3000); }
  function fd(s){ return new Date(s).toLocaleDateString('es-CO'); }
  function cargar(){
    return Promise.all([sb.from('anuncios').select('*').order('creado_en', {ascending: false}), sb.from('plan').select('*').order('fecha')]).then(function(r){
      var er = r[0].error || r[1].error; if (er) { msg('No se pudo leer (' + er.message + '). ¿Ya ejecutaste supabase/09_extras.sql?'); return; }
      AN = r[0].data; PL = r[1].data; dibujar();
    });
  }
  function dibujar(){
    var ahora = Date.now();
    $('x-an').innerHTML = AN.filter(function(a){ return !a.eliminado_en; }).map(function(a){
      var vis = a.estado === 'publicado' && (!a.programado_en || new Date(a.programado_en) <= ahora) && (!a.vence_en || new Date(a.vence_en) > ahora);
      var est = a.estado === 'publicado' ? (vis ? 'Visible ahora' : (a.programado_en && new Date(a.programado_en) > ahora ? 'Programado para el ' + fd(a.programado_en) : 'Vencido')) : a.estado === 'oculto' ? 'Oculto' : 'Borrador';
      return '<div class="item" data-id="' + a.id + '"><div><b>' + esc(a.titulo) + '</b><small>' + est + ' · ' + esc(a.texto).slice(0, 90) + '</small></div><div class="acc"><button type="button" class="link peq" data-a="pub">' + (a.estado === 'publicado' ? 'Ocultar' : 'Publicar') + '</button><button type="button" class="link peq" data-a="del">Eliminar</button></div></div>';
    }).join('') || '<p class="sub">Aún no hay anuncios.</p>';
    var hoy = new Date().toISOString().slice(0, 10);
    $('x-pl').innerHTML = PL.map(function(p){
      return '<div class="item' + (p.hecho ? ' hecha' : '') + '" data-id="' + p.id + '"><div><b>' + (p.fecha === hoy ? '📍 Hoy · ' : '') + fd(p.fecha + 'T12:00:00') + ' — ' + esc(p.titulo) + '</b><small>' + esc(p.notas) + '</small></div><div class="acc"><button type="button" class="link peq" data-a="ok">' + (p.hecho ? 'Reabrir' : 'Hecho ✓') + '</button><button type="button" class="link peq" data-a="del">Quitar</button></div></div>'; }).join('') || '<p class="sub">Tu agenda está vacía.</p>';
  }
  function res(r, m){ if (r.error) { msg('No se pudo guardar: ' + r.error.message); return false; } if (m) msg(m, true); return true; }
  function enlazar(){
    $('x-an-add').addEventListener('click', function(){
      var t = $('x-an-t').value.trim(); if (!t) { msg('El anuncio necesita un título.'); return; }
      var pr = $('x-an-pr').value, ve = $('x-an-ve').value;
      sb.from('anuncios').insert({titulo: t.slice(0, 100), texto: $('x-an-x').value.trim().slice(0, 600), estado: 'borrador', programado_en: pr ? new Date(pr + 'T00:00:00').toISOString() : null, vence_en: ve ? new Date(ve + 'T23:59:59').toISOString() : null}).then(function(r){
        if (res(r, 'Anuncio creado como borrador. Pulsa «Publicar» para mostrarlo.')) { $('x-an-t').value = $('x-an-x').value = $('x-an-pr').value = $('x-an-ve').value = ''; cargar(); } });
    });
    $('x-an').addEventListener('click', function(e){
      var b = e.target.closest('[data-a]'); if (!b) return; var id = b.closest('.item').getAttribute('data-id'), a = AN.filter(function(x){ return x.id === id; })[0];
      if (b.getAttribute('data-a') === 'pub') sb.from('anuncios').update({estado: a.estado === 'publicado' ? 'oculto' : 'publicado'}).eq('id', id).then(function(r){ if (res(r, a.estado === 'publicado' ? 'Anuncio oculto.' : 'Anuncio publicado en «Mi taller».')) cargar(); });
      else if (window.confirm('¿Eliminar este anuncio?')) sb.from('anuncios').delete().eq('id', id).then(function(r){ if (res(r, 'Eliminado.')) cargar(); });
    });
    $('x-pl-add').addEventListener('click', function(){
      var f = $('x-pl-f').value, t = $('x-pl-t').value.trim(); if (!f || !t) { msg('Escribe la fecha y qué vas a hacer.'); return; }
      sb.from('plan').insert({fecha: f, titulo: t.slice(0, 120), notas: $('x-pl-n').value.trim().slice(0, 600)}).then(function(r){ if (res(r, 'Agregado a tu planeador.')) { $('x-pl-t').value = $('x-pl-n').value = ''; cargar(); } });
    });
    $('x-pl').addEventListener('click', function(e){
      var b = e.target.closest('[data-a]'); if (!b) return; var id = b.closest('.item').getAttribute('data-id'), p = PL.filter(function(x){ return x.id === id; })[0];
      if (b.getAttribute('data-a') === 'ok') sb.from('plan').update({hecho: !p.hecho}).eq('id', id).then(function(r){ if (res(r)) cargar(); });
      else if (window.confirm('¿Quitar esta tarea del planeador?')) sb.from('plan').delete().eq('id', id).then(function(r){ if (res(r)) cargar(); });
    });
  }
  var en = false;
  window.Extras = {abrir: function(c){ sb = c; if (!en) { enlazar(); en = true; } msg(''); return cargar(); }};
})();
