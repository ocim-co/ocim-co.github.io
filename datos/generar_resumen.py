"""Genera datos/resumen.json (cifras de la portada) a partir de los CSV del observatorio."""
import csv, json, os
D = os.path.dirname(os.path.abspath(__file__))
rows = [r for r in csv.DictReader(open(os.path.join(D, 'indicadores_edit.csv'), encoding='utf-8')) if r['encuesta'] == 'Total' and r['nivel'] == 'Todos']
def g(tam, sec):
    return [{'i': r['indicador'], 'g': r['grupo'], 'v': float(r['valor']) if r['valor'] else None, 'n': int(float(r['base_n'])) if r['base_n'] else None} for r in rows if r['tamano'] == tam and r['seccion'] == sec]
out = {'resumen': g('MiPymes', 'resumen'), 'modo': {t: g(t, 'modo') for t in ['Micro', 'Pequeña', 'Mediana', 'MiPymes', 'Grande']},
       'alineacion': g('MiPymes', 'pol_alineacion'), 'actividades': g('MiPymes', 'empresas_actividad'), 'ideas': g('MiPymes', 'ideas'),
       'resultados': g('MiPymes', 'resultados'), 'obstaculos': g('MiPymes', 'obstaculos'),
       'imim': [r for r in csv.DictReader(open(os.path.join(D, 'indice_imim.csv'), encoding='utf-8')) if r['encuesta'] == 'Total' and r['nivel'] == 'Todos'],
       'conv': [{k: r[k] for k in ['instrumento', 'entidad', 'alineacion_dui_0_100', 'requisitos_sti_0_3', 'accesibilidad_mipyme_0_3']} for r in csv.DictReader(open(os.path.join(D, 'calificacion_convocatorias.csv'), encoding='utf-8'))]}
json.dump(out, open(os.path.join(D, 'resumen.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('resumen.json actualizado')
