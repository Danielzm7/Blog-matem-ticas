"""Piezas comunes: colores, figuras vectoriales sencillas (las usan el navegador y el PDF) y utilidades.

Una "figura" es una lista de formas en un lienzo de 100 x 100 (y hacia abajo, como en SVG):
  {'t':'poly',   'pts':[[x,y],...], 'fill':'#hex'|None, 'stroke':'#hex'|None, 'sw':2}
  {'t':'circle', 'cx':..,'cy':..,'r':..,  'fill':..,'stroke':..,'sw':..}
  {'t':'rect',   'x':..,'y':..,'w':..,'h':..,'r':..,'fill':..,'stroke':..,'sw':..}
  {'t':'line',   'pts':[[x,y],...], 'stroke':'#hex','sw':2}      (línea abierta, solo trazo)
"""
import math

TINTA = '#202D4A'
C = dict(rojo='#F2574E', azul='#2FA0E6', amarillo='#F5A700', verde='#27B386', morado='#8366E0', rosa='#F2709A',
         naranja='#F58A2D', cafe='#A9703F', celeste='#BFE3F7', crema='#FFF3D6', gris='#D9DEE8', blanco='#FFFFFF')
SUAVE = dict(rojo='#FBC4C0', azul='#BFE3F7', amarillo='#FCE4A6', verde='#C3EBDC', morado='#D9D0F6', rosa='#F9CADA', naranja='#FAD3AE')


def ell(cx, cy, rx, ry, n=40, rot=0, a0=0, a1=360):
    pts = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        x, y = rx * math.cos(a), -ry * math.sin(a)
        r = math.radians(rot)
        pts.append([round(cx + x * math.cos(r) - y * math.sin(r), 2), round(cy + x * math.sin(r) + y * math.cos(r), 2)])
    return pts


def poly(pts, fill=None, stroke=TINTA, sw=2):
    return {'t': 'poly', 'pts': [[round(p[0], 2), round(p[1], 2)] for p in pts], 'fill': fill, 'stroke': stroke, 'sw': sw}


def circ(cx, cy, r, fill=None, stroke=TINTA, sw=2):
    return {'t': 'circle', 'cx': cx, 'cy': cy, 'r': r, 'fill': fill, 'stroke': stroke, 'sw': sw}


def rect(x, y, w, h, r=0, fill=None, stroke=TINTA, sw=2):
    return {'t': 'rect', 'x': x, 'y': y, 'w': w, 'h': h, 'r': r, 'fill': fill, 'stroke': stroke, 'sw': sw}


def line(pts, stroke=TINTA, sw=2):
    return {'t': 'line', 'pts': pts, 'stroke': stroke, 'sw': sw}


def estrella_pts(cx, cy, R, r, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        rad = R if i % 2 == 0 else r
        a = math.radians(rot + i * 180 / n)
        pts.append([cx + rad * math.cos(a), cy + rad * math.sin(a)])
    return pts


# ---------------------------------------------------------------- figuras para contar
def f_manzana():
    return [circ(50, 58, 34, C['rojo']), line([[50, 26], [53, 12]], C['cafe'], 3),
            poly(ell(66, 20, 14, 7, 20, -30), C['verde'], TINTA, 1.6), circ(38, 46, 6, '#FFFFFF', None, 0)]


def f_flor():
    pet = [circ(50 + 20 * math.cos(math.radians(a)), 38 + 20 * math.sin(math.radians(a)), 14, C['rosa']) for a in range(-90, 270, 72)]
    return [line([[50, 52], [50, 96]], C['verde'], 4), poly(ell(66, 76, 14, 6, 20, 30), C['verde'], TINTA, 1.4)] + pet + [circ(50, 38, 11, C['amarillo'])]


def f_pelota():
    return [circ(50, 50, 38, C['azul']), line(ell(50, 50, 38, 38, 20, 0, 120, 240), '#FFFFFF', 4),
            line(ell(50, 50, 38, 38, 20, 0, -60, 60), '#FFFFFF', 4), line([[50, 12], [50, 88]], '#FFFFFF', 4)]


def f_pez():
    return [poly([[72, 50], [96, 26], [96, 74]], C['naranja']), poly(ell(44, 50, 34, 24, 40), C['naranja']),
            circ(30, 44, 4.5, TINTA, None, 0), line(ell(44, 52, 30, 20, 14, 0, 140, 220), '#FFFFFF', 3)]


def f_globo():
    return [line([[50, 76], [44, 86], [56, 92], [50, 99]], TINTA, 1.6), poly(ell(50, 40, 28, 34, 40), C['morado']),
            poly([[45, 78], [55, 78], [50, 70]], C['morado']), circ(38, 28, 6, '#FFFFFF', None, 0)]


def f_estrella():
    return [poly(estrella_pts(50, 54, 44, 19), C['amarillo'], TINTA, 2.4)]


def f_gato():
    return [poly([[22, 30], [30, 8], [44, 24]], C['gris']), poly([[78, 30], [70, 8], [56, 24]], C['gris']),
            circ(50, 56, 36, C['gris']), circ(38, 50, 4.5, TINTA, None, 0), circ(62, 50, 4.5, TINTA, None, 0),
            poly([[46, 62], [54, 62], [50, 68]], C['rosa'], TINTA, 1.4), line([[50, 68], [50, 74]], TINTA, 1.6),
            line([[26, 62], [10, 58]], TINTA, 1.4), line([[26, 68], [10, 72]], TINTA, 1.4),
            line([[74, 62], [90, 58]], TINTA, 1.4), line([[74, 68], [90, 72]], TINTA, 1.4)]


FIGURAS = {
    'manzana': dict(f=f_manzana, uno='manzana', varios='manzanas', g='f'),
    'flor': dict(f=f_flor, uno='flor', varios='flores', g='f'),
    'pelota': dict(f=f_pelota, uno='pelota', varios='pelotas', g='f'),
    'pez': dict(f=f_pez, uno='pez', varios='peces', g='m'),
    'globo': dict(f=f_globo, uno='globo', varios='globos', g='m'),
    'estrella': dict(f=f_estrella, uno='estrella', varios='estrellas', g='f'),
    'gato': dict(f=f_gato, uno='gato', varios='gatos', g='m'),
}


def figura(nombre):
    return FIGURAS[nombre]['f']()


# ---------------------------------------------------------------- figuras geométricas
GEO = ['circulo', 'cuadrado', 'triangulo', 'rectangulo', 'rombo', 'pentagono', 'hexagono']
GEO_NOMBRE = dict(circulo='círculo', cuadrado='cuadrado', triangulo='triángulo', rectangulo='rectángulo',
                  rombo='rombo', pentagono='pentágono', hexagono='hexágono')
GEO_LADOS = dict(circulo=0, cuadrado=4, triangulo=3, rectangulo=4, rombo=4, pentagono=5, hexagono=6)
GEO_COLOR = dict(circulo='rojo', cuadrado='azul', triangulo='amarillo', rectangulo='verde', rombo='rosa', pentagono='morado', hexagono='naranja')


def geo(nombre, color=None, relleno=True):
    col = C[color or GEO_COLOR[nombre]] if relleno else None
    if nombre == 'circulo': return [circ(50, 50, 40, col)]
    if nombre == 'cuadrado': return [rect(12, 12, 76, 76, 6, col)]
    if nombre == 'triangulo': return [poly([[50, 8], [94, 88], [6, 88]], col)]
    if nombre == 'rectangulo': return [rect(4, 24, 92, 52, 5, col)]
    if nombre == 'rombo': return [poly([[50, 4], [94, 50], [50, 96], [6, 50]], col)]
    if nombre == 'pentagono': return [poly([[50, 6], [94, 38], [78, 90], [22, 90], [6, 38]], col)]
    if nombre == 'hexagono': return [poly([[26, 10], [74, 10], [96, 50], [74, 90], [26, 90], [4, 50]], col)]
    raise KeyError(nombre)


# ---------------------------------------------------------------- dibujos para unir puntos
def curva_corazon(n):
    dens = []
    for i in range(400):
        t = 2 * math.pi * i / 400 + math.pi
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        dens.append([50 + x * 2.7, 46 - y * 2.7])
    # el primer punto queda en la punta de abajo; se reparten n puntos a igual distancia
    return resample(dens, n, cerrado=True)


def curva_pez(n):
    # cuerpo (elipse abierta a la derecha) + cola
    cuerpo = ell(42, 50, 34, 22, 64, 0, 28, 332)
    cola = [[98, 70], [84, 50], [98, 30]]
    ctos = cuerpo + cola
    return resample(ctos, n, cerrado=True)


def resample(pts, n, cerrado=True):
    """Reparte n puntos a igual distancia sobre el contorno."""
    p = pts + ([pts[0]] if cerrado else [])
    seg = [math.dist(p[i], p[i + 1]) for i in range(len(p) - 1)]
    total = sum(seg)
    out = []
    for k in range(n):
        d = total * k / n
        i = 0
        while i < len(seg) - 1 and d > seg[i]:
            d -= seg[i]; i += 1
        t = d / seg[i] if seg[i] else 0
        out.append([p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t])
    return out


def con_vertices(vert, n):
    """Conserva todos los vértices y reparte puntos extra en las aristas más largas hasta llegar a n."""
    v = [list(x) for x in vert]
    assert n >= len(v), (n, len(v))
    cuentas = [0] * len(v)
    while len(v) + sum(cuentas) < n:
        longs = [math.dist(v[i], v[(i + 1) % len(v)]) / (cuentas[i] + 1) for i in range(len(v))]
        cuentas[longs.index(max(longs))] += 1
    out = []
    for i in range(len(v)):
        a, b = v[i], v[(i + 1) % len(v)]
        for k in range(cuentas[i] + 1):
            t = k / (cuentas[i] + 1)
            out.append([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    return out


DIBUJOS = {
    'casa': dict(nombre='una casa', art='una', vert=[[50, 10], [92, 48], [80, 90], [20, 90], [8, 48]], color='rojo'),
    'estrella': dict(nombre='una estrella', art='una', vert=estrella_pts(50, 54, 44, 19), color='amarillo'),
    'barco': dict(nombre='un barco', art='un', vert=[[52, 8], [86, 54], [56, 54], [56, 62], [94, 62], [80, 88], [20, 88], [6, 62], [44, 62], [44, 54], [20, 54], [44, 24]], color='azul'),
    'pez': dict(nombre='un pez', art='un', curva=curva_pez, color='naranja'),
    'corazon': dict(nombre='un corazón', art='un', curva=curva_corazon, color='rosa'),
    'cometa': dict(nombre='una cometa', art='una', vert=[[50, 6], [92, 44], [50, 94], [8, 44]], color='morado'),
    'flecha': dict(nombre='una flecha', art='una', vert=[[50, 6], [88, 46], [64, 46], [64, 94], [36, 94], [36, 46], [12, 46]], color='verde'),
    'arbol': dict(nombre='un árbol', art='un', vert=[[50, 6], [80, 40], [64, 40], [90, 72], [58, 72], [58, 94], [42, 94], [42, 72], [10, 72], [36, 40], [20, 40]], color='verde'),
    'cohete': dict(nombre='un cohete', art='un', vert=[[50, 4], [64, 24], [64, 62], [82, 82], [82, 94], [62, 84], [38, 84], [18, 94], [18, 82], [36, 62], [36, 24]], color='morado'),
}


def puntos_de(dibujo, n):
    d = DIBUJOS[dibujo]
    pts = d['curva'](n) if 'curva' in d else con_vertices(d['vert'], n)
    return [[round(x, 1), round(y, 1)] for x, y in pts]
