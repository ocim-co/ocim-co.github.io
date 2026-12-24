/* Gráficos de la portada, con datos de datos/resumen.json (calculado de indicadores_edit.csv e indice_imim.csv). */
(function () {
  const loc = d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['$', ''] });
  const f1 = loc.format(',.1f'), f0 = loc.format(',.0f');
  const pct = (v) => f1(v) + ' %';
  const COL = { 'Mixto STI+DUI': '#27AE60', STI: '#2E86DE', DUI: '#F28C28', 'Solo adquisición de tecnología': '#7C8AA0', 'Sin ACTI identificable': '#D9DDD5' };
  const NOM = { 'Mixto STI+DUI': 'Mixto STI+DUI', STI: 'STI (investigación)', DUI: 'DUI (práctica)', 'Solo adquisición de tecnología': 'Solo adquisición', 'Sin ACTI identificable': 'Sin actividad de CTeI' };
  const ORDEN = ['DUI', 'Mixto STI+DUI', 'STI', 'Solo adquisición de tecnología', 'Sin ACTI identificable'];

  function tip(host) { let t = host.querySelector('.g-tip'); if (!t) { t = document.createElement('div'); t.className = 'g-tip'; t.hidden = true; host.appendChild(t); } return t; }
  function conTip(host, sel, texto) {
    sel.on('pointerenter', function (e, d) { const t = tip(host); t.textContent = texto(d); t.hidden = false; })
      .on('pointermove', function (e) { const t = tip(host); const b = host.getBoundingClientRect(); let x = e.clientX - b.left + 14; if (x + 280 > b.width) x = b.width - 284; t.style.left = Math.max(0, x) + 'px'; t.style.top = (e.clientY - b.top + 14) + 'px'; })
      .on('pointerleave', function () { tip(host).hidden = true; });
  }
  function leyenda(host, pares) {
    const l = document.createElement('div'); l.className = 'leyenda';
    l.innerHTML = pares.map(([n, c]) => '<span><i style="background:' + c + '"></i>' + n + '</span>').join('');
    host.appendChild(l);
  }
  const ancho = (el) => Math.max(280, el.clientWidth || 560);

  /* 1. Waffle: de cada 100 MiPymes */
  /* 1. Dos niveles: empresas con y sin ACTI, y reparto por modo de las que sí tienen */
  function dosNiveles(el, modo, reparto) {
    el.replaceChildren();
    const v = ORDEN.map((m) => ({ m, v: (modo.find((r) => r.i === m) || {}).v || 0 }));
    const sin = v.find((d) => d.m === 'Sin ACTI identificable').v, con = 100 - sin;
    const modos = v.filter((d) => d.m !== 'Sin ACTI identificable').sort((a, b) => b.v - a.v).map((d) => { const r = (reparto || []).find((x) => x.i === 'MiPymes con ACTI' && x.g === d.m); return { ...d, p: r ? r.v : con ? (100 * d.v) / con : 0 }; });
    const e = (t) => String(t);
    const corto = { 'Mixto STI+DUI': 'Mixto', STI: 'STI', DUI: 'DUI', 'Solo adquisición de tecnología': 'Adq.' };
    el.classList.add('dn');
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'De cada 100 MiPymes, ' + f1(sin) + ' sin actividades de CTeI y ' + f1(con) + ' con actividades. De estas: ' + modos.map((d) => NOM[d.m] + ' ' + f1(d.p) + ' %').join('; '));
    el.innerHTML = '' +
      '<div class="dn-bar"><div class="dn-sin" style="width:' + sin + '%">' + f1(sin) + ' sin actividades de CTeI</div><div class="dn-con" style="width:' + con + '%">' + f1(con) + '</div></div>' +
      '<div class="dn-emb" style="clip-path:polygon(' + sin + '% 0,100% 0,100% 100%,0 100%)"></div>' +
      '<div class="dn-lbl">Las ' + f1(con) + ' con alguna actividad de CTeI, según su modo</div>' +
      '<div class="dn-bar dn-modos">' + modos.map((d) => '<div data-m="' + e(d.m) + '" style="width:' + d.p + '%;background:' + COL[d.m] + '">' + (d.p >= 14 ? corto[d.m] + ' ' + f0(d.p) + ' %' : '') + '</div>').join('') + '</div>';
    el.querySelectorAll('.dn-modos > div').forEach((x, i) => { x.style.transform = 'scaleX(0)'; setTimeout(() => { x.style.transform = 'scaleX(1)'; }, 150 + i * 120); });
    conTip(el, d3.select(el).selectAll('.dn-modos > div').data(modos), (d) => NOM[d.m] + ': ' + f1(d.p) + ' % de las MiPymes con ACTI (' + f1(d.v) + ' de cada 100 MiPymes)');
    leyenda(el, modos.map((d) => [NOM[d.m] + ' · ' + f1(d.p) + ' % (' + f1(d.v) + ' de cada 100)', COL[d.m]]));
  }

  /* 2 y 3. Barras apiladas al 100 % */
  function apiladas(el, filas, opts) {
    el.replaceChildren();
    const W = ancho(el), lab = W < 520 ? 0 : 290, alto = 34, gap = W < 520 ? 34 : 18;
    const H = filas.length * (alto + gap) + 8;
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img').attr('aria-label', opts.aria);
    const x = d3.scaleLinear().domain([0, 100]).range([lab, W - 8]);
    filas.forEach((f, i) => {
      const y = i * (alto + gap) + (W < 520 ? 20 : 0);
      svg.append('text').attr('class', 'g-lab').attr('x', W < 520 ? 0 : 0).attr('y', W < 520 ? y - 6 : y + alto / 2 + 5).text(f.label + (f.n ? ' (' + f0(f.n) + ')' : ''));
      let acc = 0;
      const segs = opts.modos.map((m) => { const d = { m, v: f.v[m] || 0, x0: acc, f }; acc += d.v; return d; });
      const g = svg.append('g');
      const rs = g.selectAll('rect').data(segs).join('rect').attr('y', y).attr('height', alto).attr('x', x(0)).attr('width', 0)
        .attr('fill', (d) => COL[d.m]).attr('stroke', '#fff').attr('stroke-width', 1.5);
      rs.transition().duration(700).delay(i * 120).attr('x', (d) => x(d.x0)).attr('width', (d) => Math.max(0, x(d.x0 + d.v) - x(d.x0)));
      g.selectAll('text').data(segs.filter((d) => x(d.x0 + d.v) - x(d.x0) > 38)).join('text').attr('class', 'g-val')
        .attr('x', (d) => x(d.x0) + 8).attr('y', y + alto / 2 + 4).attr('fill', (d) => (d.m === 'Sin ACTI identificable' || d.m === 'DUI' ? '#16263D' : '#fff')).text((d) => f0(d.v) + '%');
      conTip(el, rs, (d) => d.f.label + ' · ' + NOM[d.m] + ': ' + pct(d.v));
    });
    leyenda(el, opts.modos.map((m) => [NOM[m], COL[m]]));
  }

  /* 4. Columnas IMIM */
  function columnas(el, rows) {
    el.replaceChildren();
    const W = ancho(el), H = 260, m = { t: 28, b: 34, l: 8, r: 8 };
    const x = d3.scaleBand().domain(rows.map((r) => r.tamano)).range([m.l, W - m.r]).padding(0.32);
    const y = d3.scaleLinear().domain([0, 40]).range([H - m.b, m.t]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img').attr('aria-label', 'IMIM por tamaño: ' + rows.map((r) => r.tamano + ' ' + f1(+r.imim)).join('; '));
    svg.append('g').attr('class', 'g-ejes').selectAll('line').data([10, 20, 30, 40]).join('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y).attr('y2', y).attr('stroke-dasharray', '3 4');
    const c = (r) => (r.tamano === 'Grande' ? '#7C8AA0' : r.tamano === 'MiPymes' ? '#16263D' : '#27AE60');
    const b = svg.selectAll('rect.c').data(rows).join('rect').attr('class', 'c').attr('x', (r) => x(r.tamano)).attr('width', x.bandwidth()).attr('rx', 6)
      .attr('y', y(0)).attr('height', 0).attr('fill', c);
    b.transition().duration(800).attr('y', (r) => y(+r.imim)).attr('height', (r) => y(0) - y(+r.imim));
    svg.selectAll('text.v').data(rows).join('text').attr('class', 'g-val').attr('text-anchor', 'middle').attr('x', (r) => x(r.tamano) + x.bandwidth() / 2).attr('y', (r) => y(+r.imim) - 8).style('font-size', '15px').text((r) => f1(+r.imim));
    svg.selectAll('text.t').data(rows).join('text').attr('class', 'g-lab').attr('text-anchor', 'middle').attr('x', (r) => x(r.tamano) + x.bandwidth() / 2).attr('y', H - 12).style('font-size', W < 480 ? '11.5px' : null).text((r) => r.tamano);
    conTip(el, b, (r) => r.tamano + ': IMIM ' + f1(+r.imim) + ' · modo predominante ' + r.modo_predominante + ' · ' + f0(+r.empresas) + ' empresas');
    leyenda(el, [['Micro, pequeña y mediana', '#27AE60'], ['Total MiPymes', '#16263D'], ['Grandes (referencia)', '#7C8AA0']]);
  }

  /* 5. Paletas de convocatorias */
  function paletas(el, rows) {
    el.replaceChildren();
    rows = rows.slice().sort((a, b) => b.alineacion_dui_0_100 - a.alineacion_dui_0_100);
    const W = ancho(el), apil = W < 600, lab = apil ? 0 : Math.min(380, W * 0.52), fila = apil ? 56 : 38, H = rows.length * fila + 30;
    const x = d3.scaleLinear().domain([0, 100]).range([lab + (apil ? 10 : 10), W - 40]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img').attr('aria-label', 'Alineación con el modo DUI de ' + rows.length + ' instrumentos');
    const ej = svg.append('g').attr('class', 'g-ejes');
    [0, 25, 50, 75, 100].forEach((t) => { ej.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', 0).attr('y2', H - 24).attr('stroke-dasharray', '3 4'); ej.append('text').attr('x', x(t)).attr('y', H - 6).attr('text-anchor', 'middle').text(t); });
    const acc = (a) => (+a >= 3 ? '#2E86DE' : +a >= 2 ? '#27AE60' : +a >= 1 ? '#7C8AA0' : '#D64545');
    const g = svg.selectAll('g.f').data(rows).join('g').attr('class', 'f').attr('transform', (r, i) => 'translate(0,' + (i * fila + 16) + ')');
    const max = apil ? Math.floor(W / 7.2) : 50, yl = apil ? 22 : 0;
    g.append('text').attr('class', 'g-lab').attr('x', 0).attr('y', 5).text((r) => (r.instrumento.length > max ? r.instrumento.slice(0, max - 1) + '…' : r.instrumento));
    g.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', yl).attr('y2', yl).attr('stroke', '#C9CED6').attr('stroke-width', 3).transition().duration(700).attr('x2', (r) => x(+r.alineacion_dui_0_100));
    const p = g.append('circle').attr('cx', x(0)).attr('cy', yl).attr('r', 9).attr('fill', (r) => acc(r.accesibilidad_mipyme_0_3)).attr('stroke', '#fff').attr('stroke-width', 2);
    p.transition().duration(700).attr('cx', (r) => x(+r.alineacion_dui_0_100));
    g.append('text').attr('class', 'g-val').attr('x', (r) => x(+r.alineacion_dui_0_100) + 16).attr('y', yl + 5).text((r) => r.alineacion_dui_0_100);
    conTip(el, g, (r) => r.instrumento + ' (' + r.entidad + '): alineación DUI ' + r.alineacion_dui_0_100 + '/100 · requisitos STI ' + r.requisitos_sti_0_3 + '/3 · accesibilidad MiPyme ' + r.accesibilidad_mipyme_0_3 + '/3');
    leyenda(el, [['Accesibilidad MiPyme alta', '#2E86DE'], ['Media', '#27AE60'], ['Baja', '#7C8AA0'], ['Nula', '#D64545']]);
  }

  /* IMIM: componentes por tamaño (barras horizontales en HTML) y lectura */
  const TAMS = ['Micro', 'Pequeña', 'Mediana', 'MiPymes', 'Grande'];
  const CTAM = { Micro: '#9ED8B5', 'Pequeña': '#5CC28A', Mediana: '#27AE60', MiPymes: '#16263D', Grande: '#7C8AA0' };
  const NTAM = { Micro: 'Micro', 'Pequeña': 'Pequeña', Mediana: 'Mediana', MiPymes: 'Total MiPymes', Grande: 'Grandes' };
  const COMP = [['amplitud', 'Amplitud'], ['intensidad_dui', 'Intensidad DUI'], ['intensidad_sti', 'Intensidad STI'], ['combinacion', 'Combinación']];
  function imimComp(el, rows) {
    el.replaceChildren(); el.classList.add('ic');
    const by = {}; rows.forEach((r) => (by[r.tamano] = r));
    el.innerHTML = COMP.map(([k, n]) => '<div class="ic-g"><b>' + n + '</b>' + TAMS.map((t) => { const v = +by[t][k]; return '<div class="ic-f"><span>' + NTAM[t] + '</span><div class="ic-b"><i style="width:' + v + '%;background:' + CTAM[t] + '"></i></div><em>' + f1(v) + '</em></div>'; }).join('') + '</div>').join('');
    el.querySelectorAll('.ic-b i').forEach((x, i) => { const w = x.style.width; x.style.width = '0'; setTimeout(() => { x.style.width = w; }, 100 + i * 25); });
    leyenda(el, TAMS.map((t) => [NTAM[t], CTAM[t]]));
  }
  function imimLectura(rows, sect) {
    const ul = document.getElementById('imim-lectura'); if (!ul) return;
    const by = {}; rows.forEach((r) => (by[r.tamano] = r));
    const m = by.MiPymes, g = by.Grande, v = (r, k) => +r[k];
    const gaps = COMP.map(([k, n]) => ({ n: n.toLowerCase(), k, a: v(m, k), b: v(g, k), d: v(g, k) - v(m, k) })).sort((a, b) => b.d - a.d);
    const L = [];
    L.push('Las MiPymes obtienen <b>' + f1(v(m, 'imim')) + '</b> puntos frente a <b>' + f1(v(g, 'imim')) + '</b> de las grandes empresas. El puntaje aumenta con el tamaño: ' + f1(v(by.Micro, 'imim')) + ' en las micro, ' + f1(v(by['Pequeña'], 'imim')) + ' en las pequeñas y ' + f1(v(by.Mediana, 'imim')) + ' en las medianas.');
    L.push('La mayor distancia entre MiPymes y grandes está en la <b>' + gaps[0].n + '</b> (' + f1(gaps[0].a) + ' frente a ' + f1(gaps[0].b) + '; ' + f1(gaps[0].d) + ' puntos) y en la <b>' + gaps[1].n + '</b> (' + f1(gaps[1].a) + ' frente a ' + f1(gaps[1].b) + '; ' + f1(gaps[1].d) + ' puntos). En las grandes, una mayor proporción de empresas reporta ACTI y, entre ellas, una mayor proporción combina práctica e investigación.');
    L.push('En las MiPymes la intensidad DUI (' + f1(v(m, 'intensidad_dui')) + ') es ' + f1(v(m, 'intensidad_dui') / v(m, 'intensidad_sti')) + ' veces la intensidad STI (' + f1(v(m, 'intensidad_sti')) + '). En las grandes la relación es de ' + f1(v(g, 'intensidad_dui') / v(g, 'intensidad_sti')) + ' (' + f1(v(g, 'intensidad_dui')) + ' frente a ' + f1(v(g, 'intensidad_sti')) + '). En las MiPymes, la intensidad del aprendizaje práctico supera ampliamente a la de la investigación formal; en las grandes, ambas son más parejas.');
    if (sect && sect.man && sect.ser) L.push('Por sector, las MiPymes de manufactura obtienen ' + f1(+sect.man.imim) + ' y las de servicios y comercio, ' + f1(+sect.ser.imim) + '. La diferencia proviene principalmente de la combinación de modos (' + f1(+sect.man.combinacion) + ' frente a ' + f1(+sect.ser.combinacion) + ').');
    L.push('Las intensidades se promedian sobre todas las empresas del grupo, incluidas las que no reportan ACTI; por eso sus valores son bajos en todos los tamaños. Cifras del periodo 2019-2021.');
    ul.innerHTML = L.map((x) => '<li>' + x + '</li>').join('');
    const n = document.getElementById('imim-n'), ng = document.getElementById('imim-ng');
    if (n) n.textContent = f0(+m.empresas); if (ng) ng.textContent = f0(+g.empresas);
  }

  function cifra(id, txt) { const e = document.getElementById(id); if (e) e.textContent = txt; }

  d3.json('datos/resumen.json').then((R) => {
    const res = (i) => (R.resumen.find((r) => r.i === i) || {}).v;
    const mip = R.imim.find((r) => r.tamano === 'MiPymes'), gr = R.imim.find((r) => r.tamano === 'Grande');
    cifra('k-empresas', f0(res('Empresas')));
    cifra('k-sinacti', pct(res('Sin ACTI identificable')));
    cifra('k-dui', pct(+mip.peso_dui_en_acti));
    cifra('k-publico', pct(res('Usaron recursos públicos para ACTI')));
    cifra('k-imim', f1(+mip.imim) + ' frente a ' + f1(+gr.imim));

    const dibujar = () => {
      dosNiveles(document.getElementById('g-waffle'), R.modo.MiPymes, R.alineacion);
      // Entre las que hacen ACTI, por tamaño
      const T = ['Micro', 'Pequeña', 'Mediana', 'Grande'];
      const M4 = ORDEN.slice(0, 4);
      apiladas(document.getElementById('g-tamano'), T.map((t) => { const rows = R.modo[t]; const tot = d3.sum(M4, (m) => (rows.find((r) => r.i === m) || {}).v || 0); const v = {}; M4.forEach((m) => (v[m] = (100 * ((rows.find((r) => r.i === m) || {}).v || 0)) / tot)); return { label: t, v }; }), { modos: M4, aria: 'Reparto por modo de las empresas con ACTI, por tamaño' });
      const pob = ['MiPymes con ACTI', 'Reciben recursos públicos para ACTI', 'Apoyadas por MinCiencias, iNNpulsa o Bancóldex', 'Apoyadas por el SENA'];
      const LBL = { 'MiPymes con ACTI': 'Todas las que hacen CTeI', 'Reciben recursos públicos para ACTI': 'Reciben recursos públicos', 'Apoyadas por MinCiencias, iNNpulsa o Bancóldex': 'MinCiencias, iNNpulsa o Bancóldex', 'Apoyadas por el SENA': 'Apoyadas por el SENA' };
      apiladas(document.getElementById('g-apoyo'), pob.map((p) => { const rs = R.alineacion.filter((r) => r.i === p); const v = {}; rs.forEach((r) => (v[r.g] = r.v)); return { label: LBL[p], n: rs[0] && rs[0].n, v }; }), { modos: M4, aria: 'Reparto por modo de las MiPymes con ACTI y de las apoyadas' });
      columnas(document.getElementById('g-imim'), ['Micro', 'Pequeña', 'Mediana', 'MiPymes', 'Grande'].map((t) => R.imim.find((r) => r.tamano === t)));
      imimComp(document.getElementById('g-imim-comp'), R.imim);
      paletas(document.getElementById('g-conv'), R.conv);
    };
    dibujar();
    d3.csv('datos/indice_imim.csv').then((C) => { const f = (e) => C.find((r) => r.encuesta === e && r.nivel === 'Todos' && r.tamano === 'MiPymes'); imimLectura(R.imim, { man: f('Manufactura'), ser: f('Servicios y comercio') }); }).catch(() => imimLectura(R.imim));
    let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(dibujar, 200); });
  }).catch((e) => { console.error(e); document.querySelectorAll('.lienzo').forEach((el) => (el.textContent = 'No se pudieron cargar los datos.')); });
})();
