/* Portada de Ciencias sociales: mundos, juegos agrupados, ruleta, reto del día, logros, páginas para aprender y guía.
   No toca los juegos: solo los enlaza y lee el progreso que ellos guardan (sc_cie_mejor). */
(function(){
'use strict';
var D = window.SOC_PORTADA, CAT = window.CIENCIAS.juegos.filter(function(j){ return j.area === 'sociales'; }), INK = '#202D4A';
var CONFIG = {nombreCorto:'Semillas de Conocimiento', whatsapp:'573114030056', saludo:'Hola, tengo una duda sobre las actividades de Ciencias sociales.'};
var $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
var COL = {sky:['var(--sky)','var(--sky-d)'], sun:['var(--sun)','var(--sun-d)'], rose:['var(--rose)','var(--rose-d)'], mint:['var(--mint)','var(--mint-d)'], lilac:['var(--lilac)','var(--lilac-d)'], pink:['#FDE9F1','var(--pink)']};
var HEX = {sky:'#59B9E9', sun:'#FFD66B', rose:'#FF827C', mint:'#83D7BC', lilac:'#B9A5F1', pink:'#F7C8D9'};
var col = function(k){ return COL[k] || COL.sky; };
var mem = {};
var store = {
  get: function(k, d){ try { var v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch(_){} return k in mem ? mem[k] : d; },
  set: function(k, v){ mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch(_){} }
};
var waLink = function(m){ return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(m || CONFIG.saludo); };
function toast(msg){ var t = $('#toast'); t.textContent = msg; t.style.opacity = 1; t.style.transform = 'translateX(-50%)'; clearTimeout(toast.t); toast.t = setTimeout(function(){ t.style.opacity = 0; t.style.transform = 'translateX(-50%) translateY(20px)'; }, 2600); }

/* ---------- grados ---------- */
var gLabel = function(n){ return n === 0 ? 'Preescolar' : n + '.º'; };
function parseGrados(s){
  if (/Todos/.test(s)) return [0,1,2,3,4,5];
  var t = s.match(/Preescolar|\dº/g) || [], v = t.map(function(x){ return x === 'Preescolar' ? 0 : +x[0]; });
  if (v.length === 2 && / a /.test(s) && !/,| y /.test(s)) { var r = []; for (var i = v[0]; i <= v[1]; i++) r.push(i); return r; }
  return v;
}
function fmtGrados(a){
  a = a.slice().sort(function(x, y){ return x - y; });
  var runs = [], cur = [a[0]];
  for (var i = 1; i < a.length; i++){ if (a[i] === cur[cur.length - 1] + 1) cur.push(a[i]); else { runs.push(cur); cur = [a[i]]; } }
  runs.push(cur);
  return runs.map(function(r){ return r.length === 1 ? gLabel(r[0]) : r.length === 2 ? gLabel(r[0]) + ' y ' + gLabel(r[1]) : gLabel(r[0]) + ' a ' + gLabel(r[r.length - 1]); }).join(', ');
}
var JBY = {}; CAT.forEach(function(j){ j.gr = parseGrados(j.grado); JBY[j.id] = j; });
D.TARJETAS.forEach(function(c){
  var u = {}; c.vs = c.v.map(function(v){ var j = JBY[v[0]]; j.gr.forEach(function(g){ u[g] = 1; }); return {id: v[0], l: v[1], gr: j.gr}; });
  c.gr = Object.keys(u).map(Number).sort(function(a, b){ return a - b; });
  var avg = c.gr.reduce(function(s, g){ return s + g; }, 0) / c.gr.length;
  c.nv = avg <= 1.5 ? 0 : avg <= 3.5 ? 1 : 2;
  c.gtxt = fmtGrados(c.gr);
});
var MUN = {}; D.MUNDOS.forEach(function(m){ MUN[m.id] = m; });
var TBY = {}; D.TARJETAS.forEach(function(c){ TBY[c.id] = c; });

/* ---------- progreso: lee lo que guardan los juegos ---------- */
var H = store.get('sc_soc_home', {favs:[], reto:{}, retoK:{}});
H.favs = H.favs || []; H.reto = H.reto || {}; H.retoK = H.retoK || {};
var saveH = function(){ store.set('sc_soc_home', H); };
var TOT = {};
var best = function(){ return store.get('sc_cie_mejor', {}); };
function starsOf(id){
  var m = best()[id]; if (!m) return 0;
  var t = TOT[id]; if (!t) return 1;
  return m.a >= t ? 3 : m.a >= t * .6 ? 2 : 1;
}
var cardStars = function(c){ return c.vs.reduce(function(m, v){ return Math.max(m, starsOf(v.id)); }, 0); };
function totalSemillas(){
  var s = 0; CAT.forEach(function(j){ s += starsOf(j.id); });
  return s + Object.keys(H.reto).length;
}
var STAGES = [{n:0, t:'Semilla'}, {n:5, t:'Brote'}, {n:15, t:'Plantita'}, {n:30, t:'Arbolito'}, {n:50, t:'Gran árbol'}];
var MEDALS = [{n:5,t:'Bronce',c:'#E8A87C'},{n:15,t:'Plata',c:'#C9D3E3'},{n:30,t:'Oro',c:'#FFD66B'},{n:50,t:'Diamante',c:'#9ADCF7'}];
var stageOf = function(s){ var i = 0; STAGES.forEach(function(g, j){ if (s >= g.n) i = j; }); return i; };
function updateStars(){ var s = totalSemillas(); $('#n-stars').textContent = s; $('#n-stage').textContent = STAGES[stageOf(s)].t; }

/* ---------- dibujos ---------- */
var starsRow = function(n, max, size){ var h = ''; for (var i = 0; i < (max || 3); i++) h += '<svg viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true" style="--c:' + (i < n ? '#FFD66B' : '#E6EAF2') + '"><use href="#i-star"/></svg>'; return h; };
var ICONS = {
  puzzle:'<path d="M5 8h5a2 2 0 1 1 4 0h5v5a2 2 0 1 0 0 4v3H5z"/>', huella:'<circle cx="7" cy="9" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="9" r="2"/><path d="M7 18c0-3 2-5 5-5s5 2 5 5c0 2-2 2-5 1-3 1-5 1-5-1z"/>',
  nota:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>', varita:'<path d="M5 19l11-11M15 4l1.2 2.3L18.5 7.5l-2.3 1.2L15 11l-1.2-2.3L11.5 7.5l2.3-1.2z"/>',
  altavoz:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', libro:'<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',
  enlace:'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', flechas:'<path d="M7 4v14M3 8l4-4 4 4M17 20V6M13 16l4 4 4-4"/>',
  cartas:'<rect x="4" y="7" width="10" height="13" rx="2"/><path d="M8 4h9a3 3 0 0 1 3 3v9"/>', lupa:'<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', balanza:'<path d="M12 4v16M6 20h12M5 8h14M5 8l-2 6a3 3 0 0 0 4 0zM19 8l-2 6a3 3 0 0 0 4 0z"/>',
  hueco:'<rect x="3" y="9" width="7" height="6" rx="1.5"/><path d="M13 12h8" stroke-dasharray="3 2.5"/>', lapiz:'<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',
  gema:'<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 5 3-5M12 9v11"/>', globo:'<path d="M12 3a6 6 0 0 1 6 6c0 4-4 7-6 8-2-1-6-4-6-8a6 6 0 0 1 6-6z"/><path d="M12 17l-1 4h2z"/>',
  iman:'<path d="M5 4v7a7 7 0 0 0 14 0V4h-4v7a3 3 0 0 1-6 0V4z"/>', cofre:'<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13h18M12 12v4M5 9a7 7 0 0 1 14 0"/>',
  rueda:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>', estrella:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6L12 16.7 6.5 19.6l1.2-6L3.2 9.4l6.1-.8z"/>'
};
var iconSvg = function(k, size){ return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[k] || ICONS.estrella) + '</svg>'; };
/* ilustración tipográfica: bloques de letras con trazo de tinta */
function artSvg(tiles, colKey, ic, seed){
  var h = HEX[colKey] || HEX.sky, n = tiles.length, tw = n >= 4 ? 52 : n === 3 ? 64 : 76, gap = 10, total = n * tw + (n - 1) * gap, x0 = (320 - total) / 2 - (ic ? 20 : 0), y = 58;
  var rot = [-7, 5, -3, 6, -5], fills = ['#fff', '#FFF1C9', '#DDF5EC', '#FCE3EC', '#ECE6FC'];
  var s = '<svg class="sc" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="180" fill="' + h + '" opacity=".35"/>';
  s += '<circle cx="' + (40 + seed * 17 % 60) + '" cy="150" r="70" fill="' + h + '" opacity=".55"/><circle cx="' + (280 - seed * 11 % 50) + '" cy="30" r="34" fill="#fff" opacity=".55"/>';
  s += '<path d="M0 150Q80 128 160 146T320 140V180H0Z" fill="' + h + '" opacity=".75" stroke="' + INK + '" stroke-width="3"/>';
  tiles.forEach(function(t, i){
    var x = x0 + i * (tw + gap), fs = String(t).length > 3 ? tw * .27 : String(t).length > 2 ? tw * .34 : String(t).length > 1 ? tw * .46 : tw * .62;
    s += '<g transform="rotate(' + rot[(i + seed) % rot.length] + ' ' + (x + tw / 2) + ' ' + (y + tw / 2) + ')"><rect x="' + x + '" y="' + (y + 4) + '" width="' + tw + '" height="' + tw + '" rx="11" fill="' + INK + '" opacity=".22"/><rect x="' + x + '" y="' + y + '" width="' + tw + '" height="' + tw + '" rx="11" fill="' + fills[(i + seed) % fills.length] + '" stroke="' + INK + '" stroke-width="3.5"/>';
    s += '<text x="' + (x + tw / 2) + '" y="' + (y + tw / 2 + fs * .35) + '" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="' + fs.toFixed(1) + '" fill="' + INK + '">' + esc(t) + '</text></g>';
  });
  if (ic) s += '<g transform="translate(' + (x0 + total + 14) + ' 70)"><circle cx="24" cy="24" r="25" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/><g transform="translate(8 8)">' + iconSvg(ic, 32).replace('<svg viewBox="0 0 24 24" width="32" height="32"', '<svg viewBox="0 0 24 24" width="32" height="32" x="0" y="0"') + '</g></g>';
  return s + '</svg>';
}
function mascotE(mood, size){
  if (window.mascotaHero) return mascotaHero('sociales', size, mood || 'happy');
  mood = mood || 'happy';
  var eyes = {
    happy:'<circle cx="47" cy="52" r="5.5" fill="' + INK + '"/><circle cx="73" cy="52" r="5.5" fill="' + INK + '"/><circle cx="49" cy="50" r="1.8" fill="#fff"/><circle cx="75" cy="50" r="1.8" fill="#fff"/>',
    cheer:'<path d="M41 54Q47 46 53 54M67 54Q73 46 79 54" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>',
    wow:'<circle cx="47" cy="52" r="8" fill="' + INK + '"/><circle cx="73" cy="52" r="8" fill="' + INK + '"/><circle cx="49.5" cy="49" r="2.6" fill="#fff"/><circle cx="75.5" cy="49" r="2.6" fill="#fff"/>',
    think:'<circle cx="49" cy="49" r="5.5" fill="' + INK + '"/><circle cx="75" cy="49" r="5.5" fill="' + INK + '"/><circle cx="51" cy="47" r="1.8" fill="#fff"/><circle cx="77" cy="47" r="1.8" fill="#fff"/>',
    oops:'<path d="M42 50l10 5M52 50l-10 5M68 50l10 5M78 50l-10 5" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>'
  }[mood] || '';
  return '<svg viewBox="0 0 120 130" width="' + size + '" height="' + (size * 130 / 120).toFixed(0) + '" aria-hidden="true" class="mascot">'
    + '<ellipse cx="60" cy="123" rx="34" ry="5" fill="' + INK + '" opacity=".14"/>'
    + '<path d="M30 30L36 8L52 24ZM90 30L84 8L68 24Z" fill="#B9A5F1" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>'
    + '<ellipse cx="60" cy="68" rx="38" ry="44" fill="#B9A5F1" stroke="' + INK + '" stroke-width="3.5"/>'
    + '<ellipse cx="60" cy="82" rx="23" ry="28" fill="#ECE6FC" stroke="' + INK + '" stroke-width="3"/>'
    + '<circle cx="47" cy="52" r="14" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/><circle cx="73" cy="52" r="14" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' + eyes
    + '<path d="M55 62L60 72L65 62Z" fill="#FFB347" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'
    + '<path d="M24 66Q14 86 28 98" fill="#9B86E0" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/><path d="M96 66Q106 86 92 98" fill="#9B86E0" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>'
    + '<path d="M40 106L60 112L80 106L80 120L60 126L40 120Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M60 112V126" stroke="' + INK + '" stroke-width="3"/>'
    + '<path d="M48 108l9 1M48 113l9 1M63 109l9-1M63 114l9-1" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>'
    + '<path d="M44 114l-6 10M76 114l6 10" stroke="#FFB347" stroke-width="5" stroke-linecap="round"/></svg>';
}
function plantSvg(st, size){
  var L = function(d, c){ return '<path d="' + d + '" fill="' + c + '" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>'; }, body = '';
  if (st === 0) body = '<path d="M54 130C62 116 98 116 106 130Z" fill="#9A6B45" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="80" cy="120" rx="8" ry="5.5" fill="#FFD66B" stroke="' + INK + '" stroke-width="3" transform="rotate(-15 80 120)"/>';
  if (st === 1) body = '<path d="M80 134V108" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' + L('M80 112C68 114 58 104 58 92C72 92 80 100 80 112Z', '#83D7BC') + L('M80 108C80 96 88 88 102 88C102 100 94 108 80 108Z', '#B7E86B');
  if (st === 2) body = '<path d="M80 134V84" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' + L('M80 112C64 114 52 102 52 88C68 88 80 98 80 112Z', '#83D7BC') + L('M80 98C80 82 90 72 108 72C108 88 98 98 80 98Z', '#B7E86B') + L('M80 84C70 82 64 72 66 60C78 60 84 70 80 84Z', '#83D7BC');
  if (st >= 3) body = '<path d="M80 134V70" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M80 134V70" stroke="#C98F5E" stroke-width="3" stroke-linecap="round"/>' + (st === 4
    ? '<circle cx="80" cy="42" r="40" fill="#83D7BC" stroke="' + INK + '" stroke-width="3.5"/><circle cx="48" cy="58" r="26" fill="#B7E86B" stroke="' + INK + '" stroke-width="3.5"/><circle cx="112" cy="58" r="26" fill="#B7E86B" stroke="' + INK + '" stroke-width="3.5"/><circle cx="64" cy="34" r="6" fill="#FF827C" stroke="' + INK + '" stroke-width="2.5"/><circle cx="98" cy="44" r="6" fill="#FFD66B" stroke="' + INK + '" stroke-width="2.5"/>'
    : '<circle cx="80" cy="56" r="28" fill="#83D7BC" stroke="' + INK + '" stroke-width="3.5"/><circle cx="58" cy="72" r="18" fill="#B7E86B" stroke="' + INK + '" stroke-width="3.5"/><circle cx="102" cy="72" r="18" fill="#B7E86B" stroke="' + INK + '" stroke-width="3.5"/>');
  return '<svg viewBox="0 0 160 160" width="' + size + '" height="' + size + '" aria-hidden="true"><ellipse cx="80" cy="146" rx="52" ry="8" fill="' + INK + '" opacity=".12"/>' + body + '<path d="M50 132H110L104 154H56Z" fill="#FF827C" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/><rect x="46" y="126" width="68" height="12" rx="5" fill="#FFB1AB" stroke="' + INK + '" stroke-width="3.5"/></svg>';
}
function confetti(host){
  var cf = document.createElement('div'); cf.className = 'conf'; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  var cols = ['#FF827C','#FFD66B','#59B9E9','#83D7BC','#B9A5F1','#F7C8D9'];
  for (var i = 0; i < 46; i++){ var p = document.createElement('i'); p.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + cols[i % 6] + ';animation-delay:' + Math.random() * .6 + 's;animation-duration:' + (1.8 + Math.random() * 1.4) + 's;transform:rotate(' + Math.floor(Math.random() * 360) + 'deg)'; cf.appendChild(p); }
  host.appendChild(cf); setTimeout(function(){ cf.remove(); }, 3600);
}
var tone = function(seq){ try { var A = window.AudioContext || window.webkitAudioContext, c = tone.c || (tone.c = new A()), t = c.currentTime; seq.forEach(function(s){ var o = c.createOscillator(), g = c.createGain(); o.frequency.value = s[0]; o.type = 'sine'; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + s[1]); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + s[1]); t += s[1] * .7; }); } catch(_){} };

/* ---------- héroe ---------- */
function renderHero(){
  var letters = [['🗺️','left:2%;top:6%;--r:-9deg','#DDF5EC'],['🇨🇴','right:3%;top:8%;--r:8deg','#DDF1FC'],['🏛️','left:0;top:50%;--r:-6deg','#ECE6FC'],['🎭','right:2%;top:48%;--r:10deg','#FFF1C9'],['🧭','left:30%;top:-2%;--r:-3deg','#fff'],['🌎','right:22%;bottom:3%;--r:6deg','#FCE3EC']];
  $('#hero-scene').innerHTML = '<svg viewBox="0 0 480 480" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><circle cx="240" cy="250" r="190" fill="#DDF1FC" stroke="' + INK + '" stroke-width="4"/><circle cx="240" cy="250" r="150" fill="#FFF1C9" opacity=".9"/><path d="M60 360Q140 320 240 350T420 340L420 420Q240 470 60 420Z" fill="#83D7BC" stroke="' + INK + '" stroke-width="4"/></svg>'
    + '<div class="hm">' + (window.mascotaHero ? mascotaHero('sociales', 240) : mascotE('cheer', 240)) + '</div><div class="hb">¡Hola! Soy Oso. ¡Descubramos nuestro mundo!</div>'
    + letters.map(function(l, i){ return '<div class="hnum" style="' + l[1] + ';animation-delay:-' + i + 's"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="9" width="54" height="54" rx="12" fill="' + INK + '" opacity=".2"/><rect x="5" y="5" width="54" height="54" rx="12" fill="' + l[2] + '" stroke="' + INK + '" stroke-width="3.5"/><text x="32" y="43" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="30" fill="' + INK + '">' + l[0] + '</text></svg></div>'; }).join('');
  $('#q-cats').textContent = D.MUNDOS.length; $('#q-games').textContent = D.TARJETAS.length;
}

/* ---------- mundos ---------- */
var F = {mundo:null, grado:'all', hab:'all', lvl:'all', fav:false};
var GL_N = 12, GL_KEY = '';
function worldCount(id){ return D.TARJETAS.filter(function(c){ return c.m === id; }).length; }
function renderCats(){
  $('#cats').innerHTML = D.MUNDOS.map(function(m, i){
    var cs = D.TARJETAS.filter(function(c){ return c.m === m.id; }), n = cs.length, got = cs.reduce(function(s, c){ return s + cardStars(c); }, 0), tot = n * 3, pct = tot ? Math.round(got / tot * 100) : 0, k = col(m.col);
    return '<button class="cat world" type="button" data-cat="' + m.id + '" aria-pressed="' + (F.mundo === m.id) + '" style="--t:' + k[0] + ';--c:' + k[1] + '">'
      + '<span class="wsc">' + artSvg(m.tiles, m.col, null, i + 2) + '<span class="wnum">' + (i + 1) + '</span></span>'
      + '<span class="wbd"><h3>' + esc(m.n) + '</h3><p>' + esc(m.d) + '</p><span class="wbar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>'
      + '<span class="cnt"><span>' + n + (n === 1 ? ' juego' : ' juegos') + '</span><span class="wst">' + got + '/' + tot + ' ' + starsRow(1, 1, 16) + '</span></span></span></button>';
  }).join('');
}

/* ---------- filtros ---------- */
function renderFilters(){
  var b = function(attr, v, label, on){ return '<button class="fbtn" type="button" ' + attr + '="' + v + '" aria-pressed="' + on + '">' + label + '</button>'; };
  $('#f-cat').innerHTML = '<b>Mundo</b>' + b('data-fcat', '', 'Todos', !F.mundo) + D.MUNDOS.map(function(m){ return b('data-fcat', m.id, esc(m.n), F.mundo === m.id); }).join('');
  $('#f-age').innerHTML = '<b>Grado</b>' + b('data-grado', 'all', 'Todos', F.grado === 'all') + [0,1,2,3,4,5].map(function(g){ return b('data-grado', g, gLabel(g), F.grado === g); }).join('');
  $('#f-hab').innerHTML = '<b>Habilidad</b>' + b('data-hab', 'all', 'Todas', F.hab === 'all') + D.HABS.map(function(h){ return b('data-hab', h[0], esc(h[1]), F.hab === h[0]); }).join('');
  $('#f-lvl').innerHTML = '<b>Dificultad</b>' + b('data-lvl', 'all', 'Todas', F.lvl === 'all') + D.NIVELES.map(function(n, i){ return b('data-lvl', i, n, F.lvl === i); }).join('');
  $('#f-fav').setAttribute('aria-pressed', F.fav);
}
function filtered(){
  return D.TARJETAS.filter(function(c){
    return (!F.mundo || c.m === F.mundo) && (F.hab === 'all' || c.h === F.hab) && (F.lvl === 'all' || c.nv === F.lvl)
      && (F.grado === 'all' || c.gr.indexOf(F.grado) >= 0) && (!F.fav || H.favs.indexOf(c.id) >= 0);
  });
}
var LVC = ['var(--mint-d)', 'var(--sun-d)', 'var(--rose-d)'];
function cardHtml(c){
  var m = MUN[c.m], k = col(m.col), fav = H.favs.indexOf(c.id) >= 0, ns = cardStars(c), seed = D.TARJETAS.indexOf(c);
  var vs = F.grado === 'all' ? c.vs : c.vs.filter(function(v){ return v.gr.indexOf(F.grado) >= 0; });
  var acts = vs.length === 1
    ? '<a class="btn dark" href="/ciencias/jugar/?j=' + vs[0].id + '">¡Jugar! <svg width="18" height="18"><use href="#i-arr"/></svg></a>'
    : '<p class="ver">Elige una versión</p><div class="vers" role="group" aria-label="Versiones de ' + esc(c.t) + '">' + vs.map(function(v){ var st = starsOf(v.id); return '<a class="vp' + (st ? ' hecho' : '') + '" href="/ciencias/jugar/?j=' + v.id + '">' + (st ? '<i aria-hidden="true">✓</i>' : '') + esc(v.l) + '</a>'; }).join('') + '</div>';
  return '<article class="gc" style="--t:' + k[0] + ';--c:' + k[1] + ';--t2:' + LVC[c.nv] + '">'
    + '<div class="th">' + artSvg(c.tiles, m.col, c.ic, seed)
    + '<button class="fav" type="button" data-fav="' + c.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de' : 'Guardar en') + ' favoritos: ' + esc(c.t) + '"><svg viewBox="0 0 24 24" stroke-linejoin="round"><use href="#i-heart2"/></svg></button>'
    + '<span class="gstars" aria-label="' + ns + ' de 3 estrellas">' + starsRow(ns, 3, 22) + '</span></div>'
    + '<div class="bd"><h3>' + esc(c.t) + '</h3><p class="sk">Aprendo a: ' + esc(c.ap) + '</p>'
    + '<div class="mchips"><span>' + esc(fmtG(c, vs)) + '</span><span>' + esc(c.tm) + '</span><span class="lv">' + D.NIVELES[c.nv] + '</span></div>' + acts + '</div></article>';
}
function fmtG(c, vs){ var u = {}; vs.forEach(function(v){ v.gr.forEach(function(g){ u[g] = 1; }); }); return fmtGrados(Object.keys(u).map(Number)); }
function renderGames(){
  var all = filtered(), key = JSON.stringify(F);
  if (key !== GL_KEY){ GL_KEY = key; GL_N = 12; }
  var list = all.slice(0, GL_N);
  $('#rcount').textContent = all.length ? (all.length > list.length ? 'Mostrando ' + list.length + ' de ' + all.length + ' juegos' : 'Mostrando ' + all.length + (all.length === 1 ? ' juego' : ' juegos')) : 'No hay juegos con estos filtros';
  var ga = $('#gl-all'); ga.hidden = all.length <= list.length;
  var nx = (F.hab !== 'all') + (F.lvl !== 'all') + (F.fav ? 1 : 0), mb = $('#f-mas'); mb.firstChild.textContent = nx ? 'Más filtros (' + nx + ') ' : 'Más filtros ';
  $('#gl').innerHTML = (all.length ? list.map(cardHtml).join('') : '<div class="empty"><div style="display:flex;justify-content:center">' + mascotE('think', 90) + '</div><b style="font:800 22px var(--display)">Ups, por aquí no hay juegos</b><p style="margin-top:6px;color:var(--ink-2)">Prueba con otros filtros.</p><button class="btn sm" type="button" id="f-reset2" style="margin-top:14px">Quitar filtros</button></div>')
    + (all.length > list.length ? '<div class="gmore"><button class="btn" type="button" id="gl-more">Ver más juegos <svg width="18" height="18"><use href="#i-arr"/></svg></button></div>' : '');
}
function refreshGames(){ renderCats(); renderFilters(); renderGames(); }
function resetFilters(){ F.mundo = null; F.grado = 'all'; F.hab = 'all'; F.lvl = 'all'; F.fav = false; refreshGames(); }

/* ---------- ruleta ---------- */
var wheelRot = 0, spinning = false;
function buildWheel(){
  var n = D.MUNDOS.length, R = 190, pt = function(a){ return [200 + R * Math.sin(a * Math.PI / 180), 200 - R * Math.cos(a * Math.PI / 180)]; };
  var h = '<circle cx="200" cy="200" r="196" fill="#fff" stroke="' + INK + '" stroke-width="6"/>';
  D.MUNDOS.forEach(function(m, i){
    var a0 = i * 360 / n, a1 = (i + 1) * 360 / n, mid = (a0 + a1) / 2, p0 = pt(a0), p1 = pt(a1);
    h += '<path d="M200 200L' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + 'A' + R + ' ' + R + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + 'Z" fill="' + HEX[m.col] + '" stroke="' + INK + '" stroke-width="3"/>';
    h += '<g transform="rotate(' + mid.toFixed(1) + ' 200 200)"><text x="200" y="92" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="40" fill="' + INK + '">' + esc(m.tiles[0]) + '</text><text x="200" y="64" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="15" fill="' + INK + '">' + esc(m.corto) + '</text></g>';
  });
  $('#wheel').innerHTML = h;
  $('#rbox .rmas').innerHTML = mascotE('happy', 72);
}
var pick = function(a){ return a[Math.floor(Math.random() * a.length)]; };
function spinWheel(){
  if (spinning) return; spinning = true;
  var sp = $('#spin'); if (sp) sp.disabled = true; $('#hub').disabled = true;
  var n = D.MUNDOS.length, wi = Math.floor(Math.random() * n), w = D.MUNDOS[wi], theta = (wi + .5) * 360 / n + (Math.random() - .5) * .6 * 360 / n;
  var cur = ((wheelRot % 360) + 360) % 360, delta = (((360 - theta - cur) % 360) + 360) % 360;
  wheelRot += 1800 + delta; $('#wheel').style.transform = 'rotate(' + wheelRot + 'deg)';
  var box = $('#rbox'); box.innerHTML = '<div class="rmas">' + mascotE('wow', 72) + '</div><span class="eyebrow" style="--c:var(--coral)"><i></i>Girando…</span><p class="big">¿Qué nos tocará?</p>';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(function(){
    var c = pick(D.TARJETAS.filter(function(t){ return t.m === w.id; })), v = pick(c.vs);
    box.innerHTML = '<div class="rmas">' + mascotE('cheer', 72) + '</div><span class="eyebrow" style="--c:var(--coral)"><i></i>Te tocó</span><p class="big" id="r-cat">' + esc(w.n) + '</p><p class="lead" style="font-size:18px">Juega «' + esc(c.t) + (c.vs.length > 1 ? ': ' + esc(v.l) : '') + '»: ' + esc(c.d) + '</p>'
      + '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px"><a class="btn dark" id="r-go" href="/ciencias/jugar/?j=' + v.id + '">¡Jugar! <svg width="18" height="18"><use href="#i-arr"/></svg></a><button class="btn" type="button" id="spin2">Girar otra vez</button></div>';
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    spinning = false; $('#hub').disabled = false; tone([[660,.12],[880,.2]]);
  }, reduce ? 50 : 4300);
}

/* ---------- reto del día ---------- */
var localDay = function(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
var dayNum = function(){ var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
var RP = store.get('sc_soc_reto', {age: 7, lvl: 1}), RC = null;
var RNIV = ['Explorador', 'Descubridor', 'Desafío'];
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffled(a, r){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
var TIPOS = ['pregunta', 'adivinanza', 'vf', 'completa'];
function genReto(day, age, lvl){
  var dn = dayNum(), tipo = TIPOS[dn % 4], idx = Math.floor(dn / 4) % 4, base = age <= 6 ? 0 : age <= 8 ? 1 : 2, el = Math.max(0, Math.min(2, base + lvl - 1)), r = rng(dn * 31 + age * 7 + lvl), R = D.RET;
  if (tipo === 'pregunta'){
    var p = R.pregunta[el][idx], o = shuffled([p[1], p[2], p[3]], r);
    return {tipo:'pregunta', et:'Pregunta del día', q:p[0], opts:o, ok:p[1], vis:'<div class="evis"><b>🗺️</b></div>', pista:'Piensa en lo que sabes de Colombia, de tu barrio o de tu casa.', bien:'¡Muy bien! ' + p[4]};
  }
  if (tipo === 'adivinanza'){
    var a = R.adivinanza[el][idx], cor = a[1][a[2]], oo = shuffled(a[1], r);
    return {tipo:'adivinanza', et:'Adivinanza científica', q:a[0], opts:oo, ok:cor, vis:'<div class="evis"><b>¿?</b></div>', pista:'Lee otra vez cada pista, despacio.', bien:'¡Lo adivinaste! Era «' + cor + '».'};
  }
  if (tipo === 'vf'){
    var v = R.vf[el][idx];
    return {tipo:'vf', et:'¿Verdadero o falso?', q:v[0], opts:['Verdadero', 'Falso'], ok:v[1] ? 'Verdadero' : 'Falso', vis:'<div class="evis"><b>' + (v[1] ? '✅' : '❓') + '</b></div>', pista:'Piensa si lo has visto o si podrías comprobarlo.', bien:'¡Correcto! ' + v[2]};
  }
  var c = R.completa[el][idx], cc = c[1][c[2]], oc = shuffled(c[1], r);
  return {tipo:'completa', et:'Completa la oración', q:c[0].replace('___', '______'), opts:oc, ok:cc, vis:'<div class="evis"><b>' + esc(c[0].replace('___', '…')) + '</b></div>', pista:'Lee la oración con cada opción y elige la que tiene sentido.', bien:'¡Excelente! «' + c[0].replace('___', cc) + '»'};
}
var retoKey = function(age, lvl){ return localDay() + '|' + age + '|' + lvl; };
function renderReto(){
  RC = genReto(localDay(), RP.age, RP.lvl);
  var done = !!H.retoK[retoKey(RP.age, RP.lvl)];
  var chips = function(arr, cur, attr, hecho){ return arr.map(function(v){ return '<button type="button" ' + attr + '="' + v[0] + '" aria-pressed="' + (v[0] === cur) + '"' + (attr === 'data-rage' ? ' aria-label="' + v[0] + ' años"' : '') + ' class="' + (hecho(v[0]) ? 'hecho' : '') + '">' + v[1] + '</button>'; }).join(''); };
  var sel = '<div class="rsel"><div class="grp"><b>Edad en años</b>' + chips([5,6,7,8,9,10,11].map(function(a){ return [a, a]; }), RP.age, 'data-rage', function(a){ return H.retoK[retoKey(a, RP.lvl)]; }) + '</div><div class="grp"><b>Nivel</b>' + chips(RNIV.map(function(n, i){ return [i, n]; }), RP.lvl, 'data-rlvl', function(l){ return H.retoK[retoKey(RP.age, l)]; }) + '</div></div>';
  var opts = RC.opts ? '<div class="opts" role="group" aria-label="Respuestas">' + RC.opts.map(function(o){ return '<button class="opt txt" type="button" data-reto="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' : '<div class="opts"><button class="opt txt" type="button" data-reto="listo">¡Ya lo leí en voz alta!</button></div>';
  $('#reto-box').innerHTML = '<div><span class="eyebrow" style="--c:var(--coral)"><i></i>Hoy · ' + new Date().toLocaleDateString('es-CO', {day:'numeric', month:'long'}) + '</span>' + sel + '<span class="rtype">' + esc(RC.et) + '</span><h3>' + esc(RC.q) + '</h3>' + opts
    + '<div class="fb" id="reto-fb" role="status" aria-live="polite">' + (done ? '¡Ya resolviste este reto! Prueba otra edad o nivel, o vuelve mañana para uno nuevo.' : '') + '</div></div>'
    + '<div class="rside"><div id="reto-m">' + mascotE(done ? 'cheer' : 'think', 84) + '</div><div class="rvis" id="reto-vis">' + RC.vis + '</div></div>';
  if (done){ var b = $$('#reto-box [data-reto]').filter(function(x){ return x.dataset.reto === String(RC.ok); })[0]; if (b) b.classList.add('sol'); }
}
function answerReto(btn){
  var fb = $('#reto-fb'), m = $('#reto-m');
  if (btn.dataset.reto === String(RC.ok)){
    btn.classList.add('good'); fb.className = 'fb ok'; fb.textContent = RC.bien; tone([[660,.12],[880,.2]]); confetti($('#reto-box')); m.innerHTML = mascotE('cheer', 84);
    var k = retoKey(RP.age, RP.lvl);
    if (!H.retoK[k]){
      H.retoK[k] = 1; var extra = '';
      if (!H.reto[localDay()]){ H.reto[localDay()] = 1; extra = ' ¡Ganaste 1 semilla!'; } else extra = ' Ya tenías la semilla de hoy; sigue practicando.';
      saveH(); renderLogros(); updateStars(); fb.textContent += extra;
      $$('#reto-box [data-rage]').forEach(function(b){ if (+b.dataset.rage === RP.age) b.classList.add('hecho'); });
      $$('#reto-box [data-rlvl]').forEach(function(b){ if (+b.dataset.rlvl === RP.lvl) b.classList.add('hecho'); });
    }
  } else {
    fb.className = 'fb bad'; fb.textContent = 'Casi. Pista: ' + RC.pista; tone([[260,.22]]); m.innerHTML = mascotE('oops', 84); btn.classList.add('no');
    setTimeout(function(){ btn.classList.remove('no'); m.innerHTML = mascotE('think', 84); }, 900);
  }
}

/* ---------- logros ---------- */
var INSIG = [['Cuerpo','🧠',['sentidos','organos','comida']], ['Animales','🐾',['donde-viven','vertebrados','crias','mariposa','animal-oculto','seres-ahorcado']], ['Plantas','🌱',['partes-planta','ciclo-planta','necesita-planta']], ['Materia','🧊',['estados','energia','materiales']], ['Espacio','🪐',['ciclo-agua','sistema-solar','clima']], ['Planeta','♻️',['reciclaje','vivos']], ['Lectura','🔎',['lee-agua','sopa','ecosistema']]];
function renderLogros(){
  var s = totalSemillas(), st = stageOf(s), nx = STAGES[st + 1], pct = nx ? Math.round((s - STAGES[st].n) / (nx.n - STAGES[st].n) * 100) : 100;
  var plays = CAT.filter(function(j){ return starsOf(j.id) > 0; }).length;
  var med = MEDALS.map(function(m){ return '<div class="medal ' + (s >= m.n ? 'on' : '') + '" style="--c:' + m.c + '"><i>' + m.n + '</i>' + m.t + '</div>'; }).join('');
  var bad = INSIG.map(function(b, i){ var on = b[2].some(function(id){ return TBY[id] && cardStars(TBY[id]) > 0; });
    return '<div class="badge2 ' + (on ? 'on' : '') + '" style="--t:' + ['var(--sky)','var(--mint)','var(--sun)','var(--rose)','var(--lilac)','var(--pink)','var(--sun)'][i] + '"><svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true"><rect x="6" y="6" width="52" height="52" rx="12" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/><text x="32" y="' + (b[1].length > 2 ? 39 : 42) + '" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="' + (b[1].length > 2 ? 17 : 26) + '" fill="' + INK + '">' + esc(b[1]) + '</text></svg><span>' + b[0] + '</span></div>'; }).join('');
  var favs = H.favs.map(function(id){ return TBY[id]; }).filter(Boolean).map(function(c){ return '<a class="btn sm" href="#juegos" data-gofav="' + c.id + '">' + esc(c.t) + '</a>'; }).join('');
  $('#logros-box').innerHTML = '<div class="lbox"><h3>Mi plantita crece</h3><div class="grow">' + plantSvg(st, 150) + '<div><div class="bigstars"><svg viewBox="0 0 64 64" style="--c:#FFD66B"><use href="#i-star"/></svg><span>' + s + '</span></div><b style="font:800 20px var(--display)">' + STAGES[st].t + '</b></div></div>'
    + '<div class="pbar2" aria-hidden="true"><i style="width:' + pct + '%"></i></div><p style="margin-top:8px;color:var(--ink-2);font-size:15px">' + (nx ? 'Te faltan ' + (nx.n - s) + (nx.n - s === 1 ? ' semilla' : ' semillas') + ' para ser «' + nx.t + '».' : '¡Tu plantita ya es un gran árbol!') + '</p>'
    + '<p style="margin-top:4px;color:var(--ink-2);font-size:15px">' + (plays ? 'Has jugado ' + plays + (plays === 1 ? ' juego.' : ' juegos.') : 'Termina un juego para regar tu semilla.') + '</p>'
    + '<div class="medals">' + med + '</div><button type="button" class="linkbtn" id="reset-prog">Borrar mi progreso</button></div>'
    + '<div class="lbox"><h3>Mis insignias</h3><div class="badges">' + bad + '</div><h3 style="margin-top:22px">Mis favoritos</h3>' + (favs ? '<div class="favs">' + favs + '</div>' : '<p style="color:var(--ink-2);font-size:15px">Toca el corazón de un juego para guardarlo aquí.</p>')
    + '<p class="note2" style="margin-top:16px">Todo se guarda solo en este dispositivo. No pedimos nombre, correo ni ningún dato personal.</p></div>';
}

/* ---------- videos y exploración libre (próximamente) ---------- */
var VIDS = [['Mi comunidad y mi barrio', 'Recorre la escuela, la plaza y los oficios de tu barrio.', ['🏘️','🧑‍🔧','🏫'], 'rose'], ['Colombia y sus regiones', 'Un viaje por las seis regiones naturales del país.', ['🗺️','⛰️','🌊'], 'mint'], ['El camino a la independencia', 'Los hechos que recordamos el 20 de julio y el 7 de agosto.', ['📜','⚔️','🇨🇴'], 'sun']];
var LIBRE = [['Mi mapa de Colombia', 'Toca cada región y descubre un dato.', ['🗺️','🇨🇴'], 'mint', 'varita'], ['Línea del tiempo', 'Arma tu propia línea del tiempo con hechos y fechas.', ['⏳','📜'], 'lilac', 'libro'], ['Mi barrio', 'Dibuja y ubica los lugares de tu barrio.', ['🏫','🏥','⛪'], 'sun', 'gema'], ['Fiestas de mi región', 'Elige una fiesta y conoce su música, baile y comida.', ['🎭','🪗','🌸'], 'sky', 'estrella']];
function renderSoon(){
  $('#vl').innerHTML = VIDS.map(function(v, i){ var k = col(v[3]); return '<div class="vc soon" style="--t:' + k[0] + '"><span class="cv">' + artSvg(v[2], v[3], 'estrella', i + 1) + '<span class="pl" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24"><use href="#i-play"/></svg></span></span><span class="bd"><h3>' + esc(v[0]) + '</h3><p>' + esc(v[1]) + '</p><span class="mchips"><span>Próximamente</span></span></span></div>'; }).join('');
  $('#free').innerHTML = LIBRE.map(function(f, i){ var k = col(f[3]); return '<div class="fr soon" style="--t:' + k[0] + '"><span class="wsc">' + artSvg(f[2], f[3], f[4], i + 3) + '</span><span class="wbd"><h3>' + esc(f[0]) + '</h3><p>' + esc(f[1]) + '</p><span class="btn sm" style="align-self:flex-start;opacity:.7">Próximamente</span></span></div>'; }).join('');
}

/* ---------- materiales para imprimir ---------- */
var PIEZAS = (window.CIENCIAS.piezas || []).filter(function(p){ return p.area === 'sociales'; });
PIEZAS.forEach(function(p){ p.gr = parseGrados(p.grado); });
var MB = {g:'todas'};
function mbEdad(){ var e = +store.get('sc_soc_edad', 0); return e >= 5 && e <= 10 ? e : 7; }
var PTIPO = {experimento:['Experimento','sun'], actividad:['Actividad','mint'], ficha:['Ficha','sky'], articulo:['Artículo','lilac'], libro:['Libro interactivo','rose']};
function matCard(p){
  var t = PTIPO[p.tipo] || PTIPO.articulo, k = col(t[1]), rango = fmtGrados(p.gr);
  return '<article class="ac" style="--t:' + k[0] + ';--c:' + k[1] + '"><div class="art">' + artSvg([p.icono], t[1], null, 1).replace('class="sc"', 'class="sc" style="position:absolute;inset:0;width:100%;height:100%"') + '<span class="edtag">' + esc(rango) + '</span></div>'
    + '<div class="bd"><h3>' + esc(p.titulo) + '</h3><p>' + esc(p.desc) + '</p><div class="mchips"><span>' + esc(t[0]) + '</span><span>' + esc(rango) + '</span></div><div class="row"><a class="btn dark" href="/ciencias/pieza/?p=' + p.id + '">▶ Leer y aprender</a></div></div></article>';
}
function renderMateriales(){
  var e = mbEdad(), gr = e - 5;
  $('#mEdad').innerHTML = [5,6,7,8,9,10].map(function(n){ return '<button type="button" data-medad="' + n + '" aria-pressed="' + (n === e) + '" aria-label="' + n + ' años"><svg viewBox="0 0 64 64" width="40" height="40" aria-hidden="true"><rect x="6" y="6" width="52" height="52" rx="12" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/><text x="32" y="43" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="30" fill="' + INK + '">' + '🌱🐛🌿🦋🌻🌳'.match(/./gu)[n - 5] + '</text></svg><b>' + n + '</b><small>años</small></button>'; }).join('');
  var tipos = []; PIEZAS.forEach(function(p){ if (tipos.indexOf(p.tipo) < 0) tipos.push(p.tipo); });
  $('#mTipos').innerHTML = ['todas'].concat(tipos).map(function(g){ return '<button type="button" data-mtipo="' + esc(g) + '" aria-pressed="' + (g === MB.g) + '">' + (g === 'todas' ? 'Todas' : esc((PTIPO[g] || [g])[0])) + '</button>'; }).join('');
  var lista = PIEZAS.filter(function(p){ return MB.g === 'todas' || p.tipo === MB.g; }), si = lista.filter(function(p){ return p.gr.indexOf(gr) >= 0; }), no = lista.filter(function(p){ return p.gr.indexOf(gr) < 0; });
  $('#mRec').innerHTML = 'Para <b>' + e + ' años</b> hay <b>' + PIEZAS.filter(function(p){ return p.gr.indexOf(gr) >= 0; }).length + ' páginas</b> para leer, escuchar y hacer.';
  $('#mCards').innerHTML = si.map(matCard).join('') || '<div class="empty">No hay páginas de este tipo para esta edad todavía.</div>';
  $('#mOtras').innerHTML = no.length ? '<div class="mot"><h3>También hay para otras edades</h3><p style="color:var(--ink-2)">Cambia la edad arriba para ver las recomendadas.</p><div class="ml2">' + no.map(matCard).join('') + '</div></div>' : '';
}

/* ---------- familias y docentes ---------- */
var FAM = {sel:'sentidos', q:''};
var norm = function(x){ return String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
function famOpts(){
  var q = norm(FAM.q.trim());
  var ok = D.TARJETAS.filter(function(c){ return !q || norm(c.t).indexOf(q) >= 0 || c.id === FAM.sel; });
  return D.MUNDOS.map(function(m){ var l = ok.filter(function(c){ return c.m === m.id; }); return l.length ? '<optgroup label="' + esc(m.n) + '">' + l.map(function(c){ return '<option value="' + c.id + '"' + (c.id === FAM.sel ? ' selected' : '') + '>' + esc(c.t) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('');
}
function renderFam(){
  var c = TBY[FAM.sel] || D.TARJETAS[0], g = D.GUIA[c.id] || ['', '', '', ''], m = MUN[c.m], seed = D.TARJETAS.indexOf(c);
  var bl = [['Habilidad que trabaja', g[0], 'sky', '🎯'], ['Cómo acompañar', g[1], 'sun', '🤝'], ['Qué observar', g[2], 'lilac', '👀'], ['Materiales para casa o aula', g[3], 'rose', '✂️']].map(function(b){ var k = col(b[2]); return '<div class="fb" style="--t:' + k[0] + ';--c:' + k[1] + '"><span class="fi" aria-hidden="true">' + b[3] + '</span><div><h4>' + b[0] + '</h4><p>' + esc(b[1] || '—') + '</p></div></div>'; }).join('');
  $('#fam').innerHTML = '<div class="fp"><p class="fq">1 · Elige un juego</p><div class="fsel"><label for="fam-q">Buscar un juego</label><input type="search" id="fam-q" placeholder="Escribe parte del nombre" autocomplete="off" value="' + esc(FAM.q) + '"><label for="fam-sel">Juego</label><select id="fam-sel">' + famOpts() + '</select></div></div>'
    + '<div class="fl"><div class="fth" aria-hidden="true">' + artSvg(c.tiles, m.col, c.ic, seed) + '</div><h4 class="ftit">' + esc(c.t) + '</h4><div class="mchips"><span>' + esc(c.gtxt) + '</span><span>' + esc(m.n) + '</span><span class="lv" style="--t2:' + LVC[c.nv] + '">' + D.NIVELES[c.nv] + '</span></div>'
    + '<a class="btn dark fgo" href="/ciencias/jugar/?j=' + c.vs[0].id + '"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>¡Jugar ahora!</a></div>'
    + '<div class="fr2"><p class="fq">2 · Así acompañas · <span id="fnom">' + esc(c.t) + '</span></p><div class="fbs">' + bl + '</div></div>';
  $('#gguia').innerHTML = '<h3>Qué esperar en cada grado</h3><div class="gg">' + D.GRADOS_GUIA.map(function(x){ return '<div class="gi2"><b>' + x[0] + '</b><p>' + x[1] + '</p></div>'; }).join('') + '</div><p class="note2" style="margin-top:14px">¿Quieres aprender antes de jugar? Mira las páginas de <a href="#materiales">Aprende y descubre</a>.</p>';
}

/* ---------- menú ---------- */
var drawer = $('#drawer'), burger = $('#burger'), moreB = $('#more-b'), moreM = $('#more-m'), upB = $('#up');
function setMenu(open){ if (open) drawer.style.top = Math.round($('.hdr').getBoundingClientRect().bottom + 8) + 'px'; drawer.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Cerrar el menú' : 'Abrir el menú'); }
function setMore(o){ moreB.setAttribute('aria-expanded', o); moreM.hidden = !o; }
var SEC_IDS = ['categorias','juegos','ruleta','reto','logros','videos','materiales','libre','familias'];
var SEC_NAV = {categorias:'juegos', juegos:'juegos', ruleta:'juegos', reto:'reto', logros:'logros', videos:'libre', materiales:'materiales', libre:'libre', familias:'familias'};
var navAll = $$('#nav a, #drawer a, .prof');
function marcarMenu(){
  var lim = innerHeight * .4, act = null;
  SEC_IDS.forEach(function(id){ var el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= lim) act = id; });
  var last = document.getElementById('familias'); if (act && last && last.getBoundingClientRect().bottom < innerHeight * .4) act = null;
  var dest = act ? SEC_NAV[act] : null;
  navAll.forEach(function(a){ var on = !!dest && a.getAttribute('href') === '#' + dest; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  var enMas = act === 'libre' || act === 'videos'; moreB.classList.toggle('on', enMas); if (enMas) moreB.setAttribute('aria-current', 'page'); else moreB.removeAttribute('aria-current');
  upB.hidden = scrollY < 600;
}
function initMenu(){
  burger.addEventListener('click', function(){ setMenu(!drawer.classList.contains('open')); });
  drawer.addEventListener('click', function(e){ if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', function(e){ if (drawer.classList.contains('open') && !e.target.closest('#drawer') && !e.target.closest('#burger')) setMenu(false); if (!moreM.hidden && !e.target.closest('.more')) setMore(false); });
  moreB.addEventListener('click', function(){ setMore(moreM.hidden); });
  moreM.addEventListener('click', function(e){ if (e.target.closest('a')) setMore(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !moreM.hidden){ setMore(false); moreB.focus(); } });
  var hdr = $('.hdr'), last = scrollY, tick = false;
  function mover(){ tick = false; var y = Math.max(0, scrollY), d = y - last; if (Math.abs(d) < 6) return; var ab = drawer.classList.contains('open') || !moreM.hidden; if (y < 120 || d < 0 || ab) hdr.classList.remove('oculto'); else hdr.classList.add('oculto'); last = y; }
  var mm = false;
  addEventListener('scroll', function(){ if (!tick){ tick = true; requestAnimationFrame(mover); } if (!mm){ mm = true; requestAnimationFrame(function(){ mm = false; marcarMenu(); }); } }, {passive:true});
  addEventListener('resize', marcarMenu);
  hdr.addEventListener('focusin', function(){ hdr.classList.remove('oculto'); });
  upB.addEventListener('click', function(){ scrollTo({top:0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); });
  var wm = $('#wa-m');
  setTimeout(function(){ try { if (!localStorage.getItem('sc_wa_cerrado')) { wm.classList.add('show'); setTimeout(function(){ wm.classList.remove('show'); }, 9000); } } catch(_){ wm.classList.add('show'); } }, 2500);
  $('#wa-x').addEventListener('click', function(){ wm.classList.remove('show'); try { localStorage.setItem('sc_wa_cerrado', '1'); } catch(_){} });
  $('#wa-b').addEventListener('click', function(){ wm.classList.remove('show'); });
  $$('[data-wa]').forEach(function(a){ a.href = waLink(); });
  $$('[data-nombre-corto]').forEach(function(e){ e.textContent = CONFIG.nombreCorto; });
  setTimeout(marcarMenu, 0);
}

/* ---------- eventos ---------- */
document.addEventListener('click', function(e){
  var t = e.target, el;
  if ((el = t.closest('[data-cat]'))){ F.mundo = F.mundo === el.dataset.cat ? null : el.dataset.cat; refreshGames(); if (F.mundo) $('#juegos').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); return; }
  if ((el = t.closest('[data-fcat]'))){ F.mundo = el.dataset.fcat || null; refreshGames(); return; }
  if ((el = t.closest('[data-grado]'))){ F.grado = el.dataset.grado === 'all' ? 'all' : +el.dataset.grado; refreshGames(); return; }
  if ((el = t.closest('[data-hab]'))){ F.hab = el.dataset.hab; refreshGames(); return; }
  if ((el = t.closest('[data-lvl]'))){ F.lvl = el.dataset.lvl === 'all' ? 'all' : +el.dataset.lvl; refreshGames(); return; }
  if (t.closest('#f-fav')){ F.fav = !F.fav; refreshGames(); return; }
  if (t.closest('#f-reset') || t.closest('#f-reset2')){ resetFilters(); return; }
  if (t.closest('#gl-all')){ GL_N = 9999; renderGames(); $('#gl').scrollIntoView({block:'start'}); return; }
  if (t.closest('#gl-more')){ GL_N += 12; renderGames(); var g = $('#gl .gc:nth-child(' + (GL_N - 11) + ') a'); if (g) g.focus(); return; }
  if (t.closest('#f-mas')){ var b = $('#f-mas'), o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); $('#fmas').hidden = !o; return; }
  if ((el = t.closest('[data-fav]'))){ var id = el.dataset.fav, i = H.favs.indexOf(id); if (i >= 0) H.favs.splice(i, 1); else H.favs.push(id); saveH(); renderGames(); renderLogros(); toast(i >= 0 ? 'Quitado de tus favoritos' : 'Guardado en tus favoritos'); return; }
  if ((el = t.closest('[data-gofav]'))){ F = {mundo:null, grado:'all', hab:'all', lvl:'all', fav:true}; refreshGames(); return; }
  if (t.closest('#hub') || t.closest('#spin') || t.closest('#spin2')){ spinWheel(); return; }
  if ((el = t.closest('[data-rage]'))){ RP.age = +el.dataset.rage; store.set('sc_soc_reto', RP); renderReto(); return; }
  if ((el = t.closest('[data-rlvl]'))){ RP.lvl = +el.dataset.rlvl; store.set('sc_soc_reto', RP); renderReto(); return; }
  if ((el = t.closest('[data-reto]'))){ if (!el.classList.contains('good')) answerReto(el); return; }
  if ((el = t.closest('[data-medad]'))){ store.set('sc_soc_edad', +el.dataset.medad); renderMateriales(); renderImprimir(); return; }
  if ((el = t.closest('[data-mtipo]'))){ MB.g = el.dataset.mtipo; renderMateriales(); return; }
  if (t.closest('#reset-prog')){ if (confirm('¿Borrar tus semillas, favoritos y mejores resultados de Ciencias sociales en este dispositivo?')){ H = {favs:[], reto:{}, retoK:{}}; saveH(); var mj = store.get('sc_cie_mejor', {}); CAT.forEach(function(j){ delete mj[j.id]; }); store.set('sc_cie_mejor', mj); renderAll(); } return; }
});
document.addEventListener('change', function(e){
  if (e.target.id === 'fam-sel'){ FAM.sel = e.target.value; renderFam(); }
});
document.addEventListener('input', function(e){ if (e.target.id === 'fam-q'){ FAM.q = e.target.value; $('#fam-sel').innerHTML = famOpts(); } });
addEventListener('storage', function(e){ if (e.key === 'sc_cie_mejor') renderAll(); });
document.addEventListener('visibilitychange', function(){ if (!document.hidden) renderAll(); });

/* ---------- materiales para imprimir (PDF) ---------- */
/* Para agregar una ficha: crear su función en sociales/pdf/generar-pdfs.js, generar los PDF y añadirla aquí. */
var IMPRIMIR = [
 {id:'une', n:'Une el oficio con su herramienta', d:'Une a cada persona con la herramienta que usa en su trabajo.', ap:'reconocer los oficios de la comunidad', tm:'8 min', ed:[5,6,7,8], juego:'une-oficios', art:['👩‍🍳','🔨'], c:'sun'},
 {id:'derechos', n:'Derechos y deberes', d:'Decide si cada frase es un derecho o un deber.', ap:'distinguir mis derechos de mis deberes', tm:'10 min', ed:[6,7,8,9], juego:'quiz-derechos-ninos', art:['D','V'], c:'rose'},
 {id:'sopa', n:'Sopa de letras', d:'Encuentra las palabras escondidas en la cuadrícula.', ap:'reconocer palabras de la comunidad y de Colombia', tm:'12 min', ed:[6,7,8,9,10], juego:'sopa-sociales', art:['S','O','P','A'], c:'lilac'},
 {id:'mapa', n:'Mapa mudo de Colombia', d:'Escribe el nombre de las regiones o píntalas.', ap:'ubicar las regiones de Colombia', tm:'12 min', ed:[7,8,9,10], juego:'diagrama-regiones', art:['🗺️','🇨🇴'], c:'mint'},
 {id:'bingo', n:'Bingo de oficios', d:'Dos tablas con herramientas para jugar en familia.', ap:'relacionar oficios con sus herramientas', tm:'15 min', ed:[5,6,7,8], juego:'pareja-oficios', art:['🔧','👩‍🍳'], c:'sun'},
 {id:'crucigrama', n:'Crucigrama de Colombia', d:'Resuelve las pistas sobre símbolos patrios y regiones.', ap:'recordar símbolos y regiones de Colombia', tm:'15 min', ed:[8,9,10], juego:'quiz-simbolos-patrios', art:['🇨🇴','✏️'], c:'mint'},
 {id:'tiempo', n:'Línea del tiempo para armar', d:'Recorta los hechos y pégalos en orden en la línea.', ap:'ordenar hechos de la historia de Colombia', tm:'15 min', ed:[8,9,10], juego:'secuencia-independencia', art:['1','2','3'], c:'sky'}
];
function imprimirCard(m, e){
  var ok = m.ed.indexOf(e) >= 0, ed = ok ? e : m.ed[0], k = col(m.c);
  var rango = m.ed.length > 1 ? m.ed[0] + ' a ' + m.ed[m.ed.length - 1] + ' años' : m.ed[0] + ' años';
  var acc = ok
    ? (m.juego ? '<a class="btn dark" href="/ciencias/jugar/?j=' + m.juego + '">▶ Realizar aquí</a>' : '')
      + '<div class="pdfs" role="group" aria-label="Descargar PDF para ' + e + ' años"><a class="btn pdfb" href="/sociales/pdf/' + m.id + '-' + e + '-1.pdf" download>⬇ Descargar PDF</a><label class="pdfv">Versión <select data-pdfsel2="' + m.id + '-' + e + '" aria-label="Versión del PDF"><option value="1">1</option><option value="2">2</option></select></label></div>'
    : '<button class="btn dark" type="button" data-medad="' + ed + '">Ver para ' + ed + ' años</button>';
  return '<article class="ac' + (ok ? '' : ' otra') + '" style="--t:' + k[0] + ';--c:' + k[1] + '"><div class="art">' + artSvg(m.art, m.c, null, 1).replace('class="sc"', 'class="sc" style="position:absolute;inset:0;width:100%;height:100%"') + '<span class="edtag">' + (ok ? e + ' años' : rango) + '</span></div>'
    + '<div class="bd"><h3>' + esc(m.n) + '</h3><p>' + esc(m.d) + '</p><p class="aprende"><b>Aprende:</b> ' + esc(m.ap) + '</p><div class="mchips"><span>' + esc(m.tm) + '</span>' + (ok ? '' : '<span>' + rango + '</span>') + '</div><div class="row">' + acc + '</div></div></article>';
}
function renderImprimir(){
  if (!$('#iCards')) return;
  var e = +store.get('sc_soc_edad', 0); if (!(e >= 5 && e <= 10)) e = 7;
  var si = IMPRIMIR.filter(function(m){ return m.ed.indexOf(e) >= 0; }), no = IMPRIMIR.filter(function(m){ return m.ed.indexOf(e) < 0; });
  $('#iRec').innerHTML = 'Para <b>' + e + ' años</b> hay <b>' + si.length + (si.length === 1 ? ' ficha' : ' fichas') + '</b> para imprimir en blanco y negro.';
  $('#iCards').innerHTML = si.map(function(m){ return imprimirCard(m, e); }).join('') || '<div class="empty">Todavía no hay fichas para esta edad.</div>';
  $('#iOtras').innerHTML = no.length ? '<div class="mot"><h3>También hay para otras edades</h3><div class="ml2">' + no.map(function(m){ return imprimirCard(m, e); }).join('') + '</div></div>' : '';
}
document.addEventListener('change', function(ev){ var s = ev.target.closest && ev.target.closest('[data-pdfsel2]'); if (s){ var a = s.closest('.pdfs').querySelector('.pdfb'); if (a) a.href = '/sociales/pdf/' + s.dataset.pdfsel2 + '-' + s.value + '.pdf'; } });

function renderAll(){ renderCats(); renderFilters(); renderGames(); renderLogros(); renderMateriales(); renderImprimir(); renderFam(); updateStars(); }
renderHero(); buildWheel(); renderReto(); renderSoon(); renderAll(); initMenu();
/* totales de cada juego (para calcular las estrellas); no modifica nada */
(function(){
  var n = 0;
  CAT.forEach(function(j){ fetch('/ciencias/datos/' + j.id + '.json').then(function(r){ return r.json(); }).then(function(d){ TOT[j.id] = d.mecanica === 'alinea' ? (d.meta || 1) : ((d.items && d.items.length) || 0); }).catch(function(){}).then(function(){ if (++n === CAT.length) renderAll(); }); });
})();
window.SocialesPortada = {estado: function(){ return {filtros: JSON.parse(JSON.stringify(F)), tarjetas: filtered().length, semillas: totalSemillas()}; }};
})();

/* Videos y exploración libre: se muestran solo cuando hay contenido real.
   Mientras todas las tarjetas sean «Próximamente», se ocultan las secciones y sus enlaces. Para volver a mostrarlas: OCULTAR_PROXIMAMENTE = false. */
(function(){
  var OCULTAR_PROXIMAMENTE = true;
  if (!OCULTAR_PROXIMAMENTE) return;
  [['videos', 'vl'], ['libre', 'free']].forEach(function(p){
    var cont = document.getElementById(p[1]); if (!cont) return;
    var hay = cont.querySelector('.vc:not(.soon), .fr:not(.soon)'); if (hay) return;
    var sec = document.getElementById(p[0]); if (sec) sec.hidden = true;
    document.querySelectorAll('a[href="#' + p[0] + '"]').forEach(function(a){ a.hidden = true; a.style.display = 'none'; });
  });
})();
