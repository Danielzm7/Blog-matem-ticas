/* Páginas de contenido de Ciencias (naturales y sociales). Cuatro plantillas: experimento/actividad, ficha, artículo y libro.
   El contenido de cada página está en /ciencias/piezas/<id>.json. */
(function(){
'use strict';
var $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
var id = new URLSearchParams(location.search).get('p'), box = $('#pz'), CAT = window.CIENCIAS, ficha = (CAT.piezas || []).filter(function(p){ return p.id === id; })[0], D, vozTexto = '';
function habla(t){ try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = .9; speechSynthesis.speak(u); } catch(e){} }
/* resalta las palabras clave y las vuelve botones con su significado */
function claves(texto){
  var h = esc(texto), g = D.glosario || {};
  Object.keys(g).forEach(function(k){ var re = new RegExp('(^|[^\\p{L}])(' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![\\p{L}])', 'giu'); h = h.replace(re, function(m, a, b){ return a + '<button type="button" class="kw" data-k="' + esc(k) + '">' + b + '</button>'; }); });
  return h;
}
function repaso(){
  if (!D.repaso || !D.repaso.length) return '';
  return '<section class="blq"><h2>Repasa lo aprendido</h2>' + D.repaso.map(function(q, i){
    return '<div class="rq" data-i="' + i + '"><p><b>' + (i + 1) + '.</b> ' + esc(q.p) + '</p><div class="rops">' + q.o.map(function(o, j){ return '<button type="button" data-j="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="rf" role="status"></p></div>'; }).join('') + '</section>';
}
function juegos(){
  var l = (D.juegos || []).map(function(j){ return (CAT.juegos || []).filter(function(x){ return x.id === j; })[0]; }).filter(Boolean);
  if (!l.length) return '';
  return '<section class="blq"><h2>Ahora, a jugar</h2><div class="jl">' + l.map(function(j){ return '<a class="jc2" href="/ciencias/jugar/?j=' + j.id + '"><span aria-hidden="true">' + esc(j.icono) + '</span><b>' + esc(j.titulo) + '</b><small>' + esc(j.grado) + '</small></a>'; }).join('') + '</div></section>';
}
function cab(){
  return '<section class="ph"><span class="eyebrow">' + esc(D.etiqueta || ficha.tipoNombre) + '</span><h1>' + esc(D.titulo) + '</h1>' + (D.gancho || D.subtitulo ? '<p class="gancho">' + esc(D.gancho || D.subtitulo) + '</p>' : '')
    + '<div class="chips">' + (D.grado ? '<span>👧 ' + esc(D.grado) + '</span>' : '') + (D.tiempo ? '<span>⏱ ' + esc(D.tiempo) + '</span>' : '') + '<span>' + (D.area === 'sociales' ? '🌎 Ciencias sociales' : '🌱 Ciencias naturales') + '</span></div></section>';
}
var T = {};
T.experimento = function(){
  vozTexto = D.titulo + '. ' + (D.intro || '') + ' Materiales: ' + (D.materiales || []).join(', ') + '. ' + (D.pasos || []).map(function(p, i){ return 'Paso ' + (i + 1) + '. ' + p.texto; }).join(' ') + ' ' + (D.que_paso || '');
  return cab() + '<section class="blq"><p class="intro">' + claves(D.intro || '') + '</p></section>'
    + (D.seguridad ? '<p class="sello">🧑‍🤝‍🧑 Con un adulto: ' + esc(D.seguridad) + '</p>' : '')
    + '<section class="blq"><h2>' + (D.area === 'sociales' ? 'Lo que necesitas' : 'Materiales') + '</h2><ul class="mats">' + (D.materiales || []).map(function(m, i){ return '<li><label><input type="checkbox"> <span>' + esc(m) + '</span></label></li>'; }).join('') + '</ul></section>'
    + '<section class="blq"><h2>Paso a paso</h2><ol class="pasos" id="pasos">' + (D.pasos || []).map(function(p, i){ return '<li class="paso' + (i ? ' oculto' : '') + '"><b class="n">' + (i + 1) + '</b><div><p>' + claves(p.texto) + '</p>' + (p.imagen ? '<div class="pi" aria-hidden="true">' + esc(p.imagen) + '</div>' : '') + (p.seguridad ? '<p class="sello s2">⚠️ ' + esc(p.seguridad) + '</p>' : '') + '</div></li>'; }).join('') + '</ol><button type="button" class="btn dark" id="sig">Siguiente paso →</button></section>'
    + '<section class="blq que"><h2>' + (D.area === 'sociales' ? '¿Qué descubrimos?' : '¿Qué pasó?') + '</h2><p>' + claves(D.que_paso || '') + '</p>' + (D.preguntas ? '<h3>Piensa y comenta</h3><ul>' + D.preguntas.map(function(q){ return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' : '') + '</section>';
};
T.ficha = function(){
  var datos = (D.datos_curiosos || []);
  vozTexto = D.titulo + '. ' + (D.gancho || '') + ' ' + (D.descripcion || []).join(' ') + ' Datos curiosos. ' + datos.join('. ');
  return cab() + '<div class="dos"><section class="blq"><div class="gran" aria-hidden="true">' + esc(D.imagen || '') + '</div>' + (D.descripcion || []).map(function(p){ return '<p class="intro">' + claves(p) + '</p>'; }).join('')
    + '<h2>Datos curiosos</h2><ul class="vis">' + datos.map(function(x){ return '<li>' + claves(x) + '</li>'; }).join('') + '</ul></section>'
    + '<aside class="blq lado"><h2>' + esc(D.lado_titulo || 'En breve') + '</h2><dl>' + (D.lado || []).map(function(x){ return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl></aside></div>';
};
T.articulo = function(){
  vozTexto = D.titulo + '. ' + (D.intro || '') + ' ' + (D.secciones || []).map(function(s){ return s.titulo + '. ' + s.texto; }).join(' ') + ' ' + (D.cuidado || '');
  return cab() + '<section class="blq"><p class="intro">' + claves(D.intro || '') + '</p></section>'
    + (D.secciones || []).map(function(s, i){ return '<section class="blq sec"><div class="sn" aria-hidden="true">' + esc(s.imagen || (i + 1)) + '</div><div><h2>' + esc(s.titulo) + '</h2><p>' + claves(s.texto) + '</p></div></section>'; }).join('')
    + (D.cuidado ? '<p class="cuida">💚 ' + esc(D.cuidado) + '</p>' : '')
    + (D.sabias_que ? '<section class="blq sab"><h2>¿Sabías que…?</h2><ul>' + D.sabias_que.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' : '');
};
T.libro = function(){
  vozTexto = '';
  return cab() + '<section class="blq libro" id="lib"><div class="lp" id="lp" aria-live="polite"></div><div class="lc"><button type="button" class="btn" id="l-ant" aria-label="Página anterior">← Anterior</button><span id="l-n" class="pill"></span><button type="button" class="btn dark" id="l-sig" aria-label="Página siguiente">Siguiente →</button></div>'
    + '<p class="lm"><label><input type="checkbox" id="l-juntos"> Leamos juntos (voz en alta)</label></p></section>';
};
function montar(){
  D = window._D; var tipo = D.tipo === 'actividad' ? 'experimento' : D.tipo;
  document.title = D.titulo + ' | ' + (D.area === 'sociales' ? 'Ciencias sociales' : 'Ciencias naturales') + ' | Semillas de Conocimiento';
  $('#atras').href = '/' + D.area + '/'; $('#atras').textContent = '← ' + (D.area === 'sociales' ? 'Ciencias sociales' : 'Ciencias naturales');
  document.body.dataset.area = D.area;
  box.innerHTML = T[tipo]() + juegos() + repaso() + '<div class="gl" id="gl" hidden role="status"></div>';
  if (tipo === 'experimento'){
    var ps = $$('.paso'), k = 0, b = $('#sig');
    b.addEventListener('click', function(){ k++; if (ps[k]){ ps[k].classList.remove('oculto'); ps[k].scrollIntoView({block: 'nearest', behavior: 'smooth'}); } if (k >= ps.length - 1) b.hidden = true; });
    if (ps.length < 2) b.hidden = true;
  }
  if (tipo === 'libro') libro();
  $$('.rq').forEach(function(q){ var d = D.repaso[+q.dataset.i]; $$('button', q).forEach(function(b){ b.addEventListener('click', function(){
    var ok = +b.dataset.j === d.c; $$('button', q).forEach(function(x){ x.disabled = true; if (+x.dataset.j === d.c) x.classList.add('bien'); }); if (!ok) b.classList.add('mal');
    $('.rf', q).textContent = ok ? '✔ ¡Correcto! ' + (d.por || '') : '✘ Casi. La respuesta es «' + d.o[d.c] + '». ' + (d.por || ''); }); }); });
  box.addEventListener('click', function(e){ var k = e.target.closest('.kw'); if (!k) return; var g = $('#gl'); g.hidden = false; g.innerHTML = '<b>' + esc(k.dataset.k) + ':</b> ' + esc(D.glosario[k.dataset.k]) + ' <button type="button" class="btn" id="gl-x">Cerrar</button>'; $('#gl-x').addEventListener('click', function(){ g.hidden = true; }); clearTimeout(g._t); g._t = setTimeout(function(){ g.hidden = true; }, 7000); });
}
function libro(){
  var P = D.paginas || [], i = 0, lp = $('#lp'), juntos = $('#l-juntos');
  function pinta(){
    var p = P[i]; lp.innerHTML = i === 0 && D.portada ? '<div class="portada"><div class="gran" aria-hidden="true">' + esc(D.portada) + '</div><h2>' + esc(D.titulo) + '</h2><p>' + esc(D.autor || '') + '</p></div>' : '';
    if (i === 0 && D.portada){ lp.innerHTML += '<p class="lt">Pulsa «Siguiente» para empezar.</p>'; } else if (i > 0) {
      var q = P[i - 1]; lp.innerHTML = '<div class="gran" aria-hidden="true">' + esc(q.imagen || '') + '</div><p class="lt">' + claves(q.texto) + '</p>'; }
    $('#l-n').textContent = (i === 0 && D.portada ? 'Portada' : 'Página ' + i + ' de ' + P.length); $('#l-ant').disabled = i === 0; $('#l-sig').disabled = i >= P.length;
    if (i >= P.length && P.length) lp.insertAdjacentHTML('beforeend', '<p class="fin">Fin</p>');
    var t = i === 0 ? D.titulo : P[i - 1].texto; if (juntos.checked && t) habla(t);
  }
  $('#l-sig').addEventListener('click', function(){ if (i < P.length){ i++; pinta(); } });
  $('#l-ant').addEventListener('click', function(){ if (i > 0){ i--; pinta(); } });
  document.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') $('#l-sig').click(); if (e.key === 'ArrowLeft') $('#l-ant').click(); });
  vozTexto = P.map(function(p){ return p.texto; }).join(' ');
  pinta();
}
$('#b-voz').addEventListener('click', function(){ if (!vozTexto) return; if (window.speechSynthesis && speechSynthesis.speaking){ speechSynthesis.cancel(); return; } habla(vozTexto); });
$('#b-imp').addEventListener('click', function(){ window.print(); });
if (!ficha){ box.innerHTML = '<p style="text-align:center;padding:40px">No encontramos esta página. <a class="btn dark" href="/naturales/">Ver Ciencias</a></p>'; }
else fetch('/ciencias/piezas/' + id + '.json').then(function(r){ if (!r.ok) throw 0; return r.json(); }).then(function(d){ window._D = d; montar(); })
  .catch(function(){ box.innerHTML = '<p style="text-align:center;padding:40px">No pudimos cargar esta página. Revisa tu conexión e inténtalo otra vez.</p>'; });
})();
