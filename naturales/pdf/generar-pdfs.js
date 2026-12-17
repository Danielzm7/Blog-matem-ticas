/* Genera las fichas PDF de «Materiales para imprimir» de Ciencias naturales (blanco y negro, tamaño carta/A4).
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
  const foot = '<div class="ft"><span>Semillas de Conocimiento · Ciencias naturales</span><span>semillasdeconocimiento.com/naturales/</span></div>';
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
  1:['sol','luna','agua','planta','raiz','hoja','semilla','animal'], 2:['aire','suelo','nube','lluvia','flor','tallo','insecto','oceano']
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
  return page('Sopa de letras', v === 1 ? 'Seres vivos y el cielo' : 'La naturaleza a mi alrededor', h, tab(true));
}



/* ---------- 2. une el animal con su hábitat ---------- */
const HAB = {
  1:[['El pez','El río'],['El camello','El desierto'],['El oso polar','El hielo'],['El mono','La selva'],['La vaca','La granja'],['La ballena','El mar'],['El águila','Las montañas'],['El sapo','La charca']],
  2:[['El delfín','El océano'],['El cóndor','La cordillera'],['El jaguar','La selva'],['La rana','El pantano'],['El pingüino','La Antártida'],['El gallo','El corral'],['La abeja','La colmena'],['El castor','El río']]
};
function une2(e, v){
  const n = e <= 5 ? 4 : e <= 6 ? 5 : e === 7 ? 6 : 8, par = HAB[v].slice(0, n), r = rng(e * 17 + v), der = shuf(par.map(p => p[1]), r);
  const h = '<div class="box">Une con una línea a cada animal con el lugar donde vive.</div><div class="two"><div>' + par.map((p, i) => `<div class="pic" style="height:54px"><span class="num">${i + 1}.</span><span class="big" style="font-size:22px">${esc(p[0])}</span></div>`).join('') + '</div><div>' + der.map(w => `<div class="pic" style="height:54px"><span class="big" style="font-size:22px">${esc(w)}</span></div>`).join('') + '</div></div><div class="box" style="margin-top:18px">Dibuja tu animal favorito en su hábitat.<div style="height:120px"></div></div>';
  return page('Une el animal con su hábitat', 'Dónde vive cada animal', h, '<ol>' + par.map(p => `<li>${esc(p[0])} → ${esc(p[1])}</li>`).join('') + '</ol>');
}

/* ---------- 3. ciclo del agua para ordenar ---------- */
const CICLO = {
  1:[['El Sol calienta el agua de mares y ríos','Evaporación'],['El vapor sube y se enfría','Condensación'],['Se forman las nubes','Nubes'],['El agua cae como lluvia','Precipitación'],['El agua vuelve a ríos y mares','Recolección']],
  2:[['El agua del mar se calienta con el Sol','Evaporación'],['El vapor de agua sube al cielo','Ascenso'],['Se junta en nubes','Condensación'],['Cae en forma de lluvia o granizo','Precipitación'],['Corre por ríos y regresa al mar','Escorrentía']]
};
function ciclo(e, v){
  const l = CICLO[v], r = rng(e * 19 + v), mez = shuf(l.map((x, i) => i), r);
  const h = '<div class="box">Escribe el número del 1 al 5 para ordenar los pasos del ciclo del agua. Después colorea el dibujo.</div>' + mez.map(i => `<div class="row"><span style="width:44px;height:44px;border:2px solid #000;border-radius:8px"></span><span style="flex:1;font-size:18px">${esc(l[i][0])}</span></div>`).join('')
   + '<svg viewBox="0 0 400 150" width="100%" style="margin-top:14px;border:2px solid #000;border-radius:10px" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="340" cy="34" r="16"/><path d="M340 8v-6M340 66v6M314 34h-6M372 34h6M322 16l-4-4M358 16l4-4"/><path d="M60 40a14 14 0 0 1 0-28 18 18 0 0 1 34-3 13 13 0 0 1 4 31z M150 56a12 12 0 0 1 0-24 15 15 0 0 1 29-3 11 11 0 0 1 3 27z"/><path d="M80 52l-4 14M96 52l-4 14M112 52l-4 14"/><path d="M0 130c25-10 50 10 75 0s50 10 75 0 50 10 75 0 50 10 75 0 50 10 75 0"/><path d="M250 118l12-26 12 26zM285 118l16-34 16 34z"/></svg>';
  return page('El ciclo del agua', 'Ordeno los pasos', h, '<ol>' + l.map(x => `<li>${esc(x[0])} (${esc(x[1])})</li>`).join('') + '</ol>');
}

/* ---------- 4. partes de la planta ---------- */
const PLANTA = {1:['raíz','tallo','hoja','flor'], 2:['raíz','tallo','hojas','flor']};
const FUNC = {'raíz':'Toma agua y sales de la tierra','tallo':'Sostiene la planta y lleva el agua','hoja':'Fabrica el alimento con la luz del Sol','hojas':'Fabrican el alimento con la luz del Sol','flor':'Produce los frutos y las semillas','fruto':'Protege las semillas','semilla':'De ella nace una planta nueva','semillas':'De ellas nacen plantas nuevas'};
function planta(e, v){
  const l = PLANTA[v], r = rng(e * 29 + v), bank = shuf(l, r);
  const h = '<div class="box">Mira la planta y escribe el nombre de cada parte. Ayúdate con el banco de palabras.</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><svg viewBox="0 0 200 280" width="100%" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M100 250V110"/><path d="M100 190C70 190 52 170 50 150C76 150 96 164 100 190z"/><path d="M100 160C100 136 118 120 144 118C144 144 126 160 100 160z"/><circle cx="100" cy="86" r="10"/><circle cx="100" cy="62" r="12"/><circle cx="76" cy="86" r="12"/><circle cx="124" cy="86" r="12"/><circle cx="100" cy="110" r="12"/><path d="M100 250c-10 8-20 14-30 20M100 250c0 10 0 18 0 28M100 250c10 8 20 14 30 20M70 278h60"/></svg><div>' + l.map((x, i) => `<div class="row"><span class="num">${i + 1}.</span><span class="line"></span></div>`).join('') + '<div class="bank">' + bank.map(b => `<b style="font-size:16px">${esc(b)}</b>`).join('') + '</div></div></div><div class="box">Escribe qué hace la raíz: <div class="line" style="margin-top:6px"></div></div>';
  return page('Partes de la planta', 'Reconozco y nombro', h, '<ol>' + l.map(x => `<li>${esc(x)}: ${esc(FUNC[x])}</li>`).join('') + '</ol><p style="font-size:13px">Las posiciones del dibujo son orientativas: la raíz está abajo, el tallo en el centro, las hojas a los lados y la flor arriba.</p>');
}

/* ---------- 5. hoja de observación ---------- */
function observa(e, v){
  const h = (v === 1
    ? '<div class="box">Observa una planta o un animal pequeño (con un adulto cerca). Completa la hoja.</div><div class="row"><b>¿Qué observo?</b><span class="line"></span></div><div class="row"><b>¿Dónde está?</b><span class="line"></span></div><div class="box" style="margin-top:14px">Dibujo lo que veo:<div style="height:200px"></div></div><div class="row"><b>Se parece a…</b><span class="line"></span></div><div class="row"><b>Me pregunto…</b><span class="line"></span></div>'
    : '<div class="box">Haz un experimento sencillo con un adulto: coloca un frijol en algodón húmedo y mira cada día cómo cambia.</div><table style="border-collapse:collapse;width:100%;margin-top:10px"><tr>' + ['Día 1','Día 3','Día 5','Día 7'].map(d => `<th style="border:2px solid #000;padding:6px">${d}</th>`).join('') + '</tr><tr>' + [1,2,3,4].map(() => '<td style="border:2px solid #000;height:150px"></td>').join('') + '</tr></table><div class="row" style="margin-top:14px"><b>Lo que pasó:</b><span class="line"></span></div><div class="row"><span class="line"></span></div><div class="row"><b>Lo que aprendí:</b><span class="line"></span></div><div class="row"><span class="line"></span></div>');
  return page(v === 1 ? 'Hoja de observación' : 'Mi experimento: el frijol', 'Observo, dibujo y escribo', h, '<p>No hay una única respuesta: lo importante es observar con atención y explicar con las propias palabras. En el experimento, el frijol suele tener raíz hacia el día 3 a 5 y tallo hacia el día 7.</p>');
}

const FICHAS = {sopa:[sopa,[6,7,8,9,10]], une:[une2,[5,6,7,8]], ciclo:[ciclo,[7,8,9,10]], planta:[planta,[5,6,7,8]], observa:[observa,[5,6,7,8,9,10]]};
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
