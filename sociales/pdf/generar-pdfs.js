/* Genera las fichas PDF de «Materiales para imprimir» de Ciencias sociales (blanco y negro, tamaño carta/A4).
   Uso: node generar-pdfs.js [tipo]  (sin tipo genera todos; con tipo, solo ese)    (necesita Playwright con Chromium). Crea <ficha>-<edad>-<versión>.pdf en esta carpeta. */
const {chromium} = require('playwright');
const path = require('path');
const OUT = __dirname;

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
  return `<html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<div class="pg"><h1>${esc(titulo)}</h1><p class="sub">${esc(sub)}</p><div class="dat"><span>Nombre:</span><span style="flex:.5">Fecha:</span></div>${cuerpo}${foot}</div>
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


const FICHAS = {sopa:[sopa,[6,7,8,9,10]]};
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
