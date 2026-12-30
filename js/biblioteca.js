/* Biblioteca de archivos del panel docente (etapa 3).
   Los archivos viven en Supabase Storage (bucket privado «biblioteca»); los datos (nombre, carpeta, estado, papelera) en la tabla «archivos».
   Todo se valida en el servidor con es_docente(): estos botones son solo la interfaz. */
(function(){
  'use strict';
  var CUOTA = 1024 * 1024 * 1024;      // 1 GB (plan gratuito de Supabase)
  var MAX = 50 * 1024 * 1024;          // 50 MB por archivo
  function DIAS(){ return window.SC_DIAS || 30; }
  // «Dónde se ve»: una sola elección clara por archivo.
  var DONDE = [['nadie', '🔒 Solo yo (nadie más lo ve)'], ['talleres', '🧩 Solo en mis talleres (con código)'], ['todos', '🌎 Todos: página de materiales y talleres']];
  function dondeDe(a){ return a.estado === 'publicado' ? (a.publico ? 'todos' : 'talleres') : 'nadie'; }
  var TIPOS = {pdf: ['📕', 'PDF'], imagen: ['🖼️', 'Imagen'], video: ['🎬', 'Video'], documento: ['📝', 'Documento'], presentacion: ['📊', 'Presentación'], otro: ['📎', 'Archivo']};
  var sb, $ = function(id){ return document.getElementById(id); };
  var S = {archivos: [], carpetas: [], carpeta: 'todas', vista: 'archivos', tipo: '', q: '', urls: {}};
  function tipoDe(f){
    var n = f.name.toLowerCase(), m = f.type || '';
    if (m === 'application/pdf' || /\.pdf$/.test(n)) return 'pdf';
    if (/^image\//.test(m) || /\.(png|jpe?g|gif|webp|svg)$/.test(n)) return 'imagen';
    if (/^video\//.test(m) || /\.(mp4|webm|mov)$/.test(n)) return 'video';
    if (/\.(docx?|odt|txt)$/.test(n)) return 'documento';
    if (/\.(pptx?|odp)$/.test(n)) return 'presentacion';
    return 'otro';
  }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function tam(b){ return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function nombreSeguro(n){ return n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-80) || 'archivo'; }
  function uid(){ return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); }
  function aviso(t, bien){ var e = $('b-msg'); e.textContent = t || ''; e.hidden = !t; e.className = 'msg' + (bien ? ' ok' : ''); if (t && bien) setTimeout(function(){ if (e.textContent === t) e.hidden = true; }, 3500); }

  function cargar(){
    return Promise.all([sb.from('archivos').select('*').order('creado_en', {ascending: false}), sb.from('carpetas').select('*').order('nombre')]).then(function(r){
      if (r[0].error || r[1].error) { var er = r[0].error || r[1].error; aviso('No se pudo leer la biblioteca (' + (er.message || '') + '). ¿Ya ejecutaste supabase/03_biblioteca.sql?'); return; }
      S.archivos = r[0].data; S.carpetas = r[1].data; purgar(); dibujar();
    });
  }
  /* Borra definitivamente lo que lleva más de 30 días en la papelera. */
  function purgar(){
    var lim = Date.now() - DIAS() * 864e5, viejos = S.archivos.filter(function(a){ return a.eliminado_en && new Date(a.eliminado_en).getTime() < lim; });
    if (!viejos.length) return;
    sb.storage.from('biblioteca').remove(viejos.map(function(a){ return a.ruta; })).then(function(){
      return sb.from('archivos').delete().in('id', viejos.map(function(a){ return a.id; }));
    }).then(function(){ S.archivos = S.archivos.filter(function(a){ return viejos.indexOf(a) < 0; }); dibujar(); });
  }
  function visibles(){
    var papelera = S.vista === 'papelera', q = S.q.toLowerCase();
    return S.archivos.filter(function(a){
      if (!!a.eliminado_en !== papelera) return false;
      if (!papelera && S.carpeta !== 'todas' && (S.carpeta === 'sin' ? a.carpeta_id : a.carpeta_id !== S.carpeta)) return false;
      if (S.tipo && a.tipo !== S.tipo) return false;
      return !q || a.nombre.toLowerCase().indexOf(q) >= 0;
    });
  }
  function dibujar(){
    var usado = S.archivos.reduce(function(s, a){ return s + (a.tamano || 0); }, 0), pc = Math.min(100, usado / CUOTA * 100);
    $('b-cuota').innerHTML = '<div class="barra"><i style="width:' + pc.toFixed(1) + '%"></i></div><span>' + tam(usado) + ' de 1 GB usados</span>' + (pc > 85 ? ' <b class="alerta">Queda poco espacio</b>' : '');
    var cont = function(id){ return S.archivos.filter(function(a){ return !a.eliminado_en && (id === 'todas' || (id === 'sin' ? !a.carpeta_id : a.carpeta_id === id)); }).length; };
    var enPapelera = S.archivos.filter(function(a){ return a.eliminado_en; }).length;
    $('b-carpetas').innerHTML = [['todas', '📚 Todos los archivos'], ['sin', '📄 Sin carpeta']].concat(S.carpetas.map(function(c){ return [c.id, '📁 ' + esc(c.nombre)]; })).map(function(c){
      return '<button type="button" class="carp' + (S.vista === 'archivos' && S.carpeta === c[0] ? ' sel' : '') + '" data-c="' + c[0] + '">' + c[1] + ' <small>' + cont(c[0]) + '</small></button>';
    }).join('') + '<button type="button" class="carp' + (S.vista === 'papelera' ? ' sel' : '') + '" data-c="__papelera">🗑️ Papelera <small>' + enPapelera + '</small></button>';
    $('b-carpetas-acc').hidden = S.vista === 'papelera' || S.carpeta === 'todas' || S.carpeta === 'sin';
    $('b-sub').hidden = S.vista !== 'papelera'; 
    var l = visibles(), pap = S.vista === 'papelera';
    $('b-lista').innerHTML = l.length ? l.map(function(a){
      var t = TIPOS[a.tipo] || TIPOS.otro, mini = a.tipo === 'imagen' && S.urls[a.ruta] ? '<img src="' + esc(S.urls[a.ruta]) + '" alt="">' : '<span aria-hidden="true">' + t[0] + '</span>';
      var car = a.carpeta_id ? (S.carpetas.filter(function(c){ return c.id === a.carpeta_id; })[0] || {}).nombre : '';
      return '<article class="arch" data-id="' + a.id + '"><div class="mini">' + mini + '</div><div class="arch-i"><b title="' + esc(a.nombre) + '">' + esc(a.nombre) + '</b><small>' + t[1] + ' · ' + tam(a.tamano) + (car ? ' · ' + esc(car) : '') + '</small>' +
        (pap ? '<small>Se borra definitivamente el ' + new Date(new Date(a.eliminado_en).getTime() + DIAS() * 864e5).toLocaleDateString('es-CO') + '</small><div class="acc"><button type="button" class="link peq" data-a="restaurar">Restaurar</button><button type="button" class="link peq" data-a="borrar">Borrar para siempre</button></div>' :
        '<label class="est">¿Quién lo ve? <select data-a="donde" aria-label="¿Quién ve ' + esc(a.nombre) + '?">' + DONDE.map(function(e){ return '<option value="' + e[0] + '"' + (e[0] === dondeDe(a) ? ' selected' : '') + '>' + e[1] + '</option>'; }).join('') + '</select></label>' +
        '<div class="acc"><button type="button" class="link peq" data-a="abrir">Abrir</button><button type="button" class="link peq" data-a="renombrar">Renombrar</button><button type="button" class="link peq" data-a="mover">Mover</button><button type="button" class="link peq" data-a="eliminar">Eliminar</button></div>') +
        '</div></article>';
    }).join('') : '<p class="sub vacio">' + (pap ? 'La papelera está vacía.' : (S.archivos.some(function(a){ return !a.eliminado_en; }) ? 'No hay archivos con ese filtro.' : 'Aún no hay archivos. Sube el primero con «Subir archivos» o arrástralo aquí.')) + '</p>';
    cargarMiniaturas(l);
  }
  function cargarMiniaturas(l){
    var faltan = l.filter(function(a){ return a.tipo === 'imagen' && !S.urls[a.ruta]; }).slice(0, 40); if (!faltan.length) return;
    sb.storage.from('biblioteca').createSignedUrls(faltan.map(function(a){ return a.ruta; }), 600).then(function(r){
      if (r.error || !r.data) return; var hay = false;
      r.data.forEach(function(x){ if (x.signedUrl && x.path) { S.urls[x.path] = x.signedUrl; hay = true; } });
      if (hay) dibujar();
    });
  }
  function subir(files){
    var lista = Array.prototype.slice.call(files), ok = 0, mal = [];
    var usado = S.archivos.reduce(function(s, a){ return s + (a.tamano || 0); }, 0);
    $('b-sub').hidden = true;
    var p = Promise.resolve();
    lista.forEach(function(f){
      p = p.then(function(){
        if (f.size > MAX) { mal.push(f.name + ' (pesa más de 50 MB)'); return; }
        if (usado + f.size > CUOTA) { mal.push(f.name + ' (no hay espacio)'); return; }
        aviso('Subiendo ' + f.name + '…');
        var ruta = uid() + '-' + nombreSeguro(f.name);
        return sb.storage.from('biblioteca').upload(ruta, f, {contentType: f.type || 'application/octet-stream', upsert: false}).then(function(r){
          if (r.error) { mal.push(f.name + ' (' + r.error.message + ')'); return; }
          var fila = {nombre: f.name, ruta: ruta, tipo: tipoDe(f), mime: f.type || null, tamano: f.size, carpeta_id: (S.carpeta !== 'todas' && S.carpeta !== 'sin' && S.vista === 'archivos') ? S.carpeta : null, estado: 'borrador', publico: false};
          return sb.from('archivos').insert(fila).then(function(q){
            if (q.error) { mal.push(f.name + ' (' + q.error.message + ')'); sb.storage.from('biblioteca').remove([ruta]); return; }
            ok++; usado += f.size;
          });
        });
      });
    });
    return p.then(function(){ return cargar(); }).then(function(){
      aviso(mal.length ? 'No se subió: ' + mal.join('; ') + (ok ? '. Se subieron ' + ok + '.' : '') : 'Se subieron ' + ok + ' archivo(s) como «Solo yo». Elige abajo quién puede verlos.', !mal.length);
    });
  }
  function act(id, campos, ok){ return sb.from('archivos').update(campos).eq('id', id).then(function(r){ if (r.error) { aviso('No se pudo guardar: ' + r.error.message); return; } var a = S.archivos.filter(function(x){ return x.id === id; })[0]; Object.keys(campos).forEach(function(k){ a[k] = campos[k]; }); if (ok) aviso(ok, true); dibujar(); }); }
  function porId(id){ return S.archivos.filter(function(a){ return a.id === id; })[0]; }

  function enlazar(){
    $('b-subir').addEventListener('click', function(){ $('b-input').click(); });
    $('b-input').addEventListener('change', function(){ if (this.files.length) subir(this.files); this.value = ''; });
    var zona = $('v-biblio');
    zona.addEventListener('dragover', function(e){ e.preventDefault(); });
    zona.addEventListener('drop', function(e){ e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files.length) subir(e.dataTransfer.files); });
    $('b-buscar').addEventListener('input', function(){ S.q = this.value; dibujar(); });
    $('b-tipo').addEventListener('change', function(){ S.tipo = this.value; dibujar(); });
    $('b-nueva').addEventListener('click', function(){
      var n = (window.prompt('Nombre de la carpeta nueva:') || '').trim(); if (!n) return;
      sb.from('carpetas').insert({nombre: n.slice(0, 80)}).select().then(function(r){ if (r.error) { aviso('No se pudo crear: ' + r.error.message); return; } cargar().then(function(){ aviso('Carpeta creada.', true); }); });
    });
    $('b-carp-ren').addEventListener('click', function(){
      var c = S.carpetas.filter(function(x){ return x.id === S.carpeta; })[0]; if (!c) return;
      var n = (window.prompt('Nuevo nombre de la carpeta:', c.nombre) || '').trim(); if (!n) return;
      sb.from('carpetas').update({nombre: n.slice(0, 80)}).eq('id', c.id).then(function(r){ if (r.error) aviso('No se pudo renombrar.'); else cargar(); });
    });
    $('b-carp-del').addEventListener('click', function(){
      var c = S.carpetas.filter(function(x){ return x.id === S.carpeta; })[0]; if (!c) return;
      if (!window.confirm('¿Eliminar la carpeta «' + c.nombre + '»? Los archivos NO se borran: pasan a «Sin carpeta».')) return;
      sb.from('carpetas').delete().eq('id', c.id).then(function(r){ if (r.error) { aviso('No se pudo eliminar.'); return; } S.carpeta = 'todas'; cargar(); });
    });
    $('b-carpetas').addEventListener('click', function(e){
      var b = e.target.closest('[data-c]'); if (!b) return; var c = b.getAttribute('data-c');
      if (c === '__papelera') S.vista = 'papelera'; else { S.vista = 'archivos'; S.carpeta = c; }
      dibujar();
    });
    $('b-lista').addEventListener('change', function(e){
      var s = e.target.closest('select[data-a=donde]'); if (!s) return; var id = s.closest('.arch').getAttribute('data-id');
      act(id, s.value === 'nadie' ? {estado: 'borrador', publico: false} : {estado: 'publicado', publico: s.value === 'todos'}, s.value === 'nadie' ? 'Ahora solo tú lo ves.' : s.value === 'talleres' ? 'Disponible solo dentro de tus talleres.' : 'Ahora todos pueden verlo en la página de materiales.');
    });
    $('b-lista').addEventListener('click', function(e){
      var b = e.target.closest('button[data-a]'); if (!b) return; var id = b.closest('.arch').getAttribute('data-id'), a = porId(id), x = b.getAttribute('data-a');
      if (x === 'abrir') {
        var w = window.open('', '_blank');
        sb.storage.from('biblioteca').createSignedUrl(a.ruta, 300).then(function(r){ if (r.error || !r.data) { if (w) w.close(); aviso('No se pudo abrir el archivo.'); return; } if (w) w.location.href = r.data.signedUrl; else window.location.href = r.data.signedUrl; });
      } else if (x === 'renombrar') {
        var n = (window.prompt('Nuevo nombre:', a.nombre) || '').trim(); if (n) act(id, {nombre: n.slice(0, 160)}, 'Nombre guardado.');
      } else if (x === 'mover') {
        var op = S.carpetas.map(function(c, i){ return (i + 1) + ') ' + c.nombre; }).join('\n');
        var r = window.prompt('Mover a la carpeta (escribe el número; 0 = sin carpeta):\n' + op, '0'); if (r === null) return; var i = parseInt(r, 10);
        if (isNaN(i) || i < 0 || i > S.carpetas.length) { aviso('Número no válido.'); return; }
        act(id, {carpeta_id: i ? S.carpetas[i - 1].id : null}, 'Archivo movido.');
      } else if (x === 'eliminar') {
        if (window.confirm('¿Mover «' + a.nombre + '» a la papelera? Podrás restaurarlo durante ' + DIAS() + ' días.')) act(id, {eliminado_en: new Date().toISOString()}, 'Enviado a la papelera.');
      } else if (x === 'restaurar') { act(id, {eliminado_en: null}, 'Archivo restaurado.'); }
      else if (x === 'borrar') {
        if (!window.confirm('¿Borrar «' + a.nombre + '» para siempre? No se puede deshacer.')) return;
        sb.storage.from('biblioteca').remove([a.ruta]).then(function(r){
          if (r.error) { aviso('No se pudo borrar el archivo.'); return; }
          return sb.from('archivos').delete().eq('id', id).then(function(q){ if (q.error) { aviso('No se pudo borrar.'); return; } S.archivos = S.archivos.filter(function(y){ return y.id !== id; }); aviso('Borrado definitivamente.', true); dibujar(); });
        });
      }
    });
  }
  var enlazado = false;
  window.Biblioteca = {
    abrir: function(cliente, tipo){
      sb = cliente; if (!enlazado) { enlazar(); enlazado = true; }
      S.vista = 'archivos'; S.carpeta = 'todas'; S.tipo = tipo || ''; S.q = ''; $('b-buscar').value = ''; $('b-tipo').value = S.tipo; aviso('');
      return cargar();
    }
  };
})();
