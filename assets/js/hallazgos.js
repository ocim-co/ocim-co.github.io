/* Hallazgos clave de la portada: cifra, mini gráfico, leyenda y lectura. */
(function () {
  const loc = d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['$', ''] });
  const f1 = loc.format(',.1f'); const pct = (v) => f1(v) + ' %';
  const C = { dui: '#F28C28', sti: '#2E86DE', mix: '#27AE60', adq: '#7C8AA0', tinta: '#16263D', gris: '#C9CFC4' };
  const host = document.getElementById('hallazgos-clave'); if (!host) return;
  const raiz = document.documentElement.getAttribute('data-raiz') || '';

  /* ---------- mini gráficos ---------- */
  function barras(el, items, o) {
    o = o || {}; const W = 320, fila = 30, lab = o.lab || 150, H = items.length * fila + 4;
    const max = o.max || d3.max(items, (d) => d.v) * 1.08 || 1;
    const x = d3.scaleLinear().domain([0, max]).range([0, W - lab - 52]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img')
      .attr('aria-label', items.map((d) => d.n + ' ' + pct(d.v)).join('; '));
    const g = svg.selectAll('g').data(items).join('g').attr('transform', (d, i) => 'translate(0,' + (i * fila + 2) + ')');
    g.append('text').attr('x', lab - 8).attr('y', 17).attr('text-anchor', 'end').attr('class', 'mh-lab').text((d) => d.n);
    g.append('rect').attr('x', lab).attr('y', 4).attr('height', 18).attr('rx', 4).attr('fill', '#EEF0EB').attr('width', W - lab - 52);
    g.append('rect').attr('x', lab).attr('y', 4).attr('height', 18).attr('rx', 4).attr('fill', (d) => d.c || C.tinta).attr('width', 0)
      .transition().duration(700).delay((d, i) => i * 70).attr('width', (d) => Math.max(2, x(d.v)));
    g.append('text').attr('x', (d) => lab + Math.max(2, x(d.v)) + 6).attr('y', 18).attr('class', 'mh-val').text((d) => o.fmt ? o.fmt(d.v) : pct(d.v));
  }
  function pesas(el, filas) { // dumbbell: participación entre las que innovan vs entre las que reciben apoyo
    const W = 320, lab = 60, fila = 44, H = filas.length * fila + 36;
    const x = d3.scaleLinear().domain([0, 75]).range([lab, W - 16]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img')
      .attr('aria-label', filas.map((d) => d.n + ': ' + pct(d.a) + ' de las que innovan y ' + pct(d.b) + ' de las que reciben apoyo').join('; '));
    filas.forEach((d, i) => {
      const y = i * fila + 30;
      svg.append('text').attr('x', lab - 10).attr('y', y + 4).attr('text-anchor', 'end').attr('class', 'mh-lab').text(d.n);
      svg.append('line').attr('x1', x(d.a)).attr('x2', x(d.b)).attr('y1', y).attr('y2', y).attr('stroke', d.c).attr('stroke-width', 3).attr('opacity', .4);
      svg.append('circle').attr('cx', x(d.a)).attr('cy', y).attr('r', 7).attr('fill', '#fff').attr('stroke', d.c).attr('stroke-width', 3);
      svg.append('circle').attr('cx', x(d.b)).attr('cy', y).attr('r', 7).attr('fill', d.c);
      const cerca = Math.abs(x(d.a) - x(d.b)) < 30, izq = d.a < d.b;
      svg.append('text').attr('x', x(d.a) + (cerca ? (izq ? -10 : 10) : 0)).attr('y', y - 12).attr('text-anchor', cerca ? (izq ? 'end' : 'start') : 'middle').attr('class', 'mh-val').text(f1(d.a));
      svg.append('text').attr('x', x(d.b) + (cerca ? (izq ? 10 : -10) : 0)).attr('y', y - 12).attr('text-anchor', cerca ? (izq ? 'start' : 'end') : 'middle').attr('class', 'mh-val').text(f1(d.b));
    });
    svg.append('text').attr('x', lab).attr('y', H - 4).attr('class', 'mh-ley').text('○ % de las que innovan   ● % de las que reciben apoyo');
  }
  function escalera(el, pasos) { // columnas por tamaño
    const W = 320, H = 150, b = 26, x = d3.scaleBand().domain(pasos.map((d) => d.n)).range([6, W - 6]).padding(.28);
    const y = d3.scaleLinear().domain([0, 100]).range([H - b, 14]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img').attr('aria-label', pasos.map((d) => d.n + ' ' + pct(d.v)).join('; '));
    const g = svg.selectAll('g').data(pasos).join('g');
    g.append('rect').attr('x', (d) => x(d.n)).attr('width', x.bandwidth()).attr('rx', 5).attr('fill', (d) => d.c).attr('y', H - b).attr('height', 0)
      .transition().duration(700).delay((d, i) => i * 90).attr('y', (d) => y(d.v)).attr('height', (d) => H - b - y(d.v));
    g.append('text').attr('x', (d) => x(d.n) + x.bandwidth() / 2).attr('y', (d) => y(d.v) - 5).attr('text-anchor', 'middle').attr('class', 'mh-val').text((d) => f1(d.v));
    g.append('text').attr('x', (d) => x(d.n) + x.bandwidth() / 2).attr('y', H - 8).attr('text-anchor', 'middle').attr('class', 'mh-lab').text((d) => d.n);
  }

  function paises(el, ES) {
    const d = ES.filter((r) => !/promedio/.test(r.pais)).map((r) => ({ n: r.pais + (r.pais === 'Colombia' ? ' ' + r.anio : ''), v: +r.producto_pequenas, col: r.pais === 'Colombia' })).sort((a, b) => b.v - a.v);
    const lac = +ES.find((r) => /^América Latina/.test(r.pais)).producto_pequenas;
    const W = 980, H = 250, b = 74, x = d3.scaleBand().domain(d.map((r) => r.n)).range([90, W - 10]).padding(.22), y = d3.scaleLinear().domain([0, 100]).range([H - b, 16]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img').attr('aria-label', d.map((r) => r.n + ' ' + pct(r.v)).join('; '));
    svg.append('line').attr('x1', 90).attr('x2', W - 10).attr('y1', y(lac)).attr('y2', y(lac)).attr('stroke', '#16263D').attr('stroke-dasharray', '4 4');
    svg.append('text').attr('x', W - 10).attr('y', y(lac) - 6).attr('text-anchor', 'end').attr('class', 'mh-ley').text('Promedio de América Latina y el Caribe: ' + pct(lac));
    const g = svg.selectAll('g.p').data(d).join('g').attr('class', 'p');
    g.append('rect').attr('x', (r) => x(r.n)).attr('width', x.bandwidth()).attr('rx', 4).attr('fill', (r) => r.col ? '#27AE60' : '#C9D3E1').attr('y', H - b).attr('height', 0)
      .transition().duration(800).delay((r, i) => i * 40).attr('y', (r) => y(r.v)).attr('height', (r) => H - b - y(r.v));
    g.append('text').attr('x', (r) => x(r.n) + x.bandwidth() / 2).attr('y', (r) => y(r.v) - 5).attr('text-anchor', 'middle').attr('class', 'mh-val').text((r) => f1(r.v));
    g.append('text').attr('transform', (r) => 'translate(' + (x(r.n) + x.bandwidth() / 2 + 4) + ',' + (H - b + 12) + ') rotate(-40)').attr('text-anchor', 'end').attr('class', 'mh-lab').style('font-weight', (r) => r.col ? 800 : 400).text((r) => r.n);
  }

  /* ---------- datos y hallazgos ---------- */
  Promise.all([d3.json(raiz + 'datos/resumen.json'), d3.csv(raiz + 'datos/latam_enterprise_surveys.csv'), d3.csv(raiz + 'datos/latam_gii_2026.csv')]).then(([R, ES, GII]) => {
    const v = (arr, i, g) => { const r = (arr || []).find((x) => x.i === i && (g == null || x.g === g)); return r ? r.v : null; };
    const modo = (t, m) => v(R.modo[t], m);
    const ali = (i, g) => v(R.alineacion, i, g);
    const conv = R.conv.map((c) => +c.alineacion_dui_0_100); const convProm = d3.mean(conv);
    const col23 = ES.find((r) => r.pais === 'Colombia' && r.anio === '2023'), col17 = ES.find((r) => r.pais === 'Colombia' && r.anio === '2017');
    const lac = ES.find((r) => /^América Latina/.test(r.pais));
    const gcol = GII.find((r) => r.pais === 'Colombia');

    const H = [
      { id: 'sin-acti', ley: [['MiPymes', C.adq], ['Grandes (referencia)', C.tinta]],  ico: 'cuantas', ib: 'ib-tinta', cifra: pct(modo('MiPymes', 'Sin ACTI identificable')), titulo: 'Cerca de ocho de cada diez MiPymes no reportaron actividades de CTeI',
        txt: 'En las grandes empresas la proporción es cercana a la mitad. Ampliar la base de empresas con actividades de CTeI aparece como un primer frente de trabajo.',
        g: (el) => barras(el, [{ n: 'MiPymes', v: modo('MiPymes', 'Sin ACTI identificable'), c: C.adq }, { n: 'Grandes', v: modo('Grande', 'Sin ACTI identificable'), c: C.tinta }], { max: 100, lab: 80 }) },
      { id: 'dui', ley: [['DUI: aprender en la práctica', C.dui], ['Mixto: práctica e investigación', C.mix], ['Solo adquisición de tecnología', C.adq], ['STI: investigación', C.sti]],  ico: 'dui', ib: 'ib-dui', cifra: f1(modo('MiPymes', 'DUI') / modo('MiPymes', 'STI')) + ' a 1', titulo: 'Por cada MiPyme en modo STI se observan unas diez en modo DUI',
        txt: 'El modo DUI (aprender haciendo, usando e interactuando) es el más frecuente entre las MiPymes con ACTI. Los indicadores centrados solo en I+D captan una parte menor de su actividad innovadora.',
        g: (el) => barras(el, [{ n: 'DUI (práctica)', v: modo('MiPymes', 'DUI'), c: C.dui }, { n: 'Mixto', v: modo('MiPymes', 'Mixto STI+DUI'), c: C.mix }, { n: 'Solo adquisición', v: modo('MiPymes', 'Solo adquisición de tecnología'), c: C.adq }, { n: 'STI (investigación)', v: modo('MiPymes', 'STI'), c: C.sti }], { lab: 120 }) },
      { id: 'ideas', ley: [['Fuente propia del modo DUI', C.dui], ['Fuente propia del modo STI', C.sti]],  ico: 'ideas', ib: 'ib-dui', cifra: f1(v(R.ideas, 'Directivos') / v(R.ideas, 'Universidades')) + ' veces', titulo: 'Las fuentes internas y los clientes son las fuentes de ideas más citadas',
        txt: 'Los directivos se citan como fuente de ideas unas diez veces más que las universidades. Esto sugiere que los programas de transferencia de conocimiento pueden apoyarse en los canales que las empresas ya usan: clientes, proveedores y operación.',
        g: (el) => barras(el, [['Directivos', C.dui], ['Ventas y mercadeo', C.dui], ['Departamento de producción', C.dui], ['Clientes', C.dui], ['Departamento interno de I+D', C.sti], ['Universidades', C.sti]].map(([n, c]) => ({ n: n.replace('Departamento de producción', 'Producción').replace('Departamento interno de I+D', 'Área de I+D'), v: v(R.ideas, n), c })), { lab: 130 }) },
      { id: 'novedad', ley: [['% de MiPymes con producto nuevo', C.mix]],  ico: 'diana', ib: 'ib-mix', cifra: pct(v(R.resultados, 'Producto nuevo para el mercado nacional')), titulo: 'Pocas innovaciones son nuevas para el mercado',
        txt: 'La mayor parte de las innovaciones reportadas son nuevas para la propia empresa (adopción y adaptación). En los datos, el modo mixto, que combina práctica e investigación, registra la mayor proporción de productos nuevos para el mercado.',
        g: (el) => barras(el, [{ n: 'Nuevo para la empresa', v: v(R.resultados, 'Producto nuevo para la empresa'), c: C.mix }, { n: 'Nuevo para Colombia', v: v(R.resultados, 'Producto nuevo para el mercado nacional'), c: C.mix }, { n: 'Nuevo para el mundo', v: v(R.resultados, 'Producto nuevo para el mercado internacional'), c: C.mix }], { lab: 140 }) },
      { id: 'tamano', ley: [['% de empresas sin actividades de CTeI, por tamaño (más oscuro, más grande)', '#55637C']],  ico: 'escala', ib: 'ib-tinta', cifra: pct(modo('Micro', 'Sin ACTI identificable')), titulo: 'Nueve de cada diez microempresas no reportaron actividades de CTeI',
        txt: 'El porcentaje sin ninguna actividad de CTeI baja con el tamaño: en las medianas son siete de cada diez y en las grandes, la mitad. Esto sugiere considerar instrumentos con requisitos de entrada adaptados a las empresas más pequeñas.',
        g: (el) => escalera(el, [['Micro', 'Micro'], ['Pequeña', 'Pequeña'], ['Mediana', 'Mediana'], ['Grande', 'Grande']].map(([t, n], i) => ({ n, v: modo(t, 'Sin ACTI identificable'), c: ['#9AA6B8', '#7C8AA0', '#55637C', C.tinta][i] }))) },
      { id: 'apoyo', ley: [['DUI', C.dui], ['Mixto', C.mix], ['STI', C.sti]],  ico: 'apoyo', ib: 'ib-sti', cifra: pct(v(R.resumen, 'Usaron recursos públicos para ACTI')), titulo: 'Pocas MiPymes reciben apoyo público, con mayor participación del modo mixto',
        txt: 'Las MiPymes mixtas son una de cada cuatro de las que hacen ACTI y dos de cada tres de las que reciben recursos públicos. Las DUI son cerca de la mitad de las que hacen ACTI y una cuarta parte de las que reciben recursos.',
        g: (el) => pesas(el, [{ n: 'DUI', a: ali('MiPymes con ACTI', 'DUI'), b: ali('Reciben recursos públicos para ACTI', 'DUI'), c: C.dui }, { n: 'Mixto', a: ali('MiPymes con ACTI', 'Mixto STI+DUI'), b: ali('Reciben recursos públicos para ACTI', 'Mixto STI+DUI'), c: C.mix }, { n: 'STI', a: ali('MiPymes con ACTI', 'STI'), b: ali('Reciben recursos públicos para ACTI', 'STI'), c: C.sti }]) },
      { id: 'convocatorias', ley: [['Alineación con el modo DUI de 50 o más', C.mix], ['Alineación menor de 50', C.sti]],  ico: 'portafolio', ib: 'ib-sti', cifra: f1(convProm) + '/100', titulo: 'El aprendizaje en la empresa y los puentes con la ciencia se apoyan en instrumentos distintos',
        txt: 'La cifra es la alineación promedio de ' + conv.length + ' instrumentos con el modo DUI; el gráfico muestra los seis de mayor puntaje. Según la revisión de sus términos de referencia, los instrumentos con mayor puntaje en aprendizaje dentro de la empresa no exigen vínculo con actores de ciencia, y los que exigen ese vínculo asignan un papel menor al aprendizaje. SENAINNOVA 2024 es el único calificado con al menos dos puntos de tres en ambos objetivos.',
        g: (el) => barras(el, R.conv.slice().sort((a, b) => b.alineacion_dui_0_100 - a.alineacion_dui_0_100).slice(0, 6).map((c) => ({ n: c.instrumento.replace(/,.*$/, '').replace(/\s*\(.*\)/, '').replace(/ y Sostenibilidad$/, '').slice(0, 26), v: +c.alineacion_dui_0_100, c: +c.alineacion_dui_0_100 >= 50 ? C.mix : C.sti })), { max: 100, lab: 150, fmt: (x) => f1(x) }) },
      { id: 'frenos', ley: [['% de MiPymes que reportan obstáculos y señalan cada uno', C.adq]],  ico: 'frena', ib: 'ib-adq', cifra: pct(v(R.obstaculos, 'Escasez de recursos propios')), titulo: 'Los obstáculos más citados son la falta de recursos propios y la incertidumbre del mercado',
        txt: 'Entre las MiPymes que reportan obstáculos, los financieros y de mercado se citan más que los técnicos. Instrumentos como la financiación de la experimentación o la compra pública de innovación apuntan a ese tipo de riesgo.',
        g: (el) => barras(el, ['Escasez de recursos propios', 'Incertidumbre sobre la demanda', 'Acceso a financiamiento externo', 'Incertidumbre técnica', 'Falta de personal calificado'].map((n) => ({ n: n.replace('Escasez de recursos propios', 'Recursos propios').replace('Incertidumbre sobre la demanda', 'Demanda incierta').replace('Acceso a financiamiento externo', 'Financiamiento').replace('Incertidumbre técnica', 'Riesgo técnico').replace('Falta de personal calificado', 'Personal calificado'), v: v(R.obstaculos, n), c: C.adq })), { lab: 120 }) },
      { id: 'tic', ley: [['Adquisición de tecnología', C.adq], ['Actividad del modo DUI', C.dui], ['Actividad del modo STI', C.sti]],  ico: 'investigar', ib: 'ib-adq', cifra: pct(v(R.actividades, 'TIC, software y datos')), titulo: 'La adquisición de tecnología es más frecuente que su desarrollo',
        txt: 'Software, TIC y maquinaria son las actividades más comunes; la I+D interna la reporta menos de una de cada veinte. La adopción tecnológica es la actividad de CTeI más extendida entre las MiPymes.',
        g: (el) => barras(el, [['TIC, software y datos', C.adq], ['Maquinaria y equipo', C.adq], ['Asistencia técnica y consultoría', C.dui], ['I+D interna', C.sti], ['Formación y capacitación', C.dui]].map(([n, c]) => ({ n: n.replace('Asistencia técnica y consultoría', 'Asistencia técnica').replace('Formación y capacitación', 'Capacitación').replace('TIC, software y datos', 'TIC y software'), v: v(R.actividades, n), c })), { lab: 120 }) },
      { id: 'latam', ley: [['Colombia', '#27AE60'], ['Otros países', '#C9D3E1'], ['Promedio de América Latina y el Caribe (línea)', C.tinta]],  ico: 'region', ib: 'ib-mix', cifra: gcol ? gcol.puesto_regional + '.º de 17' : '—', titulo: 'Colombia ocupa una posición intermedia en América Latina',
        txt: 'Es 7.ª de 17 economías en el Índice Global de Innovación 2026 (puesto ' + (gcol ? gcol.gii_2026_posicion : '') + ' del mundo), detrás de Chile, Brasil, México, Uruguay, Costa Rica y Argentina. En 2017 el ' + (col17 ? f1(+col17.producto_pequenas) : '') + ' % de sus pequeñas empresas lanzó un producto nuevo, por encima del promedio regional (' + f1(+lac.producto_pequenas) + ' %); la medición de 2023 la ubica en el último lugar. Ese cambio debe verificarse con la próxima ronda antes de interpretarlo, por un posible cambio en el cuestionario.',
ancho: true,
        g: (el) => paises(el, ES),
        nota: 'Pequeñas empresas (5 a 19 empleados) que introdujeron un producto o servicio nuevo en los últimos tres años, última encuesta de cada país. Banco Mundial, Enterprise Surveys. La caída de Colombia en 2023 se repite en México y Paraguay, encuestados el mismo año, y puede reflejar un cambio en el cuestionario: se lee con cautela.' }
    ];

    H.forEach((h, i) => {
      const a = document.createElement('article'); a.className = 'mh' + (h.ancho ? ' mh-ancho' : ''); a.id = 'hallazgo-' + h.id; a.setAttribute('data-lectura', 'Hallazgo ' + (i + 1));
      a.innerHTML = '<div class="mh-cab"><span class="ico-burbuja ' + h.ib + '">' + OCIM_ICONO(h.ico) + '</span><span class="mh-num">Hallazgo ' + (i + 1) + '</span></div>' +
        '<b class="mh-cifra">' + h.cifra + '</b><h3>' + h.titulo + '</h3><div class="mh-g"></div>' + (h.ley ? '<div class="leyenda mh-ley-l">' + h.ley.map(([n, c]) => '<span><i style="background:' + c + '"></i>' + n + '</span>').join('') + '</div>' : '') + (h.nota ? '<p class="mh-nota">' + h.nota + '</p>' : '') +
        '<p class="mh-txt">' + h.txt + '</p>';
      host.appendChild(a);
      try { h.g(a.querySelector('.mh-g')); } catch (e) { a.querySelector('.mh-g').textContent = ''; }
    });
  }).catch(() => { host.textContent = 'No fue posible cargar los hallazgos.'; });
})();
