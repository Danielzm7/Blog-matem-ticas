/* Borradores, historial de versiones, papelera y recuperación (etapa 8). Solo docente (RLS). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); }, sb, irEditor, V = [], T = [], BOR = [], ARCH = [];
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function msg(t, ok){ var e = $('v-msg'); e.textContent = t || ''; e.hidden = !t; e.className = 'msg' + (ok ? ' ok' : ''); if (t && ok) setTimeout(function(){ if (e.textContent === t) e.hidden = true; }, 3500); }
  function fecha(s){ return new Date(s).toLocaleString('es-CO', {dateStyle: 'medium', timeStyle: 'short'}); }
  function dias(){ return parseInt($('v-dias').value, 10) || 30; }
  function cargar(){
    return Promise.all([sb.from('versiones').select('*').order('creado_en', {ascending: false}), sb.from('talleres').select('id,titulo,eliminado_en'), sb.from('contenido_bor').select('clave,valor,visible,actualizado_en'), sb.from('archivos').select('id,nombre,ruta,tamano,eliminado_en'), sb.from('ajustes').select('*')]).then(function(r){
      var er = r.map(function(x){ return x.error; }).filter(Boolean)[0]; if (er) { msg('No se pudo leer (' + er.message + '). ¿Ya ejecutaste supabase/08_versiones.sql?'); return; }
      V = r[0].data; T = r[1].data; BOR = r[2].data; ARCH = r[3].data;
      var d = (r[4].data.filter(function(x){ return x.clave === 'dias_papelera'; })[0] || {}).valor || '30'; $('v-dias').value = ['7', '15', '30', '60', '90'].indexOf(d) >= 0 ? d : '30';
      purgar(); dibujar();
    });
  }
  function purgar(){
    var lim = Date.now() - dias() * 864e5;
    var ta = T.filter(function(t){ return t.eliminado_en && new Date(t.eliminado_en).getTime() < lim; }), ar = ARCH.filter(function(a){ return a.eliminado_en && new Date(a.eliminado_en).getTime() < lim; });
    if (ta.length) sb.from('talleres').delete().in('id', ta.map(function(t){ return t.id; })).then(function(){ T = T.filter(function(t){ return ta.indexOf(t) < 0; }); dibujar(); });
    if (ar.length) sb.storage.from('biblioteca').remove(ar.map(function(a){ return a.ruta; })).then(function(){ return sb.from('archivos').delete().in('id', ar.map(function(a){ return a.id; })); }).then(function(){ ARCH = ARCH.filter(function(a){ return ar.indexOf(a) < 0; }); dibujar(); });
  }
  function restoDias(f){ return Math.max(0, Math.ceil((new Date(f).getTime() + dias() * 864e5 - Date.now()) / 864e5)); }
  function dibujar(){
    $('v-bor').innerHTML = BOR.length ? BOR.map(function(b){ return '<div class="item"><div><b>' + esc(b.clave) + '</b><small>' + esc((b.valor || '').slice(0, 100)) + ' · ' + fecha(b.actualizado_en) + '</small></div></div>'; }).join('') + '<button class="btn peq pub" type="button" id="v-ir">Abrir el editor para publicarlos o descartarlos</button>' : '<p class="sub">No hay borradores pendientes.</p>';
    var ir = $('v-ir'); if (ir) ir.addEventListener('click', function(){ irEditor('todo'); });
    var cl = {}; V.filter(function(v){ return v.tipo === 'contenido'; }).forEach(function(v){ cl[v.ref] = (cl[v.ref] || 0) + 1; });
    $('v-clave').innerHTML = Object.keys(cl).length ? Object.keys(cl).sort().map(function(k){ return '<option value="' + esc(k) + '">' + esc(k) + ' (' + cl[k] + ')</option>'; }).join('') : '<option value="">Aún no hay versiones publicadas</option>';
    $('v-tsel').innerHTML = T.filter(function(t){ return !t.eliminado_en; }).map(function(t){ return '<option value="' + t.id + '">' + esc(t.titulo) + '</option>'; }).join('') || '<option value="">Aún no hay talleres</option>';
    listaC(); listaT();
    var pt = T.filter(function(t){ return t.eliminado_en; }), pa = ARCH.filter(function(a){ return a.eliminado_en; });
    $('v-pap').innerHTML = (pt.length || pa.length) ? pt.map(function(t){ return fila('t', t.id, '🧩 ' + t.titulo, 'Taller', t.eliminado_en); }).join('') + pa.map(function(a){ return fila('a', a.id, '📎 ' + a.nombre, 'Archivo', a.eliminado_en); }).join('') : '<p class="sub">La papelera está vacía.</p>';
  }
  function fila(k, id, nombre, tipo, f){ return '<div class="item" data-k="' + k + '" data-id="' + id + '"><div><b>' + esc(nombre) + '</b><small>' + tipo + ' · se borra en ' + restoDias(f) + ' día(s)</small></div><div class="acc"><button type="button" class="link peq" data-a="rest">Restaurar</button><button type="button" class="link peq" data-a="del">Borrar para siempre</button></div></div>'; }
  function listaC(){
    var k = $('v-clave').value, l = V.filter(function(v){ return v.tipo === 'contenido' && v.ref === k; });
    $('v-hc').innerHTML = l.length ? l.map(function(v){ return '<div class="item" data-v="' + v.id + '"><div><b>' + fecha(v.creado_en) + '</b><small>' + esc((v.datos.valor || '').slice(0, 140)) + (v.datos.visible === false ? ' · (oculto)' : '') + '</small></div><div class="acc"><button type="button" class="link peq" data-a="rc">Restaurar como borrador</button></div></div>'; }).join('') : '';
  }
  function listaT(){
    var k = $('v-tsel').value, l = V.filter(function(v){ return v.tipo === 'taller' && v.ref === k; });
    $('v-ht').innerHTML = l.length ? l.map(function(v){ return '<div class="item" data-v="' + v.id + '"><div><b>' + fecha(v.creado_en) + '</b><small>' + esc(v.datos.titulo) + ' · ' + (v.datos.items || []).length + ' actividad(es) · ' + esc(v.datos.estado) + '</small></div><div class="acc"><button type="button" class="link peq" data-a="rt">Restaurar esta versión</button></div></div>'; }).join('') : '<p class="sub">Este taller aún no tiene versiones: se crea una cada vez que pulsas «Guardar cambios».</p>';
  }
  function ver(id){ return V.filter(function(v){ return v.id === id; })[0]; }
  function enlazar(){
    $('v-clave').addEventListener('change', listaC); $('v-tsel').addEventListener('change', listaT);
    $('v-dias').addEventListener('change', function(){ window.SC_DIAS = dias(); sb.from('ajustes').upsert({clave: 'dias_papelera', valor: String(dias())}).then(function(r){ if (r.error) msg('No se pudo guardar el ajuste.'); else { msg('Ahora la papelera guarda ' + dias() + ' días.', true); dibujar(); } }); });
    $('v-hc').addEventListener('click', function(e){
      var b = e.target.closest('[data-a=rc]'); if (!b) return; var v = ver(b.closest('.item').getAttribute('data-v'));
      sb.from('contenido_bor').upsert({clave: v.ref, valor: v.datos.valor, visible: v.datos.visible !== false, actualizado_en: new Date().toISOString()}).then(function(r){ if (r.error) { msg('No se pudo restaurar: ' + r.error.message); return; } msg('Listo: quedó como borrador. Ábrelo en «Gestión de contenidos» y publícalo si te gusta.', true); cargar(); });
    });
    $('v-ht').addEventListener('click', function(e){
      var b = e.target.closest('[data-a=rt]'); if (!b) return; var v = ver(b.closest('.item').getAttribute('data-v')), id = v.ref;
      if (!window.confirm('¿Restaurar este taller a la versión del ' + fecha(v.creado_en) + '? Se reemplazan su título, descripción, estado y actividades (los códigos no cambian).')) return;
      sb.from('talleres').update({titulo: v.datos.titulo, descripcion: v.datos.descripcion, estado: v.datos.estado}).eq('id', id).then(function(r){
        if (r.error) { msg('No se pudo restaurar.'); return; }
        return sb.from('taller_items').delete().eq('taller_id', id).then(function(q){
          if (q.error) { msg('No se pudo restaurar las actividades.'); return; }
          var its = (v.datos.items || []).map(function(i){ return {taller_id: id, orden: i.orden, tipo: i.tipo, titulo: i.titulo, contenido: i.contenido, archivo_id: i.archivo_id}; });
          return (its.length ? sb.from('taller_items').insert(its) : Promise.resolve({})).then(function(w){ if (w.error) { msg('Se restauró el taller, pero no todas las actividades.'); return; } msg('Taller restaurado.', true); cargar(); });
        });
      });
    });
    $('v-pap').addEventListener('click', function(e){
      var b = e.target.closest('[data-a]'); if (!b) return; var f = b.closest('.item'), k = f.getAttribute('data-k'), id = f.getAttribute('data-id'), a = b.getAttribute('data-a');
      var tabla = k === 't' ? 'talleres' : 'archivos';
      if (a === 'rest') sb.from(tabla).update(k === 't' ? {eliminado_en: null} : {eliminado_en: null}).eq('id', id).then(function(r){ if (r.error) msg('No se pudo restaurar.'); else { msg(k === 't' ? 'Taller restaurado (queda oculto hasta que lo publiques).' : 'Archivo restaurado.', true); cargar(); } });
      else if (a === 'del' && window.confirm('¿Borrar para siempre? No se puede deshacer.')) {
        var ar = ARCH.filter(function(x){ return x.id === id; })[0];
        (k === 'a' && ar ? sb.storage.from('biblioteca').remove([ar.ruta]) : Promise.resolve({})).then(function(){ return sb.from(tabla).delete().eq('id', id); }).then(function(r){ if (r.error) msg('No se pudo borrar.'); else { msg('Borrado definitivamente.', true); cargar(); } });
      }
    });
  }
  var en = false;
  window.Versiones = {abrir: function(c, ir){ sb = c; irEditor = ir; if (!en) { enlazar(); en = true; } msg(''); return cargar(); }};
})();
