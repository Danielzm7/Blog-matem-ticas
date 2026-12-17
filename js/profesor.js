/* Acceso privado del profesor (etapa 1).
   La pantalla del panel solo se muestra si el SERVIDOR confirma la sesión y que el usuario es docente (función es_docente en la base de datos).
   Ocultar botones no es seguridad: cada tabla futura tendrá reglas RLS que exigen es_docente(). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var cfg = window.SEMILLAS_SUPABASE, sb;
  var VISTAS = ['v-login', 'v-nueva', 'v-panel', 'v-nodoc', 'v-carga'];
  function ver(id){ VISTAS.forEach(function(v){ $(v).hidden = v !== id; }); }
  function msg(el, t){ el.textContent = t || ''; el.hidden = !t; }
  var ETAPAS = [
    ['📊', 'Resumen general', 2], ['✏️', 'Gestión de contenidos', 2], ['🧩', 'Talleres personalizados', 4], ['🔑', 'Códigos de acceso', 4],
    ['👥', 'Estudiantes y grupos', 7], ['📈', 'Seguimiento del progreso', 6], ['📁', 'Biblioteca de archivos', 3], ['🎬', 'Videos y clases', 3],
    ['💲', 'Precios y servicios', 2], ['📣', 'Publicaciones y novedades', 2], ['🕘', 'Borradores y versiones', 8], ['⚙️', 'Configuración del sitio', 2]
  ];
  function panel(user){
    $('p-mail').textContent = user.email || '';
    $('p-grid').innerHTML = ETAPAS.map(function(e){ return '<div class="tile off" aria-disabled="true"><span class="ic" aria-hidden="true">' + e[0] + '</span><b>' + e[1] + '</b><small>Se activa en la etapa ' + e[2] + '</small></div>'; }).join('');
    ver('v-panel');
  }
  /* Comprueba en el servidor que hay sesión y que es docente. */
  function comprobar(){
    return sb.auth.getUser().then(function(r){
      var u = r.data && r.data.user; if (!u) { ver('v-login'); return; }
      return sb.rpc('es_docente').then(function(q){
        if (q.error || q.data !== true) { return sb.auth.signOut().then(function(){ ver('v-nodoc'); }); }
        panel(u);
      });
    }).catch(function(){ ver('v-login'); });
  }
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
