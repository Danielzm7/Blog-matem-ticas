/* Reto matemático del día — generador.
   Cada día, para cada edad (3 a 9) y cada dificultad (0, 1, 2), el generador arma un reto distinto y
   siempre el mismo para ese día: la semilla sale de la fecha, la edad y el nivel.
   RetoDia.generar('2026-11-29', 5, 1) devuelve un reto listo para dibujar:
   {tipo, etiqueta, pregunta, vis (HTML), kind:'opts'|'sopa', opts:[{v,h?}], ok, pista, bien, ...} */
(function(){
  'use strict';

  /* ---------- azar con semilla ---------- */
  function semilla(str){ let h = 2166136261; for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------- tablas de rangos: [fácil, medio, difícil] ---------- */
  const MX = {3:[3,4,5], 4:[5,6,8], 5:[8,10,12], 6:[10,15,20], 7:[20,50,100], 8:[50,200,1000], 9:[100,500,1000]};

  /* ---------- objetos, nombres y cosas para contar ---------- */
  const OBJS = [
    {id:'o-apple',   s:'manzana', p:'manzanas', g:'f'},
    {id:'o-flower',  s:'flor',    p:'flores',   g:'f'},
    {id:'o-ball',    s:'pelota',  p:'pelotas',  g:'f'},
    {id:'o-fish',    s:'pez',     p:'peces',    g:'m'},
    {id:'o-balloon', s:'globo',   p:'globos',   g:'m'},
    {id:'p-star',    s:'estrella',p:'estrellas',g:'f'}
  ];
  const COSAS = [
    {p:'arepas', g:'f'}, {p:'lápices', g:'m'}, {p:'cromos', g:'m'}, {p:'empanadas', g:'f'},
    {p:'galletas', g:'f'}, {p:'bananos', g:'m'}, {p:'carritos', g:'m'}, {p:'libros', g:'m'}
  ];
  const NOMBRES = ['Sofía','Mateo','Valentina','Samuel','Luna','Tomás','Camila','Emiliano','Isabela','Juan'];
  const cuantos = (g, mayus) => (g === 'f' ? 'cuántas' : 'cuántos');
  const Cuantos = g => (g === 'f' ? 'Cuántas' : 'Cuántos');

  const objIcon = (id, cls) => `<svg class="${cls || 'obj'}" viewBox="0 0 64 64" aria-hidden="true"><use href="#${id}"/></svg>`;
  const objRow = (id, n, gone) => Array.from({length: n}, (_, i) => `<span class="rv-o${gone && i >= n - gone ? ' gone' : ''}">${objIcon(id)}</span>`).join('');
  const big = t => `<b class="rv-big">${t}</b>`;

  /* ---------- figuras SVG ---------- */
  const COLORES = {coral:'#FF6B5E', sol:'#FFC83D', cielo:'#4DB3F0', menta:'#3FCB9A', lila:'#9B7BE8', rosa:'#FF8FB1'};
  function figura(nombre, color, tam){
    const c = COLORES[color] || color, st = `fill="${c}" stroke="#202D4A" stroke-width="3" stroke-linejoin="round"`;
    const f = {
      circulo:   `<circle cx="32" cy="32" r="22" ${st}/>`,
      cuadrado:  `<rect x="11" y="11" width="42" height="42" rx="3" ${st}/>`,
      triangulo: `<path d="M32 9 L56 54 H8 Z" ${st}/>`,
      rectangulo:`<rect x="5" y="17" width="54" height="30" rx="3" ${st}/>`,
      rombo:     `<path d="M32 6 L58 32 L32 58 L6 32 Z" ${st}/>`,
      pentagono: `<path d="M32 6 L57 24 L47 54 H17 L7 24 Z" ${st}/>`,
      hexagono:  `<path d="M18 9 H46 L60 32 L46 55 H18 L4 32 Z" ${st}/>`,
      estrella:  `<path d="M32 5 L39 24 L59 25 L43 38 L49 58 L32 46 L15 58 L21 38 L5 25 L25 24 Z" ${st}/>`
    };
    return `<svg class="rv-f" viewBox="0 0 64 64" width="${tam || 54}" height="${tam || 54}" aria-hidden="true">${f[nombre]}</svg>`;
  }
  const NOMBRE_FIGURA = {circulo:'círculo', cuadrado:'cuadrado', triangulo:'triángulo', rectangulo:'rectángulo', rombo:'rombo', pentagono:'pentágono', hexagono:'hexágono'};

  /* ---------- reloj ---------- */
  function reloj(h, m){
    const ang = a => a * Math.PI / 180, pt = (a, r) => [60 + r * Math.sin(ang(a)), 60 - r * Math.cos(ang(a))];
    let t = '';
    for (let i = 0; i < 12; i++){ const [x1, y1] = pt(i * 30, 47), [x2, y2] = pt(i * 30, 53); t += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#202D4A" stroke-width="${i % 3 ? 2 : 3.5}" stroke-linecap="round"/>`; }
    for (let i = 1; i <= 12; i++){ const [x, y] = pt(i * 30, 38); t += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="11" fill="#202D4A">${i}</text>`; }
    const [hx, hy] = pt(((h % 12) + m / 60) * 30, 25), [mx, my] = pt(m * 6, 38);
    return `<svg class="rv-clock" viewBox="0 0 120 120" role="img" aria-label="Reloj"><circle cx="60" cy="60" r="57" fill="#fff" stroke="#202D4A" stroke-width="4"/>${t}`
      + `<line x1="60" y1="60" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#FF6B5E" stroke-width="6" stroke-linecap="round"/>`
      + `<line x1="60" y1="60" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#202D4A" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4.5" fill="#202D4A"/></svg>`;
  }
  const hora = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

  /* ---------- fracciones ---------- */
  function pastel(n, k){
    let s = '';
    for (let i = 0; i < n; i++){
      const a0 = i * 360 / n, a1 = (i + 1) * 360 / n, p = (a, r) => [60 + r * Math.sin(a * Math.PI / 180), 60 - r * Math.cos(a * Math.PI / 180)];
      const [x0, y0] = p(a0, 52), [x1, y1] = p(a1, 52), large = a1 - a0 > 180 ? 1 : 0;
      s += n === 1 ? '' : `<path d="M60 60 L${x0.toFixed(1)} ${y0.toFixed(1)} A52 52 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${i < k ? '#FF8FB1' : '#fff'}" stroke="#202D4A" stroke-width="3" stroke-linejoin="round"/>`;
    }
    return `<svg class="rv-pie" viewBox="0 0 120 120" role="img" aria-label="Círculo dividido en partes iguales"><g>${s}</g></svg>`;
  }

  /* ---------- monedas ---------- */
  const moneda = v => `<svg class="rv-coin" viewBox="0 0 64 64" role="img" aria-label="Moneda de ${v} pesos"><circle cx="32" cy="32" r="28" fill="${v >= 500 ? '#FFD66B' : '#E3E8F0'}" stroke="#202D4A" stroke-width="3"/><circle cx="32" cy="32" r="21" fill="none" stroke="#202D4A" stroke-width="1.6" stroke-dasharray="3 3"/><text x="32" y="38" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-weight="800" font-size="${v >= 1000 ? 15 : 18}" fill="#202D4A">${v}</text></svg>`;

  /* ---------- opciones con distractores ---------- */
  function numOpts(ok, extras, cuantas, min){
    const set = [ok];
    (extras || []).forEach(e => { if (e >= (min || 0) && !set.includes(e)) set.push(e); });
    let d = 1, guard = 0;
    while (set.length < cuantas && guard++ < 60){
      const c = ok + (rnd() < .5 ? -d : d); if (c >= (min || 0) && !set.includes(c)) set.push(c); if (guard % 2 === 0) d++;
    }
    const lista = shuffle(set.slice(0, cuantas));
    return lista.map(v => ({v: String(v), h: fmt(v)}));
  }
  const textOpts = (ok, otros, cuantas) => {
    const set = [ok]; shuffle(otros).forEach(o => { if (set.length < cuantas && !set.includes(o)) set.push(o); });
    return shuffle(set).map(v => ({v, h: esc(v)}));
  };
  const nOpc = e => (e <= 5 ? 3 : 4);

  /* ---------- TIPOS DE RETO ---------- */
  const TIPOS = [];
  const tipo = (id, min, max, etiqueta, fn) => TIPOS.push({id, min, max, etiqueta, fn});

  /* contar */
  tipo('contar', 3, 6, 'Contar', C => {
    const o = pick(OBJS), n = ri(Math.max(2, Math.floor(C.mx / 2)), C.mx);
    return {
      pregunta: `¿${Cuantos(o.g)} ${o.p} hay?`, vis: `<div class="rv-row${n > 10 ? ' many' : ''}">${objRow(o.id, n)}</div>`,
      opts: numOpts(n, [n + 1, n - 1, n + 2], nOpc(C.edad), 1), ok: String(n),
      pista: 'Toca cada una con el dedo y cuenta en voz alta, sin saltarte ninguna.', bien: `¡Contaste bien! Hay ${n} ${o.p}.`
    };
  });
  /* juntar */
  tipo('juntar', 3, 6, 'Juntar', C => {
    const o = pick(OBJS), t = Math.min(C.mx, 20), a = ri(1, t - 1), b = ri(1, t - a), s = a + b;
    const aprox = s <= 12;
    return {
      pregunta: `En la canasta hay ${a} ${a === 1 ? o.s : o.p} y llegan ${b} más. ¿${Cuantos(o.g)} hay ahora?`,
      vis: aprox ? `<div class="rv-row">${objRow(o.id, a)}<b class="rv-op">+</b>${objRow(o.id, b)}</div>` : big(`${a} + ${b}`),
      opts: numOpts(s, [a, b, s + 1, s - 1], nOpc(C.edad), 1), ok: String(s),
      pista: 'Junta los dos grupos y cuenta todo desde el principio.', bien: `¡Muy bien! ${a} y ${b} más son ${s}.`
    };
  });
  /* quitar */
  tipo('quitar', 4, 6, 'Quitar', C => {
    const o = pick(OBJS), t = Math.min(C.mx, 20), a = ri(3, t), b = ri(1, a - 1), r = a - b;
    return {
      pregunta: `Había ${a} ${o.p} y se llevaron ${b}. ¿${Cuantos(o.g)} quedan?`,
      vis: a <= 14 ? `<div class="rv-row${a > 10 ? ' many' : ''}">${objRow(o.id, a, b)}</div>` : big(`${a} − ${b}`),
      opts: numOpts(r, [a, b, r + 1, a + b], nOpc(C.edad), 0), ok: String(r),
      pista: 'Las que se van quedan apagadas. Cuenta solo las que se quedan.', bien: `¡Eso es! Quedan ${r} ${o.p}.`
    };
  });
  /* más y menos */
  tipo('masmenos', 3, 5, 'Más o menos', C => {
    const o = pick(OBJS), mx = Math.min(C.mx, 9), a = ri(1, mx), b = ri(1, mx);
    const b2 = b === a ? (a < mx ? a + 1 : a - 1) : b, mas = rnd() < .6;
    const ok = (a > b2) === mas ? 'A' : 'B';
    return {
      pregunta: mas ? '¿En qué grupo hay MÁS?' : '¿En qué grupo hay MENOS?',
      vis: `<div class="rv-duo"><div class="rv-g"><span class="rv-tag">Grupo A</span><div class="rv-row">${objRow(o.id, a)}</div></div><div class="rv-g"><span class="rv-tag">Grupo B</span><div class="rv-row">${objRow(o.id, b2)}</div></div></div>`,
      opts: [{v:'A', h:'Grupo A'}, {v:'B', h:'Grupo B'}], ok,
      pista: 'Cuenta cada grupo y compara los dos números.', bien: `¡Sí! En el grupo A hay ${a} y en el B hay ${b2}.`
    };
  });
  /* patrón de figuras */
  tipo('patron', 3, 7, 'Patrón', C => {
    const formas = shuffle(['circulo', 'cuadrado', 'triangulo', 'estrella', 'rombo']).slice(0, 3);
    const cols = shuffle(['coral', 'sol', 'cielo', 'menta', 'lila']).slice(0, 3);
    const A = [formas[0], cols[0]], B = [formas[1], cols[1]], K = [formas[2], cols[2]];
    const unidad = [[A, B], [A, A, B], [A, B, K]][C.edad === 3 ? 0 : Math.min(2, C.nivel + (C.edad >= 6 ? 1 : 0))];
    const unit = unidad, seq = [];
    for (let i = 0; i < unit.length * 2 + 1; i++) seq.push(unit[i % unit.length]);
    const sig = unit[seq.length % unit.length], cell = s => figura(s[0], s[1], 50);
    const key = s => s[0] + '|' + s[1];
    const cand = shuffle([A, B, K].concat([[formas[0], cols[1]], [formas[1], cols[0]]])), opts = [sig];
    cand.forEach(c => { if (opts.length < 3 && key(c) !== key(sig) && !opts.some(o => key(o) === key(c))) opts.push(c); });
    return {
      pregunta: '¿Qué figura sigue en el patrón?',
      vis: `<div class="rv-row">${seq.map(cell).join('')}<span class="rv-q">?</span></div>`,
      opts: shuffle(opts).map(s => ({v: key(s), h: cell(s), aria: `${NOMBRE_FIGURA[s[0]] || s[0]} ${s[1]}`})), ok: key(sig),
      pista: 'Mira cómo se repite: fíjate en qué figuras vienen una tras otra y sigue el ritmo.', bien: '¡Descubriste el patrón!'
    };
  });
  /* nombre de la figura */
  tipo('forma', 3, 5, 'Figuras', C => {
    const pool = [['circulo', 'cuadrado', 'triangulo'], ['circulo', 'cuadrado', 'triangulo', 'rectangulo'], ['rectangulo', 'rombo', 'pentagono', 'hexagono', 'triangulo']][C.nivel];
    const nombre = pick(pool), cols = shuffle(Object.keys(COLORES)), otros = shuffle(pool.filter(x => x !== nombre)).slice(0, 2);
    const todas = shuffle([nombre].concat(otros));
    return {
      pregunta: `¿Cuál es el ${NOMBRE_FIGURA[nombre]}?`, vis: '',
      opts: todas.map((f, i) => ({v: f, h: figura(f, cols[i], 78), aria: NOMBRE_FIGURA[f]})), ok: nombre,
      pista: nombre === 'circulo' ? 'Es redondo, como una pelota vista de frente.' : nombre === 'triangulo' ? 'Tiene 3 lados y 3 puntas.' : nombre === 'cuadrado' ? 'Tiene 4 lados iguales.' : nombre === 'rectangulo' ? 'Tiene 4 lados: dos largos y dos cortos.' : 'Cuenta sus lados y mira cómo son.',
      bien: `¡Sí! Esa figura es el ${NOMBRE_FIGURA[nombre]}.`
    };
  });
  /* figura misteriosa con pistas */
  tipo('formaPista', 5, 9, 'Figura misteriosa', C => {
    const F = [
      ['triángulo', 'Tengo 3 lados y 3 esquinas.'],
      ['cuadrado', 'Tengo 4 lados y todos miden igual.'],
      ['rectángulo', 'Tengo 4 lados: dos largos y dos cortos.'],
      ['pentágono', 'Tengo 5 lados.'],
      ['hexágono', 'Tengo 6 lados, como las celdas de un panal.'],
      ['octágono', 'Tengo 8 lados, como la señal de PARE.'],
      ['círculo', 'No tengo lados rectos ni esquinas: soy redondo.'],
      ['cubo', 'Soy un cuerpo con 6 caras, y todas son cuadradas.'],
      ['esfera', 'Soy un cuerpo redondo que rueda para todos lados.'],
      ['cilindro', 'Tengo dos caras planas redondas y una cara curva, como una lata.'],
      ['cono', 'Tengo una cara redonda y una punta arriba, como un gorro de fiesta.'],
      ['pirámide', 'Tengo una base y mis caras laterales son triángulos que terminan en una punta.']
    ];
    const por = [[0, 1, 6, 8], [0, 1, 2, 3, 6, 7, 8], [2, 3, 4, 5, 7, 9, 10, 11]][C.nivel];
    const idx = pick(por), cur = F[idx];
    const otras = shuffle(F.filter((_, i) => i !== idx).map(f => f[0]));
    return {
      pregunta: `Adivina quién soy: ${cur[1]}`, vis: `<div class="rv-big rv-q2">?</div>`,
      opts: textOpts(cur[0], otras, 4), ok: cur[0],
      pista: 'Piensa en las figuras que conoces y cuenta los lados o las caras de cada una.', bien: `¡Sí! Era ${cur[0]}.`
    };
  });
  /* siguiente número */
  tipo('siguiente', 4, 9, 'Secuencia', C => {
    const pasos = {4:[[1], [1], [1, 2]], 5:[[1], [1, 2], [2, 5, 10]], 6:[[1, 2], [2, 5, 10], [3, 4, 5, 10]], 7:[[2, 5, 10], [3, 4, 6, 10], [10, 25, 50]], 8:[[5, 10, 25], [10, 25, 50, 100], [100, 250, 500]], 9:[[10, 25, 50], [50, 100, 250], [100, 250, 500]]}[C.edad][C.nivel];
    const s = pick(pasos), baja = C.edad >= 5 && C.nivel >= 1 && rnd() < .35, largo = 4;
    let ini = ri(0, Math.max(1, Math.floor(C.mx / 2)));
    if (baja) ini = s * (largo + 1) + ri(0, 5);
    const seq = Array.from({length: largo}, (_, i) => baja ? ini - s * i : ini + s * i), sig = baja ? ini - s * largo : ini + s * largo;
    return {
      pregunta: baja ? '¿Qué número sigue? Esta vez se cuenta hacia atrás.' : '¿Qué número sigue en la secuencia?',
      vis: `<div class="rv-row">${seq.map(n => `<span class="rv-chip">${fmt(n)}</span>`).join('')}<span class="rv-chip rv-q">?</span></div>`,
      opts: numOpts(sig, [sig + s, sig - s, seq[largo - 1]], nOpc(C.edad), 0), ok: String(sig),
      pista: `Mira cuánto cambia de un número al siguiente: ${baja ? 'baja' : 'sube'} de ${s} en ${s}.`, bien: `¡Perfecto! La secuencia ${baja ? 'baja' : 'sube'} de ${s} en ${s}.`
    };
  });
  /* mayor o menor */
  tipo('mayor', 5, 9, 'Mayor o menor', C => {
    const k = C.edad >= 7 && C.nivel === 2 ? 4 : 3, nums = new Set(); let guard = 0;
    while (nums.size < k && guard++ < 80) nums.add(ri(Math.max(1, Math.floor(C.mx / 5)), C.mx));
    const arr = [...nums], may = rnd() < .6, ok = may ? Math.max(...arr) : Math.min(...arr);
    return {
      pregunta: may ? '¿Cuál es el número MAYOR?' : '¿Cuál es el número MENOR?', vis: '',
      opts: shuffle(arr).map(n => ({v: String(n), h: fmt(n)})), ok: String(ok),
      pista: may ? 'El mayor es el que tiene más: si tienen igual cantidad de cifras, compara desde la primera.' : 'El menor es el que tiene menos. Compara cifra por cifra.', bien: `¡Bien! ${fmt(ok)} es el ${may ? 'mayor' : 'menor'}.`
    };
  });
  /* signo < > = */
  tipo('signo', 6, 9, 'Comparar', C => {
    let a, b, izq, der;
    if (C.nivel === 2){
      const x = ri(2, Math.floor(C.mx / 3)), y = ri(2, Math.floor(C.mx / 3)), z = ri(2, Math.floor(C.mx / 3)), w = ri(2, Math.floor(C.mx / 3));
      a = x + y; b = z + w; izq = `${x} + ${y}`; der = `${z} + ${w}`;
    } else { a = ri(1, C.mx); b = rnd() < .2 ? a : ri(1, C.mx); izq = fmt(a); der = fmt(b); }
    const ok = a > b ? '>' : a < b ? '<' : '=';
    return {
      pregunta: '¿Qué signo va en el círculo?', vis: `<div class="rv-eq"><span>${izq}</span><span class="rv-blank">○</span><span>${der}</span></div>`,
      opts: ['<', '>', '='].map(v => ({v, h: v === '<' ? '&lt;' : v === '>' ? '&gt;' : '=', aria: v === '<' ? 'menor que' : v === '>' ? 'mayor que' : 'igual a'})), ok,
      pista: 'El signo abre su boca hacia el número más grande. Si son iguales, va el signo =.', bien: '¡Lo comparaste muy bien!'
    };
  });
  /* operación incompleta */
  tipo('faltante', 5, 9, 'Completa', C => {
    const t = Math.min(C.mx, 100); let txt, ok, ex;
    const forma = C.edad >= 7 && rnd() < .5 ? 'mul' : pick(['sum1', 'sum2', 'res1', 'res2']);
    if (forma === 'mul'){
      const tab = pick([[2, 5, 10], [3, 4, 6], [7, 8, 9]][C.nivel]), f = ri(2, C.nivel === 0 ? 6 : 10);
      if (rnd() < .5){ txt = `${tab} × <i>?</i> = ${tab * f}`; ok = f; } else { txt = `<i>?</i> × ${f} = ${tab * f}`; ok = tab; }
      ex = [ok + 1, ok - 1, ok + 2];
    } else {
      const a = ri(2, t - 2), b = ri(1, t - a), c = a + b;
      if (forma === 'sum1'){ txt = `<i>?</i> + ${b} = ${fmt(c)}`; ok = a; ex = [c, a + 1, a - 1]; }
      else if (forma === 'sum2'){ txt = `${fmt(a)} + <i>?</i> = ${fmt(c)}`; ok = b; ex = [c, b + 1, b - 1]; }
      else if (forma === 'res1'){ txt = `${fmt(c)} − <i>?</i> = ${fmt(a)}`; ok = b; ex = [c, b + 1, b - 1]; }
      else { txt = `<i>?</i> − ${fmt(b)} = ${fmt(a)}`; ok = c; ex = [a, c + 1, c - 1]; }
    }
    return {
      pregunta: '¿Qué número falta para que la cuenta sea cierta?', vis: `<div class="rv-eq">${txt.split(/(<i>\?<\/i>)/).map(p => p === '<i>?</i>' ? '<span class="rv-blank">?</span>' : `<span>${p}</span>`).join('')}</div>`,
      opts: numOpts(ok, ex, nOpc(C.edad), 0), ok: String(ok),
      pista: 'Prueba cada respuesta en la cuenta: la correcta hace que los dos lados den lo mismo.', bien: '¡Completaste la cuenta!'
    };
  });
  /* problemas de cuento */
  tipo('cuento', 5, 9, 'Problema', C => {
    const n = pick(NOMBRES), m = pick(NOMBRES.filter(x => x !== n)), c = pick(COSAS), t = C.mx;
    const plantillas = [];
    plantillas.push({min: 5, f: () => { const a = ri(2, t - 2), b = ri(2, t - a < 2 ? 2 : t - a); const r = a + b; return {q: `${n} tenía ${fmt(a)} ${c.p} y le regalaron ${fmt(b)} más. ¿${Cuantos(c.g)} ${c.p} tiene ahora?`, ok: r, ex: [a, b, Math.abs(a - b)]}; }});
    plantillas.push({min: 5, f: () => { const a = ri(4, t), b = ri(2, a - 1); return {q: `${n} tenía ${fmt(a)} ${c.p} y regaló ${fmt(b)}. ¿${Cuantos(c.g)} ${c.p} le quedan?`, ok: a - b, ex: [a + b, a, b]}; }});
    plantillas.push({min: 6, f: () => { const a = ri(5, t), b = ri(2, a - 1); return {q: `${n} tiene ${fmt(a)} ${c.p} y ${m} tiene ${fmt(b)}. ¿${Cuantos(c.g)} ${c.p} más tiene ${n} que ${m}?`, ok: a - b, ex: [a + b, a, b]}; }});
    plantillas.push({min: 7, f: () => { const a = ri(2, C.nivel === 0 ? 5 : 9), b = ri(2, C.nivel === 0 ? 5 : 9); return {q: `Hay ${a} bolsas con ${b} ${c.p} en cada una. ¿${Cuantos(c.g)} ${c.p} hay en total?`, ok: a * b, ex: [a + b, a * b + a, a * b - b]}; }});
    plantillas.push({min: 8, f: () => { const k = ri(2, C.nivel === 0 ? 5 : 9), q = ri(2, C.nivel === 0 ? 5 : 9); return {q: `${fmt(k * q)} ${c.p} se reparten en partes iguales entre ${k} amigos. ¿${Cuantos(c.g)} ${c.p} recibe cada amigo?`, ok: q, ex: [k, q + 1, q - 1, k * q]}; }});
    plantillas.push({min: 8, f: () => { const a = ri(10, t - 5 > 10 ? Math.floor(t / 2) : 20), b = ri(5, 20), c2 = ri(2, Math.min(a + b - 1, 15)); return {q: `${n} tenía ${fmt(a)} ${c.p}. Compró ${fmt(b)} más y luego regaló ${c2}. ¿${Cuantos(c.g)} ${c.p} tiene ahora?`, ok: a + b - c2, ex: [a + b + c2, a - b + c2, a + b]}; }, nivelMin: 2});
    const ok = plantillas.filter(p => p.min <= C.edad && (!p.nivelMin || C.nivel >= p.nivelMin));
    const p = pick(ok).f();
    return {
      pregunta: p.q, vis: `<div class="rv-story"><span>${esc(n)}</span>${objIcon(pick(OBJS).id, 'obj')}</div>`,
      opts: numOpts(p.ok, p.ex, nOpc(C.edad), 0), ok: String(p.ok),
      pista: 'Lee con calma. Pregúntate: ¿se junta, se quita o se reparte?', bien: `¡Resolviste el problema! La respuesta es ${fmt(p.ok)}.`
    };
  });
  /* tablas */
  tipo('tablas', 7, 9, 'Tablas', C => {
    const tab = pick([[2, 5, 10], [3, 4, 6], [7, 8, 9]][C.nivel] || [2, 5, 10]), f = ri(2, 10);
    const div = C.nivel >= 1 && rnd() < .4;
    const ok = div ? f : tab * f;
    return {
      pregunta: div ? `¿Cuánto es ${fmt(tab * f)} ÷ ${tab}?` : `¿Cuánto es ${tab} × ${f}?`, vis: big(div ? `${fmt(tab * f)} ÷ ${tab}` : `${tab} × ${f}`),
      opts: numOpts(ok, div ? [f + 1, f - 1, tab] : [tab * f + tab, tab * f - tab, tab + f], 4, 0), ok: String(ok),
      pista: div ? `Piensa: ¿qué número multiplicado por ${tab} da ${fmt(tab * f)}?` : `Suma ${tab} una y otra vez, ${f} veces.`, bien: '¡Esa tabla ya la dominas!'
    };
  });
  /* reloj */
  tipo('reloj', 5, 9, 'Reloj', C => {
    const h = ri(1, 12); let m;
    const nivel = C.edad === 5 ? 0 : C.edad === 6 ? Math.min(1, C.nivel) : C.nivel;
    m = [0, pick([0, 30]), pick([0, 15, 30, 45])][nivel];
    if (C.edad >= 8 && C.nivel === 2) m = pick([5, 10, 20, 25, 35, 40, 50, 55]);
    const ok = hora(h, m), ex = [hora(h, m === 0 ? 30 : 0), hora(h % 12 + 1, m), hora(m === 0 ? h : (m / 5) % 12 || 12, m === 0 ? 30 : 0), hora(h === 1 ? 12 : h - 1, m)];
    return {
      pregunta: '¿Qué hora marca el reloj?', vis: reloj(h, m),
      opts: textOpts(ok, ex, nOpc(C.edad)), ok,
      pista: 'La manecilla corta marca la hora y la larga marca los minutos. Cuando la larga apunta al 12, es en punto.', bien: `¡Sabes leer el reloj! Son las ${ok}.`
    };
  });
  /* fracciones */
  tipo('fraccion', 6, 9, 'Fracciones', C => {
    const dens = C.edad === 6 ? [2, 4] : [[2, 4], [3, 4, 6], [5, 6, 8, 10]][C.nivel];
    const n = pick(dens), k = ri(1, n - 1), ok = `${k}/${n}`;
    const ex = [`${n - k}/${n}`, `${k}/${n + 1}`, `${k + 1}/${n}`, `${n}/${k}`];
    return {
      pregunta: '¿Qué fracción del círculo está pintada de rosado?', vis: pastel(n, k),
      opts: textOpts(ok, ex.filter(x => x !== ok), 4), ok,
      pista: 'El número de abajo dice en cuántas partes iguales está dividido el círculo; el de arriba, cuántas están pintadas.', bien: `¡Muy bien! Hay ${k} de ${n} partes pintadas.`
    };
  });
  /* doble y mitad */
  tipo('mitadDoble', 5, 9, 'Doble y mitad', C => {
    const t = Math.min(C.mx, C.nivel === 0 ? 10 : 50), doble = rnd() < .5; let n, ok;
    if (doble){ n = ri(2, Math.max(3, Math.floor(t / 2))); ok = n * 2; } else { ok = ri(1, Math.max(2, Math.floor(t / 2))); n = ok * 2; }
    return {
      pregunta: doble ? `¿Cuál es el DOBLE de ${fmt(n)}?` : `¿Cuál es la MITAD de ${fmt(n)}?`, vis: big(doble ? `2 × ${fmt(n)}` : `${fmt(n)} ÷ 2`),
      opts: numOpts(ok, doble ? [n, n + 2, n * 3] : [n, ok + 1, ok - 1], nOpc(C.edad), 0), ok: String(ok),
      pista: doble ? 'El doble es sumar el número consigo mismo.' : 'La mitad es repartir el número en 2 partes iguales.', bien: '¡Doble y mitad, dominados!'
    };
  });
  /* número misterioso */
  tipo('numMist', 6, 9, 'Número misterioso', C => {
    const hi = [30, 100, 300][C.nivel] + (C.edad >= 8 ? 50 : 0), lo = 10, partes = [
      {t: 'Soy un número par', f: x => x % 2 === 0}, {t: 'Soy un número impar', f: x => x % 2 === 1},
      {t: 'Termino en 5', f: x => x % 10 === 5}, {t: 'Estoy en la tabla del 5', f: x => x % 5 === 0},
      {t: 'Estoy en la tabla del 3', f: x => x % 3 === 0}
    ];
    for (let intento = 0; intento < 200; intento++){
      const t = ri(lo + 3, hi - 3), a = ri(1, 6), b = ri(1, 6), pc = shuffle(partes).filter(p => p.f(t)).slice(0, 1 + (C.nivel > 0 ? 1 : 0));
      if (!pc.length) continue;
      const cl = [{t: `Soy mayor que ${t - a - 1}`, f: x => x > t - a - 1}, {t: `Soy menor que ${t + b + 1}`, f: x => x < t + b + 1}].concat(pc);
      const cand = []; for (let x = lo; x <= hi; x++) if (cl.every(c => c.f(x))) cand.push(x);
      if (cand.length !== 1) continue;
      const cerca = []; for (let x = Math.max(lo, t - 9); x <= t + 9; x++) if (x !== t) cerca.push(x);
      const fallan1 = cerca.filter(x => cl.filter(c => !c.f(x)).length === 1);
      const dist = shuffle(fallan1.length >= 3 ? fallan1 : cerca).slice(0, 3);
      return {
        pregunta: `Soy un número misterioso. ${cl.map(c => c.t).join('. ')}. ¿Qué número soy?`, vis: `<div class="rv-big rv-q2">?</div>`,
        opts: numOpts(t, dist, 4, 0), ok: String(t),
        pista: 'Prueba cada número con todas las pistas: el correcto las cumple todas.', bien: `¡Eres un gran detective! Era el ${fmt(t)}.`
      };
    }
    return TIPOS.find(x => x.id === 'mayor').fn(C);
  });
  /* dinero */
  tipo('dinero', 7, 9, 'Dinero', C => {
    const den = [[100, 200, 500], [100, 500, 1000], [200, 500, 1000]][C.nivel], d1 = pick(den), d2 = pick(den.filter(x => x !== d1));
    const n1 = ri(1, 4), n2 = ri(1, 4), tot = d1 * n1 + d2 * n2, n = pick(NOMBRES);
    const ex = [d1 * n1, d2 * n2, tot + 100, tot - 100, tot + 200, d1 * n1 + d2 * (n2 + 1)];
    return {
      pregunta: `${n} tiene ${n1} ${n1 === 1 ? 'moneda' : 'monedas'} de $${fmt(d1)} y ${n2} ${n2 === 1 ? 'moneda' : 'monedas'} de $${fmt(d2)}. ¿Cuánto dinero tiene en total?`,
      vis: `<div class="rv-row coins">${Array.from({length: n1}, () => moneda(d1)).join('')}<b class="rv-op">+</b>${Array.from({length: n2}, () => moneda(d2)).join('')}</div>`,
      opts: shuffle([tot].concat(shuffle([...new Set(ex)].filter(x => x !== tot && x > 0)).slice(0, 3))).map(v => ({v: String(v), h: '$' + fmt(v)})), ok: String(tot),
      pista: `Primero calcula ${n1} × ${fmt(d1)} y ${n2} × ${fmt(d2)}; luego suma los dos resultados.`, bien: `¡Bien contado! Son $${fmt(tot)} pesos.`
    };
  });
  /* sopa de letras matemática */
  tipo('sopa', 6, 9, 'Sopa matemática', C => {
    const W = [
      ['SUMA', 'lo que haces para juntar cantidades'], ['RESTA', 'lo que haces para quitar cantidades'],
      ['DOBLE', 'el resultado de sumar un número consigo mismo'], ['MITAD', 'cada una de las dos partes iguales de un entero'],
      ['CERO', 'el número que significa nada'], ['PAR', 'número que se agrupa de dos en dos sin que sobre ninguno'],
      ['IMPAR', 'número al que le sobra uno al agruparlo de dos en dos'], ['LADO', 'cada línea que forma el borde de una figura'],
      ['CUBO', 'cuerpo de seis caras cuadradas'], ['ANGULO', 'lo que se forma cuando dos líneas se juntan en una esquina'],
      ['TERCIO', 'una de las tres partes iguales de un entero'], ['CENTENA', 'grupo de cien unidades']
    ];
    const tam = C.edad === 6 ? 5 : 6, pool = W.filter(w => w[0].length <= tam && (C.nivel > 0 || w[0].length <= 5)), w = pick(pool);
    const dirs = [[0, 1]].concat(C.nivel >= 1 ? [[1, 0]] : [], C.nivel >= 2 ? [[1, 1], [0, -1], [-1, 0]] : []);
    let g, cells;
    for (let t = 0; t < 200 && !cells; t++){
      const d = pick(dirs), r0 = ri(0, tam - 1), c0 = ri(0, tam - 1), r1 = r0 + d[0] * (w[0].length - 1), c1 = c0 + d[1] * (w[0].length - 1);
      if (r1 < 0 || r1 >= tam || c1 < 0 || c1 >= tam) continue;
      cells = Array.from({length: w[0].length}, (_, i) => [r0 + d[0] * i, c0 + d[1] * i]);
    }
    const letras = 'AEIOULNRSTMDCPB'; g = Array.from({length: tam}, () => Array.from({length: tam}, () => letras[ri(0, letras.length - 1)]));
    cells.forEach((p, i) => { g[p[0]][p[1]] = w[0][i]; });
    const pre = C.nivel < 2 ? `Encuentra la palabra <b>${w[0]}</b>${C.nivel === 1 ? `: ${w[1]}` : ''}.` : `Encuentra la palabra escondida: ${w[1]}. Tiene ${w[0].length} letras.`;
    return {
      kind: 'sopa', pregunta: pre, grid: g, word: w[0], cells: cells.map(p => p.join(',')), tam,
      pista: 'Las letras de la palabra están seguidas en línea recta: hacia un lado, hacia abajo o en diagonal. Toca la primera y sigue hasta la última.', bien: `¡Encontraste ${w[0]}!`
    };
  });

  /* ---------- API ---------- */
  function diaNum(fecha){ const [y, m, d] = fecha.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); }
  function generar(fecha, edad, nivel){
    edad = Math.max(3, Math.min(9, +edad || 5)); nivel = Math.max(0, Math.min(2, +nivel || 0));
    const guardado = rnd; rnd = mulberry(semilla(`${fecha}|${edad}|${nivel}`));
    try {
      const pool = TIPOS.filter(t => edad >= t.min && edad <= t.max);
      const t = pool[(diaNum(fecha) + edad * 3 + nivel * 5) % pool.length];
      const ch = t.fn({edad, nivel, mx: MX[edad][nivel]});
      ch.tipo = t.id; ch.etiqueta = t.etiqueta; ch.edad = edad; ch.nivel = nivel; ch.kind = ch.kind || 'opts'; ch.fecha = fecha;
      return ch;
    } finally { rnd = guardado; }
  }
  window.RetoDia = {generar, TIPOS: TIPOS.map(t => ({id: t.id, min: t.min, max: t.max, etiqueta: t.etiqueta}))};
})();
