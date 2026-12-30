/* Administración de autores (solo administrador; las reglas RLS lo exigen en el servidor). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); }, sb, yo;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function msg(t, ok){ var e = $('a-msg'); e.textContent = t || ''; e.hidden = !t; e.className = 'msg' + (ok ? ' ok' : ''); if (t && ok) setTimeout(function(){ if (e.textContent === t) e.hidden = true; }, 3000); }
  function cargar(){
    return Promise.all([sb.from('solicitudes_docente').select('*').order('creado_en', {ascending: false}), sb.from('docentes').select('user_id,email,admin,creado_en')]).then(function(r){
      var er = r[0].error || r[1].error; if (er) { msg('No se pudo leer: ' + er.message); return; }
      var pend = r[0].data.filter(function(s){ return s.estado === 'pendiente'; });
      $('a-sol').innerHTML = pend.length ? pend.map(function(s){
        return '<div class="item" data-u="' + s.user_id + '"><div><b>' + esc(s.nombre || s.email) + '</b><small>' + esc(s.email) + (s.mensaje ? ' · ' + esc(s.mensaje) : '') + '</small></div><div class="acc"><button type="button" class="link peq" data-a="ok">Aprobar</button><button type="button" class="link peq" data-a="no">Rechazar</button></div></div>'; }).join('') : '<p class="sub">No hay solicitudes pendientes.</p>';
      $('a-aut').innerHTML = r[1].data.map(function(d){
        var yoMismo = yo && d.user_id === yo.id;
        return '<div class="item" data-u="' + d.user_id + '"><div><b>' + esc(d.email || '(sin correo)') + '</b><small>' + (d.admin ? 'Administrador' : 'Autor/a') + (yoMismo ? ' · tú' : '') + '</small></div><div class="acc">' + (yoMismo ? '' : '<button type="button" class="link peq" data-a="quitar">Quitar acceso</button>') + '</div></div>'; }).join('');
    });
  }
  function enlazar(){
    $('a-sol').addEventListener('click', function(e){
      var b = e.target.closest('[data-a]'); if (!b) return; var id = b.closest('.item').getAttribute('data-u');
      sb.from('solicitudes_docente').select('*').eq('user_id', id).then(function(r){
        var s = r.data && r.data[0]; if (!s) return;
        if (b.getAttribute('data-a') === 'ok') {
          if (!window.confirm('¿Dar acceso de autor/a a ' + s.email + '? Podrá editar el sitio, talleres, archivos y estudiantes.')) return;
          sb.from('docentes').upsert({user_id: id, email: s.email, admin: false}).then(function(q){
            if (q.error) { msg('No se pudo aprobar: ' + q.error.message); return; }
            return sb.from('solicitudes_docente').update({estado: 'aprobada'}).eq('user_id', id).then(function(){ msg('Acceso aprobado para ' + s.email + '.', true); cargar(); });
          });
        } else sb.from('solicitudes_docente').update({estado: 'rechazada'}).eq('user_id', id).then(function(q){ if (q.error) msg('No se pudo rechazar.'); else { msg('Solicitud rechazada.', true); cargar(); } });
      });
    });
    $('a-aut').addEventListener('click', function(e){
      var b = e.target.closest('[data-a=quitar]'); if (!b) return; var id = b.closest('.item').getAttribute('data-u');
      if (!window.confirm('¿Quitar el acceso a esta cuenta? Ya no podrá entrar al panel.')) return;
      sb.from('docentes').delete().eq('user_id', id).then(function(q){ if (q.error) msg('No se pudo quitar: ' + q.error.message); else { msg('Acceso retirado.', true); cargar(); } });
    });
  }
  var en = false;
  window.Admin = {abrir: function(c, u){ sb = c; yo = u; if (!en) { enlazar(); en = true; } msg(''); return cargar(); }};
})();
