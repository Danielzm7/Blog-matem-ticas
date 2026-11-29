"""Segunda tanda de actividades: laberinto, crucigrama, bingo, sudoku y reloj."""
import itertools
from datos import *
import datos as _d


# =============================================================== Laberinto numérico
def _laberinto(n, r):
    """Laberinto perfecto n x n. muros[r][c] = [norte, este, sur, oeste] (1 = hay pared)."""
    muros = [[[1, 1, 1, 1] for _ in range(n)] for _ in range(n)]
    visto = {(0, 0)}
    pila = [(0, 0)]
    dirs = [(-1, 0, 0, 2), (0, 1, 1, 3), (1, 0, 2, 0), (0, -1, 3, 1)]
    while pila:
        y, x = pila[-1]
        vec = [(y + dy, x + dx, a, b) for dy, dx, a, b in dirs if 0 <= y + dy < n and 0 <= x + dx < n and (y + dy, x + dx) not in visto]
        if not vec:
            pila.pop(); continue
        ny, nx, a, b = r.choice(vec)
        muros[y][x][a] = 0; muros[ny][nx][b] = 0
        visto.add((ny, nx)); pila.append((ny, nx))
    return muros


def _camino(muros, ini, fin):
    n = len(muros)
    prev = {ini: None}
    cola = [ini]
    dirs = [(-1, 0, 0), (0, 1, 1), (1, 0, 2), (0, -1, 3)]
    for y, x in cola:
        for dy, dx, k in dirs:
            if not muros[y][x][k] and (y + dy, x + dx) not in prev:
                prev[(y + dy, x + dx)] = (y, x); cola.append((y + dy, x + dx))
    p, cur = [], fin
    while cur is not None:
        p.append(cur); cur = prev[cur]
    return p[::-1]


def d_laberinto(edad):
    n, k, paso = {4: (5, 0, 1), 5: (6, 3, 1), 6: (7, 4, 2), 7: (8, 5, 5)}[edad]
    r = rng('laberinto', edad)
    for intento in range(200):
        muros = _laberinto(n, r)
        cam = _camino(muros, (0, 0), (n - 1, n - 1))
        if len(cam) >= (n * 2 + 2 if k else n + 3): break
    puntos = []
    if k:
        for i in range(k):
            y, x = cam[round((i + 1) * (len(cam) - 1) / (k + 1))]
            puntos.append(dict(r=y, c=x, v=paso * (i + 1)))
    return dict(n=n, muros=muros, inicio=[0, 0], fin=[n - 1, n - 1], puntos=puntos, solucion=[list(p) for p in cam])


# =============================================================== Crucigrama numérico
NUM_PAL = {0: 'CERO', 1: 'UNO', 2: 'DOS', 3: 'TRES', 4: 'CUATRO', 5: 'CINCO', 6: 'SEIS', 7: 'SIETE', 8: 'OCHO', 9: 'NUEVE', 10: 'DIEZ'}


def _coloca(palabras, r, tam=13):
    for _ in range(400):
        orden = palabras[:]
        r.shuffle(orden)
        orden.sort(key=lambda w: -len(w))
        grid = {}
        puestas = []

        def cabe(w, y, x, h):
            dy, dx = (0, 1) if h else (1, 0)
            if grid.get((y - dy, x - dx)) or grid.get((y + dy * len(w), x + dx * len(w))): return False
            cruces = 0
            for i, ch in enumerate(w):
                py, px = y + dy * i, x + dx * i
                if not (0 <= py < tam and 0 <= px < tam): return False
                g = grid.get((py, px))
                if g:
                    if g != ch: return False
                    cruces += 1
                else:
                    if grid.get((py + dx, px + dy)) or grid.get((py - dx, px - dy)): return False
            return cruces

        w0 = orden[0]
        for i, ch in enumerate(w0): grid[(tam // 2, 2 + i)] = ch
        puestas.append((w0, tam // 2, 2, True))
        ok = True
        for w in orden[1:]:
            opciones = []
            for pw, py, px, ph in puestas:
                for i, ch in enumerate(w):
                    for j, ch2 in enumerate(pw):
                        if ch != ch2: continue
                        h = not ph
                        if ph:   # pw horizontal -> w vertical
                            y, x = py - i, px + j
                        else:    # pw vertical -> w horizontal
                            y, x = py + j, px - i
                        if cabe(w, y, x, h) == 1: opciones.append((y, x, h))
            if not opciones: ok = False; break
            y, x, h = r.choice(opciones)
            for i, ch in enumerate(w): grid[(y + (0 if h else i), x + (i if h else 0))] = ch
            puestas.append((w, y, x, h))
        if ok:
            return puestas
    raise RuntimeError('no se pudo armar el crucigrama')


def d_crucigrama(edad):
    r = rng('crucigrama', edad)
    k = {5: 4, 6: 5, 7: 5}[edad]
    rango = {5: range(1, 6), 6: range(1, 11), 7: range(1, 11)}[edad]
    mejor = None
    for _ in range(60):
        vals_ = r.sample(list(rango), k)
        try:
            pu = _coloca([NUM_PAL[v] for v in vals_], r)
        except RuntimeError:
            continue
        ys_ = [q[1] for q in pu]; xs_ = [q[2] for q in pu]
        fi = max(y + (0 if h else len(w) - 1) for w, y, x, h in pu) - min(ys_) + 1
        co = max(x + (len(w) - 1 if h else 0) for w, y, x, h in pu) - min(xs_) + 1
        medida = max(fi, co) * 10 + min(fi, co)
        if mejor is None or medida < mejor[0]:
            mejor = (medida, vals_, pu)
    _, vals, puestas = mejor
    ys = [p[1] for p in puestas]; xs = [p[2] for p in puestas]
    maxy = max(y + (0 if h else len(w) - 1) for w, y, x, h in puestas)
    maxx = max(x + (len(w) - 1 if h else 0) for w, y, x, h in puestas)
    y0, x0 = min(ys), min(xs)
    filas, cols = maxy - y0 + 1, maxx - x0 + 1
    celdas = [[''] * cols for _ in range(filas)]
    for w, y, x, h in puestas:
        for i, ch in enumerate(w):
            celdas[y - y0 + (0 if h else i)][x - x0 + (i if h else 0)] = ch
    inv = {v: p for v, p in NUM_PAL.items()}
    pal = []
    for w, y, x, h in puestas:
        v = next(a for a, b in NUM_PAL.items() if b == w)
        pal.append(dict(w=w, r=y - y0, c=x - x0, dir='h' if h else 'v', v=v))
    # numerar por orden de lectura
    inicios = sorted({(p['r'], p['c']) for p in pal})
    num = {pos: i + 1 for i, pos in enumerate(inicios)}
    for p in pal:
        p['n'] = num[(p['r'], p['c'])]
        v = p['v']
        if edad == 5:
            p['pista'] = dict(k='objs', n=v, fig=r.choice(list(FIGURAS)))
        elif edad == 6:
            p['pista'] = dict(k='num', v=v)
        else:
            if v >= 4 and r.random() < .5:
                a = r.randint(2, min(5, v - 2)) if v > 4 else 2
                p['pista'] = dict(k='op', v=f'{v + a} − {a}') if v + a <= 10 else dict(k='op', v=f'{v - 1} + 1')
            else:
                a = r.randint(1, v - 1) if v > 1 else 0
                p['pista'] = dict(k='op', v=f'{a} + {v - a}') if v > 1 else dict(k='op', v='0 + 1')
    pal.sort(key=lambda p: (p['dir'] != 'h', p['n']))
    banco = sorted([p['w'] for p in pal], key=lambda w: (len(w), w)) if edad <= 6 else []
    return dict(filas=filas, cols=cols, celdas=celdas, palabras=pal, banco=banco)


# =============================================================== Bingo
def d_bingo(edad):
    r = rng('bingo', edad)
    if edad == 3:
        filas, cols = 2, 2
        vals = r.sample(range(1, 5), 4)
        celdas = [dict(k='objs', n=v, fig=r.choice(list(FIGURAS))) for v in vals]
        llam = [dict(k='num', v=v) for v in vals]
    elif edad == 4:
        filas, cols = 2, 3
        vals = r.sample(range(1, 7), 6)
        celdas = [dict(k='objs', n=v, fig=r.choice(list(FIGURAS))) for v in vals]
        llam = [dict(k='num', v=v) for v in vals]
    elif edad == 5:
        filas, cols = 3, 3
        vals = r.sample(range(1, 11), 9)
        celdas = [dict(k='num', v=v) for v in vals]
        fg = list(FIGURAS)
        llam = [dict(k='objs', n=v, fig=fg[i % len(fg)]) for i, v in enumerate(vals)]
    elif edad == 6:
        filas, cols = 3, 3
        vals, llam = [], []
        usados = set()
        while len(vals) < 9:
            a = r.randint(1, 9); b = r.randint(1, min(9, 12 - a))
            s = a + b
            if s in usados or s < 3: continue
            usados.add(s); vals.append(s); llam.append(dict(k='op', v=f'{a} + {b}'))
    else:
        filas, cols = 3, 3
        vals, llam = [], []
        usados = set()
        while len(vals) < 9:
            a = r.choice([2, 3, 4, 5, 6]); b = r.randint(2, 9)
            if a * b in usados: continue
            usados.add(a * b); vals.append(a * b); llam.append(dict(k='op', v=f'{a} × {b}'))
    if edad >= 6:
        celdas = [dict(k='num', v=v) for v in vals]
    orden = list(range(len(celdas)))
    r.shuffle(orden)
    # celdas en posiciones barajadas; llamadas en otro orden
    pos = list(range(len(celdas)))
    r.shuffle(pos)
    celdas2 = [None] * len(celdas)
    llam2 = []
    for i, p in enumerate(pos):
        celdas2[p] = celdas[i]
    llam_orden = list(range(len(celdas)))
    r.shuffle(llam_orden)
    for i in llam_orden:
        llam2.append(dict(pista=llam[i], ok=pos[i]))
    return dict(filas=filas, cols=cols, celdas=celdas2, llamadas=llam2)


# =============================================================== Sudoku infantil
def _soluciones(g, n, bh, bw, limite=2):
    """Cuenta soluciones (hasta `limite`) de una cuadrícula n x n con símbolos 0..n-1 (-1 = vacío)."""
    cuenta = 0

    def ok(y, x, v):
        for i in range(n):
            if g[y][i] == v or g[i][x] == v: return False
        by, bx = y // bh * bh, x // bw * bw
        if bh and bw and not (bh == 1 and bw == 1):
            for yy in range(by, by + bh):
                for xx in range(bx, bx + bw):
                    if g[yy][xx] == v: return False
        return True

    def rec():
        nonlocal cuenta
        if cuenta >= limite: return
        for y in range(n):
            for x in range(n):
                if g[y][x] == -1:
                    for v in range(n):
                        if ok(y, x, v):
                            g[y][x] = v; rec(); g[y][x] = -1
                    return
        cuenta += 1
    rec()
    return cuenta


def _base(n, bh, bw):
    return [[(bw * (y % bh) + y // bh + x) % n for x in range(n)] for y in range(n)]


def d_sudoku(edad):
    r = rng('sudoku', edad)
    n, bh, bw, quedan = {4: (3, 1, 1, 4), 5: (4, 2, 2, 8), 6: (4, 2, 2, 6), 7: (6, 2, 3, 15)}[edad]
    if n == 3:
        base = [[(y + x) % 3 for x in range(3)] for y in range(3)]
    else:
        base = _base(n, bh, bw)
    # barajar: permutar símbolos, y filas/columnas dentro de sus bandas
    sim = list(range(n)); r.shuffle(sim)
    def perm_bandas(tam_banda, total):
        bandas = list(range(total // tam_banda)); r.shuffle(bandas)
        out = []
        for b in bandas:
            dentro = list(range(tam_banda)); r.shuffle(dentro)
            out += [b * tam_banda + i for i in dentro]
        return out
    fil = perm_bandas(bh, n) if n != 3 else r.sample(range(3), 3)
    col_ = perm_bandas(bw, n) if n != 3 else r.sample(range(3), 3)
    sol = [[sim[base[fil[y]][col_[x]]] for x in range(n)] for y in range(n)]
    g = [row[:] for row in sol]
    celdas = [(y, x) for y in range(n) for x in range(n)]
    r.shuffle(celdas)
    for y, x in celdas:
        if sum(1 for row in g for v in row if v != -1) <= quedan: break
        v = g[y][x]; g[y][x] = -1
        if _soluciones([row[:] for row in g], n, bh, bw) != 1: g[y][x] = v
    if edad == 4:
        simbolos = [dict(k='geo', g=gn) for gn in ['circulo', 'cuadrado', 'triangulo']]
    elif edad == 5:
        simbolos = [dict(k='objs', n=1, fig=f) for f in r.sample(list(FIGURAS), 4)]
    else:
        simbolos = [dict(k='num', v=i + 1) for i in range(n)]
    return dict(n=n, bh=bh, bw=bw, simbolos=simbolos, dado=g, sol=sol)


# =============================================================== Reloj
def reloj_formas(h, m):
    """Reloj analógico en el lienzo 100x100 (usa la forma 'text')."""
    f = [circ(50, 50, 46, '#FFFFFF', TINTA, 3)]
    for i in range(12):
        a = math.radians(i * 30 - 90)
        f.append(line([[50 + 40 * math.cos(a), 50 + 40 * math.sin(a)], [50 + 44 * math.cos(a), 50 + 44 * math.sin(a)]], TINTA, 2.2))
    for i in range(1, 13):
        a = math.radians(i * 30 - 90)
        f.append(dict(t='text', x=round(50 + 31 * math.cos(a), 2), y=round(50 + 31 * math.sin(a), 2), s=10, v=str(i), fill=TINTA))
    ah = math.radians(((h % 12) + m / 60) * 30 - 90)
    am = math.radians(m * 6 - 90)
    f.append(line([[50, 50], [50 + 21 * math.cos(ah), 50 + 21 * math.sin(ah)]], C['azul'], 5.5))
    f.append(line([[50, 50], [50 + 33 * math.cos(am), 50 + 33 * math.sin(am)]], C['rojo'], 3.6))
    f.append(circ(50, 50, 3.6, TINTA, TINTA, 1))
    return f


def _hora(h, m):
    return f'{h}:{m:02d}'


def d_reloj(edad):
    r = rng('reloj', edad)
    n = 5
    minutos = {5: [0], 6: [0, 30], 7: [0, 15, 30, 45]}[edad]
    usadas = set()
    items = []
    while len(items) < n:
        h = r.randint(1, 12); m = r.choice(minutos)
        if (h, m) in usadas: continue
        usadas.add((h, m))
        ok = _hora(h, m)
        cand = []
        if m:
            cand.append(_hora(m // 5, (h * 5) % 60))   # confundir las manecillas
        cand += [_hora(h % 12 + 1, m), _hora((h - 2) % 12 + 1, m)]
        if m == 30: cand.append(_hora(h, 0))
        if m in (15, 45): cand.append(_hora(h, 30))
        if m == 0 and edad > 5: cand.append(_hora(h, 30))
        if m == 0: cand.append(_hora((h + 4) % 12 + 1, 0))
        ops = []
        for c in cand:
            if c != ok and c not in ops: ops.append(c)
        ops = [ops[0]] + r.sample(ops[1:], min(1, len(ops) - 1)) if len(ops) > 1 else ops
        opciones = [ok] + ops[:2]
        r.shuffle(opciones)
        items.append(dict(h=h, m=m, opciones=opciones, ok=opciones.index(ok), formas=reloj_formas(h, m)))
    return dict(items=items)


# =============================================================== Catálogo (segunda tanda)
NUEVAS = [
    dict(id='laberinto', nombre='Laberinto del gato', tipo='Orientación y espacio', edades=[4, 5, 6, 7], color='lilac', icono='laberinto', gen=d_laberinto, tiempo='5 min',
         desc='Ayuda al gato a encontrar el camino hasta el pez, pasando por los números en orden.',
         objetivo={4: 'Planear un camino y orientarse en el espacio.', 5: 'Seguir el orden 1, 2, 3 mientras se recorre un camino.', 6: 'Contar de 2 en 2 siguiendo un camino.', 7: 'Contar de 5 en 5 siguiendo un camino.'},
         instr={4: 'Arrastra el dedo desde el gato hasta el pez. No cruces las paredes.', 5: 'Lleva al gato hasta el pez pasando por las estrellas en orden: 1, 2, 3.', 6: 'Lleva al gato hasta el pez pasando por 2, 4, 6 y 8 en orden.', 7: 'Lleva al gato hasta el pez pasando por 5, 10, 15, 20 y 25 en orden.'}),
    dict(id='crucigrama', nombre='Crucinúmeros', tipo='Vocabulario y lectura', edades=[5, 6, 7], color='sky', icono='crucigrama', gen=d_crucigrama, tiempo='6 min',
         desc='Escribe con letras el nombre de cada número, desde dibujos, cifras u operaciones.',
         objetivo={5: 'Relacionar cantidades con el nombre escrito del número.', 6: 'Escribir el nombre de los números del 1 al 10.', 7: 'Resolver operaciones y escribir el resultado con letras.'},
         instr={5: 'Cuenta los dibujos y escribe el número con letras. Mira el banco de palabras.', 6: 'Escribe con letras el número de cada pista.', 7: 'Resuelve cada operación y escribe el resultado con letras.'}),
    dict(id='bingo', nombre='Bingo matemático', tipo='Contar y números', edades=[3, 4, 5, 6, 7], color='sun', icono='bingo', gen=d_bingo, tiempo='5 min',
         desc='Mira la tarjeta que sale y busca la respuesta en tu cartón.',
         objetivo={3: 'Relacionar el número con la cantidad (1 a 4).', 4: 'Relacionar el número con la cantidad (1 a 6).', 5: 'Contar objetos y relacionarlos con su número (1 a 10).', 6: 'Resolver sumas y encontrar su resultado.', 7: 'Resolver multiplicaciones y encontrar su resultado.'},
         instr={3: 'Mira el número que sale y toca el cartón donde hay esa cantidad.', 4: 'Mira el número que sale y toca el cartón con esa cantidad de dibujos.', 5: 'Cuenta los dibujos de la tarjeta y toca su número en el cartón.', 6: 'Resuelve la suma de la tarjeta y toca el resultado en el cartón.', 7: 'Resuelve la multiplicación de la tarjeta y toca el resultado en el cartón.'}),
    dict(id='sudoku', nombre='Sudoku de figuras', tipo='Retos de lógica', edades=[4, 5, 6, 7], color='mint', icono='sudoku', gen=d_sudoku, tiempo='6 min',
         desc='Completa la cuadrícula sin repetir en ninguna fila ni columna.',
         objetivo={4: 'Razonar con 3 figuras: no repetir en fila ni columna.', 5: 'Razonar con 4 dibujos: fila, columna y cuadro.', 6: 'Completar un sudoku de números del 1 al 4.', 7: 'Completar un sudoku de números del 1 al 6.'},
         instr={4: 'Pon cada figura una sola vez en cada fila y en cada columna.', 5: 'Pon cada dibujo una sola vez en cada fila, columna y cuadro marcado.', 6: 'Pon los números del 1 al 4 una sola vez en cada fila, columna y cuadro.', 7: 'Pon los números del 1 al 6 una sola vez en cada fila, columna y cuadro.'}),
    dict(id='reloj', nombre='¿Qué hora es?', tipo='Medidas y tiempo', edades=[5, 6, 7], color='rose', icono='reloj', gen=d_reloj, tiempo='4 min',
         desc='Mira el reloj y elige la hora que marca.',
         objetivo={5: 'Leer la hora en punto.', 6: 'Leer horas en punto y medias.', 7: 'Leer horas en punto, y cuarto, y media y menos cuarto.'},
         instr={5: 'Mira el reloj: la manecilla corta marca la hora. Elige la hora correcta.', 6: 'Mira las dos manecillas y elige la hora correcta.', 7: 'Lee el reloj con calma y elige la hora correcta.'}),
]
_d.ACTIVIDADES.extend(NUEVAS)
