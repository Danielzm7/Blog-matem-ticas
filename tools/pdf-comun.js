/* Utilidades compartidas por los generadores de PDF (Español, Naturales y Sociales):
   ilustraciones en línea negra con detalles, crucigrama y laberinto. Se usa con require('../../tools/pdf-comun.js'). */
const L = 'stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const G = '#E9E9E9', G2 = '#CFCFCF';
const svg = (inner, vb = '0 0 100 100') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" fill="none" ${L}>${inner}</svg>`;

const DIB = {
  gato: svg(`<path d="M22 44L18 14L40 28Q50 25 60 28L82 14L78 44Q88 56 80 74Q70 92 50 92Q30 92 20 74Q12 56 22 44Z" fill="#fff"/><path d="M24 36L22 22L34 30M76 36L78 22L66 30" fill="${G}"/><ellipse cx="38" cy="52" rx="6" ry="8" fill="#fff"/><ellipse cx="62" cy="52" rx="6" ry="8" fill="#fff"/><ellipse cx="39" cy="54" rx="2.5" ry="5" fill="#000"/><ellipse cx="61" cy="54" rx="2.5" ry="5" fill="#000"/><path d="M46 64L50 68L54 64Z" fill="#000"/><path d="M50 68V73M50 73Q44 78 40 74M50 73Q56 78 60 74"/><path d="M30 66L10 62M30 71L10 74M70 66L90 62M70 71L90 74"/><path d="M34 40Q36 36 38 40M62 40Q64 36 66 40"/><path d="M80 82Q96 74 92 58" /><path d="M32 22l2 6M68 22l-2 6"/>`),
  perro: svg(`<path d="M30 26Q50 14 70 26L74 56Q74 82 50 88Q26 82 26 56Z" fill="#fff"/><path d="M28 28Q10 30 10 58Q12 68 22 62L26 40Z" fill="${G2}"/><path d="M72 28Q90 30 90 58Q88 68 78 62L74 40Z" fill="${G2}"/><circle cx="40" cy="46" r="5" fill="#fff"/><circle cx="60" cy="46" r="5" fill="#fff"/><circle cx="41" cy="47" r="2.4" fill="#000"/><circle cx="61" cy="47" r="2.4" fill="#000"/><ellipse cx="50" cy="66" rx="14" ry="10" fill="${G}"/><ellipse cx="50" cy="61" rx="6" ry="4" fill="#000"/><path d="M50 65V72M42 74Q50 80 58 74"/><path d="M52 76Q54 90 60 84" fill="#F9C"/><path d="M34 38l8 2M66 38l-8 2"/>`),
  pez: svg(`<path d="M10 50Q34 18 66 40L88 24V76L66 60Q34 82 10 50Z" fill="${G}"/><path d="M40 38Q52 50 40 62M52 36Q64 50 52 64" /><circle cx="24" cy="46" r="5" fill="#fff"/><circle cx="25" cy="47" r="2" fill="#000"/><path d="M12 54Q18 58 24 56"/><path d="M48 30Q56 18 66 26M46 70Q56 82 64 74"/><circle cx="90" cy="18" r="3"/><circle cx="82" cy="10" r="2"/><circle cx="14" cy="24" r="3"/>`),
  mariposa: svg(`<path d="M50 50Q26 6 10 24Q2 46 30 54Q6 64 18 82Q34 94 50 60Z" fill="${G}"/><path d="M50 50Q74 6 90 24Q98 46 70 54Q94 64 82 82Q66 94 50 60Z" fill="${G}"/><circle cx="22" cy="28" r="6" fill="#fff"/><circle cx="78" cy="28" r="6" fill="#fff"/><circle cx="24" cy="74" r="4" fill="#fff"/><circle cx="76" cy="74" r="4" fill="#fff"/><path d="M50 36V84" stroke-width="5"/><circle cx="50" cy="32" r="5" fill="#000"/><path d="M48 28Q42 14 34 12M52 28Q58 14 66 12"/>`),
  arbol: svg(`<path d="M44 96L46 60Q40 50 30 52M56 96L54 60Q60 52 70 50" fill="none"/><path d="M44 96V62H56V96Z" fill="${G2}"/><path d="M50 78Q44 72 42 68M50 70Q56 66 58 64"/><path d="M30 60Q8 58 12 38Q4 22 24 18Q30 2 50 8Q70 0 78 18Q96 22 88 40Q94 58 70 60Q50 70 30 60Z" fill="${G}"/><circle cx="34" cy="34" r="4" fill="#fff"/><circle cx="62" cy="26" r="4" fill="#fff"/><circle cx="52" cy="48" r="4" fill="#fff"/><circle cx="76" cy="46" r="4" fill="#fff"/><circle cx="26" cy="50" r="4" fill="#fff"/><path d="M30 96H70"/>`),
  casa: svg(`<path d="M10 50L50 14L90 50Z" fill="${G2}"/><path d="M18 50V90H82V50" fill="#fff"/><path d="M68 28V16H78V38"/><path d="M26 44L50 24L74 44M34 40L50 28L66 40" /><rect x="40" y="62" width="20" height="28" fill="${G}"/><circle cx="55" cy="77" r="1.8" fill="#000"/><rect x="22" y="58" width="14" height="14" fill="#fff"/><path d="M29 58V72M22 65H36"/><rect x="64" y="58" width="14" height="14" fill="#fff"/><path d="M71 58V72M64 65H78"/><path d="M6 90H94M10 90Q14 80 18 90M84 90Q88 82 92 90"/>`),
  sol: svg(`<circle cx="50" cy="50" r="22" fill="${G}"/><path d="M50 6V20M50 80V94M6 50H20M80 50H94M19 19L29 29M71 71L81 81M19 81L29 71M71 29L81 19"/><circle cx="42" cy="46" r="3" fill="#000"/><circle cx="58" cy="46" r="3" fill="#000"/><path d="M40 57Q50 68 60 57"/><circle cx="36" cy="55" r="3.5" fill="#fff"/><circle cx="64" cy="55" r="3.5" fill="#fff"/>`),
  flor: svg(`<path d="M50 96V54" stroke-width="3"/><path d="M50 84Q30 84 24 66Q42 66 50 80M50 74Q68 74 74 56Q56 56 50 70" fill="${G}"/><g fill="#fff"><circle cx="50" cy="26" r="13"/><circle cx="72" cy="36" r="13"/><circle cx="64" cy="58" r="0"/><circle cx="28" cy="36" r="13"/><circle cx="36" cy="54" r="13"/><circle cx="64" cy="54" r="13"/></g><circle cx="50" cy="42" r="12" fill="${G2}"/><circle cx="46" cy="40" r="1.8" fill="#000"/><circle cx="54" cy="44" r="1.8" fill="#000"/><circle cx="50" cy="38" r="1.8" fill="#000"/>`),
  libro: svg(`<path d="M8 22Q30 14 50 26Q70 14 92 22V78Q70 70 50 82Q30 70 8 78Z" fill="#fff"/><path d="M50 26V82"/><path d="M16 32Q30 28 42 36M16 42Q30 38 42 46M16 52Q30 48 42 56M58 36Q70 28 84 32M58 46Q70 38 84 42M58 56Q70 48 84 52"/><path d="M8 78Q30 70 50 82Q70 70 92 78V84Q70 76 50 88Q30 76 8 84Z" fill="${G2}"/>`),
  lapiz: svg(`<path d="M22 78L18 92L32 88L84 36L64 16Z" fill="#fff"/><path d="M64 16L84 36L92 28Q96 20 88 12Q80 4 72 8Z" fill="${G2}"/><path d="M22 78L32 88"/><path d="M18 92L22 82L28 88Z" fill="#000"/><path d="M30 70L76 24M38 78L84 32"/>`),
  rana: svg(`<ellipse cx="50" cy="64" rx="32" ry="26" fill="${G}"/><circle cx="32" cy="34" r="13" fill="#fff"/><circle cx="68" cy="34" r="13" fill="#fff"/><circle cx="33" cy="35" r="5" fill="#000"/><circle cx="67" cy="35" r="5" fill="#000"/><path d="M30 62Q50 80 70 62"/><circle cx="38" cy="58" r="1.5" fill="#000"/><circle cx="62" cy="58" r="1.5" fill="#000"/><path d="M22 82Q8 94 22 92L34 86M78 82Q92 94 78 92L66 86" fill="#fff"/><circle cx="26" cy="22" r="0"/><circle cx="44" cy="72" r="3" fill="#fff"/><circle cx="58" cy="76" r="4" fill="#fff"/>`),
  buho: svg(`<path d="M24 30L20 10L38 22Q50 18 62 22L80 10L76 30Q86 50 78 72Q70 92 50 92Q30 92 22 72Q14 50 24 30Z" fill="${G}"/><circle cx="38" cy="42" r="12" fill="#fff"/><circle cx="62" cy="42" r="12" fill="#fff"/><circle cx="39" cy="43" r="5" fill="#000"/><circle cx="61" cy="43" r="5" fill="#000"/><path d="M44 54L50 64L56 54Z" fill="${G2}"/><path d="M34 70Q42 66 50 72Q58 66 66 70M36 78Q44 74 50 80Q56 74 64 78" /><path d="M40 94L36 98M60 94L64 98"/>`),
  estrella: svg(`<path d="M50 8L61 36L92 38L68 58L76 90L50 72L24 90L32 58L8 38L39 36Z" fill="${G}"/><path d="M50 22L56 40M50 22L44 40M50 78V58"/><circle cx="44" cy="50" r="2" fill="#000"/><circle cx="56" cy="50" r="2" fill="#000"/><path d="M45 58Q50 63 55 58"/>`),
  lluvia: svg(`<path d="M24 54a16 16 0 0 1 2-32 22 22 0 0 1 42-4 18 18 0 0 1 8 36z" fill="${G}"/><path d="M28 64L22 80M44 64L38 80M60 64L54 80M76 64L70 80M36 84L30 96M52 84L46 96M68 84L62 96"/>`),
  barco: svg(`<path d="M8 62H92L80 84H20Z" fill="${G2}"/><path d="M50 62V14L84 56H50" fill="#fff"/><path d="M46 62V22L18 56H46" fill="${G}"/><path d="M50 14V6M50 6L62 10L50 14"/><circle cx="34" cy="73" r="3" fill="#fff"/><circle cx="50" cy="73" r="3" fill="#fff"/><circle cx="66" cy="73" r="3" fill="#fff"/><path d="M4 90Q14 84 24 90T44 90T64 90T84 90T96 88"/>`),
  mapa: svg(`<path d="M10 20L36 12L64 22L90 14V80L64 88L36 78L10 86Z" fill="#fff"/><path d="M36 12V78M64 22V88" /><path d="M16 40Q24 34 30 44M44 30Q54 26 58 38M70 40Q80 36 84 48M44 58Q52 52 58 62M18 62Q26 56 30 66" fill="${G}"/><circle cx="74" cy="66" r="6" fill="#000"/><path d="M70 62L78 70M78 62L70 70" stroke="#fff"/>`),
  brujula: svg(`<circle cx="50" cy="54" r="38" fill="#fff"/><circle cx="50" cy="54" r="30" fill="${G}"/><path d="M50 22L58 54L50 86L42 54Z" fill="#fff"/><path d="M50 22L58 54H42Z" fill="#000"/><circle cx="50" cy="54" r="4" fill="#fff"/><path d="M44 10H56V16H44Z" fill="${G2}"/><path d="M50 16V24M50 84V92M18 54H26M74 54H82"/>`),
  bandera: svg(`<path d="M20 94V10" stroke-width="4"/><path d="M22 14Q44 6 60 14T98 12V56Q80 64 60 56T22 58Z" fill="#fff"/><path d="M22 14Q44 6 60 14T98 12V32Q80 40 60 32T22 34Z" fill="${G2}"/><path d="M22 34Q44 26 60 34T98 32V44Q80 52 60 44T22 46Z" fill="${G}"/><circle cx="20" cy="8" r="4" fill="#fff"/>`),
  lupa: svg(`<circle cx="42" cy="42" r="28" fill="#fff"/><circle cx="42" cy="42" r="22" fill="${G}"/><path d="M28 34Q34 26 44 26"/><path d="M62 62L90 90" stroke-width="8"/><path d="M62 62L90 90" stroke="#fff" stroke-width="3"/>`),
  semilla: svg(`<path d="M50 92V56" stroke-width="3"/><path d="M50 62Q26 64 22 40Q44 38 50 62Z" fill="${G}"/><path d="M50 52Q56 24 82 22Q86 48 50 52Z" fill="${G}"/><path d="M10 92H90"/><path d="M26 92Q40 84 50 92Q62 84 76 92" fill="${G2}"/>`),
  corazon: svg(`<path d="M50 88C10 62 6 36 24 24C36 16 46 22 50 34C54 22 64 16 76 24C94 36 90 62 50 88Z" fill="${G}"/><path d="M26 34Q32 28 38 30"/>`)
};

Object.assign(DIB, {
  estetoscopio: svg(`<path d="M28 10V36Q28 54 46 54Q64 54 64 36V10M24 10H34M58 10H68" /><path d="M46 54V66Q46 78 62 78Q78 78 78 66" /><circle cx="80" cy="60" r="12" fill="${G2}"/><circle cx="80" cy="60" r="5" fill="#fff"/>`),
  chef: svg(`<path d="M24 52Q6 52 8 34Q10 18 28 22Q34 6 50 10Q66 6 72 22Q90 18 92 34Q94 52 76 52Z" fill="#fff"/><path d="M24 52V84H76V52" fill="${G}"/><path d="M24 70H76"/><path d="M38 28Q40 40 36 50M50 20V50M62 28Q60 40 64 50"/>`),
  casco: svg(`<path d="M12 66Q12 24 50 20Q88 24 88 66Z" fill="${G}"/><path d="M6 66H94V76H6Z" fill="${G2}"/><path d="M50 20V10H40V16" /><path d="M38 40H62L56 56H44Z" fill="#fff"/><path d="M50 42V54M45 48H55"/>`),
  martillo: svg(`<path d="M42 30H86Q92 30 92 36V40Q92 46 86 46H42Z" fill="${G2}"/><path d="M42 24H30Q24 24 24 30V46Q24 52 30 52H42Z" fill="${G}"/><path d="M52 46L40 92H52L62 46Z" fill="#fff"/><path d="M45 80H55M47 70H57"/>`),
  pizarra: svg(`<rect x="10" y="14" width="80" height="54" rx="4" fill="#fff"/><rect x="16" y="20" width="68" height="42" fill="${G}"/><path d="M24 34H52M24 44H64M24 54H42"/><path d="M22 70L16 90M78 70L84 90M10 74H90"/><path d="M60 30L72 30" stroke-width="4"/>`),
  red: svg(`<path d="M10 20Q50 4 90 20L84 60Q50 82 16 60Z" fill="#fff"/><path d="M14 36Q50 24 88 36M16 50Q50 40 84 50M34 14L30 70M52 10V76M70 14L74 70"/><path d="M50 78L50 94M42 94H58"/><path d="M18 84Q28 74 40 84L50 88L40 92Q28 94 18 84Z" fill="${G}"/>`),
  pan: svg(`<path d="M12 60Q10 30 50 28Q90 30 88 60Q92 76 76 80H24Q8 76 12 60Z" fill="${G2}"/><path d="M30 38L42 62M48 34L60 62M66 38L76 62" /><path d="M22 84H78"/>`),
  volante: svg(`<circle cx="50" cy="50" r="38" fill="#fff"/><circle cx="50" cy="50" r="12" fill="${G2}"/><path d="M12 50H38M62 50H88M50 62V88"/><circle cx="50" cy="50" r="28"/>`),
  azadon: svg(`<path d="M74 8L40 78" stroke-width="5"/><path d="M26 74L54 70L62 90Q40 98 22 88Z" fill="${G2}"/><path d="M34 80L44 78"/>`),
  regadera: svg(`<path d="M24 38H66L70 80H20Z" fill="${G}"/><path d="M66 48L92 30V42L70 58"/><path d="M24 44Q8 44 10 58Q12 68 22 66M30 38Q40 22 56 38" /><path d="M88 22L96 14M92 28L100 22M86 32L98 34" /><path d="M30 52H60M28 64H62"/>`),
  tijeras: svg(`<circle cx="26" cy="76" r="12" fill="#fff"/><circle cx="52" cy="82" r="12" fill="#fff"/><path d="M32 66L80 10L84 14L44 72M56 70L16 14L20 10L62 62" fill="${G}"/>`),
  balanza: svg(`<path d="M50 10V84M30 90H70M18 26H82"/><path d="M18 26L6 54H30Z M82 26L70 54H94Z" fill="${G}"/><path d="M6 54Q18 66 30 54M70 54Q82 66 94 54"/>`),
  cordillera: svg(`<path d="M2 84L26 36L40 56L58 24L80 60L88 48L98 84Z" fill="${G}"/><path d="M58 24L50 40L58 38L64 44L70 36M26 36L20 50L28 46L34 52"/><path d="M2 84H98"/>`)
});
const POR_TITULO = [
  [/sopa/i, 'lupa'], [/une el oficio|oficio|bingo de oficios/i, 'lupa'], [/mapa|colombia/i, 'mapa'], [/tiempo/i, 'brujula'], [/derechos/i, 'corazon'], [/crucigrama/i, 'lapiz'],
  [/hábitat|animal/i, 'rana'], [/planta/i, 'semilla'], [/agua/i, 'lluvia'], [/observaci|experimento/i, 'lupa'], [/rimas/i, 'flor'], [/bingo/i, 'estrella'], [/memoria/i, 'mariposa'],
  [/cuento/i, 'libro'], [/lectura/i, 'buho'], [/oraci/i, 'gato'], [/sílabas|silabas/i, 'perro'], [/punteadas|vocales/i, 'sol'], [/une|dibujo/i, 'pez'], [/laberinto/i, 'casa'], [/pinta/i, 'flor']
];
function ilustra(titulo){ for (const [re, k] of POR_TITULO) if (re.test(titulo)) return DIB[k]; return DIB.estrella; }
const CSS_EXTRA = `
.pg{border:2.5px solid #000;border-radius:14px;padding:10px 16px 44px;min-height:262mm}
.pg::after{content:"";position:absolute;inset:4px;border:1px dashed #777;border-radius:10px;pointer-events:none}
.hd{display:flex;align-items:center;justify-content:space-between;gap:14px;border-bottom:2.5px solid #000;margin-bottom:10px;padding-bottom:8px}
.hd .art{width:84px;height:84px;flex:none}.hd .art svg{width:100%;height:100%}
.ft{left:16px!important;right:16px!important;bottom:10px!important}
`;

/* ---------- crucigrama ---------- */
function crucigrama(items, seed) {
  const rng = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(seed || 1);
  const ws = items.map(x => ({...x, w: x.w.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()})).sort((a, b) => b.w.length - a.w.length);
  let best = null;
  for (let intento = 0; intento < 60; intento++) {
    const cells = new Map(), put = [], key = (x, y) => x + ',' + y;
    const lista = intento === 0 ? ws.slice() : ws.slice().sort(() => rng() - .5);
    const can = (w, x, y, dx, dy) => {
      if (cells.has(key(x - dx, y - dy)) || cells.has(key(x + dx * w.length, y + dy * w.length))) return -1;
      let cruces = 0;
      for (let i = 0; i < w.length; i++) {
        const cx = x + dx * i, cy = y + dy * i, c = cells.get(key(cx, cy));
        if (c) { if (c.ch !== w[i] || c.dirs.includes(dx ? 'h' : 'v')) return -1; cruces++; }
        else if (cells.has(key(cx + dy, cy + dx)) || cells.has(key(cx - dy, cy - dx))) return -1;
      }
      return cruces;
    };
    const place = (it, x, y, dx, dy) => {
      for (let i = 0; i < it.w.length; i++) { const k = key(x + dx * i, y + dy * i), c = cells.get(k) || {ch: it.w[i], dirs: []}; c.dirs.push(dx ? 'h' : 'v'); cells.set(k, c); }
      put.push({...it, x, y, dir: dx ? 'h' : 'v'});
    };
    place(lista[0], 0, 0, 1, 0);
    for (const it of lista.slice(1)) {
      let mejor = null;
      for (const p of put) for (let i = 0; i < p.w.length; i++) for (let j = 0; j < it.w.length; j++) {
        if (p.w[i] !== it.w[j]) continue;
        const dx = p.dir === 'h' ? 0 : 1, dy = p.dir === 'h' ? 1 : 0;
        const x = p.x + (p.dir === 'h' ? i : 0) - dx * j, y = p.y + (p.dir === 'v' ? i : 0) - dy * j;
        const c = can(it.w, x, y, dx, dy); if (c >= 1 && (!mejor || c > mejor.c)) mejor = {x, y, dx, dy, c};
      }
      if (mejor) place(it, mejor.x, mejor.y, mejor.dx, mejor.dy);
    }
    if (!best || put.length > best.put.length) best = {put, cells};
    if (put.length === ws.length) break;
  }
  const xs = [...best.cells.keys()].map(k => k.split(',').map(Number)), x0 = Math.min(...xs.map(a => a[0])), y0 = Math.min(...xs.map(a => a[1])), W = Math.max(...xs.map(a => a[0])) - x0 + 1, H = Math.max(...xs.map(a => a[1])) - y0 + 1;
  const put = best.put.map(p => ({...p, x: p.x - x0, y: p.y - y0})).sort((a, b) => a.y - b.y || a.x - b.x);
  const numeros = new Map(); let n = 0;
  put.forEach(p => { const k = p.x + ',' + p.y; if (!numeros.has(k)) numeros.set(k, ++n); p.n = numeros.get(k); });
  const grid = Array.from({length: H}, () => Array(W).fill(''));
  put.forEach(p => { for (let i = 0; i < p.w.length; i++) grid[p.y + (p.dir === 'v' ? i : 0)][p.x + (p.dir === 'h' ? i : 0)] = p.w[i]; });
  const tam = Math.min(46, Math.floor(640 / Math.max(W, H)));
  const tabla = resp => `<table style="border-collapse:collapse;margin:10px auto">` + grid.map((row, y) => '<tr>' + row.map((c, x) => {
    if (!c) return `<td style="width:${tam}px;height:${tam}px"></td>`;
    const nn = numeros.get(x + ',' + y);
    return `<td style="width:${tam}px;height:${tam}px;border:2px solid #000;background:#fff;position:relative;text-align:center;font:700 ${Math.round(tam * .5)}px Arial">${nn ? `<span style="position:absolute;left:2px;top:0;font-size:11px">${nn}</span>` : ''}${resp ? c : ''}</td>`;
  }).join('') + '</tr>').join('') + '</table>';
  const pistas = dir => put.filter(p => p.dir === dir).map(p => `<li style="margin:5px 0"><b>${p.n}.</b> ${p.clue}</li>`).join('');
  return {put, W, H, tabla, pistas, completo: put.length === ws.length};
}

/* ---------- laberinto con letras ---------- */
function laberinto(N, seed, letras) {
  const rng = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(seed);
  const muros = Array.from({length: N}, () => Array.from({length: N}, () => ({n: 1, s: 1, e: 1, o: 1}))), vis = Array.from({length: N}, () => Array(N).fill(false));
  const pila = [[0, 0]]; vis[0][0] = true; const padre = {};
  while (pila.length) {
    const [x, y] = pila[pila.length - 1], vec = [[0, -1, 'n', 's'], [0, 1, 's', 'n'], [1, 0, 'e', 'o'], [-1, 0, 'o', 'e']].filter(([dx, dy]) => x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N && !vis[y + dy][x + dx]);
    if (!vec.length) { pila.pop(); continue; }
    const [dx, dy, a, b] = vec[Math.floor(rng() * vec.length)];
    muros[y][x][a] = 0; muros[y + dy][x + dx][b] = 0; vis[y + dy][x + dx] = true; padre[(x + dx) + ',' + (y + dy)] = x + ',' + y; pila.push([x + dx, y + dy]);
  }
  /* camino de la salida a la entrada */
  const camino = []; let k = (N - 1) + ',' + (N - 1); while (k) { camino.unshift(k.split(',').map(Number)); k = padre[k]; }
  const C = 38, M = 16, S = N * C + M * 2, esc = c => c;
  const en = new Set(camino.map(c => c.join(',')));
  const rl = rng, tex = {};
  const abc = letras;
  camino.forEach((c, i) => { tex[c.join(',')] = abc[i % abc.length]; });
  let lineas = '', letrasSvg = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const m = muros[y][x], x0 = M + x * C, y0 = M + y * C;
    if (m.n && !(x === 0 && y === 0)) lineas += `M${x0} ${y0}h${C}`; if (m.s && !(x === N - 1 && y === N - 1)) lineas += `M${x0} ${y0 + C}h${C}`; if (m.o) lineas += `M${x0} ${y0}v${C}`; if (m.e) lineas += `M${x0 + C} ${y0}v${C}`;
    const t = tex[x + ',' + y] || abc[Math.floor(rl() * abc.length)];
    letrasSvg += `<text x="${x0 + C / 2}" y="${y0 + C / 2 + 7}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="19">${t}</text>`;
  }
  const solucion = '<polyline fill="none" stroke="#000" stroke-width="5" stroke-opacity=".35" points="' + camino.map(([x, y]) => `${M + x * C + C / 2},${M + y * C + C / 2}`).join(' ') + '"/>';
  const mk = sol => `<svg viewBox="0 0 ${S} ${S}" width="100%" style="max-width:640px;display:block;margin:6px auto"><path d="${lineas}" fill="none" stroke="#000" stroke-width="3.5" stroke-linecap="round"/>${letrasSvg}${sol ? solucion : ''}<text x="${M - 4}" y="${M - 4}" font-family="Arial" font-size="13" font-weight="700">ENTRADA</text><text x="${S - M - 52}" y="${S - 3}" font-family="Arial" font-size="13" font-weight="700">SALIDA</text></svg>`;
  return {mk, largo: camino.length, letrasCamino: camino.map(c => tex[c.join(',')]).join(' ')};
}
module.exports = {DIB, ilustra, CSS_EXTRA, crucigrama, laberinto};
