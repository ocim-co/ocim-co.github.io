/* Estadísticas y fichas por sector. Datos: datos/sectores_fichas.json (calculado con los microdatos de la EDIT). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n1 = (v) => v.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const n0 = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const pct = (v) => n1(v) + ' %';
  const ENC = {
    Manufactura: { resto: 'el resto de la manufactura', corto: 'Resto de la manufactura', anios: '2019-2020', op: 'EDIT X' },
    'Servicios y comercio': { resto: 'el resto de servicios y comercio', corto: 'Resto de servicios y comercio', anios: '2020-2021', op: 'EDITS VIII' }
  };
  const COL = { DUI: 'var(--dui)', STI: 'var(--sti)', 'Mixto STI+DUI': 'var(--mix)', 'Solo adquisición de tecnología': 'var(--adq)', 'No determinable': 'var(--se-nd)' };
  const NOM = { DUI: 'DUI (práctica)', STI: 'STI (investigación)', 'Mixto STI+DUI': 'Mixto', 'Solo adquisición de tecnología': 'Solo adquisición de tecnología', 'No determinable': 'No determinable' };
  const PREF = { obstaculos: 'Obstáculo de importancia alta: ', ideas: 'Ideas de: ', cooperacion: 'Cooperación con: ', apoyo: 'Relación de apoyo con: ', actividades: 'Inversión en: ', resultados: 'Innovación en: ', modos: 'Modo ', calidad: '', innovacion: '' };
  const MEDIDAS = [
    ['innovadora', 'Empresas que innovaron', 'Porcentaje de MiPymes que innovó en bienes, servicios o procesos.'],
    ['acti', 'Empresas con alguna ACTI', 'Porcentaje de MiPymes con al menos una actividad de ciencia, tecnología e innovación.'],
    ['producto', 'Innovación en bienes o servicios', 'Porcentaje de MiPymes con bienes o servicios nuevos o mejorados.'],
    ['DUI', 'Modo DUI', 'Porcentaje de MiPymes en modo DUI. No incluye los sectores en los que el modo no se puede determinar.'],
    ['Mixto STI+DUI', 'Modo mixto', 'Porcentaje de MiPymes en modo mixto STI+DUI. No incluye los sectores en los que el modo no se puede determinar.'],
    ['VI6R1C1', 'Certificación de calidad de procesos', 'Porcentaje de MiPymes con certificación de calidad de procesos.']
  ];
  let D;
  const ind = (s, k) => s.ind.find((x) => x.k === k);
  const blo = (s, b) => s.ind.filter((x) => x.b === b);
  const marca = (x) => (x.d ? (x.v > x.r ? '<i class="se-dif" title="Mayor que el resto">▲</i>' : '<i class="se-dif" title="Menor que el resto">▼</i>') : '');

  function barras(filas, max, color) {
    const m = max || Math.max(10, ...filas.map((x) => Math.max(x.v, x.r || 0)));
    return '<div class="se-bars">' + filas.map((x) => '<div class="se-fila" title="' + esc((x.nom || x.i) + ': ' + pct(x.v) + (x.r != null ? ' · resto: ' + pct(x.r) : '') + ' · base: ' + n0(x.n) + ' empresas') + '"><span class="se-lab">' + esc(x.nom || x.i) + '</span><span class="se-pista"><b style="width:' + (100 * x.v / m) + '%;background:' + (x.c || color) + '"></b>' +
      (x.r != null ? '<em style="left:' + (100 * x.r / m) + '%"></em>' : '') + '</span><span class="se-val">' + pct(x.v) + marca(x) + '</span></div>').join('') + '</div>';
  }
  const orden = (l) => l.filter((x) => x.v != null).sort((a, b) => b.v - a.v);
  const vacio = (t) => '<p class="se-vacio">' + t + '</p>';
  function caja(t, que, cuerpo) { return '<article class="se-caja"><h3>' + t + '</h3><p>' + que + '</p>' + cuerpo + '</article>'; }
  const baseCorta = (n) => vacio('No se publica: solo ' + n + ' empresas del sector responden esta pregunta (mínimo 30).');

  function lectura(s) {
    const e = ENC[s.encuesta], a = ind(s, 'innovadora'), L = [];
    L.push('Según la ' + e.op + ', el <b>' + pct(a.v) + '</b> de las MiPymes del sector innovó en ' + e.anios + ', frente al ' + pct(a.r) + ' en ' + e.resto + (a.d ? '.' : '; la diferencia no es estadísticamente distinguible.'));
    if (s.esperada != null) {
      const rel = a.lo > s.esperada ? 'mayor que' : a.hi < s.esperada ? 'menor que' : 'similar a';
      L.push('El valor es <b>' + rel + '</b> lo esperado por el tamaño de sus empresas (' + pct(s.esperada) + ').');
    }
    if (s.inv_ok) {
      const m = orden(blo(s, 'modos').filter((x) => NOM[x.k] && x.k !== 'No determinable' && x.k !== 'Solo adquisición de tecnología'));
      if (m[0] && m[0].v > 0) {
        if (m[1] && m[0].v === m[1].v) L.push('Los modos ' + m[0].i + ' y ' + m[1].i + ' tienen la misma frecuencia (' + pct(m[0].v) + ').');
        else L.push('Entre los modos de innovación, el más frecuente es <b>' + (m[0].k === 'Mixto STI+DUI' ? 'el mixto' : m[0].k) + '</b> (' + pct(m[0].v) + ' de las MiPymes).');
      }
    }
    const o = orden(blo(s, 'obstaculos'));
    if (o[0]) L.push('El obstáculo calificado como alto con más frecuencia es «<b>' + o[0].i + '</b>» (' + pct(o[0].v) + ').');
    return L.join(' ');
  }

  function distingue(s) {
    const l = s.ind.filter((x) => x.d && x.b !== 'innovacion' && x.k !== 'novedad').sort((a, b) => Math.abs(b.v - b.r) - Math.abs(a.v - a.r));
    const may = l.filter((x) => x.v > x.r).slice(0, 3), men = l.filter((x) => x.v < x.r).slice(0, 3);
    if (!l.length) return '<p>En los indicadores comparados no se observan diferencias estadísticamente distinguibles frente a ' + ENC[s.encuesta].resto + '.</p>';
    const f = (x) => '<li>' + esc(PREF[x.b] + (x.b === 'modos' ? NOM[x.k] : x.i)) + ' <b>' + pct(x.v) + '</b> <span>frente a ' + pct(x.r) + '</span></li>';
    return '<div class="se-dist">' + (may.length ? '<div><h4>▲ Con mayor frecuencia</h4><ul>' + may.map(f).join('') + '</ul></div>' : '') + (men.length ? '<div><h4>▼ Con menor frecuencia</h4><ul>' + men.map(f).join('') + '</ul></div>' : '') + '</div>';
  }

  function ficha(s) {
    const e = ENC[s.encuesta];
    const kpi = [['innovadora', 'innovaron'], ['acti', 'realizaron alguna actividad de CTeI'], ['producto', 'innovaron en bienes o servicios'], ['VI6R1C1', 'tienen certificación de calidad de procesos']]
      .map(([k, t]) => { const x = ind(s, k); return '<div><b>' + pct(x.v) + '</b><span>' + t + '</span><small>Resto: ' + pct(x.r) + ' ' + marca(x) + '</small></div>'; }).join('');
    // tamaño
    let tam;
    if (!s.tamano_ok) tam = vacio('No se publica: el ' + pct(s.ing_prom) + ' de las MiPymes del sector comparte exactamente la misma cifra de ingresos con otras, y el tamaño individual no es confiable.');
    else {
      const f = Object.entries(s.por_tamano).map(([k, x]) => ({ i: k, nom: k + ' (' + n0(x.n) + ')', v: x.v, r: x.ref, n: x.n }));
      tam = (f.length ? barras(f, null, 'var(--se-neutro)') : vacio('Ningún tamaño alcanza las 30 empresas.')) + '<p class="se-nota">Composición: ' + Object.entries(s.tamano).map(([k, v]) => k.toLowerCase() + ' ' + pct(v)).join(' · ') + '</p>';
    }
    // modos
    let mod;
    if (!s.inv_ok) mod = vacio('No se publica: el ' + pct(s.inv_prom) + ' de las MiPymes del sector comparte exactamente la misma inversión con otras, y no es posible saber en qué invirtió cada una.');
    else {
      const m = blo(s, 'modos').filter((x) => NOM[x.k] && (x.k !== 'No determinable' || x.v > 0)).map((x) => Object.assign({}, x, { nom: NOM[x.k], c: COL[x.k], r: x.k === 'No determinable' ? null : x.r }));
      mod = barras(m) + '<p class="se-nota">Sin ACTI identificable: ' + pct(ind(s, 'Sin ACTI identificable').v) + '</p>';
    }
    const act = s.inv_ok ? barras(orden(blo(s, 'actividades')).slice(0, 5), null, 'var(--se-neutro)') : vacio('No se publica por la misma razón que los modos de innovación.');
    const lista = (b, n, c) => { const l = blo(s, b); const o = orden(l); return o.length ? barras(o.slice(0, n), null, c) : baseCorta(l[0].n); };
    const bObs = blo(s, 'obstaculos')[0].n, bCap = blo(s, 'ideas')[0].n;
    const minimo = s.inv_ok && s.inv_prom > 0 ? ' Valores mínimos: ' + pct(s.inv_prom) + ' de las empresas comparte cifras de inversión.' : '';
    return '<div class="se-ficha">' +
      '<header class="se-fcab"><div><span class="se-fk">Ficha sectorial · CIIU ' + s.ciiu + '</span><h2>' + esc(s.sector) + '</h2><p>' + n0(s.n) + ' MiPymes · ' + e.op + ' del DANE, ' + e.anios + (s.nivel === 'Sin clasificar' ? '' : ' · Intensidad de I+D ' + s.nivel.toLowerCase() + ' (OCDE)') + '</p></div><div class="se-flogo">' + window.OCIM_LOGO() + '<span>Observatorio Colombiano de<b>Innovación en MiPymes</b></span></div></header>' +
      '<div class="se-acc"><a class="btn btn-osc btn-peq" href="pdf/ficha-' + s.ciiu + '.pdf" download>Descargar PDF</a><button class="btn btn-sec btn-peq" type="button" data-imprimir>Imprimir</button><a class="se-volver" href="#panorama">Comparar con otros sectores</a></div>' +
      '<div class="se-kpi">' + kpi + '</div>' +
      '<p class="se-lec">' + lectura(s) + '</p>' +
      '<div class="leyenda se-ley"><span><i class="l-sec"></i>Sector</span><span><i class="l-ref"></i>' + e.corto + '</span><span>▲▼ Diferencia estadísticamente distinguible</span></div>' +
      '<div class="se-rej">' +
      caja('Innovación por tamaño', 'Porcentaje que innovó. Entre paréntesis, empresas.', tam) +
      caja('Modos de innovación', 'Porcentaje de MiPymes.' + minimo, mod) +
      caja('En qué innovaron', 'Porcentaje de MiPymes.', barras(orden(blo(s, 'resultados').filter((x) => x.k !== 'novedad')).slice(0, 5), null, 'var(--se-neutro)')) +
      caja('En qué invirtieron', 'Porcentaje de MiPymes. Cinco actividades principales.', act) +
      caja('Obstáculos de importancia alta', 'Base: ' + n0(bObs) + ' empresas que innovaron o lo intentaron.', lista('obstaculos', 5, 'var(--se-neutro)')) +
      caja('Fuentes de ideas', 'Base: ' + n0(bCap) + ' empresas con innovación o ACTI.', lista('ideas', 5, 'var(--se-neutro)')) +
      caja('Con quién cooperan', 'Base: ' + n0(bCap) + ' empresas con innovación o ACTI.', lista('cooperacion', 4, 'var(--se-neutro)')) +
      caja('Entidades con las que se relacionan', 'Base: ' + n0(bCap) + '. Relación de apoyo para sus ACTI.', lista('apoyo', 4, 'var(--se-neutro)')) +
      '</div>' +
      '<section class="se-que-dist"><h3>En qué se distingue el sector</h3>' + distingue(s) + '</section>' +
      '<footer class="se-fpie">Fuente: ' + e.op + ' del DANE (' + e.anios + '), cálculos del Observatorio Colombiano de Innovación en MiPymes, Universidad de la Costa, CREATIO. Tamaño por ingresos (Decreto 957 de 2019). La encuesta es un censo de su directorio, sin factores de expansión: describe a la MiPyme formal y establecida, no a los micronegocios. No se publican valores con menos de 30 empresas. Las diferencias son asociaciones, no efectos causales. ocim-co.github.io/sectores · CC BY 4.0</footer></div>';
  }

  function panorama() {
    const k = $('se-medida').value, M = MEDIDAS.find((m) => m[0] === k);
    $('se-que').textContent = M[2] + ' Elija una fila para abrir la ficha.';
    $('se-ley').innerHTML = '<span><i class="l-pto"></i>Valor del sector</span><span><i class="l-ic"></i>Intervalo del 95 %</span><span><i class="l-ref"></i>Total de la encuesta</span>';
    const todo = D.sectores.map((s) => ({ s, x: ind(s, k) })).filter((o) => o.x && o.x.v != null);
    const max = Math.ceil(Math.max(...todo.map((o) => o.x.hi)) / 10) * 10;
    $('se-graficos').innerHTML = Object.keys(ENC).map((enc) => {
      const l = todo.filter((o) => o.s.encuesta === enc).sort((a, b) => b.x.v - a.x.v);
      const tot = l[0].x.t;
      return '<div class="se-pg"><h3>' + enc + ' <small>' + ENC[enc].op + ', ' + ENC[enc].anios + ' · total ' + pct(tot) + '</small></h3>' + l.map(({ s, x }) =>
        '<a class="se-pf" href="#ficha-' + s.ciiu + '" title="' + esc(s.sector + ': ' + pct(x.v) + ' (intervalo ' + n1(x.lo) + ' a ' + n1(x.hi) + ' %) · ' + n0(s.n) + ' MiPymes') + '"><span class="se-lab">' + esc(s.sector) + '</span><span class="se-pista"><em style="left:' + (100 * tot / max) + '%"></em><u style="left:' + (100 * x.lo / max) + '%;width:' + (100 * (x.hi - x.lo) / max) + '%"></u><i style="left:' + (100 * x.v / max) + '%"></i></span><span class="se-val">' + pct(x.v) + '</span></a>').join('') +
        '<div class="se-eje"><span></span><span><small>0 %</small><small>' + max / 2 + ' %</small><small>' + max + ' %</small></span><span></span></div></div>';
    }).join('');
  }

  function lecturaGeneral() {
    const L = [];
    Object.keys(ENC).forEach((enc) => {
      const l = D.sectores.filter((s) => s.encuesta === enc).map((s) => ({ s, x: ind(s, 'innovadora') })).sort((a, b) => b.x.v - a.x.v), z = l[l.length - 1], p = D.panorama[enc].por_tamano;
      L.push('<b>' + enc + ':</b> el porcentaje de MiPymes que innovó va de ' + pct(z.x.v) + ' (' + z.s.sector + ') a ' + pct(l[0].x.v) + ' (' + l[0].s.sector + '). Por tamaño, pasa de ' + pct(p.Micro) + ' en las micro a ' + pct(p.Mediana) + ' en las medianas.');
      const c = l.filter((o) => o.s.esperada != null), may = c.filter((o) => o.x.lo > o.s.esperada).map((o) => o.s.sector), men = c.filter((o) => o.x.hi < o.s.esperada).map((o) => o.s.sector);
      L.push('Al tener en cuenta el tamaño de las empresas, en ' + enc.toLowerCase() + ' innovan más de lo esperado: ' + may.join(', ') + '. Innovan menos de lo esperado: ' + men.join(', ') + '.');
    });
    const v = (enc, k) => D.panorama[enc][k].toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), S = 'Servicios y comercio';
    L.push('Fuerza de la asociación con la innovación (V de Cramér, de 0 a 1): en manufactura, ' + v('Manufactura', 'v_tamano') + ' para el tamaño y ' + v('Manufactura', 'v_sector') + ' para el sector; en servicios y comercio, ' + v(S, 'v_tamano') + ' para el tamaño y ' + v(S, 'v_sector') + ' para el sector.');
    const no = D.sectores.filter((s) => !s.tamano_ok).map((s) => s.sector);
    L.push('El análisis por tamaño no incluye ' + no.slice(0, -1).join(', ') + ' ni ' + no[no.length - 1] + ', porque muchas de sus empresas comparten la misma cifra de ingresos en los microdatos.');
    $('se-lectura').innerHTML = L.map((t) => '<li>' + t + '</li>').join('');
    $('se-pruebas').textContent = n0(D.pruebas) + ' comparaciones, ' + D.distintas + ' distinguibles al 5 %';
  }

  function ruta(ini) {
    const m = location.hash.match(/^#ficha-(\d\d)$/), s = m && D.sectores.find((x) => x.ciiu === m[1]), h = $('ficha');
    h.hidden = !s; $('se-sector').value = s ? s.ciiu : '';
    if (s) {
      h.innerHTML = ficha(s); document.title = s.sector + ' · Ficha sectorial · OCIM';
      h.querySelector('[data-imprimir]').addEventListener('click', () => window.print());
      h.scrollIntoView({ block: 'start' });
    } else if (!ini && location.hash === '#panorama') $('panorama').scrollIntoView();
  }

  fetch('../datos/sectores_fichas.json?v=20261222s').then((r) => r.json()).then((j) => {
    D = j;
    $('se-sector').innerHTML += Object.keys(ENC).map((e) => '<optgroup label="' + e + '">' + D.sectores.filter((s) => s.encuesta === e).sort((a, b) => a.sector.localeCompare(b.sector, 'es')).map((s) => '<option value="' + s.ciiu + '">' + esc(s.sector) + '</option>').join('') + '</optgroup>').join('');
    $('se-medida').innerHTML = MEDIDAS.map((m) => '<option value="' + esc(m[0]) + '">' + m[1] + '</option>').join('');
    $('se-sector').addEventListener('change', (e) => { location.hash = e.target.value ? 'ficha-' + e.target.value : 'panorama'; });
    $('se-medida').addEventListener('change', panorama);
    window.addEventListener('hashchange', () => ruta(false));
    panorama(); lecturaGeneral(); ruta(true);
    document.documentElement.setAttribute('data-listo', '1');
  }).catch(() => { $('se-que').textContent = 'No fue posible cargar los datos. Recargue la página.'; });
})();
