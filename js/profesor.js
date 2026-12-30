/* Acceso privado del profesor (etapa 1).
   La pantalla del panel solo se muestra si el SERVIDOR confirma la sesión y que el usuario es docente (función es_docente en la base de datos).
   Ocultar botones no es seguridad: cada tabla futura tendrá reglas RLS que exigen es_docente(). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var cfg = window.SEMILLAS_SUPABASE, sb;
  var VISTAS = ['v-login', 'v-nueva', 'v-panel', 'v-editor', 'v-biblio', 'v-talleres', 'v-progreso', 'v-grupos', 'v-versiones', 'v-extras', 'v-solicitud', 'v-admin', 'v-nodoc', 'v-carga'];
  function ver(id){ VISTAS.forEach(function(v){ $(v).hidden = v !== id; }); }
  function msg(el, t){ el.textContent = t || ''; el.hidden = !t; }
  // [icono, nombre, etapa, acción (si ya funciona)]
  var ETAPAS = [
    ['✏️', 'Gestión de contenidos', 2, 'todo'], ['💲', 'Precios y servicios', 2, 'Servicios y precios'], ['🧩', 'Talleres y códigos', 4, '@talleres'], ['🔑', 'Códigos de acceso', 4, '@talleres'],
    ['👥', 'Estudiantes y grupos', 7, '@grupos'], ['📈', 'Seguimiento del progreso', 6, '@progreso'], ['📁', 'Biblioteca de archivos', 3, '@biblioteca'], ['🎬', 'Videos y clases', 3, '@video'],
    ['📣', 'Anuncios y planeador', 9, '@extras'], ['🕘', 'Borradores y versiones', 8, '@versiones'], ['📊', 'Informes y estadísticas', 7, '@grupos'], ['🗓️', 'Planeador de clases', 9, '@extras']
  ];
  var user = null, ADMIN = false;
  function panel(u){
    user = u; $('p-mail').textContent = u.email || '';
    $('p-grid').innerHTML = (ADMIN ? '<button type="button" class="tile on" data-adm="1"><span class="ic" aria-hidden="true">🛡️</span><b>Autores y solicitudes</b><small>Aprobar accesos</small></button>' : '') + ETAPAS.map(function(e, i){
      if (e[3]) return '<button type="button" class="tile on" data-i="' + i + '"><span class="ic" aria-hidden="true">' + e[0] + '</span><b>' + e[1] + '</b><small>Abrir</small></button>';
      return '<div class="tile off" aria-disabled="true"><span class="ic" aria-hidden="true">' + e[0] + '</span><b>' + e[1] + '</b><small>Se activa en la etapa ' + e[2] + '</small></div>';
    }).join('');
    ver('v-panel'); resumen();
    sb.from('ajustes').select('valor').eq('clave', 'dias_papelera').then(function(r){ var n = r.data && r.data[0] ? parseInt(r.data[0].valor, 10) : 30; window.SC_DIAS = n > 0 ? n : 30; });
  }
  $('p-grid').addEventListener('click', function(e){ var b = e.target.closest('.tile.on'); if (!b) return; if (b.getAttribute('data-adm')) { ver('v-admin'); window.Admin.abrir(sb, user); return; } var a = ETAPAS[+b.getAttribute('data-i')][3]; if (a === '@extras') { ver('v-extras'); window.Extras.abrir(sb); } else if (a === '@versiones') { ver('v-versiones'); window.Versiones.abrir(sb, abrirEditor); } else if (a === '@grupos') { ver('v-grupos'); window.Grupos.abrir(sb); } else if (a === '@progreso') { ver('v-progreso'); window.Progreso.abrir(sb); } else if (a === '@talleres') { ver('v-talleres'); window.Talleres.abrir(sb); } else if (a.charAt(0) === '@') { ver('v-biblio'); window.Biblioteca.abrir(sb, a === '@video' ? 'video' : ''); } else abrirEditor(a); });
  $('t-salir').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  $('g-salir').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  $('s-salir').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  $('v-salir').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  $('x-salir').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  $('b-volver2').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  function resumen(){
    Promise.all([sb.from('contenido_pub').select('clave'), sb.from('contenido_bor').select('clave')]).then(function(r){
      if (r[0].error || r[1].error) { var er = r[0].error || r[1].error; $('p-res').innerHTML = '<p class="msg">No se pudo leer la base de datos (' + (r[0].status || r[1].status || '') + ' ' + (er.code || '') + ' ' + (er.message || '').replace(/</g, '') + '). Si acabas de ejecutar el SQL, espera un minuto y recarga con Ctrl+Shift+R.</p>'; return; }
      var base = '<div class="num"><b>' + r[0].data.length + '</b><span>textos y precios editados y publicados</span></div><div class="num"><b>' + r[1].data.length + '</b><span>borradores sin publicar</span></div>';
      Promise.all([sb.from('talleres').select('id').is('eliminado_en', null), sb.from('codigos').select('id').eq('activo', true), sb.from('archivos').select('id').is('eliminado_en', null), sb.from('avances').select('apodo,codigo_id')]).then(function(q){
        var n = function(x){ return x && x.data ? x.data.length : 0; }, est = {}; ((q[3] && q[3].data) || []).forEach(function(a){ est[a.codigo_id + '|' + a.apodo] = 1; });
        $('p-res').innerHTML = base + '<div class="num"><b>' + n(q[0]) + '</b><span>talleres</span></div><div class="num"><b>' + n(q[1]) + '</b><span>códigos activos</span></div><div class="num"><b>' + n(q[2]) + '</b><span>archivos en la biblioteca</span></div><div class="num"><b>' + Object.keys(est).length + '</b><span>estudiantes con avance</span></div>';
      }, function(){ $('p-res').innerHTML = base; });
      $('p-res').innerHTML = base;
    });
  }

  /* ===== Editor de contenidos con vista previa ===== */
  var E = {campos: [], pub: {}, bor: {}, grupo: 'todo', tmr: {}, listo: false};
  function ef(k){ return E.campos.filter(function(c){ return c.clave === k; })[0]; }
  function efectivo(c){ var o = E.bor[c.clave] || E.pub[c.clave]; return o ? {valor: o.valor == null ? c.original : o.valor, visible: o.visible !== false} : {valor: c.original, visible: true}; }
  function estadoDe(c){ return E.bor[c.clave] ? ['bor', 'Borrador sin publicar'] : E.pub[c.clave] ? ['pub', 'Publicado (editado)'] : ['orig', 'Texto original']; }
  function emsg(t){ msg($('e-msg'), t); }
  function guardadoTxt(t){ $('e-estado').textContent = t; }
  function enviarPrevia(){ var f = $('e-iframe'); if (f.contentWindow) f.contentWindow.postMessage({tipo: 'ed-borradores', bor: E.bor, pub: E.pub}, location.origin); }
  function abrirEditor(g){
    E.grupo = g || 'todo'; E.listo = false; ver('v-editor'); emsg(''); guardadoTxt('Cargando…');
    $('e-campos').innerHTML = '';
    $('t-ed').click();
    $('e-iframe').src = '/?vista=previa&t=' + Date.now();
  }
  window.addEventListener('message', function(ev){
    if (ev.origin !== location.origin || !ev.data || ev.data.tipo !== 'ed-lista') return;
    E.campos = ev.data.campos; cargarDb();
  });
  function cargarDb(){
    Promise.all([sb.from('contenido_pub').select('clave,valor,visible'), sb.from('contenido_bor').select('clave,valor,visible')]).then(function(r){
      if (r[0].error || r[1].error) { emsg('No se pudo leer la base de datos. ¿Ya ejecutaste supabase/02_contenido.sql en Supabase?'); guardadoTxt(''); return; }
      E.pub = {}; E.bor = {};
      r[0].data.forEach(function(x){ E.pub[x.clave] = x; }); r[1].data.forEach(function(x){ E.bor[x.clave] = x; });
      E.listo = true; dibujar(); enviarPrevia(); guardadoTxt('Todo guardado');
    });
  }
  function opcionesGrupo(){
    var gs = []; E.campos.forEach(function(c){ if (gs.indexOf(c.grupo) < 0) gs.push(c.grupo); });
    $('e-grupo').innerHTML = '<option value="todo">Todas las secciones</option>' + gs.map(function(g){ return '<option>' + g + '</option>'; }).join('');
    $('e-grupo').value = E.grupo;
  }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function dibujar(){
    opcionesGrupo();
    $('e-campos').innerHTML = E.campos.filter(function(c){ return E.grupo === 'todo' || c.grupo === E.grupo; }).map(function(c){
      var v = efectivo(c), s = estadoDe(c), largo = c.original.length > 60;
      return '<article class="campo" data-k="' + esc(c.clave) + '"><div class="campo-h"><b>' + esc(c.etiqueta) + '</b><span class="chip ' + s[0] + '">' + s[1] + '</span></div>' +
        (largo ? '<textarea rows="4" aria-label="' + esc(c.etiqueta) + '">' : '<input type="text" aria-label="' + esc(c.etiqueta) + '" value="' + esc(v.valor) + '">') + (largo ? esc(v.valor) + '</textarea>' : '') +
        '<div class="campo-f"><label class="chk"><input type="checkbox" ' + (v.visible ? 'checked' : '') + '> Mostrar en el sitio</label>' +
        '<button type="button" class="link peq" data-a="ver">Ver en la página</button><button type="button" class="link peq" data-a="orig">Restaurar original</button></div></article>';
    }).join('') || '<p class="sub">No hay textos en esta sección.</p>';
    contar();
  }
  function contar(){ var n = Object.keys(E.bor).length; $('e-publicar').textContent = n ? 'Publicar cambios (' + n + ')' : 'Publicar cambios'; $('e-publicar').disabled = !n; $('e-descartar').disabled = !n; }
  function mismoQuePublicado(c, valor, visible){
    var p = E.pub[c.clave], pv = p ? (p.valor == null ? c.original : p.valor) : c.original, pvis = p ? p.visible !== false : true;
    return valor === pv && visible === pvis;
  }
  function cambio(card){
    var c = ef(card.getAttribute('data-k')), campo = card.querySelector('textarea,input[type=text]'), valor = campo.value, visible = card.querySelector('input[type=checkbox]').checked;
    var k = c.clave;
    if (mismoQuePublicado(c, valor, visible)) { delete E.bor[k]; clearTimeout(E.tmr[k]); guardadoTxt('Guardando…'); sb.from('contenido_bor').delete().eq('clave', k).then(fin); }
    else {
      E.bor[k] = {clave: k, valor: valor, visible: visible}; guardadoTxt('Guardando…'); clearTimeout(E.tmr[k]);
      E.tmr[k] = setTimeout(function(){ sb.from('contenido_bor').upsert({clave: k, valor: valor, visible: visible, actualizado_en: new Date().toISOString()}).then(fin); }, 700);
    }
    var s = estadoDe(c), chip = card.querySelector('.chip'); chip.className = 'chip ' + s[0]; chip.textContent = s[1];
    contar(); enviarPrevia();
  }
  function fin(r){ if (r && r.error) { emsg('No se pudo guardar el borrador: ' + r.error.message); guardadoTxt('Error al guardar'); } else { emsg(''); guardadoTxt('Borrador guardado ✓'); } }
  $('e-campos').addEventListener('input', function(e){ var card = e.target.closest('.campo'); if (card) cambio(card); });
  $('e-campos').addEventListener('change', function(e){ if (e.target.type === 'checkbox') { var card = e.target.closest('.campo'); if (card) cambio(card); } });
  $('e-campos').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if (!b) return; var card = b.closest('.campo'), c = ef(card.getAttribute('data-k'));
    if (b.getAttribute('data-a') === 'ver') { $('t-vp').click(); $('e-iframe').contentWindow.postMessage({tipo: 'ed-ir', clave: c.clave}, location.origin); return; }
    card.querySelector('textarea,input[type=text]').value = c.original; card.querySelector('input[type=checkbox]').checked = true; cambio(card);
  });
  $('e-grupo').addEventListener('change', function(){ E.grupo = $('e-grupo').value; dibujar(); });
  $('e-volver').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  $('e-descartar').addEventListener('click', function(){
    if (!window.confirm('¿Descartar todos los borradores sin publicar? El sitio público no cambia.')) return;
    Object.keys(E.tmr).forEach(function(k){ clearTimeout(E.tmr[k]); });
    sb.from('contenido_bor').delete().neq('clave', '').then(function(r){ if (r.error) { emsg('No se pudo descartar.'); return; } E.bor = {}; dibujar(); enviarPrevia(); guardadoTxt('Borradores descartados'); });
  });
  $('e-publicar').addEventListener('click', function(){
    var ks = Object.keys(E.bor); if (!ks.length) return;
    if (!window.confirm('¿Publicar ' + ks.length + ' cambio(s)? Se verán de inmediato en el sitio público.')) return;
    Object.keys(E.tmr).forEach(function(k){ clearTimeout(E.tmr[k]); });
    var subir = [], quitar = [];
    ks.forEach(function(k){ var c = ef(k), b = E.bor[k]; if (c && b.valor === c.original && b.visible !== false) quitar.push(k); else subir.push({clave: k, valor: b.valor, visible: b.visible !== false, actualizado_en: new Date().toISOString()}); });
    $('e-publicar').disabled = true; guardadoTxt('Publicando…');
    var p = Promise.resolve({});
    if (subir.length) p = p.then(function(){ return sb.from('contenido_pub').upsert(subir); });
    p = p.then(function(r){ if (r.error) return r; return quitar.length ? sb.from('contenido_pub').delete().in('clave', quitar) : {}; });
    p = p.then(function(r){ if (r.error) return r; var hist = ks.map(function(k){ var b = E.bor[k], c = ef(k); return {tipo: 'contenido', ref: k, datos: {valor: b.valor, visible: b.visible !== false, etiqueta: c ? c.etiqueta : k}, nota: 'Publicado'}; }); return sb.from('versiones').insert(hist).then(function(){ return {}; }, function(){ return {}; }); });
    p.then(function(r){ if (r.error) return r; return sb.from('contenido_bor').delete().in('clave', ks); }).then(function(r){
      if (r && r.error) { emsg('No se pudo publicar: ' + r.error.message); guardadoTxt('Error al publicar'); contar(); return; }
      cargarDb(); guardadoTxt('Publicado ✓');
    });
  });
  $('t-ed').addEventListener('click', function(){ $('v-editor').className = ''; $('t-ed').setAttribute('aria-selected', 'true'); $('t-vp').setAttribute('aria-selected', 'false'); });
  $('t-vp').addEventListener('click', function(){ $('v-editor').className = 'ver-prev'; $('t-vp').setAttribute('aria-selected', 'true'); $('t-ed').setAttribute('aria-selected', 'false'); });
  /* Comprueba en el servidor que hay sesión y que es docente. */
  function comprobar(){
    // Si el navegador tiene una sesión guardada rota o bloqueada por otra pestaña, la comprobación puede quedarse esperando:
    // pasados 8 segundos se limpia la sesión local y se muestra el acceso.
    var listo = false, temporizador = setTimeout(function(){
      if (listo) return; listo = true;
      try { Object.keys(localStorage).forEach(function(k){ if (/^sb-.*-auth-token/.test(k)) localStorage.removeItem(k); }); } catch (_) {}
      ver('v-login'); msg($('l-msg'), 'La sesión anterior no respondió. Vuelve a entrar con tu correo y contraseña.');
    }, 8000);
    function fin(v){ if (listo) return false; listo = true; clearTimeout(temporizador); return true; }
    return sb.auth.getUser().then(function(r){
      var u = r.data && r.data.user; if (!u) { if (fin()) ver('v-login'); return; }
      return sb.rpc('es_docente').then(function(q){
        if (!fin()) return;
        if (q.error || q.data !== true) { return solicitud(u); }
        return sb.rpc('es_admin').then(function(ad){ ADMIN = !(ad.error) && ad.data === true; panel(u); }, function(){ ADMIN = false; panel(u); });
      });
    }).catch(function(){ if (fin()) ver('v-login'); });
  }
  /* Cuenta sin permiso: puede pedir acceso; un administrador lo aprueba. */
  function solicitud(u){
    $('s-mail').textContent = u.email || ''; msg($('s-msg'), ''); $('s-nombre').value = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || '';
    ver('v-solicitud'); $('s-form').hidden = true; $('s-estado').hidden = true;
    return sb.from('solicitudes_docente').select('estado,creado_en').eq('user_id', u.id).then(function(r){
      if (r.error) { $('s-estado').hidden = false; $('s-estado').textContent = 'No se pudo consultar tu solicitud. Intenta de nuevo en un momento.'; return; }
      var s = r.data && r.data[0];
      if (!s) { $('s-form').hidden = false; return; }
      $('s-estado').hidden = false;
      $('s-estado').textContent = s.estado === 'pendiente' ? 'Tu solicitud está en revisión. Cuando un administrador la apruebe, vuelve a entrar con Google.' : s.estado === 'rechazada' ? 'Tu solicitud no fue aprobada. Si crees que es un error, contacta al administrador.' : 'Tu solicitud fue aprobada. Cierra sesión y vuelve a entrar.';
    });
  }
  $('f-solicitud').addEventListener('submit', function(e){
    e.preventDefault(); var n = $('s-nombre').value.trim(); if (!n) { msg($('s-msg'), 'Escribe tu nombre.'); return; }
    sb.auth.getUser().then(function(r){
      var u = r.data && r.data.user; if (!u) { ver('v-login'); return; }
      return sb.from('solicitudes_docente').insert({user_id: u.id, email: u.email, nombre: n.slice(0, 80), mensaje: $('s-msj').value.trim().slice(0, 300)}).then(function(q){
        if (q.error) { msg($('s-msg'), 'No se pudo enviar la solicitud. Intenta de nuevo.'); return; } solicitud(u);
      });
    });
  });
  $('s-salir2').addEventListener('click', function(){ sb.auth.signOut().then(function(){ ver('v-login'); }); });
  $('b-google').addEventListener('click', function(){
    msg($('g-err'), '');
    sb.auth.signInWithOAuth({provider: 'google', options: {redirectTo: location.origin + '/profesor/', queryParams: {prompt: 'select_account'}}}).then(function(r){ if (r.error) msg($('g-err'), 'No se pudo iniciar con Google: ' + r.error.message); });
  });
  $('a-salir').addEventListener('click', function(){ ver('v-panel'); resumen(); });
  function iniciar(){
    if (!window.supabase || !cfg) { $('v-carga').textContent = 'No se pudo cargar el acceso. Revisa tu conexión.'; return; }
    sb = window.supabase.createClient(cfg.url, cfg.clave, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
    var recuperando = /type=recovery/.test(location.hash);
    sb.auth.onAuthStateChange(function(ev){ if (ev === 'PASSWORD_RECOVERY') ver('v-nueva'); });
    if (recuperando) return;   // el evento PASSWORD_RECOVERY muestra el formulario de nueva contraseña
    comprobar();
  }
  $('f-login').addEventListener('submit', function(e){
    e.preventDefault(); msg($('l-msg'), '');
    var mail = $('l-mail').value.trim(), pass = $('l-pass').value;
    if (!mail || !pass) { msg($('l-msg'), 'Escribe tu correo y tu contraseña.'); return; }
    $('l-btn').disabled = true;
    sb.auth.signInWithPassword({email: mail, password: pass}).then(function(r){
      $('l-btn').disabled = false;
      if (r.error) { msg($('l-msg'), 'Correo o contraseña incorrectos.'); return; }
      $('l-pass').value = ''; comprobar();
    });
  });
  $('b-olvide').addEventListener('click', function(){
    var mail = $('l-mail').value.trim(); if (!mail) { msg($('l-msg'), 'Escribe tu correo arriba y vuelve a tocar «Olvidé mi contraseña».'); return; }
    sb.auth.resetPasswordForEmail(mail, {redirectTo: location.origin + '/profesor/'}).then(function(){
      msg($('l-msg'), 'Si el correo está registrado, te enviamos un enlace para crear una nueva contraseña.');
    });
  });
  $('f-nueva').addEventListener('submit', function(e){
    e.preventDefault(); var p = $('n-pass').value;
    if (p.length < 12) { msg($('n-msg'), 'Usa al menos 12 caracteres.'); return; }
    sb.auth.updateUser({password: p}).then(function(r){
      if (r.error) { msg($('n-msg'), 'No se pudo guardar. Pide un enlace nuevo.'); return; }
      history.replaceState(null, '', '/profesor/'); comprobar();
    });
  });
  $('b-salir').addEventListener('click', function(){ sb.auth.signOut().then(function(){ ver('v-login'); }); });
  $('b-volver').addEventListener('click', function(){ ver('v-login'); });
  iniciar();
})();
