/* Grupos, evaluación con retroalimentación e informes (etapa 7). Solo docente (RLS). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); }, sb;
  var D = {grupos: [], codigos: [], talleres: [], items: [], avances: [], evals: []}, filtro = 'todos';
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function msg(t, ok){ var e = $('s-msg'); e.textContent = t || ''; e.hidden = !t; e.className = 'msg' + (ok ? ' ok' : ''); if (t && ok) setTimeout(function(){ if (e.textContent === t) e.hidden = true; }, 3000); }
  function cargar(){
    return Promise.all([sb.from('grupos').select('*').order('nombre'), sb.from('codigos').select('id,codigo,nota,taller_id,grupo_id'), sb.from('talleres').select('id,titulo,eliminado_en'), sb.from('taller_items').select('id,taller_id'), sb.from('avances').select('codigo_id,apodo,item_id'), sb.from('evaluaciones').select('*')]).then(function(r){
      var er = r.map(function(x){ return x.error; }).filter(Boolean)[0]; if (er) { msg('No se pudo leer (' + er.message + '). ¿Ya ejecutaste supabase/07_grupos_evaluacion.sql?'); return; }
      D.grupos = r[0].data; D.codigos = r[1].data; D.talleres = r[2].data; D.items = r[3].data; D.avances = r[4].data; D.evals = r[5].data; dibujar();
    });
  }
  function tit(id){ var t = D.talleres.filter(function(x){ return x.id === id; })[0]; return t ? t.titulo : '—'; }
  function gnom(id){ var g = D.grupos.filter(function(x){ return x.id === id; })[0]; return g ? g.nombre : 'Sin grupo'; }
  function filas(){
    var map = {};
    D.avances.forEach(function(a){ var k = a.codigo_id + '|' + a.apodo; (map[k] = map[k] || {codigo_id: a.codigo_id, apodo: a.apodo, n: 0}).n++; });
    D.evals.forEach(function(e){ var k = e.codigo_id + '|' + e.apodo; (map[k] = map[k] || {codigo_id: e.codigo_id, apodo: e.apodo, n: 0}); });
    return Object.keys(map).map(function(k){
      var f = map[k], c = D.codigos.filter(function(x){ return x.id === f.codigo_id; })[0]; if (!c) return null;
      var tot = D.items.filter(function(i){ return i.taller_id === c.taller_id; }).length, ev = D.evals.filter(function(e){ return e.codigo_id === f.codigo_id && e.apodo === f.apodo; })[0] || {};
      return {codigo_id: f.codigo_id, apodo: f.apodo, codigo: c.codigo, taller: tit(c.taller_id), grupo_id: c.grupo_id, grupo: gnom(c.grupo_id), pct: tot ? Math.round(f.n / tot * 100) : 0, nota: ev.nota || '', com: ev.comentario || ''};
    }).filter(Boolean).filter(function(f){ return filtro === 'todos' || (filtro === 'sin' ? !f.grupo_id : f.grupo_id === filtro); }).sort(function(a, b){ return (a.grupo + a.apodo) < (b.grupo + b.apodo) ? -1 : 1; });
  }
  function dibujar(){
    $('s-filtro').innerHTML = '<option value="todos">Todos los grupos</option><option value="sin">Sin grupo</option>' + D.grupos.map(function(g){ return '<option value="' + g.id + '">' + esc(g.nombre) + '</option>'; }).join('');
    $('s-filtro').value = filtro; var esG = filtro !== 'todos' && filtro !== 'sin'; $('s-ren').hidden = $('s-del').hidden = !esG;
    var cs = D.codigos.filter(function(c){ return D.talleres.some(function(t){ return t.id === c.taller_id && !t.eliminado_en; }); });
    $('s-cods').innerHTML = cs.length ? '<div class="tabla-w"><table class="tabla"><thead><tr><th>Código</th><th>Taller</th><th>Nota</th><th>Grupo</th></tr></thead><tbody>' + cs.map(function(c){
      return '<tr data-c="' + c.id + '"><td class="mono">' + c.codigo + '</td><td>' + esc(tit(c.taller_id)) + '</td><td>' + esc(c.nota) + '</td><td><select aria-label="Grupo del código ' + c.codigo + '"><option value="">Sin grupo</option>' + D.grupos.map(function(g){ return '<option value="' + g.id + '"' + (g.id === c.grupo_id ? ' selected' : '') + '>' + esc(g.nombre) + '</option>'; }).join('') + '</select></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="sub">Aún no hay códigos. Crea uno en «Talleres y códigos».</p>';
    var f = filas(), prom = f.length ? Math.round(f.reduce(function(s, x){ return s + x.pct; }, 0) / f.length) : 0;
    $('s-resumen').innerHTML = '<div class="num"><b>' + f.length + '</b><span>estudiantes</span></div><div class="num"><b>' + prom + '%</b><span>avance promedio</span></div><div class="num"><b>' + f.filter(function(x){ return x.pct === 100; }).length + '</b><span>terminaron su taller</span></div>';
    $('s-est').innerHTML = f.length ? '<div class="tabla-w"><table class="tabla"><thead><tr><th>Estudiante</th><th>Grupo</th><th>Taller</th><th>Avance</th><th>Nota</th><th>Comentario para el estudiante</th><th></th></tr></thead><tbody>' + f.map(function(x){
      return '<tr data-c="' + x.codigo_id + '" data-a="' + esc(x.apodo) + '"><td>' + (esc(x.apodo) || '<i>(sin apodo)</i>') + '</td><td>' + esc(x.grupo) + '</td><td>' + esc(x.taller) + '</td><td><b>' + x.pct + '%</b></td><td><input class="nt" type="text" maxlength="10" value="' + esc(x.nota) + '" aria-label="Nota"></td><td><input class="cm" type="text" maxlength="500" value="' + esc(x.com) + '" aria-label="Comentario"></td><td><button type="button" class="link peq" data-a="g">Guardar</button> <button type="button" class="link peq" data-a="c"' + (x.pct === 100 ? '' : ' disabled title="Disponible cuando el estudiante completa el 100%"') + '>Certificado</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="sub vacio">Aún no hay estudiantes con avance en este grupo.</p>';
    $('s-acc').hidden = !f.length;
  }
  function informe(){
    var f = filas(), g = filtro === 'todos' ? 'Todos los grupos' : gnom(filtro === 'sin' ? null : filtro), w = window.open('', '_blank'); if (!w) { msg('Permite las ventanas emergentes para imprimir el informe.'); return; }
    var prom = f.length ? Math.round(f.reduce(function(s, x){ return s + x.pct; }, 0) / f.length) : 0;
    w.document.write('<!doctype html><meta charset="utf-8"><title>Informe de progreso</title><style>body{font:15px/1.5 Arial,sans-serif;color:#202D4A;margin:28px}h1{font-size:22px;margin:0}table{border-collapse:collapse;width:100%;margin-top:14px}th,td{border:1px solid #999;padding:6px 8px;text-align:left;font-size:13px;vertical-align:top}th{background:#FFF1C9}@media print{button{display:none}}</style><h1>Semillas de Conocimiento · Informe de progreso</h1><p>' + esc(g) + ' · ' + new Date().toLocaleDateString('es-CO') + ' · ' + f.length + ' estudiantes · avance promedio ' + prom + '%</p><button onclick="print()">Imprimir o guardar como PDF</button><table><tr><th>Estudiante</th><th>Grupo</th><th>Taller</th><th>Avance</th><th>Nota</th><th>Comentario</th></tr>' + f.map(function(x){ return '<tr><td>' + (esc(x.apodo) || '(sin apodo)') + '</td><td>' + esc(x.grupo) + '</td><td>' + esc(x.taller) + '</td><td>' + x.pct + '%</td><td>' + esc(x.nota) + '</td><td>' + esc(x.com) + '</td></tr>'; }).join('') + '</table>');
    w.document.close();
  }
  function certificado(cid, apodo){
    var f = filas().filter(function(x){ return x.codigo_id === cid && x.apodo === apodo; })[0]; if (!f) return; var w = window.open('', '_blank'); if (!w) { msg('Permite las ventanas emergentes para ver el certificado.'); return; }
    w.document.write('<!doctype html><meta charset="utf-8"><title>Certificado</title><style>@page{size:landscape;margin:12mm}body{margin:0;font-family:Georgia,serif;color:#202D4A;text-align:center}.m{border:10px double #202D4A;margin:14px;padding:40px 30px;min-height:560px;display:flex;flex-direction:column;justify-content:center;gap:14px}h1{font-size:44px;margin:0}h2{font-size:38px;margin:0;color:#B3261E}p{font-size:20px;margin:0}button{margin:10px}@media print{button{display:none}}</style><button onclick="print()">Imprimir o guardar como PDF</button><div class="m"><p>🌱 Semillas de Conocimiento</p><h1>Certificado de logro</h1><p>Se reconoce a</p><h2>' + (esc(f.apodo) || 'Estudiante') + '</h2><p>por completar con éxito el taller</p><p><b>' + esc(f.taller) + '</b></p><p>' + new Date().toLocaleDateString('es-CO', {dateStyle: 'long'}) + '</p><p>Sharon Sánchez, docente</p></div>');
    w.document.close();
  }
  function csv(){
    var q = function(s){ return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
    var l = [['Estudiante', 'Grupo', 'Taller', 'Código', 'Avance %', 'Nota', 'Comentario'].map(q).join(',')].concat(filas().map(function(x){ return [x.apodo, x.grupo, x.taller, x.codigo, x.pct, x.nota, x.com].map(q).join(','); }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.join('\r\n')], {type: 'text/csv;charset=utf-8'})); a.download = 'informe-estudiantes.csv'; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
  }
  function enlazar(){
    $('s-filtro').addEventListener('change', function(){ filtro = this.value; dibujar(); });
    $('s-nuevo').addEventListener('click', function(){
      var n = (window.prompt('Nombre del grupo (ej. «3° A — 2027»):') || '').trim(); if (!n) return;
      sb.from('grupos').insert({nombre: n.slice(0, 60)}).select().then(function(r){ if (r.error) { msg('No se pudo crear: ' + r.error.message); return; } filtro = r.data && r.data[0] ? r.data[0].id : 'todos'; cargar().then(function(){ msg('Grupo creado.', true); }); });
    });
    $('s-ren').addEventListener('click', function(){
      var g = D.grupos.filter(function(x){ return x.id === filtro; })[0]; if (!g) return; var n = (window.prompt('Nuevo nombre:', g.nombre) || '').trim(); if (!n) return;
      sb.from('grupos').update({nombre: n.slice(0, 60)}).eq('id', g.id).then(function(r){ if (r.error) msg('No se pudo renombrar.'); else cargar(); });
    });
    $('s-del').addEventListener('click', function(){
      var g = D.grupos.filter(function(x){ return x.id === filtro; })[0]; if (!g) return;
      if (!window.confirm('¿Eliminar el grupo «' + g.nombre + '»? Los códigos y estudiantes NO se borran: quedan «Sin grupo».')) return;
      sb.from('grupos').delete().eq('id', g.id).then(function(r){ if (r.error) { msg('No se pudo eliminar.'); return; } filtro = 'todos'; cargar(); });
    });
    $('s-cods').addEventListener('change', function(e){
      var s = e.target.closest('select'); if (!s) return; var id = s.closest('tr').getAttribute('data-c');
      sb.from('codigos').update({grupo_id: s.value || null}).eq('id', id).then(function(r){ if (r.error) { msg('No se pudo asignar: ' + r.error.message); return; } cargar().then(function(){ msg('Grupo asignado.', true); }); });
    });
    $('s-est').addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return; var tr = b.closest('tr');
      if (b.getAttribute('data-a') === 'c') { certificado(tr.getAttribute('data-c'), tr.getAttribute('data-a')); return; }
      sb.from('evaluaciones').upsert({codigo_id: tr.getAttribute('data-c'), apodo: tr.getAttribute('data-a'), nota: tr.querySelector('.nt').value.trim().slice(0, 10), comentario: tr.querySelector('.cm').value.trim().slice(0, 500), actualizado_en: new Date().toISOString()}, {onConflict: 'codigo_id,apodo'}).then(function(r){
        if (r.error) { msg('No se pudo guardar: ' + r.error.message); return; } cargar().then(function(){ msg('Evaluación guardada. El estudiante la verá al entrar con su código y apodo.', true); });
      });
    });
    $('s-imp').addEventListener('click', informe); $('s-csv').addEventListener('click', csv);
  }
  var en = false;
  window.Grupos = {abrir: function(c){ sb = c; if (!en) { enlazar(); en = true; } msg(''); return cargar(); }};
})();
