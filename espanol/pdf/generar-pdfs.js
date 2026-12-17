/* Genera las fichas PDF de «Materiales para imprimir» de Español (blanco y negro, tamaño carta/A4).
   Uso: node generar-pdfs.js   (necesita Playwright con Chromium). Crea <ficha>-<edad>-<versión>.pdf en esta carpeta. */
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
.pic svg{width:70px;height:70px}
.dot{margin:6px 0}
`;
function page(titulo, sub, cuerpo, resp){
  const foot = '<div class="ft"><span>Semillas de Conocimiento · Español</span><span>semillasdeconocimiento.com/espanol/</span></div>';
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
Object.assign(ICON, {sol:C.DIB.sol, casa:C.DIB.casa, árbol:C.DIB.arbol, flor:C.DIB.flor, pez:C.DIB.pez, estrella:C.DIB.estrella, corazón:C.DIB.corazon, libro:C.DIB.libro});
const ICON_NAMES = Object.keys(ICON);

/* ---------- 1. letras punteadas ---------- */
function dotted(txt, size){ return `<svg width="${Math.max(60, txt.length * size * .62 + 20)}" height="${size * 1.25}" style="margin-right:12px"><text x="4" y="${size}" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" fill="none" stroke="#000" stroke-width="1.6" stroke-dasharray="1.5 4.5" stroke-linecap="round">${esc(txt)}</text></svg>`; }
function punteadas(e, v){
  const sets = {
    5:[['A','E','I','O','U'],['a','e','i','o','u']], 6:[['M','P','S','L','T','D'],['N','R','G','C','B','F']],
    7:[['sol','luna','mesa','pato','casa','flor'],['gato','nube','libro','árbol','pelota','mar']]
  };
  const l = sets[e][v - 1];
  let h = `<div class="box">Repasa cada ${e === 7 ? 'palabra' : 'letra'} siguiendo los puntos. Después escríbela tú solo en la línea.</div>`;
  l.forEach(x => { const sz = e === 7 ? 54 : 70; h += `<div class="row" style="border-bottom:1.5px solid #000;margin:6px 0 20px;gap:0;flex-wrap:nowrap;overflow:hidden">${[1,2,3].map(() => dotted(x, sz)).join('')}</div>`; });
  return page('Letras punteadas', e === 7 ? 'Repasa y escribe palabras' : 'Repasa y escribe letras', h, null);
}

/* ---------- 2. une dibujo con palabra ---------- */
function une(e, v){
  const n = e <= 6 ? 5 : 8, off = v === 1 ? 0 : 4, icons = ICON_NAMES.slice(off, off + n), r = rng(e * 10 + v), words = shuf(icons, r);
  let h = '<div class="box">Une con una línea cada dibujo con su palabra.</div><div class="two"><div>' + icons.map(i => `<div class="pic">${ICON[i]}</div>`).join('') + '</div><div>' + words.map(w => `<div class="pic" style="height:58px"><span class="big">${esc(w)}</span></div>`).join('') + '</div></div>';
  return page('Une el dibujo con su palabra', 'Lee con calma y une las parejas', h, `<p>${icons.map(i => esc(i)).join(', ')}.</p><p>Cada dibujo se une con la palabra que lo nombra.</p>`);
}

/* ---------- 3. completa las sílabas ---------- */
const SIL = {
  5:[[['ca','sa'],['ma','no'],['pa','to'],['lu','na'],['so','pa'],['me','sa'],['ni','ño'],['pe','ro'],['ga','to'],['bo','ca']],[['li','bro'],['pe','lo'],['di','do'],['mo','no'],['ta','za'],['ro','sa'],['ve','la'],['ca','ma'],['pi','so'],['mu','la']]],
  6:[[['ma','ri','po','sa'],['za','pa','to'],['ven','ta','na'],['ji','ra','fa'],['to','ma','te'],['pe','lo','ta'],['ca','mi','sa'],['ba','lle','na'],['co','ci','na'],['bi','ci','cle','ta']],[['ca','mi','no'],['pa','ra','guas'],['ma','ña','na'],['ga','lle','ta'],['ci','rue','la'],['ca','ba','llo'],['mo','chi','la'],['pa','ñue','lo'],['lám','pa','ra'],['bo','te','lla']]],
  7:[[['blan','cu','ra'],['tra','ba','jo'],['cla','se'],['pro','fe','so','ra'],['flo','re','ro'],['plá','ta','no'],['cru','ce'],['dra','gón'],['gri','to'],['pre','mio']],[['bra','zo'],['tre','nes'],['plu','ma'],['glo','bo'],['fru','ta'],['cris','tal'],['blu','sa'],['tri','go'],['pla','to'],['fre','sa']]],
  8:[[['bi','blio','te','ca'],['es','cue','la'],['ju','gue','te'],['ca','be','za'],['mur','cié','la','go'],['es','tre','lla'],['pa','ra','í','so'],['hor','mi','ga'],['a','ve','ni','da'],['u','ni','for','me']],[['com','pu','ta','do','ra'],['ma','es','tro'],['his','to','ria'],['te','lé','fo','no'],['ra','tón'],['ti','je','ras'],['pe','rió','di','co'],['ca','lle'],['mon','ta','ña'],['bom','be','ro']]],
  9:[[['ha','bi','ta','ción'],['her','ma','no'],['a','mis','tad'],['pa','la','bra'],['ex','pe','ri','men','to'],['lu','gar'],['ma','ra','vi','llo','so'],['a','ven','tu','ra'],['de','sa','yu','no'],['ex','plo','ra','dor']],[['ci','ca','tri','zar'],['bi','blio','te','ca','rio'],['ca','pi','tán'],['ac','ti','vi','dad'],['res','pon','sa','ble'],['ju','ven','tud'],['gra','ti','tud'],['his','to','ria'],['na','tu','ra','le','za'],['pro','ta','go','nis','ta']]]
};
function silabas(e, v){
  const items = SIL[e][v - 1], r = rng(e * 100 + v);
  const blanks = items.map((w, i) => ({w, k: e <= 5 ? 0 : e === 6 ? (w.length > 1 ? 1 : 0) : Math.floor(r() * w.length)}));
  const bank = shuf(blanks.map(b => b.w[b.k]), r);
  let h = `<div class="box">Escribe la sílaba que falta para completar cada palabra. Puedes mirar el banco de sílabas.</div><div class="bank">${bank.map(s => `<b>${esc(s)}</b>`).join('')}</div>`;
  h += '<div class="two">' + blanks.map((b, i) => `<div class="row"><span class="num">${i + 1}.</span><span class="big">${b.w.map((s, j) => j === b.k ? '<span style="display:inline-block;width:62px;border-bottom:2px solid #000">&nbsp;</span>' : esc(s)).join('')}</span></div>`).join('') + '</div>';
  return page('Completa las sílabas', 'Lee la palabra y escribe la sílaba que falta', h, '<ol>' + blanks.map(b => `<li>${esc(b.w.join(''))}  (falta «${esc(b.w[b.k])}»)</li>`).join('') + '</ol>');
}

/* ---------- 4. sopa de letras ---------- */
const SOPA = {
  1:['gato','perro','pato','vaca','pez','oso','mono','loro'], 2:['mesa','lápiz','libro','silla','tiza','aula','mapa','regla']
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
  return page('Sopa de letras', v === 1 ? 'Los animales' : 'En la escuela', h, tab(true));
}

/* ---------- 5. lectura con preguntas ---------- */
const LEC = {
  6:[['El perro Tino','Tino es un perro pequeño y café. Todas las mañanas sale al parque con Ana. Corre detrás de la pelota y se revuelca en el pasto. Cuando se cansa, bebe agua y se duerme en las piernas de Ana.',['¿Cómo es Tino?','¿Con quién va al parque?','¿Qué hace cuando se cansa?','Dibuja a Tino en el parque.'],['Es pequeño y café.','Con Ana.','Bebe agua y se duerme.','Dibujo libre.']],
     ['La semilla','Pedro puso una semilla en una maceta con tierra. Cada día le echó un poco de agua y la puso junto a la ventana. Una semana después, salió un tallo verde muy pequeño. Pedro saltó de alegría.',['¿Qué puso Pedro en la maceta?','¿Dónde puso la maceta?','¿Qué salió después de una semana?','¿Por qué saltó Pedro?'],['Una semilla.','Junto a la ventana.','Un tallo verde.','Porque estaba alegre de ver crecer la planta.']]],
  7:[['La lluvia','Anoche llovió mucho. Esta mañana el patio de la escuela estaba lleno de charcos. Los niños se pusieron botas y saltaron entre ellos. La maestra Luz les pidió que no se mojaran los cuadernos y todos rieron.',['¿Qué pasó anoche?','¿Cómo estaba el patio?','¿Qué se pusieron los niños?','¿Qué opinas de saltar en los charcos?'],['Llovió mucho.','Lleno de charcos.','Botas.','Respuesta libre con una razón.']],
     ['El mercado','Los sábados Camila acompaña a su abuelo al mercado. Compran tomates, mangos y pan caliente. El abuelo saluda a todos los vendedores por su nombre. Camila lleva la bolsa y cuenta las monedas.',['¿Cuándo van al mercado?','¿Qué compran?','¿Qué hace el abuelo con los vendedores?','¿Qué hace Camila?'],['Los sábados.','Tomates, mangos y pan.','Los saluda por su nombre.','Lleva la bolsa y cuenta las monedas.']]],
  8:[['El faro','En la costa hay un faro muy alto. Todas las noches su luz gira para guiar a los barcos. El guardián sube cien escalones para encenderlo. Gracias a esa luz, los pescadores regresan a casa sanos y salvos.',['¿Para qué sirve el faro?','¿Cuántos escalones sube el guardián?','¿Por qué es importante su luz?','Inventa otro título para el texto.'],['Guía a los barcos.','Cien.','Los pescadores vuelven seguros.','Respuesta libre.']],
     ['Las abejas','Las abejas viven en colmenas y trabajan en equipo. Salen a buscar néctar de las flores y lo convierten en miel. Mientras vuelan de flor en flor, también llevan polen y ayudan a que nazcan frutos.',['¿Dónde viven las abejas?','¿Qué hacen con el néctar?','¿Cómo ayudan a las plantas?','¿Por qué crees que trabajan en equipo?'],['En colmenas.','Lo convierten en miel.','Llevan polen y ayudan a que haya frutos.','Respuesta libre.']]],
  9:[['El río Magdalena','El río Magdalena atraviesa Colombia de sur a norte. Nace en las montañas y desemboca en el mar Caribe. A lo largo de su recorrido, muchas ciudades y pueblos dependen de sus aguas para pescar, regar los cultivos y transportar mercancías.',['¿Dónde nace el río?','¿A dónde llega?','Menciona dos usos de sus aguas.','¿Por qué hay que cuidar los ríos?'],['En las montañas.','Al mar Caribe.','Pescar, regar cultivos o transportar mercancías.','Respuesta libre.']],
     ['El inventor','Tomás quería una lámpara que no gastara energía eléctrica. Probó con botellas llenas de agua y un poco de cloro para llevar la luz del sol al interior de su casa. Al principio falló muchas veces, pero no se rindió hasta que su cuarto se iluminó.',['¿Qué quería inventar Tomás?','¿Qué materiales usó?','¿Qué significa «no se rindió»?','¿Qué aprendes de su historia?'],['Una lámpara sin energía eléctrica.','Botellas con agua y cloro.','Que siguió intentando.','Respuesta libre.']]],
  10:[['La biblioteca del barrio','Cuando cerraron la biblioteca de mi barrio, mis vecinos decidieron salvarla. Cada familia donó un libro y los fines de semana pintaron las paredes. Hoy, además de préstamos, hay talleres de lectura para niños y abuelos que se reúnen a compartir cuentos.',['¿Qué decidieron hacer los vecinos?','¿Cómo ayudó cada familia?','¿Qué actividades hay hoy en la biblioteca?','Escribe qué idea principal tiene el texto.'],['Salvar la biblioteca.','Donando un libro y pintando.','Préstamos y talleres de lectura.','La comunidad puede cuidar y mejorar su biblioteca.']],
      ['El volcán dormido','Algunos volcanes permanecen dormidos durante siglos. Aunque parecen tranquilos, los científicos los vigilan con instrumentos que miden temblores y gases. Si algo cambia, avisan a la población para que se prepare a tiempo.',['¿Qué significa que un volcán esté dormido?','¿Cómo lo vigilan los científicos?','¿Para qué avisan a la población?','¿Qué otras cosas crees que se pueden vigilar para prevenir desastres?'],['Que no ha hecho erupción en mucho tiempo.','Con instrumentos que miden temblores y gases.','Para que la gente se prepare.','Respuesta libre.']]]
};
function lectura(e, v){
  const [t, txt, qs, rs] = LEC[e][v - 1];
  const h = `<div class="box">Lee el texto con calma. Después responde las preguntas en las líneas.</div><h2 style="margin:12px 0 6px">${esc(t)}</h2><p style="font-size:19px;line-height:1.65">${esc(txt)}</p>` + qs.map((q, i) => `<div style="margin:14px 0"><b>${i + 1}. ${esc(q)}</b><div class="line" style="margin-top:6px"></div><div class="line"></div></div>`).join('');
  return page('Lectura corta', 'Leo, pienso y respondo', h, '<ol>' + rs.map(r => `<li>${esc(r)}</li>`).join('') + '</ol>');
}

/* ---------- 6. ordena la oración ---------- */
const ORA = {
  6:[['El gato duerme en la cama.','Mi mamá cocina arroz.','Los niños juegan en el patio.','La luna sale de noche.','Ana lee un libro.','Tengo un perro grande.'],['Papá maneja el carro.','El sol calienta la tierra.','Mi abuela teje una bufanda.','Las aves vuelan alto.','Pedro come una manzana.','La niña pinta una flor.']],
  7:[['Los pájaros cantan en la mañana.','Mi hermano juega fútbol con sus amigos.','La maestra escribe en el tablero.','Hoy vamos al parque con la abuela.','El perro corre detrás de la pelota.','Las flores huelen muy bien.'],['Ayer fuimos a la playa en familia.','El bus escolar llega temprano.','Mi amiga tiene una bicicleta roja.','En la noche brillan las estrellas.','Los peces nadan en el río.','Me gusta comer frutas frescas.']],
  8:[['Cuando llueve, me quedo en casa leyendo.','Los estudiantes cuidan el jardín de la escuela.','Mi tía prepara una torta deliciosa los domingos.','El viento movía suavemente las hojas del árbol.','Los bomberos llegaron rápido al lugar.','Después de clase, hacemos la tarea juntos.'],['En vacaciones visitamos a nuestros primos.','El museo abre sus puertas a las nueve de la mañana.','Mi hermana aprende a tocar la guitarra.','Las mariposas descansan sobre las flores amarillas.','Antes de dormir, mamá me cuenta un cuento.','El equipo ganó el partido con mucho esfuerzo.']],
  9:[['Aunque estaba cansado, terminó la tarea con mucho cuidado.','Los científicos estudian los animales que viven en el océano.','Mi curso organizó una feria para ayudar a la biblioteca.','Cuando llegué a casa, ya había oscurecido por completo.','La tormenta dejó el parque lleno de ramas caídas.','Nuestra profesora nos enseñó a cuidar el agua.'],['El río crece cuando llueve muchos días seguidos.','Mis primos viven en un pueblo rodeado de montañas.','Cada mañana, la panadería huele a pan recién horneado.','Si practicas todos los días, mejorarás tu lectura.','El pintor mezcló colores para crear un paisaje.','En la feria del libro conocimos a una escritora.']],
  10:[['Los exploradores cruzaron la selva con la ayuda de un mapa antiguo.','Gracias al trabajo en equipo, el proyecto quedó listo antes de la fecha.','Es importante reciclar para cuidar el planeta donde vivimos.','La nueva biblioteca del barrio abrirá sus puertas el próximo lunes.','Después de leer el cuento, comentamos cuál fue nuestro personaje favorito.','El agua que bebemos viene de ríos, lagos y montañas lejanas.'],['Mientras esperábamos el bus, conversamos sobre nuestros planes para el verano.','Los inventores de ayer imaginaron cosas que hoy usamos todos los días.','Cuidar los animales es una responsabilidad de toda la comunidad.','Para escribir un buen cuento necesitas un inicio, un nudo y un final.','La maestra nos pidió que revisáramos la ortografía antes de entregar.','Durante el recreo organizamos un torneo de ajedrez.']]
};
function oracion(e, v){
  const l = ORA[e][v - 1], r = rng(e * 13 + v);
  const h = '<div class="box">Las palabras de cada oración están desordenadas. Ordénalas y escribe la oración completa en la línea. Recuerda la mayúscula al inicio y el punto al final.</div>' + l.map((s, i) => {
    const w = s.replace(/[.,]/g, '').split(' ').map(x => x.toLowerCase()); let m = shuf(w, r), t = 0; while (m.join(' ') === w.join(' ') && t++ < 10) m = shuf(w, r);
    return `<div style="margin:14px 0"><b>${i + 1}.</b> <span style="font-size:19px;border:2px solid #000;border-radius:8px;padding:3px 10px;display:inline-block;margin:2px">${m.map(esc).join('</span> <span style="font-size:19px;border:2px solid #000;border-radius:8px;padding:3px 10px;display:inline-block;margin:2px">')}</span><div class="line" style="margin-top:8px"></div></div>`;
  }).join('');
  return page('Ordena la oración', 'Ordeno las palabras y escribo', h, '<ol>' + l.map(s => `<li>${esc(s)}</li>`).join('') + '</ol>');
}

/* ---------- 7. vocales ---------- */
const VOC = {
  5:[['casa','mesa','sapo','lana','pelo','mono','luna','pato','sopa','dedo'],['gato','nube','taza','rosa','vaca','pino','oso','uva','ojo','ala']],
  6:[['mariposa','ventana','zapato','jirafa','cuaderno','tomate','camisa','botella','ventilador','elefante'],['bicicleta','manzana','pantalón','caballo','paraguas','ardilla','conejo','cebolla','guitarra','tortuga']],
  7:[['biblioteca','computadora','mariposa','refrigerador','estudiante','herramienta','fotografía','chocolate','calculadora','habitación'],['murciélago','alimentación','geografía','pescadería','telescopio','hipopótamo','instrumento','construcción','vacaciones','paraguas']]
};
function vocales(e, v){
  const l = VOC[e][v - 1], r = rng(e * 5 + v);
  const items = l.map(w => { const pos = []; for (let i = 0; i < w.length; i++) if ('aeiouáéíóú'.includes(w[i])) pos.push(i); const n = e === 5 ? 1 : e === 6 ? 2 : 3, ch = shuf(pos, r).slice(0, Math.min(n, pos.length)); return {w, ch}; });
  const h = `<div class="box">Completa cada palabra con las vocales que faltan: <b>a  e  i  o  u</b>.</div><div class="two">` + items.map((it, i) => `<div class="row"><span class="num">${i + 1}.</span><span class="big">${it.w.split('').map((c, j) => it.ch.includes(j) ? '_' : c).join(' ')}</span></div>`).join('') + '</div>';
  return page('Las vocales', 'Escribo la vocal que falta', h, '<ol>' + items.map(it => `<li>${esc(it.w)}</li>`).join('') + '</ol>');
}

/* ---------- 8. rimas ---------- */
const RIM = {
  1:[['sol','farol'],['gato','pato'],['casa','masa'],['luna','cuna'],['pez','vez'],['mar','azar']],
  2:[['rana','manzana'],['nube','sube'],['flor','dolor'],['pelo','cielo'],['rey','ley'],['botón','corazón']]
};
function rimas(e, v){
  const n = e <= 6 ? 4 : 6, l = RIM[v].slice(0, n), r = rng(e * 31 + v), der = shuf(l.map(p => p[1]), r);
  const h = '<div class="box">Dos palabras riman cuando suenan igual al final. Une cada palabra con la que rima.</div><div class="two"><div>' + l.map((p, i) => `<div class="pic" style="height:54px"><span class="num">${i + 1}.</span><span class="big">${esc(p[0])}</span></div>`).join('') + '</div><div>' + der.map(w => `<div class="pic" style="height:54px"><span class="big">${esc(w)}</span></div>`).join('') + '</div></div><div class="box" style="margin-top:16px">Escribe tu propia rima:<div class="line" style="margin-top:12px"></div><div class="line" style="margin-top:12px"></div></div>';
  return page('Rimas', 'Une las palabras que suenan igual al final', h, '<ol>' + l.map(p => `<li>${esc(p[0])} — ${esc(p[1])}</li>`).join('') + '</ol>');
}

/* ---------- 9. bingo de palabras ---------- */
const BIN = {
  1:['sol','luna','casa','gato','pato','mesa','flor','pan','mar','luz','nube','pelota'],
  2:['perro','libro','silla','taza','dedo','rana','vaca','mano','tren','lápiz','cama','sapo']
};
function bingo(e, v){
  const pool = BIN[v], r = rng(e * 37 + v), tablas = [0, 1].map(k => shuf(pool, rng(e * 37 + v + k * 5)).slice(0, 9));
  const tab = t => '<table style="border-collapse:collapse;margin:8px auto">' + [0, 1, 2].map(y => '<tr>' + [0, 1, 2].map(x => `<td style="border:2.5px solid #000;width:120px;height:80px;text-align:center;font:700 24px Arial">${esc(t[y * 3 + x])}</td>`).join('') + '</tr>').join('') + '</table>';
  const h = '<div class="box">Juega con un adulto o con un amigo. Cuando escuchen una palabra de su tabla, la tapan con una ficha o la tachan. ¡Gana quien llene toda la tabla!</div><p><b>Tabla A</b></p>' + tab(tablas[0]) + '<p><b>Tabla B</b></p>' + tab(tablas[1]) + '<div class="box">Para quien dice las palabras: recorta o lee en voz alta estas palabras, una por una.<br><b>' + pool.map(esc).join(' · ') + '</b></div>';
  return page('Bingo de palabras', 'Escucho, leo y tacho', h, '<p>Palabras para cantar: ' + pool.map(esc).join(', ') + '.</p>');
}

/* ---------- 10. memoria de sílabas (para recortar) ---------- */
const MEM = {1:['ma','me','mi','mo','mu','pa','pe','pi'], 2:['sa','se','si','so','su','la','le','li']};
function memoria(e, v){
  const l = MEM[v].slice(0, e <= 6 ? 6 : 8), c = shuf(l.concat(l), rng(e * 41 + v));
  const card = s => `<div style="border:2px dashed #000;border-radius:12px;height:105px;display:grid;place-items:center;font:700 38px Arial">${esc(s)}</div>`;
  const h = '<div class="box">Recorta las tarjetas por las líneas punteadas. Ponlas boca abajo y busca las parejas que tienen la misma sílaba. Lee en voz alta cada sílaba que encuentres.</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">' + c.map(card).join('') + '</div>';
  return page('Memoria de sílabas', 'Busco las parejas iguales', h, '<p>Sílabas del juego: ' + l.map(esc).join(', ') + '. Cada una aparece dos veces.</p>');
}

/* ---------- 11. escribo mi cuento ---------- */
const CUE = {1:['Un gato encuentra una caja misteriosa','El gato, la caja, el patio'], 2:['Una niña descubre una puerta en el árbol','La niña, la puerta, el árbol']};
function cuento(e, v){
  const [t, p] = CUE[v], n = e <= 7 ? 3 : 5;
  const h = `<div class="box">Mira el dibujo que haces y escribe un cuento. Empieza así: <b>${esc(t)}.</b><br>Personajes y lugares: ${esc(p)}.</div><div class="box">Dibujo mi cuento:<div style="height:190px"></div></div><p><b>Inicio · Nudo · Final</b></p>` + Array.from({length:n}, () => '<div class="line" style="margin:14px 0"></div>').join('') + '<div class="row"><b>Título:</b><span class="line"></span></div>';
  return page('Escribo mi cuento', 'Imagino, dibujo y escribo', h, '<p>No hay una respuesta única. Fíjate en que el cuento tenga inicio, nudo y final, que use mayúscula al comenzar cada oración y punto al terminarla.</p>');
}

/* ---------- 12. crucigrama ---------- */
const CRU = {
  1:[['sol','Brilla en el cielo durante el día'],['luna','Sale de noche'],['escuela','Lugar donde estudias'],['libro','Tiene páginas para leer'],['amigo','Persona con quien juegas'],['mariposa','Insecto con alas de colores'],['palabra','Se forma con letras']],
  2:[['arbol','Tiene tronco y hojas'],['familia','Papá, mamá, hermanos y abuelos'],['jardin','Lugar lleno de flores'],['perro','Animal que ladra'],['cuaderno','Escribes en él'],['lapiz','Con él dibujas y escribes'],['nube','Está en el cielo y puede traer lluvia']]
};
function crucigrama(e, v){
  const n = e <= 7 ? 5 : e === 8 ? 6 : 7;
  let r = null; for (let sd = 1; sd < 40; sd++){ const t = C.crucigrama(CRU[v].slice(0, n).map(x => ({w: x[0], clue: x[1]})), sd * 7 + e); if (!r || (t.completo && (!r.completo || t.W * t.H < r.W * r.H))) r = t; }
  const h = '<div class="box">Lee las pistas y escribe cada palabra en su lugar, una letra en cada casilla. Las palabras se escriben sin tilde.</div>' + r.tabla(false) + `<div class="two"><div><b>Horizontales →</b><ul style="list-style:none;padding:0">${r.pistas('h')}</ul></div><div><b>Verticales ↓</b><ul style="list-style:none;padding:0">${r.pistas('v')}</ul></div></div>`;
  return page('Crucigrama', v === 1 ? 'Palabras de mi día' : 'Palabras de mi casa y mi escuela', h, r.tabla(true));
}

/* ---------- 13. laberinto de letras ---------- */
function laberinto(e, v){
  const N = {5:6, 6:7, 7:8, 8:9}[e], letras = v === 1 ? 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('') : ['A','E','I','O','U'];
  const m = C.laberinto(N, e * 11 + v, letras);
  const h = `<div class="box">Ayuda a llegar a la salida. Sigue las letras en este orden: <b>${v === 1 ? 'A, B, C, D… (el abecedario)' : 'A, E, I, O, U (las vocales), una y otra vez'}</b>. Pasa solo por las casillas que van en orden y no atravieses las paredes.</div>` + m.mk(false);
  return page('Laberinto de letras', 'Sigo el camino de las letras', h, '<p>El camino correcto pasa por: ' + m.letrasCamino + '.</p>' + m.mk(true));
}

/* ---------- 14. pinta por letras ---------- */
const PIX = {
  1:{n:'una casa', g:['..........','....aa....','...aaaa...','..aaaaaa..','.aaaaaaaa.','.eeeeeeee.','.eooeeooe.','.eooeeooe.','.eeeiieee.','uuuuiiuuuu'], k:{a:'rojo', e:'amarillo', o:'azul', i:'café', u:'verde'}},
  2:{n:'una flor', g:['...oooo...','..oooooo..','.oooeeooo.','.oooeeooo.','..oooooo..','...oooo...','....ii....','..uu.ii.uu','...uuiiuu.','....ii....'], k:{o:'rosado', e:'amarillo', i:'verde oscuro', u:'verde claro'}}
};
function pinta(e, v){
  const P = PIX[v], cons = e >= 7, map = cons ? {a:'m', e:'s', i:'l', o:'p', u:'t'} : {a:'a', e:'e', i:'i', o:'o', u:'u'}, tam = 46;
  const tabla = '<table style="border-collapse:collapse">' + P.g.map(r => '<tr>' + r.split('').map(c => `<td style="width:${tam}px;height:${tam}px;border:1.5px solid #000;text-align:center;font:700 22px Arial">${c === '.' ? '' : map[c]}</td>`).join('') + '</tr>').join('') + '</table>';
  const clave = '<div style="min-width:200px"><b>Clave de colores</b>' + Object.entries(P.k).map(([c, col]) => `<div class="row" style="margin:8px 0"><span style="font:700 26px Arial;width:32px">${map[c]}</span><span style="width:34px;height:34px;border:2px solid #000;border-radius:6px"></span><span style="font-size:16px">${esc(col)}</span></div>`).join('') + '</div>';
  const h = `<div class="box">Pinta cada casilla con el color que le corresponde a su letra, según la clave. Las casillas vacías se dejan en blanco. ¡Descubre el dibujo escondido!</div><div style="display:flex;gap:22px;align-items:flex-start">${tabla}${clave}</div><div class="row" style="margin-top:14px"><b>Dibujé…</b><span class="line"></span></div>`;
  return page('Pinta por letras', 'Descubro un dibujo escondido', h, `<p>El dibujo escondido es ${esc(P.n)}. Colores: ` + Object.entries(P.k).map(([c, col]) => `${map[c]} = ${esc(col)}`).join(', ') + '.</p>');
}

const FICHAS = {punteadas:[punteadas,[5,6,7]], une:[une,[5,6,7,8]], silabas:[silabas,[5,6,7,8,9]], sopa:[sopa,[6,7,8,9,10]], lectura:[lectura,[6,7,8,9,10]], oracion:[oracion,[6,7,8,9,10]], vocales:[vocales,[5,6,7]], rimas:[rimas,[5,6,7,8]], bingo:[bingo,[5,6,7,8]], memoria:[memoria,[5,6,7]], cuento:[cuento,[6,7,8,9,10]], crucigrama:[crucigrama,[7,8,9,10]], laberinto:[laberinto,[5,6,7,8]], pinta:[pinta,[5,6,7,8]]};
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
