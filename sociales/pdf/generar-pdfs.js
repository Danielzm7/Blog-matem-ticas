/* Genera las fichas PDF de «Materiales para imprimir» de Ciencias sociales (blanco y negro, tamaño carta/A4).
   Uso: node generar-pdfs.js [tipo]  (sin tipo genera todos; con tipo, solo ese)    (necesita Playwright con Chromium). Crea <ficha>-<edad>-<versión>.pdf en esta carpeta. */
const {chromium} = require('playwright');
const path = require('path');
const OUT = __dirname;
const C = require('../../tools/pdf-comun.js');

/* ---------- utilidades ---------- */
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuf(a, r){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CSS = `
@page{size:A4;margin:14mm}
*{box-sizing:border-box}
body{font-family:'Helvetica Neue',Arial,sans-serif;color:#000;margin:0;font-size:15px}
.pg{page-break-after:always;min-height:262mm;position:relative}
.pg:last-child{page-break-after:auto}
h1{font-size:26px;margin:0 0 4px}
.sub{font-size:14px;margin:0 0 12px;color:#222}
.dat{display:flex;gap:24px;font-size:14px;margin:10px 0 16px}
.dat span{flex:1;border-bottom:1.5px solid #000;padding-bottom:2px}
.ft{position:absolute;bottom:0;left:0;right:0;font-size:11px;color:#444;border-top:1px solid #999;padding-top:5px;display:flex;justify-content:space-between}
.box{border:2px solid #000;border-radius:10px;padding:10px 14px;margin:10px 0}
.row{display:flex;align-items:center;gap:14px;margin:12px 0}
.num{font-weight:800;width:26px}
.line{flex:1;border-bottom:1.5px solid #000;height:34px}
.bank{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0 14px}
.bank b{border:2px solid #000;border-radius:8px;padding:4px 12px;font-size:18px}
.big{font-size:26px;font-weight:700;letter-spacing:1px}
.ans h1{font-size:20px}
.grid{border-collapse:collapse;margin:8px auto}
.grid td{width:30px;height:30px;text-align:center;font:700 17px 'Courier New',monospace;border:1px solid #888}
.grid td.m{background:#ccc}
.two{display:grid;grid-template-columns:1fr 1fr;gap:30px}
.pic{display:flex;align-items:center;gap:10px;margin:10px 0}
.pic svg{width:58px;height:58px}
.dot{margin:6px 0}
`;
function page(titulo, sub, cuerpo, resp){
  const foot = '<div class="ft"><span>Semillas de Conocimiento · Ciencias sociales</span><span>semillasdeconocimiento.com/sociales/</span></div>';
  return `<html><head><meta charset="utf-8"><style>${CSS}${C.CSS_EXTRA}</style></head><body>
<div class="pg"><div class="hd"><div><h1>${esc(titulo)}</h1><p class="sub">${esc(sub)}</p></div><div class="art">${C.ilustra(titulo)}</div></div><div class="dat"><span>Nombre:</span><span style="flex:.5">Fecha:</span></div>${cuerpo}${foot}</div>
${resp ? `<div class="pg ans"><h1>Para quien acompaña: respuestas</h1><p class="sub">${esc(titulo)}</p>${resp}${foot}</div>` : ''}</body></html>`;
}

/* ---------- dibujos sencillos (trazo negro) ---------- */
const S = 'fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  sol:`<svg viewBox="0 0 64 64" ${S}><circle cx="32" cy="32" r="11"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6"/></svg>`,
  luna:`<svg viewBox="0 0 64 64" ${S}><path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8z"/></svg>`,
  casa:`<svg viewBox="0 0 64 64" ${S}><path d="M8 30L32 10l24 20M14 28v26h36V28M27 54V38h10v16"/></svg>`,
  árbol:`<svg viewBox="0 0 64 64" ${S}><circle cx="32" cy="24" r="17"/><path d="M32 41v18M24 59h16"/></svg>`,
  flor:`<svg viewBox="0 0 64 64" ${S}><circle cx="32" cy="26" r="6"/><circle cx="32" cy="12" r="6"/><circle cx="32" cy="40" r="6"/><circle cx="18" cy="26" r="6"/><circle cx="46" cy="26" r="6"/><path d="M32 46v14"/></svg>`,
  pez:`<svg viewBox="0 0 64 64" ${S}><path d="M6 32c10-14 30-14 40 0-10 14-30 14-40 0zM46 32l12-10v20z"/><circle cx="18" cy="29" r="2"/></svg>`,
  estrella:`<svg viewBox="0 0 64 64" ${S}><path d="M32 6l7.5 16 17.5 2-13 12 3.5 17L32 44 16.5 53l3.5-17-13-12 17.5-2z"/></svg>`,
  corazón:`<svg viewBox="0 0 64 64" ${S}><path d="M32 54C8 38 6 22 16 14c7-5 14-1 16 5 2-6 9-10 16-5 10 8 8 24-16 40z"/></svg>`,
  nube:`<svg viewBox="0 0 64 64" ${S}><path d="M18 46a10 10 0 0 1 0-20 14 14 0 0 1 27-3 11 11 0 0 1 1 23z"/></svg>`,
  gota:`<svg viewBox="0 0 64 64" ${S}><path d="M32 6C20 22 14 30 14 40a18 18 0 0 0 36 0C50 30 44 22 32 6z"/></svg>`,
  libro:`<svg viewBox="0 0 64 64" ${S}><path d="M8 12h20a4 4 0 0 1 4 4v38a4 4 0 0 0-4-4H8zM56 12H36a4 4 0 0 0-4 4v38a4 4 0 0 1 4-4h20z"/></svg>`,
  pelota:`<svg viewBox="0 0 64 64" ${S}><circle cx="32" cy="32" r="24"/><path d="M8 32h48M32 8c-12 12-12 36 0 48M32 8c12 12 12 36 0 48"/></svg>`
};
const ICON_NAMES = Object.keys(ICON);

/* ---------- 4. sopa de letras ---------- */
const SOPA = {
  1:['casa','calle','plaza','barrio','parque','familia','escuela','vecino'], 2:['rio','mar','selva','andina','caribe','bandera','escudo','himno']
};
function sopa(e, v){
  const N = {6:8, 7:9, 8:10, 9:11, 10:12}[e], words = SOPA[v].slice(0, e <= 6 ? 5 : e === 7 ? 6 : 8).map(w => w.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase());
  const dirs = [[0,1]]; if (e >= 7) dirs.push([1,0]); if (e >= 9) dirs.push([1,1]); if (e >= 10) dirs.push([0,-1]);
  const r = rng(e * 7 + v * 3 + 1);
  let g, marks, ok = false;
  for (let t = 0; t < 400 && !ok; t++){
    g = Array.from({length:N}, () => Array(N).fill('')); marks = Array.from({length:N}, () => Array(N).fill(false)); ok = true;
    for (const w of words){
      let placed = false;
      for (let k = 0; k < 200 && !placed; k++){
        const d = dirs[Math.floor(r() * dirs.length)], x0 = Math.floor(r() * N), y0 = Math.floor(r() * N), x1 = x0 + d[1] * (w.length - 1), y1 = y0 + d[0] * (w.length - 1);
        if (x1 < 0 || x1 >= N || y1 >= N || y1 < 0) continue;
        let fit = true; for (let i = 0; i < w.length; i++){ const c = g[y0 + d[0] * i][x0 + d[1] * i]; if (c && c !== w[i]) fit = false; }
        if (!fit) continue;
        for (let i = 0; i < w.length; i++){ g[y0 + d[0] * i][x0 + d[1] * i] = w[i]; marks[y0 + d[0] * i][x0 + d[1] * i] = true; }
        placed = true;
      }
      if (!placed){ ok = false; break; }
    }
  }
  const AB = 'ABCDEFGHIJLMNOPRSTUV';
  const full = g.map(row => row.map(c => c || AB[Math.floor(r() * AB.length)]));
  const tab = (hl) => '<table class="grid">' + full.map((row, y) => '<tr>' + row.map((c, x) => `<td${hl && marks[y][x] ? ' class="m"' : ''}>${c}</td>`).join('') + '</tr>').join('') + '</table>';
  const dtxt = e === 6 ? 'palabras de izquierda a derecha' : e <= 8 ? 'palabras de izquierda a derecha y de arriba hacia abajo' : 'palabras en varias direcciones';
  const h = `<div class="box">Encuentra y encierra las palabras de la lista. Están escritas ${dtxt}.</div>${tab(false)}<div class="bank" style="justify-content:center;margin-top:14px">${words.map(w => `<b style="font-size:16px">${w}</b>`).join('')}</div>`;
  return page('Sopa de letras', v === 1 ? 'Mi comunidad y mi barrio' : 'Colombia: símbolos y regiones', h, tab(true));
}


/* ---------- 2. une oficio con su herramienta ---------- */
const OFI = {
  1:[['La médica','El estetoscopio'],['La cocinera','La olla'],['El carpintero','El martillo'],['La maestra','El tablero'],['El bombero','La manguera'],['La pintora','El pincel'],['El agricultor','El azadón'],['La conductora','El volante']],
  2:[['El panadero','El horno'],['La enfermera','El termómetro'],['El pescador','La red'],['La peluquera','Las tijeras'],['El policía','El silbato'],['La veterinaria','La jeringa'],['El zapatero','El cuero'],['La bibliotecaria','Los libros']]
};
function une2(e, v){
  const n = e <= 5 ? 4 : e <= 6 ? 5 : e === 7 ? 6 : 8, par = OFI[v].slice(0, n), r = rng(e * 17 + v), der = shuf(par.map(p => p[1]), r);
  const h = '<div class="box">Une con una línea a cada persona con la herramienta que usa en su trabajo.</div><div class="two"><div>' + par.map((p, i) => `<div class="pic" style="height:54px"><span class="num">${i + 1}.</span><span class="big" style="font-size:22px">${esc(p[0])}</span></div>`).join('') + '</div><div>' + der.map(w => `<div class="pic" style="height:54px"><span class="big" style="font-size:22px">${esc(w)}</span></div>`).join('') + '</div></div><div class="box" style="margin-top:18px">Piensa: ¿qué oficio te gustaría tener cuando seas grande? Dibújalo aquí abajo.<div style="height:120px"></div></div>';
  return page('Une el oficio con su herramienta', 'Los oficios de mi comunidad', h, '<ol>' + par.map(p => `<li>${esc(p[0])} → ${esc(p[1])}</li>`).join('') + '</ol>');
}

/* ---------- 3. mapa mudo de Colombia ---------- */
const MAPA = require('fs').existsSync(path.join(__dirname, '../../ciencias/datos/diagrama-regiones.json')) ? JSON.parse(require('fs').readFileSync(path.join(__dirname, '../../ciencias/datos/diagrama-regiones.json'), 'utf8')) : null;
function mapa(e, v){
  const svgIn = MAPA.svg.replace(/<rect width="400" height="280"[^>]*\/>/, '').replace(/fill="#[0-9A-Fa-f]{3,6}"/g, 'fill="#fff"'),
    pts = MAPA.items, bank = shuf(pts.map(p => p.etiqueta), rng(e + v * 31));
  const marks = pts.map((p, i) => `<circle cx="${p.x * 400}" cy="${p.y * 280}" r="11" fill="#fff" stroke="#000" stroke-width="2.5"/><text x="${p.x * 400}" y="${p.y * 280 + 5}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="14">${i + 1}</text>`).join('');
  const map = `<svg viewBox="0 0 400 280" width="100%" style="border:2px solid #000;border-radius:10px">${svgIn}${marks}</svg>`;
  const h = v === 1
    ? `<div class="box">Este es un mapa de Colombia dividido en regiones (es un dibujo sencillo, no está a escala). Escribe el nombre de cada región junto a su número. Ayúdate con el banco de nombres.</div>${map}<div class="bank" style="margin-top:12px">${bank.map(b => `<b style="font-size:16px">${esc(b)}</b>`).join('')}</div>` + pts.map((p, i) => `<div class="row" style="margin:6px 0"><span class="num">${i + 1}.</span><span class="line" style="height:26px"></span></div>`).join('')
    : `<div class="box">Pinta cada región con un color distinto y escribe el color que usaste. Después, colorea de azul el mar.</div>${map}` + pts.map((p, i) => `<div class="row" style="margin:6px 0"><span class="num">${i + 1}.</span><span style="font-size:15px">Región: ____________________  Color: ____________________</span></div>`).join('');
  return page('Mapa mudo de Colombia', v === 1 ? 'Escribo el nombre de las regiones' : 'Pinto el mapa por regiones', h, '<ol>' + pts.map(p => `<li>${esc(p.etiqueta)}</li>`).join('') + '</ol><p style="font-size:13px">Fuente: esquema propio basado en las regiones naturales de Colombia (IGAC). No está a escala.</p>');
}

/* ---------- 4. línea del tiempo para armar ---------- */
const TIEMPO = {
  1:[['Los pueblos indígenas viven en el territorio', 'Antes de 1492'],['Llegan los españoles a América', '1492'],['Grito de Independencia en Santafé de Bogotá', '20 de julio de 1810'],['Batalla de Boyacá', '7 de agosto de 1819'],['Se expide la Constitución de Colombia', '1991']],
  2:[['Los muiscas y los tayronas cultivan y comercian', 'Antes de 1492'],['Se funda Bogotá', '1538'],['Grito de Independencia', '1810'],['Batalla de Boyacá', '1819'],['Constitución Política de Colombia', '1991']]
};
function tiempo(e, v){
  const l = TIEMPO[v], r = rng(e * 19 + v), mez = shuf(l.map((x, i) => i), r);
  const card = i => `<div style="border:2px dashed #000;border-radius:10px;padding:10px 12px;margin:8px 0"><div style="font-size:12px;color:#444">✂ Recorta</div><b>${esc(l[i][1])}</b><br>${esc(l[i][0])}</div>`;
  const h = '<div class="box">Recorta las tarjetas, ordénalas de la más antigua a la más reciente y pégalas en la línea del tiempo de la página siguiente.</div>' + mez.map(card).join('');
  const linea = '<div class="box">Pega aquí las tarjetas en orden.</div><svg width="100%" height="170"><line x1="10" y1="90" x2="98%" y2="90" stroke="#000" stroke-width="3"/>' + l.map((x, i) => `<circle cx="${8 + i * 19}%" cy="90" r="9" fill="#fff" stroke="#000" stroke-width="3"/><text x="${8 + i * 19}%" y="70" text-anchor="middle" font-family="Arial" font-weight="700" font-size="18">${i + 1}</text>`).join('') + '</svg><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' + l.map(() => '<div style="border:1.5px solid #000;min-height:120px;border-radius:8px"></div>').join('') + '</div>';
  const pg1 = page('Línea del tiempo', 'Camino de la historia de Colombia · recorta y ordena', h, null);
  const pg2 = page('Mi línea del tiempo', 'Pego mis tarjetas en orden', linea, '<ol>' + l.map(x => `<li>${esc(x[1])}: ${esc(x[0])}</li>`).join('') + '</ol><p style="font-size:13px">Fuente: MinEducación (DBA de Ciencias Sociales) y Banco de la República.</p>');
  return pg1.replace('</body></html>', '') + pg2.slice(pg2.indexOf('<div class="pg">'));
}

/* ---------- 5. derechos y deberes ---------- */
const DER = {
  1:[['Tengo derecho a ir a la escuela.','D'],['Debo respetar a mis compañeros.','V'],['Tengo derecho a jugar y descansar.','D'],['Debo cuidar los útiles y el salón.','V'],['Tengo derecho a tener una familia que me cuide.','D'],['Debo hacer mis tareas.','V'],['Tengo derecho a recibir atención médica.','D'],['Debo cuidar el agua.','V']],
  2:[['Tengo derecho a un nombre y a una nacionalidad.','D'],['Debo escuchar a los demás.','V'],['Tengo derecho a expresar lo que pienso con respeto.','D'],['Debo llegar puntual al colegio.','V'],['Tengo derecho a ser protegido de todo maltrato.','D'],['Debo cuidar la naturaleza.','V'],['Tengo derecho a tener una buena alimentación.','D'],['Debo obedecer las normas de convivencia.','V']]
};
function derechos(e, v){
  const n = e <= 7 ? 6 : 8, l = shuf(DER[v], rng(e * 23 + v)).slice(0, n);
  const h = '<div class="box">Lee cada frase y escribe <b>D</b> si es un <b>derecho</b> (algo que me corresponde) o <b>V</b> si es un <b>deber</b> (algo que me toca hacer).</div>' + l.map((x, i) => `<div class="row"><span class="num">${i + 1}.</span><span style="flex:1;font-size:18px">${esc(x[0])}</span><span style="width:44px;height:44px;border:2px solid #000;border-radius:8px"></span></div>`).join('') + '<div class="box" style="margin-top:16px">Escribe un derecho y un deber que tú tengas en tu casa o en tu colegio.<div style="height:90px"></div></div>';
  return page('Derechos y deberes', 'Mis derechos y mis deberes', h, '<ol>' + l.map(x => `<li>${esc(x[0])} → ${x[1] === 'D' ? 'Derecho' : 'Deber'}</li>`).join('') + '</ol><p style="font-size:13px">Fuente: Convención sobre los Derechos del Niño y Código de la Infancia y la Adolescencia (Colombia).</p>');
}

/* ---------- 6. bingo de oficios ---------- */
const BO = [['La médica','estetoscopio'],['El cocinero','chef'],['El bombero','casco'],['El carpintero','martillo'],['La maestra','pizarra'],['El pescador','red'],['El panadero','pan'],['La conductora','volante'],['El agricultor','azadon'],['La jardinera','regadera'],['La peluquera','tijeras'],['El juez','balanza']];
function bingoOf(e, v){
  const pool = BO.slice(v === 1 ? 0 : 3).concat(BO.slice(0, v === 1 ? 0 : 3)).slice(0, 9 + (e <= 6 ? 0 : 3)), tabs = [0, 1].map(k => shuf(pool, rng(e * 43 + v * 7 + k * 5)).slice(0, 9)), mostrar = e <= 6;
  const tab = t => '<table style="border-collapse:collapse;margin:6px auto">' + [0, 1, 2].map(y => '<tr>' + [0, 1, 2].map(x => { const c = t[y * 3 + x]; return `<td style="border:2.5px solid #000;width:128px;height:88px;text-align:center;vertical-align:middle;padding:4px"><div style="width:50px;height:50px;margin:0 auto">${C.DIB[c[1]]}</div>${mostrar ? '' : `<div style="font:700 15px Arial;margin-top:4px">${esc(c[0])}</div>`}</td>`; }).join('') + '</tr>').join('') + '</table>';
  const h = '<div class="box">Juega con un adulto o con amigos. Quien dirige dice el nombre de un oficio y los jugadores tapan o tachan la herramienta que usa esa persona. ¡Gana quien llene su tabla!</div><p style="margin:4px 0"><b>Tabla A</b></p>' + tab(tabs[0]) + '<p style="margin:4px 0"><b>Tabla B</b></p>' + tab(tabs[1]);
  return page('Bingo de oficios', e <= 6 ? 'Miro la herramienta y busco el oficio' : 'Leo, miro y tacho', h, '<p>Para quien dirige, estos son los oficios y su herramienta:</p><ul>' + pool.map(p => `<li>${esc(p[0])} → ${esc(p[1] === 'chef' ? 'gorro de cocinero' : p[1] === 'pizarra' ? 'tablero' : p[1] === 'azadon' ? 'azadón' : p[1])}</li>`).join('') + '</ul>');
}

/* ---------- 7. crucigrama de símbolos y lugares de Colombia ---------- */
const CRUS = {
  1:[['bandera','Tiene tres franjas: amarilla, azul y roja'],['escudo','Símbolo patrio con un cóndor y un gorro frigio'],['himno','Canción oficial del país'],['condor','Ave de los Andes que aparece en el escudo'],['orquidea','Flor nacional de Colombia'],['bogota','Capital de Colombia'],['palma','Árbol nacional: palma de cera del Quindío']],
  2:[['andina','Región de las tres cordilleras'],['caribe','Región con costa al mar del norte'],['amazonia','Región de la gran selva'],['pacifica','Región con costa al océano Pacífico'],['llanos','Región de grandes planicies: la Orinoquía'],['insular','Región de islas como San Andrés'],['colombia','Nuestro país']]
};
function crucigramaS(e, v){
  const n = e <= 8 ? 5 : e === 9 ? 6 : 7;
  let r = null; for (let sd = 1; sd < 40; sd++){ const t = C.crucigrama(CRUS[v].slice(0, n).map(x => ({w: x[0], clue: x[1]})), sd * 9 + e); if (!r || (t.completo && (!r.completo || t.W * t.H < r.W * r.H))) r = t; }
  const h = '<div class="box">Lee las pistas y escribe cada palabra en su lugar, una letra en cada casilla. Las palabras se escriben sin tilde.</div>' + r.tabla(false) + `<div class="two"><div><b>Horizontales →</b><ul style="list-style:none;padding:0">${r.pistas('h')}</ul></div><div><b>Verticales ↓</b><ul style="list-style:none;padding:0">${r.pistas('v')}</ul></div></div>`;
  return page('Crucigrama de Colombia', v === 1 ? 'Símbolos patrios y capital' : 'Las regiones de Colombia', h, r.tabla(true) + '<p style="font-size:13px">Fuente: MinEducación (Estándares de Ciencias Sociales) e IGAC.</p>');
}

const FICHAS = {sopa:[sopa,[6,7,8,9,10]], une:[une2,[5,6,7,8]], mapa:[mapa,[7,8,9,10]], tiempo:[tiempo,[8,9,10]], derechos:[derechos,[6,7,8,9]], bingo:[bingoOf,[5,6,7,8]], crucigrama:[crucigramaS,[8,9,10]]};
(async () => {
  const solo = process.argv[2], b = await chromium.launch(), p = await b.newPage(); let n = 0;
  for (const [id, [fn, eds]] of Object.entries(FICHAS)){
    if (solo && solo !== id) continue;
    for (const e of eds) for (const v of [1, 2]){
      await p.setContent(fn(e, v), {waitUntil:'load'});
      await p.pdf({path: path.join(OUT, `${id}-${e}-${v}.pdf`), format:'A4', printBackground:true, margin:{top:'14mm', bottom:'14mm', left:'14mm', right:'14mm'}}); n++;
    }
  }
  await b.close(); console.log(n + ' PDF');
})();
