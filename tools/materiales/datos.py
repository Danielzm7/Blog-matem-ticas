"""Datos de cada actividad por edad. Lo que se genera aquí lo usan tanto la versión interactiva (navegador)
como el PDF, así las dos versiones son siempre exactamente la misma actividad."""
import random
from nucleo import *

EDADES = [3, 4, 5, 6, 7]
NOMBRES = ['Sofía', 'Mateo', 'Luna', 'Tomás', 'Valentina', 'Samuel', 'Camila', 'Emiliano']


SEMILLA = [0]   # índice del juego que se está generando (0, 1, 2, ...)


def rng(act, edad):
    return random.Random(f'{act}-{edad}-{SEMILLA[0]}-semillas')


def art_cuantos(fig):
    return 'Cuántas' if FIGURAS[fig]['g'] == 'f' else 'Cuántos'


# =============================================================== Une los puntos
PUNTOS_VAR = {
    3: [('casa', 5, 0), ('cometa', 5, 0), ('casa', 5, 2), ('cometa', 5, 2), ('casa', 5, 3), ('cometa', 5, 1)],
    4: [('estrella', 10, 0), ('flecha', 10, 0), ('casa', 10, 0), ('cometa', 10, 0), ('flecha', 10, 3), ('estrella', 10, 4)],
    5: [('barco', 15, 0), ('cohete', 15, 0), ('arbol', 15, 0), ('flecha', 15, 0), ('casa', 15, 0), ('estrella', 15, 0)],
    6: [('pez', 20, 0), ('corazon', 20, 0), ('barco', 20, 0), ('cohete', 20, 0), ('arbol', 20, 0), ('estrella', 20, 0)],
    7: [('corazon', 20, 0), ('pez', 20, 0), ('barco', 20, 0), ('estrella', 20, 0), ('cohete', 20, 0), ('arbol', 20, 0)],
}


def d_puntos(edad):
    lista = PUNTOS_VAR[edad]
    dib, n, rot = lista[SEMILLA[0] % len(lista)]
    paso = 2 if edad == 7 else 1
    pts = puntos_de(dib, n)
    if rot:
        pts = pts[rot:] + pts[:rot]
    d = DIBUJOS[dib]
    return dict(dibujo=dib, nombre=d['nombre'], art=d['art'], color=d['color'], pts=pts,
                etiquetas=[paso * (i + 1) for i in range(n)], paso=paso)


# =============================================================== Cuenta y relaciona
def d_cuenta(edad):
    r = rng('cuenta', edad)
    n, lo, hi = {3: (3, 1, 3), 4: (4, 1, 5), 5: (5, 2, 10)}[edad]
    cantidades = r.sample(range(lo, hi + 1), n)
    figs = r.sample(list(FIGURAS), n)
    filas = [dict(fig=f, n=c) for f, c in zip(figs, cantidades)]
    numeros = sorted(cantidades)
    r.shuffle(numeros)
    if numeros == sorted(cantidades):
        numeros.reverse()
    return dict(filas=filas, numeros=numeros)


# =============================================================== ¿Dónde hay más?
def d_comparar(edad):
    r = rng('comparar', edad)
    n, hi, igual = {3: (4, 5, 0), 4: (5, 7, 0), 5: (6, 10, 2)}[edad]
    items = []
    figs = r.sample(list(FIGURAS), min(len(FIGURAS), n))
    for i in range(n):
        q = 'mas' if edad == 3 else r.choice(['mas', 'menos'])
        if i < igual:
            a = r.randint(2, hi); b = a; ok = 'igual'
        else:
            a, b = r.sample(range(1, hi + 1), 2)
            ok = ('a' if a > b else 'b') if q == 'mas' else ('a' if a < b else 'b')
        items.append(dict(fig=figs[i % len(figs)], a=a, b=b, q=q, ok=ok))
    r.shuffle(items)
    return dict(items=items, hayIgual=edad >= 5)


# =============================================================== Series numéricas
def d_series(edad):
    r = rng('series', edad)
    cfg = {
        4: dict(L=6, h=2, filas=[(1, 1, 5)] * 5),
        5: dict(L=7, h=2, filas=[(1, 1, 8), (1, 4, 12), (2, 2, 8), (10, 10, 10), (-1, 15, 15)]),
        6: dict(L=7, h=3, filas=[(2, 2, 12), (5, 5, 15), (10, 10, 40), (-1, 20, 25), (-2, 24, 30), (5, 30, 50)]),
        7: dict(L=7, h=3, filas=[(3, 3, 15), (4, 4, 20), (6, 6, 30), (25, 25, 75), (50, 50, 150), (100, 100, 400), (-5, 60, 80), (-10, 100, 120)]),
    }[edad]
    filas = cfg['filas']
    if edad == 7:
        filas = r.sample(filas, 6)
    elif edad == 6:
        filas = list(filas)
    inicios = r.sample(range(1, 5), 4) + [5]
    r.shuffle(inicios)
    out = []
    for paso, a, b in filas:
        ini = r.randint(a, b) if a != b else a
        if edad == 4:
            ini = inicios.pop()
        if paso > 0 and abs(paso) >= 5:
            ini = r.choice(range(a, b + 1, paso)) if b > a else a
        vals = [ini + paso * i for i in range(cfg['L'])]
        if min(vals) < 0:
            vals = [v - min(vals) for v in vals]
        k = cfg['h']
        huecos = sorted(r.sample(range(1, cfg['L']), k)) if edad >= 6 else sorted(r.sample(range(1, cfg['L']), k))
        out.append(dict(vals=vals, huecos=huecos, paso=paso))
    return dict(filas=out)


# =============================================================== Problemas con historia
def d_problemas(edad):
    r = rng('problemas', edad)
    figs = r.sample(list(FIGURAS), 6)
    nom = r.sample(NOMBRES, 6)
    probs = []

    def cu(f): return art_cuantos(f)

    def pl(f, n): return FIGURAS[f]['uno'] if n == 1 else FIGURAS[f]['varios']

    def suma(i, mx):
        f, n = figs[i], nom[i]
        a = r.randint(1, mx - 1); b = r.randint(1, min(mx - a, mx))
        t = r.choice([
            f'{n} tiene {a} {pl(f, a)} y le regalan {b} más. ¿{cu(f)} {pl(f, 2)} tiene ahora?',
            f'En la mesa hay {a} {pl(f, a)}. Llegan {b} más. ¿{cu(f)} {pl(f, 2)} hay en total?'])
        return dict(texto=t, fig=f, a=a, b=b, op='+', resp=a + b)

    def resta(i, mx):
        f, n = figs[i], nom[i]
        a = r.randint(3, mx); b = r.randint(1, a - 1)
        t = r.choice([
            f'{n} tenía {a} {pl(f, a)} y regaló {b}. ¿{cu(f)} {pl(f, 2)} le quedan?',
            f'Había {a} {pl(f, a)} en el jardín. Se llevaron {b}. ¿{cu(f)} {pl(f, 2)} quedan?'])
        return dict(texto=t, fig=f, a=a, b=b, op='-', resp=a - b)

    def doble(i, mx):
        f, n = figs[i], nom[i]
        a = r.randint(2, mx // 2)
        return dict(texto=f'{n} tiene {a} {pl(f, a)}. Su amiga tiene el doble. ¿{cu(f)} {pl(f, 2)} tiene su amiga?', fig=f, a=a, b=2, op='×', resp=a * 2)

    def mas(i, mx):
        f, n = figs[i], nom[i]
        b = r.randint(2, mx // 2); a = r.randint(b + 1, mx)
        return dict(texto=f'{n} tiene {a} {pl(f, a)} y su hermano tiene {b}. ¿{cu(f)} {pl(f, 2)} más tiene {n}?', fig=f, a=a, b=b, op='-', resp=a - b)

    def mult(i):
        f, n = figs[i], nom[i]
        a = r.randint(2, 9); b = r.choice([2, 3, 4, 5, 6])
        return dict(texto=f'Hay {a} bolsas con {b} {pl(f, b)} cada una. ¿{cu(f)} {pl(f, 2)} hay en total?', fig=f, a=a, b=b, op='×', resp=a * b)

    def reparte(i):
        f, n = figs[i], nom[i]
        b = r.choice([2, 3, 4, 5]); q = r.randint(2, 9)
        return dict(texto=f'{n} reparte {b * q} {pl(f, 2)} en partes iguales entre {b} amigos. ¿{cu(f)} {pl(f, 2)} recibe cada amigo?', fig=f, a=b * q, b=b, op='÷', resp=q)

    def suma2(i):
        f, n = figs[i], nom[i]
        a = r.randint(12, 55); b = r.randint(10, 99 - a)
        return dict(texto=f'En una caja hay {a} {pl(f, a)} y en otra hay {b}. ¿{cu(f)} {pl(f, 2)} hay entre las dos cajas?', fig=f, a=a, b=b, op='+', resp=a + b)

    def resta2(i):
        f, n = figs[i], nom[i]
        a = r.randint(40, 99); b = r.randint(11, a - 10)
        return dict(texto=f'{n} tenía {a} {pl(f, a)} y regaló {b}. ¿{cu(f)} {pl(f, 2)} le quedan?', fig=f, a=a, b=b, op='-', resp=a - b)

    if edad == 4:
        probs = [suma(0, 5), resta(1, 5), suma(2, 5), resta(3, 5)]
    elif edad == 5:
        probs = [suma(0, 10), resta(1, 10), suma(2, 10), resta(3, 10), doble(4, 10)]
    elif edad == 6:
        probs = [suma(0, 20), resta(1, 20), mas(2, 20), doble(3, 20), suma(4, 20)]
    else:
        probs = [suma2(0), resta2(1), mult(2), reparte(3), mult(4)]
    for p in probs:
        c = p['resp']
        if edad <= 5:
            ops = {c}
            d = 1
            while len(ops) < 3:
                ops.add(max(0, c + r.choice([-d, d])))
                if len(ops) < 3: d += 1
            p['opciones'] = sorted(ops)
            r.shuffle(p['opciones'])
    return dict(problemas=probs, escribe=edad >= 6)


# =============================================================== Sopa de letras / números
PAL6 = ['SUMA', 'RESTA', 'UNO', 'DOS', 'TRES', 'CERO', 'MAS']
PAL7 = ['DOBLE', 'MITAD', 'PAR', 'IMPAR', 'CUBO', 'LADO', 'NUMERO', 'CENTENA']


def _sopa(r, n, palabras, dirs, relleno):
    g = [[None] * n for _ in range(n)]
    colocadas = []
    for w in palabras:
        ok = False
        for _ in range(400):
            dr, dc = r.choice(dirs)
            r0 = r.randint(0, n - 1); c0 = r.randint(0, n - 1)
            r1, c1 = r0 + dr * (len(w) - 1), c0 + dc * (len(w) - 1)
            if not (0 <= r1 < n and 0 <= c1 < n):
                continue
            celdas = [(r0 + dr * i, c0 + dc * i) for i in range(len(w))]
            if all(g[a][b] in (None, w[i]) for i, (a, b) in enumerate(celdas)):
                for i, (a, b) in enumerate(celdas): g[a][b] = w[i]
                colocadas.append(dict(w=w, celdas=[list(c) for c in celdas]))
                ok = True
                break
        assert ok, w
    for a in range(n):
        for b in range(n):
            if g[a][b] is None: g[a][b] = r.choice(relleno)
    return g, colocadas


def d_sopa(edad):
    r = rng('sopa', edad)
    if edad == 5:
        nums = [str(x) for x in r.sample(range(10, 40), 4)]
        g, col = _sopa(r, 6, nums, [(0, 1), (1, 0)], '0123456789')
        return dict(tipo='numeros', n=6, grid=g, palabras=col)
    if edad == 6:
        pal = r.sample(PAL6, 5)
        g, col = _sopa(r, 6, pal, [(0, 1), (1, 0)], 'AEIOUSMRTDCLNP')
        return dict(tipo='palabras', n=6, grid=g, palabras=col)
    pal = r.sample(PAL7, 6)
    g, col = _sopa(r, 8, pal, [(0, 1), (1, 0), (1, 1)], 'AEIOUSMRTDCLNPB')
    return dict(tipo='palabras', n=8, grid=g, palabras=col)


# =============================================================== Pinta por números
# cada región: (forma, grupo 0..4). Los grupos se convierten en números/colores según la edad.
ESCENAS = [
    ('La casita', [
        (poly([[12, 52], [50, 20], [88, 52]], None), 0), (rect(66, 26, 10, 18, 1, None), 0), (rect(20, 52, 60, 40, 1, None), 1),
        (circ(84, 14, 9, None), 2), (rect(62, 66, 16, 26, 1, None), 3), (rect(25, 55, 12, 11, 1, None), 4), (rect(42, 55, 12, 11, 1, None), 4)]),
    ('El barquito', [
        (circ(84, 14, 9, None), 2), (poly([[48, 12], [48, 58], [18, 58]], None), 2), (poly([[54, 22], [54, 58], [82, 58]], None), 3),
        (poly([[48, 12], [48, 4], [60, 8]], None), 0), (poly([[12, 62], [88, 62], [76, 84], [24, 84]], None), 0), (rect(0, 84, 100, 16, 0, None), 1),
        (poly(ell(18, 76, 8, 4, 16), None), 4), (poly(ell(88, 92, 9, 4, 16), None), 4)]),
    ('El jardín', [
        (circ(86, 14, 10, None), 4), (circ(24, 40, 14, None), 0), (rect(21, 54, 6, 38, 1, None), 2), (circ(52, 28, 14, None), 1),
        (rect(49, 42, 6, 50, 1, None), 2), (circ(80, 46, 14, None), 3), (rect(77, 60, 6, 32, 1, None), 2), (rect(0, 92, 100, 8, 0, None), 2)]),
    ('El cohete', [
        (poly([[34, 46], [10, 84], [34, 76]], None), 1), (poly([[66, 46], [90, 84], [66, 76]], None), 1), (poly([[50, 6], [67, 30], [67, 72], [33, 72], [33, 30]], None), 0),
        (circ(50, 40, 9, None), 2), (poly([[36, 72], [64, 72], [50, 99]], None), 3), (circ(86, 18, 9, None), 4), (circ(14, 24, 8, None), 4), (circ(84, 56, 6, None), 4)]),
    ('El pez', [
        (rect(0, 88, 100, 12, 0, None), 4), (poly([[76, 50], [96, 28], [96, 72]], None), 1),
        (poly(ell(46, 52, 32, 22, 30), None), 0), (poly([[38, 32], [52, 16], [62, 34]], None), 1), (circ(32, 46, 5, None), 2),
        (circ(86, 20, 7, None), 3), (circ(72, 10, 4.5, None), 3)]),
]
COLORES_PINTA = ['rojo', 'amarillo', 'azul', 'verde', 'naranja', 'rosa', 'morado']


def d_pinta(edad):
    r = rng('pinta', edad)
    titulo, regs = ESCENAS[SEMILLA[0] % len(ESCENAS)]
    if edad == 3:
        ngr, base = 3, 1
    elif edad == 4:
        ngr, base = 5, 1
    else:
        ngr, base = 5, 2
    num = lambda g: g % ngr + base
    cols = r.sample(COLORES_PINTA, ngr)
    paleta = [dict(n=base + i, c=cols[i]) for i in range(ngr)]
    regiones = []
    for forma, g in regs:
        k = num(g)
        reg = dict(forma=forma, k=k)
        if edad == 5:
            a = r.randint(1, k - 1)
            reg['label'] = f'{a} + {k - a}'
        regiones.append(reg)
    return dict(titulo=titulo + (' de sumas' if edad == 5 else ''), paleta=paleta, regiones=regiones)


# =============================================================== Cazadores de figuras
def _lugares(r, n, cols, rows, ancho=100, alto=62):
    celdas = [(c, f) for f in range(rows) for c in range(cols)]
    r.shuffle(celdas)
    out = []
    for c, f in celdas[:n]:
        x = (c + .5) * ancho / cols + r.uniform(-1.5, 1.5)
        y = (f + .5) * alto / rows + r.uniform(-1, 1)
        out.append((round(x, 1), round(y, 1)))
    return out


def d_figuras(edad):
    r = rng('figuras', edad)
    if edad == 3:
        pool, rondas, cols, rows, tam = ['circulo', 'cuadrado', 'triangulo'], [('forma', 'circulo'), ('forma', 'triangulo'), ('forma', 'cuadrado')], 5, 2, 15
    elif edad == 4:
        pool, rondas, cols, rows, tam = ['circulo', 'cuadrado', 'triangulo', 'rectangulo'], [('forma', 'triangulo'), ('forma', 'rectangulo'), ('forma', 'circulo')], 5, 3, 13
    elif edad == 5:
        pool, rondas, cols, rows, tam = ['cuadrado', 'triangulo', 'rectangulo', 'rombo', 'pentagono', 'hexagono'], [('forma', 'rombo'), ('forma', 'hexagono'), ('forma', 'pentagono'), ('forma', 'triangulo')], 5, 3, 13
    else:
        pool, rondas, cols, rows, tam = ['circulo', 'cuadrado', 'triangulo', 'rectangulo', 'rombo', 'pentagono', 'hexagono'], [('lados', 3), ('lados', 4), ('lados', 5), ('lados', 0)], 5, 3, 13
    salida = []
    for tipo, val in rondas:
        n = cols * rows - r.randint(1, 3) if rows > 2 else cols * rows
        sitios = _lugares(r, n, cols, rows)
        es_obj = (lambda g: g == val) if tipo == 'forma' else (lambda g: GEO_LADOS[g] == val)
        objetivos = [g for g in pool if es_obj(g)]
        nobj = r.randint(3, 5)
        figs = [r.choice(objetivos) for _ in range(nobj)]
        otros = [g for g in pool if not es_obj(g)]
        figs += [r.choice(otros) for _ in range(n - nobj)]
        r.shuffle(figs)
        total = sum(1 for g in figs if es_obj(g))
        if tipo == 'forma':
            texto = f'Toca todos los {GEO_NOMBRE[val]}s.'.replace('ees', 'es')
            texto = texto.replace('rombos', 'rombos')
        else:
            texto = {3: 'Toca las figuras que tienen 3 lados.', 4: 'Toca las figuras que tienen 4 lados.', 5: 'Toca las figuras que tienen 5 lados.', 0: 'Toca las figuras que no tienen lados rectos.'}[val]
        salida.append(dict(tipo=tipo, valor=val, texto=texto, total=total,
                           figuras=[dict(g=g, x=x, y=y, s=tam) for g, (x, y) in zip(figs, sitios)]))
    return dict(rondas=salida)


# =============================================================== Memoria matemática
def d_memoria(edad):
    r = rng('memoria', edad)
    pares = []
    if edad == 3:
        for n in [1, 2, 3]:
            pares.append(dict(a=dict(k='num', v=n), b=dict(k='objs', n=n, fig=r.choice(list(FIGURAS)))))
    elif edad == 4:
        for n in r.sample(range(1, 6), 4):
            pares.append(dict(a=dict(k='num', v=n), b=dict(k='objs', n=n, fig=r.choice(list(FIGURAS)))))
    elif edad == 5:
        if SEMILLA[0] % 2 == 0:
            for g in r.sample(GEO, 6):
                pares.append(dict(a=dict(k='geo', g=g), b=dict(k='txt', v=GEO_NOMBRE[g])))
        else:
            for n in r.sample(range(1, 11), 6):
                pares.append(dict(a=dict(k='num', v=n), b=dict(k='objs', n=n, fig=r.choice(list(FIGURAS)))))
    elif edad == 6:
        usados = set()
        while len(pares) < 6:
            a = r.randint(1, 6); b = r.randint(1, 10 - a)
            if a + b in usados: continue
            usados.add(a + b)
            pares.append(dict(a=dict(k='op', v=f'{a} + {b}'), b=dict(k='num', v=a + b)))
    else:
        usados = set()
        while len(pares) < 8:
            a = r.choice([2, 3, 4, 5]); b = r.randint(2, 9)
            if a * b in usados: continue
            usados.add(a * b)
            pares.append(dict(a=dict(k='op', v=f'{a} × {b}'), b=dict(k='num', v=a * b)))
    return dict(pares=pares)


# =============================================================== Catálogo
ACTIVIDADES = [
    dict(id='puntos', nombre='Une los puntos', tipo='Contar y números', edades=[3, 4, 5, 6, 7], color='sky', icono='puntos', gen=d_puntos, tiempo='4 min',
         desc='Sigue los números en orden y descubre el dibujo escondido.',
         objetivo={3: 'Reconocer y ordenar los números del 1 al 5.', 4: 'Ordenar los números del 1 al 10.', 5: 'Seguir la serie del 1 al 15.', 6: 'Seguir la serie del 1 al 20.', 7: 'Contar de 2 en 2 hasta el 40.'},
         instr={3: 'Toca los puntos en orden: 1, 2, 3, 4, 5.', 4: 'Toca los puntos en orden, del 1 al 10.', 5: 'Une los puntos en orden, del 1 al 15.', 6: 'Une los puntos en orden, del 1 al 20.', 7: 'Une los puntos contando de 2 en 2: 2, 4, 6, 8…'}),
    dict(id='cuenta', nombre='Cuenta y relaciona', tipo='Contar y números', edades=[3, 4, 5], color='mint', icono='cuenta', gen=d_cuenta, tiempo='3 min',
         desc='Cuenta los dibujos y únelos con su número.',
         objetivo={3: 'Contar hasta 3 y relacionar cantidad con número.', 4: 'Contar hasta 5 y relacionar cantidad con número.', 5: 'Contar hasta 10 y relacionar cantidad con número.'},
         instr={3: 'Cuenta los dibujos. Arrastra una línea hasta su número.', 4: 'Cuenta los dibujos. Arrastra una línea hasta su número.', 5: 'Cuenta cada grupo y únelo con el número que le corresponde.'}),
    dict(id='comparar', nombre='¿Dónde hay más?', tipo='Comparar cantidades', edades=[3, 4, 5], color='sun', icono='comparar', gen=d_comparar, tiempo='3 min',
         desc='Mira dos grupos y decide dónde hay más, menos o igual.',
         objetivo={3: 'Comparar cantidades pequeñas: más.', 4: 'Comparar cantidades: más y menos.', 5: 'Comparar cantidades hasta 10: más, menos e igual.'},
         instr={3: 'Toca el grupo donde hay MÁS.', 4: 'Lee la pregunta y toca el grupo correcto.', 5: 'Compara los grupos. Si hay la misma cantidad, toca “Igual”.'}),
    dict(id='series', nombre='Series numéricas', tipo='Patrones y series', edades=[4, 5, 6, 7], color='lilac', icono='series', gen=d_series, tiempo='5 min',
         desc='Descubre el patrón y completa los números que faltan.',
         objetivo={4: 'Completar secuencias del 1 al 10.', 5: 'Completar series de 1 en 1, de 2 en 2 y de 10 en 10.', 6: 'Completar series de 2, 5 y 10, y series que bajan.', 7: 'Completar series de 3, 4, 6, 25, 50 y 100, también hacia atrás.'},
         instr={4: 'Escribe los números que faltan.', 5: 'Mira cómo cambian los números y completa la serie.', 6: 'Descubre cuánto sube o baja cada serie y completa los huecos.', 7: 'Descubre el patrón de cada serie y escribe los números que faltan.'}),
    dict(id='problemas', nombre='Problemas con historia', tipo='Problemas', edades=[4, 5, 6, 7], color='rose', icono='problemas', gen=d_problemas, tiempo='6 min',
         desc='Situaciones de todos los días para resolver con sumas, restas y más.',
         objetivo={4: 'Resolver problemas sencillos de juntar y quitar (hasta 5).', 5: 'Resolver problemas de sumar, restar y el doble (hasta 10).', 6: 'Resolver problemas de suma, resta y comparación (hasta 20).', 7: 'Resolver problemas con suma, resta, multiplicación y reparto.'},
         instr={4: 'Escucha o lee la historia y toca la respuesta.', 5: 'Lee el problema y toca la respuesta correcta.', 6: 'Lee el problema, piensa la operación y escribe la respuesta.', 7: 'Lee con calma, elige la operación y escribe la respuesta.'}),
    dict(id='sopa', nombre='Sopa matemática', tipo='Vocabulario y lectura', edades=[5, 6, 7], color='sky', icono='sopa', gen=d_sopa, tiempo='5 min',
         desc='Encuentra números y palabras escondidas en la sopa.',
         objetivo={5: 'Reconocer números de dos cifras.', 6: 'Reconocer y leer vocabulario matemático básico.', 7: 'Leer vocabulario matemático y buscar en diagonal.'},
         instr={5: 'Encuentra los números de la lista. Pueden estar de lado o hacia abajo.', 6: 'Encuentra las palabras de la lista. Pueden estar de lado o hacia abajo.', 7: 'Encuentra las palabras. Pueden estar de lado, hacia abajo o en diagonal.'}),
    dict(id='pinta', nombre='Pinta por números', tipo='Arte y números', edades=[3, 4, 5], color='rose', icono='pinta', gen=d_pinta, tiempo='5 min',
         desc='Cada número tiene su color: pinta el dibujo siguiendo la clave.',
         objetivo={3: 'Relacionar números del 1 al 3 con colores.', 4: 'Relacionar números del 1 al 5 con colores.', 5: 'Resolver sumas pequeñas para descubrir el color.'},
         instr={3: 'Elige un color y toca el espacio que tiene su número.', 4: 'Mira la clave de colores y pinta cada espacio.', 5: 'Resuelve cada suma y pinta con el color de su resultado.'}),
    dict(id='figuras', nombre='Cazadores de figuras', tipo='Figuras geométricas', edades=[3, 4, 5, 6], color='mint', icono='figuras', gen=d_figuras, tiempo='4 min',
         desc='Encuentra las figuras geométricas y aprende cómo son.',
         objetivo={3: 'Reconocer círculo, cuadrado y triángulo.', 4: 'Reconocer círculo, triángulo y rectángulo.', 5: 'Reconocer rombo, pentágono, hexágono y triángulo.', 6: 'Clasificar figuras según el número de lados.'},
         instr={3: 'Toca las figuras que te pida cada ronda.', 4: 'Toca solo las figuras que te pida cada ronda.', 5: 'Encuentra todas las figuras que te pida cada ronda.', 6: 'Cuenta los lados y toca las figuras que cumplan la regla.'}),
    dict(id='memoria', nombre='Memoria matemática', tipo='Memoria y lógica', edades=[3, 4, 5, 6, 7], color='sun', icono='memoria', gen=d_memoria, tiempo='4 min',
         desc='Descubre las parejas: número y cantidad, figura y nombre, operación y resultado.',
         objetivo={3: 'Relacionar el número con su cantidad (1 a 3).', 4: 'Relacionar el número con su cantidad (1 a 5).', 5: 'Relacionar figuras con su nombre y números con su cantidad.', 6: 'Relacionar sumas con su resultado.', 7: 'Relacionar multiplicaciones con su resultado.'},
         instr={3: 'Voltea dos cartas. Busca el número y su cantidad.', 4: 'Voltea dos cartas. Busca el número y sus dibujos.', 5: 'Voltea dos cartas y busca cada pareja: figura y nombre, o número y dibujos.', 6: 'Voltea dos cartas y une cada suma con su resultado.', 7: 'Voltea dos cartas y une cada multiplicación con su resultado.'}),
]
