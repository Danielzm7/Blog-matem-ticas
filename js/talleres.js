/* Talleres personalizados y códigos de acceso (etapa 4). Solo la docente; la seguridad real está en las reglas RLS (es_docente()). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var sb, T = [], I = [], C = [], A = [], N = {}, sel = null, verPap = false;
  var ESTADOS = [['borrador', 'Borrador'], ['publicado', 'Publicado'], ['privado', 'Privado'], ['oculto', 'Oculto']];
  var AL = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // sin 0/O/1/I/L para que no se confundan
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function aviso(t, ok){ var e = $('t-msg'); e.textContent = t || ''; e.hidden = !t; e.className = 'msg' + (ok ? ' ok' : ''); if (t && ok) setTimeout(function(){ if (e.textContent === t) e.hidden = true; }, 3000); }
  function codigoNuevo(){ var b = new Uint8Array(8), s = '', i; crypto.getRandomValues(b); for (i = 0; i < 8; i++) s += AL[b[i] % AL.length]; return s; }
  function cargar(){
    return Promise.all([sb.from('talleres').select('*').order('creado_en', {ascending: false}), sb.from('taller_items').select('*').order('orden'), sb.from('codigos').select('*').order('creado_en', {ascending: false}), sb.from('archivos').select('id,nombre,tipo,estado,eliminado_en').order('nombre')]).then(function(r){
      var er = r[0].error || r[1].error || r[2].error; if (er) { aviso('No se pudo leer (' + (er.message || '') + '). ¿Ya ejecutaste supabase/04_talleres.sql?'); return; }
      T = r[0].data; I = r[1].data; C = r[2].data; A = (r[3].data || []).filter(function(a){ return !a.eliminado_en; }); N = {}; A.forEach(function(a){ N[a.id] = a.nombre + (a.estado === 'publicado' ? '' : ' — ⚠ los estudiantes no lo verán: en la biblioteca cámbialo a «Solo en mis talleres» o «Todos»'); });
      dibujar();
    });
  }
  function porT(id){ return T.filter(function(t){ return t.id === id; })[0]; }
  function dibujar(){ if (sel && porT(sel)) detalle(); else { sel = null; lista(); } }
  function lista(){
    $('t-detalle').hidden = true; $('t-lista-w').hidden = false;
    var l = T.filter(function(t){ return !!t.eliminado_en === verPap; });
    $('t-pap').textContent = verPap ? '← Volver a mis talleres' : '🗑️ Papelera (' + T.filter(function(t){ return t.eliminado_en; }).length + ')';
    $('t-nuevo').hidden = verPap;
    $('t-lista').innerHTML = l.length ? l.map(function(t){
      var ni = I.filter(function(i){ return i.taller_id === t.id; }).length, nc = C.filter(function(c){ return c.taller_id === t.id; }).length;
      return '<article class="arch tcard" data-id="' + t.id + '"><div class="mini" aria-hidden="true">🧩</div><div class="arch-i"><b>' + esc(t.titulo) + '</b><small>' + (ESTADOS.filter(function(e){ return e[0] === t.estado; })[0] || ['', t.estado])[1] + ' · ' + ni + ' actividad(es) · ' + nc + ' código(s)</small>' +
        '<div class="acc">' + (verPap ? '<button type="button" class="link peq" data-a="restaurar">Restaurar</button><button type="button" class="link peq" data-a="borrar">Borrar para siempre</button>' : '<button type="button" class="link peq" data-a="abrir">Editar</button><button type="button" class="link peq" data-a="duplicar">Duplicar</button><button type="button" class="link peq" data-a="eliminar">Eliminar</button>') + '</div></div></article>';
    }).join('') : '<p class="sub vacio">' + (verPap ? 'La papelera está vacía.' : 'Aún no hay talleres. Crea el primero con «Nuevo taller».') + '</p>';
  }
  function detalle(){
    var t = porT(sel); $('t-lista-w').hidden = true; $('t-detalle').hidden = false;
    var its = I.filter(function(i){ return i.taller_id === sel; }).sort(function(a, b){ return a.orden - b.orden; });
    $('t-d-tit').value = t.titulo; $('t-d-des').value = t.descripcion;
    $('t-d-est').innerHTML = ESTADOS.map(function(e){ return '<option value="' + e[0] + '"' + (e[0] === t.estado ? ' selected' : '') + '>' + e[1] + '</option>'; }).join('');
    $('t-items').innerHTML = its.length ? its.map(function(i, k){
      var tx = i.tipo === 'archivo' ? '📎 ' + esc(N[i.archivo_id] || '(archivo no disponible)') : i.tipo === 'enlace' ? '🔗 ' + esc(i.contenido) : esc(i.contenido).slice(0, 140);
      return '<article class="item" data-i="' + i.id + '"><div><b>' + esc(i.titulo || (i.tipo === 'texto' ? 'Texto' : i.tipo === 'archivo' ? 'Archivo' : 'Enlace')) + '</b><small>' + tx + '</small></div><div class="acc">' +
        '<button type="button" class="link peq" data-a="subir"' + (k ? '' : ' disabled') + ' aria-label="Subir">↑</button><button type="button" class="link peq" data-a="bajar"' + (k < its.length - 1 ? '' : ' disabled') + ' aria-label="Bajar">↓</button>' +
        '<button type="button" class="link peq" data-a="quitar">Quitar</button></div></article>';
    }).join('') : '<p class="sub">Este taller aún no tiene actividades. Agrega texto, un archivo de tu biblioteca o un enlace.</p>';
    $('t-arch').innerHTML = '<option value="">Elegir archivo de la biblioteca…</option>' + A.map(function(a){ return '<option value="' + a.id + '">' + esc(a.nombre) + '</option>'; }).join('');
    var cs = C.filter(function(c){ return c.taller_id === sel; });
    $('t-cods').innerHTML = cs.length ? cs.map(function(c){
      var vencido = c.vence_en && new Date(c.vence_en) < new Date();
      return '<article class="item" data-c="' + c.id + '"><div><b class="mono cod">' + c.codigo + '</b><small>' + (c.activo ? (vencido ? 'Vencido' : 'Activo') : 'Desactivado') + (c.vence_en ? ' · vence ' + new Date(c.vence_en).toLocaleDateString('es-CO') : '') + (c.nota ? ' · ' + esc(c.nota) : '') + '</small></div><div class="acc">' +
        '<button type="button" class="link peq" data-a="copiar">Copiar</button><button type="button" class="link peq" data-a="alternar">' + (c.activo ? 'Desactivar' : 'Activar') + '</button><button type="button" class="link peq" data-a="borrar">Borrar</button></div></article>';
    }).join('') : '<p class="sub">Sin códigos. Crea uno para compartir este taller con tus estudiantes.</p>';
  }
  function ok(r, m){ if (r.error) { aviso('No se pudo guardar: ' + r.error.message); return false; } if (m) aviso(m, true); return true; }
  function enlazar(){
    $('t-volver').addEventListener('click', function(){ if (sel) { sel = null; dibujar(); } else $('t-salir').click(); });
    $('t-pap').addEventListener('click', function(){ verPap = !verPap; lista(); });
    $('t-nuevo').addEventListener('click', function(){
      var n = (window.prompt('Nombre del taller nuevo:') || '').trim(); if (!n) return;
      sb.from('talleres').insert({titulo: n.slice(0, 120)}).select().then(function(r){ if (!ok(r)) return; sel = r.data && r.data[0] ? r.data[0].id : null; cargar().then(function(){ aviso('Taller creado como borrador.', true); }); });
    });
    $('t-lista').addEventListener('click', function(e){
      var b = e.target.closest('[data-a]'), card = e.target.closest('.tcard'); if (!card) return; var id = card.getAttribute('data-id'), t = porT(id), a = b ? b.getAttribute('data-a') : 'abrir';
      if (a === 'abrir') { sel = id; detalle(); }
      else if (a === 'eliminar') { if (window.confirm('¿Mover «' + t.titulo + '» a la papelera? Sus códigos dejarán de funcionar mientras esté ahí.')) sb.from('talleres').update({eliminado_en: new Date().toISOString(), estado: 'oculto'}).eq('id', id).then(function(r){ if (ok(r, 'Enviado a la papelera.')) cargar(); }); }
      else if (a === 'restaurar') sb.from('talleres').update({eliminado_en: null}).eq('id', id).then(function(r){ if (ok(r, 'Taller restaurado (queda oculto: cambia su estado cuando quieras publicarlo).')) cargar(); });
      else if (a === 'borrar') { if (window.confirm('¿Borrar «' + t.titulo + '» y sus códigos para siempre?')) sb.from('talleres').delete().eq('id', id).then(function(r){ if (ok(r, 'Borrado.')) cargar(); }); }
      else if (a === 'duplicar') {
        sb.from('talleres').insert({titulo: ('Copia de ' + t.titulo).slice(0, 120), descripcion: t.descripcion}).select().then(function(r){
          if (!ok(r)) return; var nid = r.data[0].id, its = I.filter(function(i){ return i.taller_id === id; }).map(function(i){ return {taller_id: nid, orden: i.orden, tipo: i.tipo, titulo: i.titulo, contenido: i.contenido, archivo_id: i.archivo_id}; });
          return (its.length ? sb.from('taller_items').insert(its) : Promise.resolve({})).then(function(q){ if (ok(q, 'Taller duplicado (sin códigos, como borrador).')) cargar(); });
        });
      }
    });
    $('t-guardar').addEventListener('click', function(){
      var t = porT(sel), n = $('t-d-tit').value.trim(); if (!n) { aviso('El taller necesita un nombre.'); return; }
      var dat = {titulo: n.slice(0, 120), descripcion: $('t-d-des').value.slice(0, 1000), estado: $('t-d-est').value};
      var its = I.filter(function(i){ return i.taller_id === sel; }).sort(function(x, y){ return x.orden - y.orden; }).map(function(i){ return {tipo: i.tipo, titulo: i.titulo, contenido: i.contenido, archivo_id: i.archivo_id, orden: i.orden}; });
      sb.from('talleres').update(dat).eq('id', sel).then(function(r){ if (!ok(r)) return; return sb.from('versiones').insert({tipo: 'taller', ref: sel, datos: Object.assign({items: its}, dat), nota: 'Guardado'}).then(function(){ aviso('Cambios guardados (queda una versión para recuperar).', true); cargar(); }); });
    });
    $('t-add-texto').addEventListener('click', function(){ agregar('texto'); });
    $('t-add-arch').addEventListener('click', function(){ agregar('archivo'); });
    $('t-add-enl').addEventListener('click', function(){ agregar('enlace'); });
    function agregar(tipo){
      var tit = $('t-i-tit').value.trim().slice(0, 160), cont = '', arch = null;
      if (tipo === 'texto') { cont = $('t-i-txt').value.trim(); if (!cont) { aviso('Escribe el texto de la actividad.'); return; } }
      if (tipo === 'enlace') { cont = $('t-i-enl').value.trim(); if (!/^(\/[A-Za-z0-9\-_\/.?=&#%]*|https:\/\/[^\s]+)$/.test(cont)) { aviso('El enlace debe empezar por / (página del sitio) o https://'); return; } }
      if (tipo === 'archivo') { arch = $('t-arch').value; if (!arch) { aviso('Elige un archivo de la biblioteca.'); return; } }
      var orden = I.filter(function(i){ return i.taller_id === sel; }).reduce(function(m, i){ return Math.max(m, i.orden + 1); }, 0);
      sb.from('taller_items').insert({taller_id: sel, orden: orden, tipo: tipo, titulo: tit, contenido: cont, archivo_id: arch}).then(function(r){
        if (!ok(r, 'Actividad agregada.')) return; $('t-i-tit').value = ''; $('t-i-txt').value = ''; $('t-i-enl').value = ''; $('t-arch').value = ''; cargar();
      });
    }
    $('t-items').addEventListener('click', function(e){
      var b = e.target.closest('[data-a]'); if (!b) return; var id = b.closest('.item').getAttribute('data-i'), a = b.getAttribute('data-a');
      var its = I.filter(function(i){ return i.taller_id === sel; }).sort(function(x, y){ return x.orden - y.orden; }), k = its.map(function(i){ return i.id; }).indexOf(id);
      if (a === 'quitar') { if (window.confirm('¿Quitar esta actividad del taller?')) sb.from('taller_items').delete().eq('id', id).then(function(r){ if (ok(r, 'Actividad quitada.')) cargar(); }); return; }
      var j = a === 'subir' ? k - 1 : k + 1; if (j < 0 || j >= its.length) return;
      var x = its[k], y = its[j];
      Promise.all([sb.from('taller_items').update({orden: y.orden}).eq('id', x.id), sb.from('taller_items').update({orden: x.orden}).eq('id', y.id)]).then(function(r){ if (ok(r[0]) && ok(r[1])) cargar(); });
    });
    $('t-nuevo-cod').addEventListener('click', function(){
      var v = $('t-c-vence').value, nota = $('t-c-nota').value.trim().slice(0, 80), intentos = 0;
      function probar(){
        sb.from('codigos').insert({taller_id: sel, codigo: codigoNuevo(), vence_en: v ? new Date(v + 'T23:59:59').toISOString() : null, nota: nota}).then(function(r){
          if (r.error && /duplicate|unique/i.test(r.error.message) && ++intentos < 5) return probar();
          if (ok(r, 'Código creado.')) { $('t-c-vence').value = ''; $('t-c-nota').value = ''; cargar(); }
        });
      }
      probar();
    });
    $('t-cods').addEventListener('click', function(e){
      var b = e.target.closest('[data-a]'); if (!b) return; var id = b.closest('.item').getAttribute('data-c'), c = C.filter(function(x){ return x.id === id; })[0], a = b.getAttribute('data-a');
      if (a === 'copiar') { (navigator.clipboard ? navigator.clipboard.writeText(c.codigo) : Promise.reject()).then(function(){ aviso('Código copiado: ' + c.codigo, true); }, function(){ aviso('Cópialo a mano: ' + c.codigo); }); }
      else if (a === 'alternar') sb.from('codigos').update({activo: !c.activo}).eq('id', id).then(function(r){ if (ok(r, c.activo ? 'Código desactivado.' : 'Código activado.')) cargar(); });
      else if (a === 'borrar') { if (window.confirm('¿Borrar el código ' + c.codigo + '? Los estudiantes ya no podrán entrar con él.')) sb.from('codigos').delete().eq('id', id).then(function(r){ if (ok(r, 'Código borrado.')) cargar(); }); }
    });
  }
  var enlazado = false;
  window.Talleres = {abrir: function(cliente){ sb = cliente; if (!enlazado) { enlazar(); enlazado = true; } sel = null; verPap = false; aviso(''); return cargar(); }};
})();
