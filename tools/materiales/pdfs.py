"""PDF A4 imprimibles. Cada función dibuja exactamente los mismos datos que usa la versión interactiva."""
import math, os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from nucleo import *

W, H = A4
AQUI = os.path.dirname(os.path.abspath(__file__))
for nombre, f in [('Fredoka', 'Fredoka_600SemiBold.ttf'), ('FredokaB', 'Fredoka_700Bold.ttf'), ('Nunito', 'Nunito_400Regular.ttf'),
                  ('NunitoB', 'Nunito_700Bold.ttf'), ('NunitoX', 'Nunito_800ExtraBold.ttf')]:
    pdfmetrics.registerFont(TTFont(nombre, os.path.join(AQUI, 'fuentes', f)))

MARCA = 'Semillas de Conocimiento  ·  semillasdeconocimiento.com'
ACENTO = dict(sky='azul', mint='verde', sun='amarillo', lilac='morado', rose='rosa')


def col(h): return HexColor(h)


def aclara(h, t=.35):
    r, g, b = int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)
    return Color((r + (255 - r) * t) / 255, (g + (255 - g) * t) / 255, (b + (255 - b) * t) / 255)


def envuelve(texto, fuente, tam, ancho):
    palabras, lineas, act = texto.split(), [], ''
    for p in palabras:
        t = (act + ' ' + p).strip()
        if pdfmetrics.stringWidth(t, fuente, tam) <= ancho:
            act = t
        else:
            lineas.append(act); act = p
    if act: lineas.append(act)
    return lineas


def texto_centro(c, s, x, y, fuente, tam, color=TINTA):
    c.setFont(fuente, tam); c.setFillColor(col(color)); c.drawCentredString(x, y, s)


def dibujar(c, formas, x, y, tam, relleno=True, trazo=True, suave=.35, gris=False):
    """Dibuja una figura (lienzo 100x100) con la esquina inferior izquierda en (x, y) y de lado `tam`."""
    k = tam / 100.0
    px = lambda v: x + v * k
    py = lambda v: y + tam - v * k
    c.setLineCap(1); c.setLineJoin(1)
    for f in formas:
        fill = f.get('fill') if relleno else None
        st = f.get('stroke') if trazo else None
        sw = max(.7, (f.get('sw') or 0) * k * 1.05)
        if f['t'] == 'text':
            c.setFont('FredokaB', f['s'] * k); c.setFillColor(col(f.get('fill') or TINTA))
            c.drawCentredString(px(f['x']), py(f['y']) - f['s'] * k * .36, f['v']); continue
        if f['t'] == 'line':
            c.setStrokeColor(col(f['stroke'] if f['stroke'] != '#FFFFFF' else '#FFFFFF')); c.setLineWidth(sw)
            p = c.beginPath(); p.moveTo(px(f['pts'][0][0]), py(f['pts'][0][1]))
            for q in f['pts'][1:]: p.lineTo(px(q[0]), py(q[1]))
            c.drawPath(p, stroke=1, fill=0); continue
        if fill: c.setFillColor(aclara(fill, suave) if fill != '#FFFFFF' else col(fill))
        if st: c.setStrokeColor(col(st)); c.setLineWidth(sw)
        if f['t'] == 'circle':
            c.circle(px(f['cx']), py(f['cy']), f['r'] * k, stroke=1 if st else 0, fill=1 if fill else 0)
        elif f['t'] == 'rect':
            c.roundRect(px(f['x']), py(f['y'] + f['h']), f['w'] * k, f['h'] * k, f['r'] * k, stroke=1 if st else 0, fill=1 if fill else 0)
        elif f['t'] == 'poly':
            p = c.beginPath(); p.moveTo(px(f['pts'][0][0]), py(f['pts'][0][1]))
            for q in f['pts'][1:]: p.lineTo(px(q[0]), py(q[1]))
            p.close(); c.drawPath(p, stroke=1 if st else 0, fill=1 if fill else 0)


# ------------------------------------------------------------------ marco común
class Hoja:
    def __init__(self, ruta, act, edad, var=None):
        self.c = canvas.Canvas(ruta, pagesize=A4)
        self.c.setTitle(f"{act['nombre']} · {edad} años · Semillas de Conocimiento")
        self.c.setAuthor('Semillas de Conocimiento')
        self.c.setSubject(act['objetivo'][edad])
        self.act, self.edad, self.pagina, self.var = act, edad, 0, var

    def marco(self, instruccion=None, titulo=None, sub=None):
        c, act, edad = self.c, self.act, self.edad
        self.pagina += 1
        acento = C[ACENTO[act['color']]]
        # banda del título
        c.setFillColor(aclara(acento, .78)); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.6)
        c.roundRect(28, H - 112, W - 56, 84, 20, stroke=1, fill=1)
        # adornos matemáticos suaves
        c.setFillColor(aclara(acento, .45)); c.setFont('FredokaB', 20)
        for i, g in enumerate(['1', '+', '2', '=', '3']):
            c.saveState(); c.translate(345 + i * 30, H - 98); c.rotate((-8, 6)[i % 2]); c.drawString(0, 0, g); c.restoreState()
        c.setFillColor(col(TINTA)); c.setFont('Fredoka', 29)
        c.drawString(48, H - 70, titulo or act['nombre'])
        c.setFont('NunitoB', 12); c.setFillColor(col('#4B5878'))
        c.drawString(49, H - 91, sub or (f"{act['tipo']}  ·  Matemáticas" + (f"  ·  Juego {self.var}" if self.var else '')))
        # insignia de edad
        c.setFillColor(col(C['amarillo'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.6)
        c.circle(W - 80, H - 70, 33, stroke=1, fill=1)
        texto_centro(c, str(edad), W - 80, H - 76, 'FredokaB', 36)
        texto_centro(c, 'AÑOS', W - 80, H - 92, 'NunitoX', 9.5)
        # nombre y fecha
        c.setFont('NunitoB', 12.5); c.setFillColor(col(TINTA))
        c.drawString(34, H - 138, 'Nombre:'); c.drawString(W - 215, H - 138, 'Fecha:')
        c.setLineWidth(.8); c.setStrokeColor(col('#8A93AB'))
        c.line(88, H - 140, W - 235, H - 140); c.line(W - 178, H - 140, W - 34, H - 140)
        # instrucción
        if instruccion:
            self.instr(instruccion)
        # pie
        c.setStrokeColor(col('#C9CFDD')); c.setLineWidth(.8); c.line(34, 46, W - 34, 46)
        c.setFont('Nunito', 8.5); c.setFillColor(col('#6B7592'))
        c.drawString(34, 33, 'Objetivo: ' + act['objetivo'][edad])
        c.drawRightString(W - 34, 33, MARCA)

    def instr(self, texto):
        c = self.c
        lineas = envuelve(texto, 'NunitoB', 14.5, W - 56 - 78)
        h = max(38, 16 + 19 * len(lineas))
        y = H - 152 - h
        c.setFillColor(col('#FFF8E6')); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
        c.roundRect(34, y, W - 68, h, 14, stroke=1, fill=1)
        c.setFillColor(col(C['verde'])); c.circle(58, y + h / 2, 14, stroke=1, fill=1)
        texto_centro(c, '1', 58, y + h / 2 - 6, 'FredokaB', 17, '#FFFFFF')
        c.setFont('NunitoB', 14.5); c.setFillColor(col(TINTA))
        for i, l in enumerate(lineas):
            c.drawString(82, y + h - 22 - i * 19, l)
        self.tope = y - 14        # y donde termina el espacio libre para el contenido

    def nueva(self, **kw):
        self.c.showPage(); self.marco(**kw)

    def guarda(self):
        self.c.save()


def casilla(c, x, y, w, h, r=8, relleno=None, grosor=1.3, color=TINTA, punteada=False):
    c.setStrokeColor(col(color)); c.setLineWidth(grosor)
    if punteada: c.setDash(3, 3)
    if relleno: c.setFillColor(col(relleno))
    c.roundRect(x, y, w, h, r, stroke=1, fill=1 if relleno else 0)
    c.setDash()


# ------------------------------------------------------------------ cada actividad
def pdf_puntos(h, d, edad):
    c = h.c
    area = 450
    ox, oy = (W - area) / 2, max(70, (h.tope - area) / 2 + 40)
    oy = h.tope - area - 8 if h.tope - area - 8 > 70 else 70
    casilla(c, ox - 12, oy - 12, area + 24, area + 24, 18, '#FFFFFF', 1.2, '#B8C0D4', True)
    pts = d['pts']
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    k = area / 100.0
    big = edad <= 4
    for i, (x, y) in enumerate(pts):
        X, Y = ox + x * k, oy + area - y * k
        c.setFillColor(col('#FFFFFF')); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.4)
        c.circle(X, Y, 7.5 if big else 6, stroke=1, fill=1)
        vx, vy = x - cx, -(y - cy)
        n = math.hypot(vx, vy) or 1
        dx, dy = vx / n * (23 if big else 17), vy / n * (23 if big else 17)
        texto_centro(c, str(d['etiquetas'][i]), X + dx, Y + dy - (7 if big else 5.5), 'FredokaB', 21 if big else 15)
    X, Y = ox + pts[0][0] * k, oy + area - pts[0][1] * k
    c.setFillColor(col(C['verde'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.4); c.circle(X, Y, 9 if big else 7.5, stroke=1, fill=1)
    c.setFont('NunitoX', 10); c.setFillColor(col(C['verde']))
    c.drawString(ox - 4, oy - 30, '●  Empieza en el punto verde y sigue los números en orden.')
    c.setFillColor(col(TINTA)); c.setFont('NunitoB', 13)
    c.drawString(ox - 4, oy - 52, f"¿Qué dibujo apareció?  ______________________________")


def _icono_fila(c, fig, n, x, y, tam, por_fila=5, sep=3):
    f = figura(fig)
    for i in range(n):
        fx = x + (i % por_fila) * (tam + sep)
        fy = y - (i // por_fila) * (tam + sep)
        dibujar(c, f, fx, fy, tam)


def pdf_cuenta(h, d, edad):
    c = h.c
    filas, nums = d['filas'], d['numeros']
    n = len(filas)
    top = h.tope - 6
    alto = min(130, (top - 62) / n)
    xi, wi = 40, 330
    xn = 478
    for i, fila in enumerate(filas):
        y = top - (i + 1) * alto + 8
        bh = alto - 14
        casilla(c, xi, y, wi, bh, 16, '#FFFFFF')
        dos = fila['n'] > 5
        tam = min(58, (bh - 14) / (2 if dos else 1), (wi - 24) / 5 - 4)
        por = 5
        ancho = min(fila['n'], por) * (tam + 4) - 4
        alto_ic = tam * (2 if dos else 1) + (4 if dos else 0)
        _icono_fila(c, fila['fig'], fila['n'], xi + (wi - ancho) / 2, y + (bh + alto_ic) / 2 - tam, tam, por, 4)
        c.setFillColor(col(C['verde'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
        c.circle(xi + wi + 1, y + bh / 2, 7, stroke=1, fill=1)
        v = nums[i]
        c.setFillColor(col('#FFF3D6')); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.5)
        c.circle(xn + 8, y + bh / 2, 29, stroke=1, fill=1)
        texto_centro(c, str(v), xn + 8, y + bh / 2 - 14, 'FredokaB', 38)
        c.setFillColor(col(C['verde'])); c.circle(xn - 28, y + bh / 2, 7, stroke=1, fill=1)


def pdf_comparar(h, d, edad):
    c = h.c
    items = d['items']
    top = h.tope - 4
    alto = (top - 54) / len(items)
    xa, xb = 44, 332
    for i, it in enumerate(items):
        y0 = top - (i + 1) * alto
        pregunta = '¿Dónde hay MÁS?' if it['q'] == 'mas' else '¿Dónde hay MENOS?'
        c.setFillColor(col(C['verde'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
        c.circle(46, y0 + alto - 16, 11, stroke=1, fill=1)
        texto_centro(c, str(i + 1), 46, y0 + alto - 21, 'FredokaB', 13, '#FFFFFF')
        c.setFont('NunitoX', 12.5); c.setFillColor(col(TINTA)); c.drawString(66, y0 + alto - 21, pregunta)
        bh = alto - 34
        for x, cant in ((xa, it['a']), (xb, it['b'])):
            casilla(c, x, y0 + 4, 200, bh, 14, '#FFFFFF')
            dos = cant > 5
            tam = min(36, (bh - 10) / (2 if dos else 1), 194 / 5 - 3)
            por = 5
            ancho = min(cant, por) * (tam + 3) - 3
            alto_ic = tam * (2 if dos else 1) + (3 if dos else 0)
            _icono_fila(c, it['fig'], cant, x + (200 - ancho) / 2, y0 + 4 + (bh + alto_ic) / 2 - tam, tam, por, 3)
        if d['hayIgual']:
            casilla(c, 252, y0 + 4 + bh / 2 - 18, 70, 36, 18, '#FFFFFF')
            texto_centro(c, 'igual', 287, y0 + 4 + bh / 2 - 5, 'NunitoB', 12.5)


def pdf_series(h, d, edad):
    c = h.c
    filas = d['filas']
    top = h.tope - 6
    alto = min(86, (top - 64) / len(filas))
    L = len(filas[0]['vals'])
    cw = 56 if L <= 6 else 52
    gap = 8 if L <= 6 else 7
    ancho_total = L * cw + (L - 1) * gap
    x0 = (W - ancho_total) / 2 + 14
    for i, f in enumerate(filas):
        y = top - (i + 1) * alto + 10
        c.setFillColor(col(C['verde'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
        c.circle(34, y + 22, 11, stroke=1, fill=1)
        texto_centro(c, str(i + 1), 34, y + 17, 'FredokaB', 13, '#FFFFFF')
        for j, v in enumerate(f['vals']):
            x = x0 + j * (cw + gap)
            if j in f['huecos']:
                casilla(c, x, y, cw, 46, 12, '#FFFFFF', 1.6, TINTA, True)
            else:
                casilla(c, x, y, cw, 46, 12, '#FFF3D6', 1.4)
                texto_centro(c, str(v), x + cw / 2, y + 14, 'FredokaB', 22 if v < 1000 else 18)


def pdf_problemas(h, d, edad):
    c = h.c
    probs = d['problemas']
    top = h.tope - 2
    alto = (top - 54) / len(probs)
    for i, p in enumerate(probs):
        y0 = top - (i + 1) * alto + 4
        bh = alto - 10
        casilla(c, 34, y0, W - 68, bh, 14, '#FFFFFF')
        c.setFillColor(col(C['rosa'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
        c.circle(58, y0 + bh - 22, 14, stroke=1, fill=1)
        texto_centro(c, str(i + 1), 58, y0 + bh - 28, 'FredokaB', 16, '#FFFFFF')
        ancho_txt = W - 68 - 100
        lineas = envuelve(p['texto'], 'NunitoB', 13.5, ancho_txt)
        c.setFont('NunitoB', 13.5); c.setFillColor(col(TINTA))
        for k, l in enumerate(lineas):
            c.drawString(82, y0 + bh - 26 - k * 17, l)
        if edad <= 5:
            tam = min(30, bh - 26 - len(lineas) * 17 - 10)
            tam = max(tam, 18)
            _icono_fila(c, p['fig'], p['a'], 82, y0 + 10, tam, 10, 3)
            if p['op'] == '+':
                xx = 82 + min(p['a'], 10) * (tam + 3) + 4
                texto_centro(c, '+', xx + 8, y0 + 10 + tam / 2 - 8, 'FredokaB', 22)
                _icono_fila(c, p['fig'], p['b'], xx + 22, y0 + 10, tam, 10, 3)
            ox = W - 252
            for k, v in enumerate(p['opciones']):
                cx = ox + 30 + k * 62
                c.setFillColor(col('#FFF3D6')); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.4)
                c.circle(cx, y0 + 28, 22, stroke=1, fill=1)
                texto_centro(c, str(v), cx, y0 + 20, 'FredokaB', 22)
        else:
            c.setFont('Nunito', 9); c.setFillColor(col('#8A93AB'))
            c.drawString(82, y0 + bh - 30 - len(lineas) * 17 + 6, '(Usa este espacio para dibujar o calcular)')
            c.setFont('NunitoB', 11.5); c.setFillColor(col('#4B5878'))
            c.drawString(82, y0 + 12, 'Operación: ______________________')
            c.drawString(330, y0 + 12, 'Respuesta:')
            casilla(c, 400, y0 + 5, 84, 30, 10, '#FFF3D6', 1.4)


def pdf_sopa(h, d, edad):
    c = h.c
    n = d['n']
    cs = 44 if n == 6 else 42
    area = n * cs
    ox = (W - area) / 2
    top = h.tope - 6
    oy = top - area
    casilla(c, ox - 8, oy - 8, area + 16, area + 16, 14, '#FFFFFF', 1.5)
    c.setLineWidth(.6); c.setStrokeColor(col('#B8C0D4'))
    for k in range(1, n):
        c.line(ox + k * cs, oy, ox + k * cs, oy + area); c.line(ox, oy + k * cs, ox + area, oy + k * cs)
    for r in range(n):
        for q in range(n):
            texto_centro(c, d['grid'][r][q], ox + (q + .5) * cs, oy + area - (r + .5) * cs - 8, 'FredokaB', 24)
    # lista
    y = oy - 44
    c.setFont('NunitoX', 13); c.setFillColor(col(TINTA)); c.drawString(ox - 6, y, 'Busca estas ' + ('números:' if d['tipo'] == 'numeros' else 'palabras:'))
    y -= 34
    pal = [p['w'] for p in d['palabras']]
    colw = (area + 12) / 3
    for i, w in enumerate(pal):
        x = ox - 6 + (i % 3) * colw
        yy = y - (i // 3) * 40
        casilla(c, x, yy - 4, 22, 22, 6, '#FFFFFF', 1.4)
        c.setFont('FredokaB', 19); c.setFillColor(col(TINTA)); c.drawString(x + 32, yy, w)


def pdf_pinta(h, d, edad):
    c = h.c
    area = 420
    ox = (W - area) / 2
    oy = h.tope - area - 6
    casilla(c, ox - 4, oy - 4, area + 8, area + 8, 12, '#FFFFFF', 1.5)
    # regiones
    for r in d['regiones']:
        f = dict(r['forma']); f['fill'] = '#FFFFFF'; f['stroke'] = TINTA; f['sw'] = 1.6
        dibujar(c, [f], ox, oy, area, suave=0)
        k = area / 100.0
        # centro de la región
        if f['t'] == 'circle': cx, cy = f['cx'], f['cy']; tam = f['r'] * 2
        elif f['t'] == 'rect': cx, cy = f['x'] + f['w'] / 2, f['y'] + f['h'] / 2; tam = min(f['w'], f['h'])
        else:
            xs = [p[0] for p in f['pts']]; ys = [p[1] for p in f['pts']]
            cx, cy = sum(xs) / len(xs), sum(ys) / len(ys); tam = min(max(xs) - min(xs), max(ys) - min(ys))
            if len(f['pts']) == 3: cy = (cy * 2 + max(ys)) / 3
        txt = r.get('label') or str(r['k'])
        tam_px = max(8, min(26, tam * k * (.55 if not r.get('label') else .38)))
        texto_centro(c, txt, ox + cx * k, oy + area - cy * k - tam_px * .33, 'FredokaB', tam_px)
    # clave de colores
    p = d['paleta']
    y = oy - 70
    c.setFont('NunitoX', 12.5); c.setFillColor(col(TINTA)); c.drawString(ox - 4, y + 44, 'Clave de colores:')
    ancho = area / len(p)
    for i, it in enumerate(p):
        x = ox + i * ancho
        casilla(c, x + 2, y - 6, ancho - 8, 44, 10, SUAVE_HEX(it['c']), 1.4)
        c.setFont('FredokaB', 20); c.setFillColor(col(TINTA)); c.drawString(x + 10, y + 10, str(it['n']))
        c.setFont('NunitoB', 10); c.drawString(x + 30, y + 12, it['c'])


def SUAVE_HEX(nombre):
    h = C[nombre]
    r, g, b = int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)
    t = .45
    return '#%02X%02X%02X' % (int(r + (255 - r) * t), int(g + (255 - g) * t), int(b + (255 - b) * t))


def pdf_figuras(h, d, edad):
    c = h.c
    rondas = d['rondas']
    top = h.tope - 2
    n = len(rondas)
    alto = (top - 54) / n - 8
    sy = (alto - 12) / 62.0
    sx = 3.3
    for i, r in enumerate(rondas):
        y0 = top - (i + 1) * (alto + 8) + 4
        casilla(c, 34, y0, 100 * sx + 12, alto, 14, '#FFFFFF')
        c.setFillColor(col(C['verde'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
        c.circle(58, y0 + alto - 4, 12, stroke=1, fill=1)
        texto_centro(c, str(i + 1), 58, y0 + alto - 9, 'FredokaB', 14, '#FFFFFF')
        for f in r['figuras']:
            s_ = f['s'] * sy * 1.05
            formas = geo(f['g'], relleno=False)
            dibujar(c, formas, 40 + f['x'] * sx - s_ / 2, y0 + 6 + (62 - f['y']) * sy - s_ / 2, s_)
        xt = 34 + 100 * sx + 30
        lin = envuelve(r['texto'], 'NunitoB', 13.5, W - xt - 34)
        c.setFont('NunitoB', 13.5); c.setFillColor(col(TINTA))
        for k, l in enumerate(lin):
            c.drawString(xt, y0 + alto - 30 - k * 17, l)
        yy = y0 + alto - 30 - len(lin) * 17 - 12
        c.setFont('NunitoB', 11.5); c.setFillColor(col('#4B5878'))
        c.drawString(xt, yy, 'Píntalas o enciérralas.')
        c.drawString(xt, yy - 34, '¿Cuántas hay?')
        casilla(c, xt + 74, yy - 44, 48, 30, 9, '#FFF3D6', 1.4)


def _cara(c, f, x, y, w, h):
    """Dibuja una cara de carta de memoria centrada en el rectángulo x,y,w,h."""
    k = f['k']
    if k == 'num':
        texto_centro(c, str(f['v']), x + w / 2, y + h / 2 - 20, 'FredokaB', 58 if f['v'] < 100 else 44)
    elif k == 'op':
        texto_centro(c, f['v'], x + w / 2, y + h / 2 - 11, 'FredokaB', 32)
    elif k == 'txt':
        texto_centro(c, f['v'], x + w / 2, y + h / 2 - 8, 'FredokaB', 21)
    elif k == 'geo':
        t = min(w, h) - 26
        dibujar(c, geo(f['g']), x + (w - t) / 2, y + (h - t) / 2, t)
    elif k == 'objs':
        n = f['n']
        por = 3 if n > 3 else n
        filas = math.ceil(n / por)
        t = min(36, (h - 22) / filas)
        wtot = por * (t + 3) - 3
        for i in range(n):
            r_, q_ = divmod(i, por)
            fx = x + (w - wtot) / 2 + q_ * (t + 3)
            fy = y + h / 2 + (filas * (t + 3) - 3) / 2 - (r_ + 1) * (t + 3) + 3
            dibujar(c, figura(f['fig']), fx, fy, t)


def pdf_memoria(h, d, edad):
    c = h.c
    cartas = []
    for p in d['pares']:
        cartas += [p['a'], p['b']]
    n = len(cartas)
    cols = 3 if n <= 12 else 4
    filas = math.ceil(n / cols)
    cw = (W - 80) / cols
    ch = min(150, (h.tope - 84) / filas)
    ox = 40
    top = h.tope - 4
    for i, f in enumerate(cartas):
        r_, q_ = divmod(i, cols)
        x = ox + q_ * cw; y = top - (r_ + 1) * ch
        c.setDash(4, 3); c.setStrokeColor(col('#8A93AB')); c.setLineWidth(.9)
        c.rect(x, y, cw, ch, stroke=1, fill=0); c.setDash()
        casilla(c, x + 8, y + 8, cw - 16, ch - 16, 14, '#FFFFFF', 1.6)
        _cara(c, f, x + 8, y + 8, cw - 16, ch - 16)
    c.setFont('Nunito', 9); c.setFillColor(col('#6B7592'))
    c.drawString(40, 58, 'Recorta por las líneas punteadas. En la página 2 están los reversos para pegar por detrás.')
    # reverso
    h.c.showPage()
    h.marco(titulo=h.act['nombre'] + ' — reversos', sub='Imprime o pega esta hoja por detrás de la hoja 1')
    c.setFont('NunitoB', 13); c.setFillColor(col(TINTA))
    c.drawString(34, H - 168, 'Reversos de las cartas (ya están en el mismo orden).')
    ch2 = min(150, (H - 190 - 60) / filas)
    top2 = H - 190
    for i in range(n):
        r_, q_ = divmod(i, cols)
        x = ox + (cols - 1 - q_) * cw; y = top2 - (r_ + 1) * ch2
        c.setDash(4, 3); c.setStrokeColor(col('#8A93AB')); c.setLineWidth(.9)
        c.rect(x, y, cw, ch2, stroke=1, fill=0); c.setDash()
        casilla(c, x + 8, y + 8, cw - 16, ch2 - 16, 14, aclara(C['azul'], .7).hexval().replace('0x', '#'), 1.6)
        texto_centro(c, '?', x + cw / 2, y + ch2 / 2 - 22, 'FredokaB', 54, C['azul'])
        for j, g in enumerate(['+', '−', '×', '=']):
            pass


PDFS = dict(puntos=pdf_puntos, cuenta=pdf_cuenta, comparar=pdf_comparar, series=pdf_series, problemas=pdf_problemas,
            sopa=pdf_sopa, pinta=pdf_pinta, figuras=pdf_figuras, memoria=pdf_memoria)


def crear_pdf(ruta, act, edad, datos, var=None):
    h = Hoja(ruta, act, edad, var)
    h.marco(instruccion=act['instr'][edad])
    PDFS[act['id']](h, datos, edad)
    h.guarda()
