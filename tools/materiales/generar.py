"""Genera los datos (catalogo.js) y los PDF de la biblioteca de actividades.
Uso:  python3 tools/materiales/generar.py
Escribe en matematicas/actividad/ : catalogo.js  y  pdf/<actividad>-<edad>.pdf"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from datos import ACTIVIDADES
from pdfs import crear_pdf
import datos2, pdfs2  # noqa: F401  (agregan las actividades de la segunda tanda)
import nucleo
import datos as datos_mod

NJUEGOS = 6

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SALIDA = os.path.join(RAIZ, 'matematicas', 'actividad')


def main(solo=None):
    os.makedirs(os.path.join(SALIDA, 'pdf'), exist_ok=True)
    for f in os.listdir(os.path.join(SALIDA, 'pdf')):
        if f.endswith('.pdf') and solo is None: os.remove(os.path.join(SALIDA, 'pdf', f))
    catalogo = dict(actividades=[], figuras={n: nucleo.figura(n) for n in nucleo.FIGURAS},
                    nombres={n: dict(uno=v['uno'], varios=v['varios'], g=v['g']) for n, v in nucleo.FIGURAS.items()},
                    geo={g: nucleo.geo(g) for g in nucleo.GEO}, geoNombre=nucleo.GEO_NOMBRE, geoLados=nucleo.GEO_LADOS, colores=nucleo.C)
    total = 0
    for act in ACTIVIDADES:
        entrada = dict(id=act['id'], nombre=act['nombre'], tipo=act['tipo'], edades=act['edades'], color=act['color'], icono=act['icono'],
                       tiempo=act['tiempo'], desc=act['desc'], objetivo={str(k): v for k, v in act['objetivo'].items()},
                       instr={str(k): v for k, v in act['instr'].items()}, datos={}, pdf={})
        for edad in act['edades']:
            juegos, vistos, semilla = [], set(), 0
            while len(juegos) < NJUEGOS and semilla < NJUEGOS * 12:
                datos_mod.SEMILLA[0] = semilla
                semilla += 1
                dat = act['gen'](edad)
                clave = json.dumps(dat, sort_keys=True)
                if clave in vistos: continue
                vistos.add(clave); juegos.append(dat)
            datos_mod.SEMILLA[0] = 0
            entrada['datos'][str(edad)] = juegos
            entrada['pdf'][str(edad)] = []
            for v, dat in enumerate(juegos, 1):
                nombre_pdf = f"{act['id']}-{edad}-{v}.pdf"
                entrada['pdf'][str(edad)].append(f"/matematicas/actividad/pdf/{nombre_pdf}")
                if solo is None or solo == act['id']:
                    crear_pdf(os.path.join(SALIDA, 'pdf', nombre_pdf), act, edad, dat, v)
                    total += 1
        catalogo['actividades'].append(entrada)
    with open(os.path.join(SALIDA, 'catalogo.js'), 'w', encoding='utf-8') as f:
        f.write('/* Generado por tools/materiales/generar.py. No editar a mano. */\nwindow.MATERIALES = ')
        json.dump(catalogo, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    print('PDF generados:', total)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else None)
