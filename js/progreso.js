/* Seguimiento del progreso (etapa 6): lo que marcaron los estudiantes en cada taller. Solo docente (RLS). */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); }, sb, T = [];
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var ULTIMO = null;
  function msg(t){ $('g-msg').textContent = t || ''; $('g-msg').hidden = !t; }
  function abrir(cliente){
    sb = cliente; msg(''); $('g-tabla').innerHTML = ''; $('g-resumen').textContent = ''; $('g-csv').hidden = true;
    return sb.from('talleres').select('id,titulo,eliminado_en').order('titulo').then(function(r){
      if (r.error) { msg('No se pudo leer (' + r.error.message + '). ¿Ya ejecutaste supabase/06_progreso.sql?'); return; }
      T = r.data.filter(function(t){ return !t.eliminado_en; });
      $('g-taller').innerHTML = T.length ? T.map(function(t){ return '<option value="' + t.id + '">' + esc(t.titulo) + '</option>'; }).join('') : '<option value="">Aún no hay talleres</option>';
      if (T.length) cargar();
    });
  }
  function cargar(){
    var id = $('g-taller').value; if (!id) return; msg('');
    Promise.all([sb.from('taller_items').select('id,titulo,tipo,orden').eq('taller_id', id).order('orden'), sb.from('codigos').select('id,codigo,nota').eq('taller_id', id), sb.from('avances').select('codigo_id,apodo,item_id,hecho_en').eq('taller_id', id)]).then(function(r){
      var er = r[0].error || r[1].error || r[2].error; if (er) { msg('No se pudo leer: ' + er.message); return; }
      var items = r[0].data, cods = r[1].data, av = r[2].data, filas = {}, k;
      av.forEach(function(a){ k = a.codigo_id + '|' + a.apodo; (filas[k] = filas[k] || {codigo_id: a.codigo_id, apodo: a.apodo, hechos: {}, ultimo: a.hecho_en}).hechos[a.item_id] = true; if (a.hecho_en > filas[k].ultimo) filas[k].ultimo = a.hecho_en; });
      var lista = Object.keys(filas).map(function(x){ return filas[x]; }).sort(function(a, b){ return b.ultimo < a.ultimo ? -1 : 1; });
      var nombreCod = function(id){ var c = cods.filter(function(x){ return x.id === id; })[0]; return c ? c.codigo + (c.nota ? ' (' + c.nota + ')' : '') : '—'; };
      var tot = items.length, prom = lista.length && tot ? Math.round(lista.reduce(function(s, f){ return s + Object.keys(f.hechos).length / tot; }, 0) / lista.length * 100) : 0;
      $('g-resumen').innerHTML = '<div class="num"><b>' + lista.length + '</b><span>estudiantes con avance</span></div><div class="num"><b>' + prom + '%</b><span>avance promedio</span></div><div class="num"><b>' + tot + '</b><span>actividades en el taller</span></div>';
      if (!lista.length) { $('g-tabla').innerHTML = '<p class="sub vacio">Todavía nadie ha marcado actividades en este taller.</p>'; $('g-csv').hidden = true; return; }
      var head = '<tr><th>Estudiante (apodo)</th><th>Código</th>' + items.map(function(i, n){ return '<th title="' + esc(i.titulo) + '">' + (n + 1) + '</th>'; }).join('') + '<th>Avance</th></tr>';
      var body = lista.map(function(f){ var n = Object.keys(f.hechos).length;
        return '<tr><td>' + (esc(f.apodo) || '<i>(sin apodo)</i>') + '</td><td class="mono">' + esc(nombreCod(f.codigo_id)) + '</td>' + items.map(function(i){ return '<td class="c">' + (f.hechos[i.id] ? '✓' : '·') + '</td>'; }).join('') + '<td><b>' + (tot ? Math.round(n / tot * 100) : 0) + '%</b></td></tr>'; }).join('');
      $('g-tabla').innerHTML = '<div class="tabla-w"><table class="tabla"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div><p class="sub peq">Las columnas numeradas son las actividades del taller, en orden: ' + items.map(function(i, n){ return (n + 1) + ' = ' + esc(i.titulo || i.tipo); }).join(' · ') + '.</p>';
      ULTIMO = {titulo: (T.filter(function(t){ return t.id === id; })[0] || {}).titulo, items: items, lista: lista, nombreCod: nombreCod}; $('g-csv').hidden = false;
    });
  }
  function csv(){
    if (!ULTIMO) return; var q = function(s){ return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
    var l = [['Apodo', 'Código'].concat(ULTIMO.items.map(function(i, n){ return (n + 1) + ' ' + (i.titulo || i.tipo); })).concat(['Avance %']).map(q).join(',')];
    ULTIMO.lista.forEach(function(f){ var n = Object.keys(f.hechos).length; l.push([f.apodo, ULTIMO.nombreCod(f.codigo_id)].concat(ULTIMO.items.map(function(i){ return f.hechos[i.id] ? 'Sí' : ''; })).concat([ULTIMO.items.length ? Math.round(n / ULTIMO.items.length * 100) : 0]).map(q).join(',')); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.join('\r\n')], {type: 'text/csv;charset=utf-8'})); a.download = 'progreso-' + String(ULTIMO.titulo || 'taller').replace(/[^A-Za-z0-9]+/g, '-') + '.csv'; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
  }
  var en = false;
  window.Progreso = {abrir: function(c){ if (!en) { $('g-taller').addEventListener('change', cargar); $('g-csv').addEventListener('click', csv); $('g-act').addEventListener('click', cargar); en = true; } return abrir(c); }};
})();
