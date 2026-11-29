"""PDF de la segunda tanda: laberinto, crucigrama, bingo, sudoku y reloj."""
from pdfs import *
import pdfs as _p
import datos2  # noqa: F401  (registra las actividades nuevas)


def _simbolo(c, f, x, y, w, h):
    """Símbolo grande centrado (sudoku): número, figura geométrica o dibujo."""
    k = f['k']
    if k == 'num':
        tam = min(w, h) * .62
        texto_centro(c, str(f['v']), x + w / 2, y + h / 2 - tam * .33, 'FredokaB', tam)
    elif k == 'geo':
        t = min(w, h) - 16
        dibujar(c, geo(f['g']), x + (w - t) / 2, y + (h - t) / 2, t)
    else:
        t = min(w, h) - 12
        dibujar(c, figura(f['fig']), x + (w - t) / 2, y + (h - t) / 2, t)


# ------------------------------------------------------------------ laberinto
def pdf_laberinto(h, d, edad):
    c = h.c
    n = d['n']
    area = min(W - 90, h.tope - 90)
    cs = area / n
    ox = (W - area) / 2
    oy = h.tope - area - 14
    casilla(c, ox - 10, oy - 10, area + 20, area + 20, 16, '#FFFFFF', 1.0, '#B8C0D4')
    # puntos numerados
    for p in d['puntos']:
        cx, cy = ox + (p['c'] + .5) * cs, oy + area - (p['r'] + .5) * cs
        c.setFillColor(col(C['amarillo'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.3)
        c.circle(cx, cy, cs * .32, stroke=1, fill=1)
        texto_centro(c, str(p['v']), cx, cy - cs * .13, 'FredokaB', cs * .36)
    # gato y pez
    ti = cs * .72
    dibujar(c, figura('gato'), ox + (d['inicio'][1] + .5) * cs - ti / 2, oy + area - (d['inicio'][0] + .5) * cs - ti / 2, ti)
    dibujar(c, figura('pez'), ox + (d['fin'][1] + .5) * cs - ti / 2, oy + area - (d['fin'][0] + .5) * cs - ti / 2, ti)
    # paredes
    c.setStrokeColor(col(TINTA)); c.setLineWidth(3.2); c.setLineCap(1)
    for y in range(n):
        for x in range(n):
            m = d['muros'][y][x]
            x0, y1 = ox + x * cs, oy + area - y * cs
            if m[0]: c.line(x0, y1, x0 + cs, y1)
            if m[3]: c.line(x0, y1, x0, y1 - cs)
            if y == n - 1 and m[2]: c.line(x0, y1 - cs, x0 + cs, y1 - cs)
            if x == n - 1 and m[1]: c.line(x0 + cs, y1, x0 + cs, y1 - cs)
    c.setFont('NunitoB', 12.5); c.setFillColor(col(TINTA))
    if d['puntos']:
        txt = 'Pasa por los números en este orden:  ' + ',  '.join(str(p['v']) for p in d['puntos'])
    else:
        txt = 'Dibuja con un lápiz el camino desde el gato hasta el pez.'
    c.drawCentredString(W / 2, oy - 28, txt)


# ------------------------------------------------------------------ crucigrama
def _pista(c, f, x, y, ancho):
    """Dibuja una pista de crucigrama a partir de (x,y) (y = línea base) y devuelve el ancho usado."""
    k = f['k']
    if k == 'objs':
        t = 22
        for i in range(f['n']):
            dibujar(c, figura(f['fig']), x + i * (t + 2), y - 5, t)
        return f['n'] * (t + 2)
    s = str(f['v'])
    c.setFont('FredokaB', 20); c.setFillColor(col(TINTA)); c.drawString(x, y, s)
    return pdfmetrics.stringWidth(s, 'FredokaB', 20)


def pdf_crucigrama(h, d, edad):
    c = h.c
    filas, cols = d['filas'], d['cols']
    cs = min(58, 470 / cols, (h.tope - 255) / filas)
    gw = cols * cs
    ox, top = (W - gw) / 2, h.tope - 6
    numeros = {(p['r'], p['c']): p['n'] for p in d['palabras']}
    for y in range(filas):
        for x in range(cols):
            if not d['celdas'][y][x]: continue
            X, Y = ox + x * cs, top - (y + 1) * cs
            c.setFillColor(col('#FFFFFF')); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.6)
            c.rect(X, Y, cs, cs, stroke=1, fill=1)
            if (y, x) in numeros:
                c.setFont('NunitoX', 8.5); c.setFillColor(col('#4B5878')); c.drawString(X + 3, Y + cs - 10, str(numeros[(y, x)]))
    yy = top - filas * cs - 30
    mitad = (W - 68) / 2
    for j, (tit, dr) in enumerate([('Horizontales (de lado)', 'h'), ('Verticales (hacia abajo)', 'v')]):
        x0 = 34 + j * mitad + (10 if j else 0)
        c.setFont('FredokaB', 15); c.setFillColor(col(C['azul'] if dr == 'h' else C['rojo']))
        c.drawString(x0, yy, tit)
        k = 0
        for p in [q for q in d['palabras'] if q['dir'] == dr]:
            y = yy - 32 - k * 34
            c.setFillColor(col(C['amarillo'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.1)
            c.circle(x0 + 11, y + 6, 11, stroke=1, fill=1)
            texto_centro(c, str(p['n']), x0 + 11, y + 1, 'FredokaB', 12.5)
            _pista(c, p['pista'], x0 + 32, y, mitad - 50)
            k += 1
    if d['banco']:
        yb = 78
        casilla(c, 34, yb - 14, W - 68, 40, 12, '#FFF8E6', 1.2)
        c.setFont('NunitoX', 10.5); c.setFillColor(col('#4B5878')); c.drawString(46, yb + 7 - 3, 'Banco de palabras:')
        c.setFont('FredokaB', 15); c.setFillColor(col(TINTA))
        c.drawString(160, yb + 4 - 3, '     '.join(d['banco']))


# ------------------------------------------------------------------ bingo
def pdf_bingo(h, d, edad):
    c = h.c
    filas, cols = d['filas'], d['cols']
    cw = min(190, (W - 90) / cols, (h.tope - 90) / filas)
    gw, gh = cols * cw, filas * cw
    ox, top = (W - gw) / 2, h.tope - 8
    for i, f in enumerate(d['celdas']):
        r_, q_ = divmod(i, cols)
        x, y = ox + q_ * cw, top - (r_ + 1) * cw
        casilla(c, x + 3, y + 3, cw - 6, cw - 6, 16, '#FFFFFF', 2.0)
        _p._cara(c, f, x + 3, y + 3, cw - 6, cw - 6)
    c.setFont('NunitoB', 12); c.setFillColor(col(TINTA))
    c.drawCentredString(W / 2, top - gh - 28, 'Cuando salga una tarjeta, marca su respuesta con una ficha, una semilla o un color.')
    c.setFont('Nunito', 10.5); c.setFillColor(col('#4B5878'))
    c.drawCentredString(W / 2, top - gh - 46, '¡Gana quien llene todo su cartón!  Las tarjetas para sacar están en la página 2.')
    # página 2: tarjetas
    h.nueva(titulo=h.act['nombre'] + ' — tarjetas', sub='Recorta las tarjetas, mézclalas y ve sacándolas de una en una')
    n = len(d['llamadas'])
    cols2 = 3
    filas2 = math.ceil(n / cols2)
    cw2 = (W - 80) / cols2
    ch2 = min(150, (H - 170 - 60) / filas2)
    top2 = H - 164
    for i, ll in enumerate(d['llamadas']):
        r_, q_ = divmod(i, cols2)
        x, y = 40 + q_ * cw2, top2 - (r_ + 1) * ch2
        c.setDash(4, 3); c.setStrokeColor(col('#8A93AB')); c.setLineWidth(.9)
        c.rect(x, y, cw2, ch2, stroke=1, fill=0); c.setDash()
        casilla(c, x + 8, y + 8, cw2 - 16, ch2 - 16, 14, '#FFF3D6', 1.6)
        _p._cara(c, ll['pista'], x + 8, y + 8, cw2 - 16, ch2 - 16)


# ------------------------------------------------------------------ sudoku
def pdf_sudoku(h, d, edad):
    c = h.c
    n, bh, bw = d['n'], d['bh'], d['bw']
    cs = min(86, (W - 110) / n, (h.tope - 170) / n)
    gw = n * cs
    ox, top = (W - gw) / 2, h.tope - 10
    for y in range(n):
        for x in range(n):
            X, Y = ox + x * cs, top - (y + 1) * cs
            dado = d['dado'][y][x]
            c.setFillColor(col('#FFF3D6' if dado >= 0 else '#FFFFFF')); c.setStrokeColor(col('#8A93AB')); c.setLineWidth(1)
            c.rect(X, Y, cs, cs, stroke=1, fill=1)
            if dado >= 0: _simbolo(c, d['simbolos'][dado], X, Y, cs, cs)
    # cuadros
    c.setStrokeColor(col(TINTA)); c.setLineWidth(3.2); c.setLineCap(1); c.setLineJoin(1)
    if bh > 1 or bw > 1:
        for i in range(0, n + 1, bh):
            c.line(ox, top - i * cs, ox + gw, top - i * cs)
        for j in range(0, n + 1, bw):
            c.line(ox + j * cs, top, ox + j * cs, top - gw)
    c.rect(ox, top - gw, gw, gw, stroke=1, fill=0)
    # paleta
    yp = top - gw - 36
    c.setFont('NunitoB', 12.5); c.setFillColor(col(TINTA))
    c.drawCentredString(W / 2, yp, 'Usa estas figuras:' if edad <= 5 else 'Usa estos números:')
    ps = min(58, (W - 80) / n - 8)
    ax = (W - (n * (ps + 10) - 10)) / 2
    for i, f in enumerate(d['simbolos']):
        casilla(c, ax + i * (ps + 10), yp - ps - 14, ps, ps, 12, '#FFFFFF', 1.5)
        _simbolo(c, f, ax + i * (ps + 10), yp - ps - 14, ps, ps)
    c.setFont('Nunito', 10); c.setFillColor(col('#4B5878'))
    if edad <= 5:
        c.drawCentredString(W / 2, yp - ps - 34, 'Dibuja cada figura en su cuadro, o recórtala y pégala.')


# ------------------------------------------------------------------ reloj
def pdf_reloj(h, d, edad):
    c = h.c
    items = d['items']
    top = h.tope - 4
    alto = min(118, (top - 84) / len(items))
    cr = min(100, alto - 10)
    for i, it in enumerate(items):
        y0 = top - (i + 1) * alto
        casilla(c, 34, y0 + 3, W - 68, alto - 8, 16, '#FFFFFF', 1.3)
        c.setFillColor(col(C['rosa'])); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
        c.circle(58, y0 + alto / 2 - 1, 13, stroke=1, fill=1)
        texto_centro(c, str(i + 1), 58, y0 + alto / 2 - 7, 'FredokaB', 16, '#FFFFFF')
        dibujar(c, it['formas'], 84, y0 + (alto - cr) / 2 - 1, cr)
        ox = 84 + cr + 30
        bw = (W - 34 - 16 - ox) / 3 - 10
        for j, o in enumerate(it['opciones']):
            x = ox + j * (bw + 10)
            casilla(c, x, y0 + alto / 2 - 24, bw, 46, 14, '#FFF3D6', 1.5)
            c.setFillColor(col('#FFFFFF')); c.setStrokeColor(col(TINTA)); c.setLineWidth(1.2)
            c.circle(x + 18, y0 + alto / 2 - 1, 8.5, stroke=1, fill=1)
            texto_centro(c, o, x + bw / 2 + 12, y0 + alto / 2 - 8, 'FredokaB', 23)
    if edad <= 6:
        c.setFont('Nunito', 9.5); c.setFillColor(col('#4B5878'))
        c.drawString(40, 58, 'La manecilla corta y azul señala la hora. La larga y roja señala los minutos.')


_p.PDFS.update(laberinto=pdf_laberinto, crucigrama=pdf_crucigrama, bingo=pdf_bingo, sudoku=pdf_sudoku, reloj=pdf_reloj)
