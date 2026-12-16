/* Explorador · Cruces de datos (mapa de calor) y comparación con América Latina. */
(function () {
  const OX = window.OX; const f1 = OX.f1; const pct = (v) => (v == null ? 's. d.' : f1(v) + ' %');
  const MIN = OX.MIN_N;
  const svgNS = 'http://www.w3.org/2000/svg';
  const concl = (el, t) => { el.innerHTML = ''; const s = document.createElement('span'); s.className = 'ox-etq'; s.textContent = 'Conclusión'; el.append(s, document.createTextNode(t)); };

  /* ================= CRUCES ================= */
  const TEMAS_MODO = [
    ['resultado_por_modo', 'Resultados de innovación'], ['impactos_modo', 'Impactos de la innovación'], ['pol_obst_modo', 'Obstáculos para innovar'],
    ['pol_apoyo_modo', 'Fuentes de apoyo usadas'], ['pol_coop', 'Con quién cooperan'], ['pol_fin_modo', 'Cómo financian la innovación']];
  const TEMAS_STD = [
    ['modo', 'Modo de innovación'], ['tipologia', 'Tipología del DANE'], ['resultados', 'Resultados de innovación'], ['empresas_actividad', 'Actividades de CTeI'],
    ['ideas', 'Fuentes de ideas'], ['cooperacion', 'Cooperación'], ['obstaculos', 'Obstáculos'], ['apoyo', 'Apoyo público'], ['impactos', 'Impactos'], ['pi', 'Propiedad intelectual']];
  const COLS = {
    modo: ['DUI', 'Mixto STI+DUI', 'STI', 'Solo adquisición de tecnología'],
    tamano: ['Micro', 'Pequeña', 'Mediana', 'Grande'],
    nivel: ['Baja', 'Media-baja', 'Media', 'Media-alta', 'Alta'],
    encuesta: ['Manufactura', 'Servicios y comercio']
  };
  const NOMCOL = { 'Mixto STI+DUI': 'Mixto', 'Solo adquisición de tecnología': 'Solo adquisición', 'Servicios y comercio': 'Servicios y comercio' };
  const NOMDIM = { modo: 'modo de innovación', tamano: 'tamaño', nivel: 'intensidad tecnológica', encuesta: 'sector' };
  const st = { dim: 'modo', tema: TEMAS_MODO[0][0], tam: 'MiPymes' };
  const $ = (id) => document.getElementById(id);

  function llenarTemas() {
    const sel = $('cx-tema'); if (!sel) return;
    const t = st.dim === 'modo' ? TEMAS_MODO : TEMAS_STD;
    sel.replaceChildren(...t.map(([v, n]) => new Option(n, v)));
    if (!t.some(([v]) => v === st.tema)) st.tema = t[0][0];
    sel.value = st.tema;
    $('cx-tam-l').hidden = !(st.dim === 'modo' || st.dim === 'nivel' || st.dim === 'encuesta');
  }
  function matriz() {
    const m = OX.idx(); if (!m) return null;
    const cols = COLS[st.dim]; const filas = new Map();
    const put = (fila, col, r) => { if (!filas.has(fila)) filas.set(fila, {}); filas.get(fila)[col] = r; };
    if (st.dim === 'modo') {
      (m.get('Total|Todos|' + st.tam + '|' + st.tema) || []).forEach((r) => { if (cols.includes(r.label)) put(r.group, r.label, r); });
    } else {
      cols.forEach((c) => {
        const k = st.dim === 'tamano' ? 'Total|Todos|' + c : st.dim === 'nivel' ? 'Total|' + c + '|' + st.tam : c + '|Todos|' + st.tam;
        (m.get(k + '|' + st.tema) || []).forEach((r) => { if (r.unidad !== '%') return; put(r.label + (r.group && st.tema !== 'empresas_actividad' && st.tema !== 'ideas' ? ' · ' + r.group : ''), c, r); });
      });
    }
    const rows = [...filas.entries()].map(([n, o]) => ({ n, o })).filter((r) => cols.some((c) => r.o[c] && OX.okv(r.o[c])));
    return { cols, rows };
  }
  dash.draw('cx-titulo', (el) => { const t = (st.dim === 'modo' ? TEMAS_MODO : TEMAS_STD).find((x) => x[0] === st.tema); el.textContent = (t ? t[1] : 'Tema') + ' según ' + NOMDIM[st.dim] + (st.dim !== 'tamano' ? ' · ' + (st.tam === 'MiPymes' ? 'todas las MiPymes' : st.tam.toLowerCase() + 's') : ''); });
  dash.draw('cx-mapa', (el) => {
    el.replaceChildren(); if (!OX.ok(el, ['ind'])) return; const M = matriz(); if (!M || !M.rows.length) { el.textContent = 'No hay datos suficientes para esta comparación.'; return; }
    const lab = 260, cw = Math.max(90, Math.min(150, 640 / M.cols.length)), rh = 34, top = 44;
    const W = lab + cw * M.cols.length + 10, H = top + rh * M.rows.length + 6;
    const max = Math.max(...M.rows.flatMap((r) => M.cols.map((c) => (r.o[c] && OX.okv(r.o[c]) ? r.o[c].value : 0))), 1);
    const osc = document.documentElement.getAttribute('data-tema') === 'oscuro';
    const color = d3.scaleSequential([0, max], osc ? d3.interpolateRgb('#1E2D46', '#6FB1F0') : d3.interpolateRgb('#EEF3FA', '#16263D'));
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).style('width', '100%').style('min-width', (innerWidth < 640 ? W : Math.min(W, 560)) + 'px').attr('role', 'img').attr('aria-label', 'Mapa de calor de la comparación');
    M.cols.forEach((c, j) => svg.append('text').attr('x', lab + cw * j + cw / 2).attr('y', top - 14).attr('text-anchor', 'middle').attr('class', 'cx-col').style('fill', st.dim === 'modo' ? OX.modoColor(c) : '#16263D').text(NOMCOL[c] || c));
    M.rows.forEach((r, i) => {
      const y = top + i * rh;
      svg.append('text').attr('x', lab - 10).attr('y', y + rh / 2 + 4).attr('text-anchor', 'end').attr('class', 'cx-fila').text(r.n.length > 42 ? r.n.slice(0, 41) + '…' : r.n).append('title').text(r.n);
      M.cols.forEach((c, j) => {
        const d = r.o[c]; const ok = d && OX.okv(d); const x = lab + cw * j;
        const g = svg.append('g');
        g.append('rect').attr('x', x + 2).attr('y', y + 2).attr('width', cw - 4).attr('height', rh - 4).attr('rx', 6).attr('fill', ok ? color(d.value) : (osc ? '#17243A' : '#F5F6F2'));
        g.append('text').attr('x', x + cw / 2).attr('y', y + rh / 2 + 4).attr('text-anchor', 'middle').attr('class', 'cx-val').style('fill', osc ? (ok && d.value > max * 0.55 ? '#0B1422' : '#E6ECF4') : (ok && d.value > max * 0.55 ? '#fff' : '#16263D')).text(ok ? f1(d.value) : (d ? 'n<30' : '·'));
        g.append('title').text(r.n + ' · ' + (NOMCOL[c] || c) + ': ' + (ok ? pct(d.value) + ' (' + OX.f0(d.n) + ' empresas)' : 'sin datos suficientes'));
      });
    });
  });
  dash.draw('cx-concl', (el) => {
    if (dash.data('ind').status !== 'ok') { el.textContent = '—'; return; } const M = matriz(); if (!M || !M.rows.length) { el.textContent = '—'; return; }
    let best = null;
    M.rows.forEach((r) => { const vs = M.cols.map((c) => (r.o[c] && OX.okv(r.o[c]) ? { c, v: r.o[c].value } : null)).filter(Boolean); if (vs.length < 2) return; const hi = vs.reduce((a, b) => (b.v > a.v ? b : a)), lo = vs.reduce((a, b) => (b.v < a.v ? b : a)); const gap = hi.v - lo.v; if (!best || gap > best.gap) best = { r: r.n, hi, lo, gap }; });
    const top = M.rows.map((r) => ({ n: r.n, v: d3.mean(M.cols.map((c) => (r.o[c] && OX.okv(r.o[c]) ? r.o[c].value : null)).filter((x) => x != null)) })).sort((a, b) => b.v - a.v)[0];
    if (!best) { concl(el, 'No hay suficientes celdas con datos para comparar.'); return; }
    concl(el, 'La mayor diferencia está en «' + best.r + '»: ' + pct(best.hi.v) + ' en ' + (NOMCOL[best.hi.c] || best.hi.c).toLowerCase() + ' frente a ' + pct(best.lo.v) + ' en ' + (NOMCOL[best.lo.c] || best.lo.c).toLowerCase() + ' (' + f1(best.gap) + ' puntos). En promedio, lo más frecuente es «' + top.n + '».');
  });
  const SUG = [
    ['modo', 'resultado_por_modo', '¿Logran más las empresas mixtas?'], ['modo', 'pol_obst_modo', '¿Qué modo cita más la falta de recursos?'], ['modo', 'pol_apoyo_modo', '¿Qué apoyos usa cada modo?'],
    ['tamano', 'ideas', '¿De dónde sacan ideas las micro y las medianas?'], ['nivel', 'modo', '¿Innovan distinto los sectores de alta tecnología?'], ['encuesta', 'obstaculos', '¿Manufactura o servicios: quién enfrenta más obstáculos?']];
  function montar() {
    if (!$('cx-dim')) return;
    llenarTemas();
    const re = () => ['cx-titulo', 'cx-mapa', 'cx-concl'].forEach((n) => dash.draw(n));
    const limpiar = () => document.querySelectorAll('#cx-sug .ox-sug').forEach((x) => x.setAttribute('aria-pressed', false));
    $('cx-dim').addEventListener('change', (e) => { st.dim = e.target.value; llenarTemas(); re(); limpiar(); });
    $('cx-tema').addEventListener('change', (e) => { st.tema = e.target.value; re(); limpiar(); });
    $('cx-tam').addEventListener('change', (e) => { st.tam = e.target.value; re(); });
    const sg = $('cx-sug');
    SUG.forEach(([d, t, q]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ox-sug'; b.setAttribute('aria-pressed', d === st.dim && t === st.tema); b.innerHTML = (window.OCIM_ICONO ? OCIM_ICONO('cruces') : '') + '<span></span>'; b.querySelector('span').textContent = q; b.addEventListener('click', () => { st.dim = d; $('cx-dim').value = d; llenarTemas(); st.tema = t; $('cx-tema').value = t; re(); sg.querySelectorAll('.ox-sug').forEach((x) => x.setAttribute('aria-pressed', x === b)); }); sg.appendChild(b); });
  }
  montar();
  window.addEventListener('ocim-tema', () => dash.draw('cx-mapa'));

  /* ================= AMÉRICA LATINA ================= */
  const rg = { ind: 'producto', tam: 'pequenas' };
  const COLOMBIA = '#27AE60';
  const campo = () => {
    if (rg.ind === 'id') return 'id_' + (rg.tam === 'grandes' ? 'grandes' : 'medianas');
    if (rg.ind === 'producto_nuevo_mercado') return 'producto_nuevo_mercado';
    if (rg.ind === 'certificacion' || rg.ind === 'web') return rg.ind + '_' + (rg.tam === 'medianas' || rg.tam === 'grandes' ? 'medianas' : 'pequenas');
    return rg.ind + '_' + rg.tam;
  };
  const NOMIND = { producto: 'introdujo un producto o servicio nuevo', proceso: 'introdujo una innovación de proceso', producto_nuevo_mercado: 'tiene un producto nuevo también para su mercado', id: 'invierte en I+D', certificacion: 'tiene certificación de calidad internacional', web: 'tiene sitio web propio' };
  const filasES = () => { const d = dash.data('es'); if (d.status !== 'ok') return null; const k = campo(); return d.data.map((r) => ({ p: r.pais, a: r.anio, v: OX.num(r[k]) })); };

  dash.draw('rg-kpis', (el) => {
    const g = dash.data('gii'), e = dash.data('es'); if (g.status !== 'ok' || e.status !== 'ok') return;
    const c = g.data.find((r) => r.pais === 'Colombia'); const c17 = e.data.find((r) => r.pais === 'Colombia' && r.anio === '2017'); const c23 = e.data.find((r) => r.pais === 'Colombia' && r.anio === '2023'); const l = e.data.find((r) => /^América Latina/.test(r.pais));
    const k = [[c.puesto_regional + '.º de 17', 'lugar de Colombia en América Latina (Índice Global de Innovación 2026)', 'region'], [c.gii_2026_posicion + '.º de 139', 'posición mundial; Chile, la mejor de la región, es 51.ª', 'diana'],
      [pct(+c17.producto_pequenas), 'pequeñas empresas colombianas con producto nuevo en 2017 (región: ' + pct(+l.producto_pequenas) + ')', 'cohete'], [pct(+c23.id_medianas), 'medianas colombianas que invierten en I+D en 2023 (región: ' + pct(+l.id_medianas) + ')', 'investigar']];
    el.innerHTML = k.map(([b, s, i]) => '<div class="ox-kpi"><span class="ico-burbuja ib-mix">' + (window.OCIM_ICONO ? OCIM_ICONO(i) : '') + '</span><b>' + b + '</b><span>' + s + '</span></div>').join('');
  });

  dash.draw('ch-gii', (el) => {
    el.replaceChildren(); if (!OX.ok(el, ['gii'])) return;
    const d = dash.data('gii').data.map((r) => ({ p: r.pais, g: +r.gii_2026_posicion, i: +r.insumos_posicion, o: +r.productos_posicion })).sort((a, b) => a.g - b.g);
    const W = 900, lab = 120, rh = 26, H = d.length * rh + 40, x = d3.scaleLinear().domain([140, 1]).range([lab, W - 80]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).style('width', '100%').attr('role', 'img').attr('aria-label', d.map((r) => r.p + ' puesto ' + r.g).join('; '));
    [1, 25, 50, 75, 100, 125].forEach((t) => { svg.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', 6).attr('y2', H - 26).attr('stroke', '#E3E6DF'); svg.append('text').attr('x', x(t)).attr('y', H - 10).attr('text-anchor', 'middle').attr('class', 'cx-fila').text(t + '.º'); });
    d.forEach((r, i) => {
      const y = 14 + i * rh, col = r.p === 'Colombia';
      svg.append('text').attr('x', lab - 10).attr('y', y + 4).attr('text-anchor', 'end').attr('class', 'cx-fila').style('font-weight', col ? 800 : 400).text(r.p);
      svg.append('line').attr('x1', x(140)).attr('x2', x(r.g)).attr('y1', y).attr('y2', y).attr('stroke', col ? COLOMBIA : '#C9D3E1').attr('stroke-width', col ? 8 : 6).attr('stroke-linecap', 'round');
      svg.append('circle').attr('cx', x(r.i)).attr('cy', y).attr('r', 4).attr('fill', '#2E86DE').append('title').text('Insumos: ' + r.i + '.º');
      svg.append('rect').attr('x', x(r.o) - 4).attr('y', y - 4).attr('width', 8).attr('height', 8).attr('fill', '#F28C28').append('title').text('Productos: ' + r.o + '.º');
      svg.append('text').attr('x', W - 8).attr('y', y + 4).attr('text-anchor', 'end').attr('class', 'cx-val').style('fill', col ? '#1C7F45' : '#16263D').text(r.g + '.º');
    });
    OX.legend(el, [['Posición general', '#C9D3E1'], ['Insumos de innovación', '#2E86DE'], ['Productos de innovación', '#F28C28'], ['Colombia', COLOMBIA]]);
  });
  dash.draw('c-gii', (el) => {
    const g = dash.data('gii'); if (g.status !== 'ok') { el.textContent = '—'; return; } const c = g.data.find((r) => r.pais === 'Colombia');
    concl(el, 'Colombia es 7.ª de 17 en la región y ' + c.gii_2026_posicion + '.ª del mundo. Está igual en insumos (' + c.insumos_posicion + '.º) que en productos (' + c.productos_posicion + '.º), lo que indica una relación equilibrada entre capacidades y resultados. Brasil y México obtienen mejores posiciones en productos que en insumos.');
  });

  dash.draw('ch-es', (el) => {
    el.replaceChildren(); if (!OX.ok(el, ['es'])) return;
    const all = filasES(); const lac = all.find((r) => /^América Latina/.test(r.p)); const mundo = all.find((r) => /^Todos/.test(r.p));
    const d = all.filter((r) => !/promedio/.test(r.p) && r.v != null).map((r) => ({ n: r.p + (r.p === 'Colombia' ? ' ' + r.a : ''), v: r.v, col: r.p === 'Colombia' })).sort((a, b) => b.v - a.v);
    if (!d.length) { el.textContent = 'Este indicador no está disponible para ese tamaño.'; return; }
    const W = 900, H = 300, b = 80, x = d3.scaleBand().domain(d.map((r) => r.n)).range([90, W - 10]).padding(.2), y = d3.scaleLinear().domain([0, Math.max(100 * (rg.ind === 'producto' || rg.ind === 'proceso' || rg.ind === 'web' ? 1 : 0.6), d3.max(d, (r) => r.v) * 1.1)]).range([H - b, 14]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).style('width', '100%').attr('role', 'img').attr('aria-label', d.map((r) => r.n + ' ' + pct(r.v)).join('; '));
    y.ticks(5).forEach((t) => { svg.append('line').attr('x1', 36).attr('x2', W - 10).attr('y1', y(t)).attr('y2', y(t)).attr('stroke', '#EEF0EB'); svg.append('text').attr('x', 30).attr('y', y(t) + 4).attr('text-anchor', 'end').attr('class', 'cx-fila').text(t); });
    svg.selectAll('rect.b').data(d).join('rect').attr('class', 'b').attr('x', (r) => x(r.n)).attr('width', x.bandwidth()).attr('rx', 4).attr('fill', (r) => (r.col ? COLOMBIA : '#B8C4D4')).attr('y', (r) => y(r.v)).attr('height', (r) => H - b - y(r.v)).append('title').text((r) => r.n + ': ' + pct(r.v));
    svg.selectAll('text.v').data(d).join('text').attr('class', 'cx-val').attr('x', (r) => x(r.n) + x.bandwidth() / 2).attr('y', (r) => y(r.v) - 5).attr('text-anchor', 'middle').text((r) => f1(r.v));
    svg.selectAll('text.l').data(d).join('text').attr('class', 'cx-fila').attr('transform', (r) => 'translate(' + (x(r.n) + x.bandwidth() / 2 + 4) + ',' + (H - b + 12) + ') rotate(-40)').attr('text-anchor', 'end').style('font-weight', (r) => (r.col ? 800 : 400)).text((r) => r.n);
    [[lac, '#16263D', 'América Latina y el Caribe'], [mundo, '#7C8AA0', 'Todos los países']].forEach(([r, c, n]) => { if (!r || r.v == null) return; svg.append('line').attr('x1', 36).attr('x2', W - 10).attr('y1', y(r.v)).attr('y2', y(r.v)).attr('stroke', c).attr('stroke-dasharray', '5 4'); svg.append('text').attr('x', W - 12).attr('y', y(r.v) - 5).attr('text-anchor', 'end').attr('class', 'cx-fila').style('fill', c).text(n + ': ' + pct(r.v)); });
  });
  dash.draw('c-es', (el) => {
    const all = filasES(); if (!all) { el.textContent = '—'; return; }
    const lac = all.find((r) => /^América Latina/.test(r.p)); const pa = all.filter((r) => !/promedio/.test(r.p) && r.v != null);
    const c23 = all.find((r) => r.p === 'Colombia' && r.a === '2023'), c17 = all.find((r) => r.p === 'Colombia' && r.a === '2017');
    const orden = pa.slice().sort((a, b) => b.v - a.v); const pos = c23 && c23.v != null ? orden.findIndex((r) => r === c23) + 1 : null;
    let t = 'En Colombia, el ' + (c23 && c23.v != null ? pct(c23.v) : 's. d.') + ' de las empresas ' + NOMIND[rg.ind] + ' (2023), frente al ' + (lac && lac.v != null ? pct(lac.v) : 's. d.') + ' del promedio regional' + (pos ? '; ocupa el lugar ' + pos + ' de ' + orden.length + ' observaciones' : '') + '.';
    if (c17 && c17.v != null) t += ' En 2017 la cifra era ' + pct(c17.v) + '.';
    if (rg.ind === 'producto' || rg.ind === 'proceso') t += ' La caída de 2023 también aparece en México y Paraguay; puede deberse a un cambio de cuestionario y debe confirmarse con la próxima ronda.';
    concl(el, t);
  });

  dash.draw('ch-brecha', (el) => {
    el.replaceChildren(); if (!OX.ok(el, ['es'])) return;
    const d = dash.data('es').data; const c = d.find((r) => r.pais === 'Colombia' && r.anio === '2017'), l = d.find((r) => /^América Latina/.test(r.pais));
    const T = [['pequenas', 'Pequeñas'], ['medianas', 'Medianas'], ['grandes', 'Grandes']];
    const W = 440, H = 240, b = 30, x0 = d3.scaleBand().domain(T.map((t) => t[1])).range([30, W - 10]).padding(.25), x1 = d3.scaleBand().domain(['c', 'l']).range([0, x0.bandwidth()]).padding(.1), y = d3.scaleLinear().domain([0, 100]).range([H - b, 12]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).style('width', '100%').attr('role', 'img').attr('aria-label', 'Producto nuevo por tamaño, Colombia 2017 y región');
    T.forEach(([k, n]) => {
      [['c', +c['producto_' + k], COLOMBIA], ['l', +l['producto_' + k], '#16263D']].forEach(([s, v, col]) => {
        svg.append('rect').attr('x', x0(n) + x1(s)).attr('width', x1.bandwidth()).attr('y', y(v)).attr('height', H - b - y(v)).attr('rx', 4).attr('fill', col);
        svg.append('text').attr('x', x0(n) + x1(s) + x1.bandwidth() / 2).attr('y', y(v) - 5).attr('text-anchor', 'middle').attr('class', 'cx-val').text(f1(v));
      });
      svg.append('text').attr('x', x0(n) + x0.bandwidth() / 2).attr('y', H - 10).attr('text-anchor', 'middle').attr('class', 'cx-fila').text(n);
    });
    OX.legend(el, [['Colombia 2017', COLOMBIA], ['Promedio América Latina y el Caribe', '#16263D']]);
  });
  dash.draw('c-brecha', (el) => {
    const d = dash.data('es'); if (d.status !== 'ok') { el.textContent = '—'; return; } const c = d.data.find((r) => r.pais === 'Colombia' && r.anio === '2017');
    concl(el, 'En Colombia la distancia entre grandes y pequeñas era de ' + f1(c.producto_grandes - c.producto_pequenas) + ' puntos en 2017, mayor que en el promedio regional. Las grandes colombianas se ubicaban muy por encima de la región y las pequeñas también superaban el promedio, con menor diferencia. La brecha entre tamaños es un indicador relevante para la política de MiPymes.');
  });

  dash.draw('ch-perfil', (el) => {
    el.replaceChildren(); if (!OX.ok(el, ['es'])) return;
    const d = dash.data('es').data; const c = d.find((r) => r.pais === 'Colombia' && r.anio === '2023'), l = d.find((r) => /^América Latina/.test(r.pais));
    const I = [['producto_pequenas', 'Producto nuevo'], ['proceso_pequenas', 'Innovación de proceso'], ['id_medianas', 'I+D (medianas)'], ['certificacion_pequenas', 'Certificación de calidad'], ['web_pequenas', 'Sitio web propio']];
    const W = 440, lab = 160, rh = 40, H = I.length * rh + 10, x = d3.scaleLinear().domain([0, 100]).range([lab, W - 40]);
    const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).style('width', '100%').attr('role', 'img').attr('aria-label', 'Perfil de Colombia 2023 frente a la región');
    I.forEach(([k, n], i) => {
      const y = 8 + i * rh, vc = +c[k], vl = +l[k];
      svg.append('text').attr('x', lab - 10).attr('y', y + 16).attr('text-anchor', 'end').attr('class', 'cx-fila').text(n);
      svg.append('rect').attr('x', lab).attr('y', y + 4).attr('width', x(100) - lab).attr('height', 18).attr('rx', 4).attr('fill', '#EEF0EB');
      svg.append('rect').attr('x', lab).attr('y', y + 4).attr('width', x(vc) - lab).attr('height', 18).attr('rx', 4).attr('fill', vc >= vl ? COLOMBIA : '#E57373');
      svg.append('rect').attr('x', x(vl) - 1.5).attr('y', y).attr('width', 3).attr('height', 26).attr('fill', '#16263D');
      svg.append('text').attr('x', x(Math.max(vc, vl)) + 6).attr('y', y + 17).attr('class', 'cx-val').text(f1(vc) + ' / ' + f1(vl));
    });
    OX.legend(el, [['Colombia por encima', COLOMBIA], ['Colombia por debajo', '#E57373'], ['Promedio regional', '#16263D']]);
  });
  dash.draw('c-perfil', (el) => {
    const d = dash.data('es'); if (d.status !== 'ok') { el.textContent = '—'; return; }
    concl(el, 'Las pequeñas empresas colombianas tienen una presencia digital (sitio web) similar a la de la región y valores inferiores en innovación de producto, de proceso y en I+D (medición de 2023, que debe leerse con cautela). En estos datos, la digitalización básica no se acompaña de mayor innovación.');
  });

  function montarRegion() {
    const a = $('rg-ind'), b = $('rg-tam'); if (!a) return;
    const re = () => ['ch-es', 'c-es'].forEach((n) => dash.draw(n));
    a.addEventListener('change', () => { rg.ind = a.value; re(); }); b.addEventListener('change', () => { rg.tam = b.value; re(); });
  }
  montarRegion();
})();
