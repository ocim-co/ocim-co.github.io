(function () {
  const OX = window.OX; if (!OX) return;
  const f1 = OX.f1, f0 = OX.f0, pct = OX.pct, okv = OX.okv;
  const sinDatos = (el) => { el.textContent = dash.data('ind').status === 'ok' ? 'No hay datos suficientes para este grupo.' : '—'; };
  const ORDEN = ['DUI', 'Mixto STI+DUI', 'STI', 'Solo adquisición de tecnología', 'Sin ACTI identificable'];
  const TAM = ['Micro', 'Pequeña', 'Mediana', 'Grande'];
  const NIV = ['Alta', 'Media-alta', 'Media', 'Media-baja', 'Baja'];
  const st = (o) => Object.assign({}, OX.st, o);
  const val = (rows, l, g) => { const r = OX.find(rows, l, g); return okv(r) ? r.value : null; };

  // Tooltip dentro del dibujo
  function tipOf(el) { let t = el.querySelector(':scope > .ox-tip'); if (!t) { t = document.createElement('div'); t.className = 'ox-tip'; t.hidden = true; el.appendChild(t); } return t; }
  function bind(el, node, text) {
    node.addEventListener('pointerenter', () => { const t = tipOf(el); t.textContent = text; t.hidden = false; });
    node.addEventListener('pointermove', (e) => { const t = tipOf(el); const b = el.getBoundingClientRect(); let x = e.clientX - b.left + 12; if (x + 260 > b.width) x = Math.max(0, b.width - 262); t.style.left = x + 'px'; t.style.top = (e.clientY - b.top + 12) + 'px'; });
    node.addEventListener('pointerleave', () => { tipOf(el).hidden = true; });
  }

  // Barras apiladas: una fila por categoría, segmentos = modos (suman 100 %)
  function stacks(el, filas, aria) {
    el.replaceChildren();
    const box = document.createElement('div'); box.className = 'ox-bars'; box.setAttribute('role', 'img');
    const visibles = filas.filter((f) => f.ok);
    box.setAttribute('aria-label', aria + ': ' + visibles.map((f) => f.label + ', DUI ' + pct(f.seg.DUI)).join('; '));
    for (const f of filas) {
      const row = document.createElement('div'); row.className = 'ox-row' + (f.sel ? ' ox-sel' : '');
      const lab = document.createElement('span'); lab.className = 'ox-lab'; lab.textContent = f.label;
      const tr = document.createElement('div'); tr.className = 'ox-stack';
      const v = document.createElement('span'); v.className = 'ox-val';
      if (!f.ok) { v.textContent = f.n == null ? 's. d.' : 'oculto'; v.classList.add('ox-oculto'); }
      else {
        for (const m of ORDEN) {
          const x = f.seg[m]; if (x == null || x <= 0) continue;
          const s = document.createElement('div'); s.style.width = x + '%'; s.style.background = OX.modoColor(m);
          if (f.sel === false) s.style.opacity = '0.45';
          tr.appendChild(s);
        }
        v.textContent = pct(f.seg.DUI);
      }
      row.append(lab, tr, v);
      bind(el, row, f.label + (f.ok ? ': ' + ORDEN.map((m) => m + ' ' + pct(f.seg[m])).join(' · ') + ' · base ' + f0(f.n) + ' empresas' : f.n == null ? ': sin datos' : ': oculto, base de ' + f0(f.n) + ' empresas'));
      box.appendChild(row);
    }
    el.appendChild(box);
    const p = document.createElement('p'); p.className = 'ox-base'; p.textContent = 'La cifra a la derecha es el porcentaje DUI. Se ocultan las filas con menos de 30 empresas.'; el.appendChild(p);
  }
  function fila(label, rows, sel) {
    const seg = {}; let n = null;
    for (const m of ORDEN) { const r = OX.find(rows, m); if (r) { seg[m] = r.value; n = r.n; } }
    const ok = n != null && n >= OX.MIN_N && seg.DUI != null;
    return { label, seg, n, ok, sel };
  }

  // KPIs
  dash.draw('d-dui-pct', (el) => { const r = OX.get('modo'); const v = r ? val(r, 'DUI') : null; el.textContent = r == null ? '—' : v == null ? 's. d.' : f1(v) + ' %'; });
  dash.draw('d-dui-lat', (el) => { const r = OX.get('limite_edit'); const v = r ? val(r, 'Sin ACTI con prácticas DUI en una sola dimensión') : null; el.textContent = r == null ? '—' : v == null ? 's. d.' : f1(v) + ' %'; });
  dash.draw('d-dui-acti', (el) => {
    const d = dash.data('imim'); if (d.status !== 'ok') { el.textContent = '—'; return; }
    const r = d.data.find((x) => x.encuesta === OX.st.enc && x.nivel === OX.st.niv && x.tamano === OX.st.tam);
    const v = r ? OX.num(r.peso_dui_en_acti) : null; el.textContent = v == null ? 's. d.' : f1(v) + ' %';
  });

  // Tamaño
  dash.draw('ch-dui-tamano', (el) => {
    if (!OX.ok(el, ['ind'])) return;
    const filas = TAM.map((t) => fila(t, OX.get('modo', st({ tam: t })), OX.st.tam === 'MiPymes' ? (t === 'Grande' ? false : undefined) : t === OX.st.tam));
    stacks(el, filas, 'Modo de innovación por tamaño');
  });
  dash.draw('c-dui-tamano', (el) => {
    if (dash.data('ind').status !== 'ok') { el.textContent = '—'; return; }
    const v = TAM.map((t) => ({ t, d: val(OX.get('modo', st({ tam: t })), 'DUI'), m: val(OX.get('modo', st({ tam: t })), 'Mixto STI+DUI') }));
    const mi = v.slice(0, 3).filter((x) => x.d != null);
    if (mi.length < 2) return sinDatos(el);
    const hi = mi.reduce((a, b) => (b.d > a.d ? b : a)), lo = mi.reduce((a, b) => (b.d < a.d ? b : a));
    const g = v[3];
    const NOM = { Micro: 'microempresas', 'Pequeña': 'pequeñas', Mediana: 'medianas' };
    let txt = 'El modo DUI está en todos los tamaños: va de ' + pct(lo.d) + ' en las ' + NOM[lo.t] + ' a ' + pct(hi.d) + ' en las ' + NOM[hi.t] + '. ';
    txt += hi.t === 'Micro' ? 'Aquí las más pequeñas son las más DUI. ' : hi.t === 'Mediana' ? 'Crece con el tamaño porque una empresa más grande tiene más áreas, clientes y proveedores de los que aprender, pero la micro también aprende en la práctica. ' : 'El punto más alto está en las pequeñas. ';
    if (g && g.d != null && g.m != null) txt += 'En las grandes el DUI puro es ' + pct(g.d) + ' y el mixto ' + pct(g.m) + ': en las grandes, el aprendizaje práctico tiende a combinarse con investigación.';
    el.textContent = txt;
  });

  // Intensidad tecnológica
  dash.draw('ch-dui-nivel', (el) => {
    if (!OX.ok(el, ['ind'])) return;
    stacks(el, NIV.map((n) => fila(n, OX.get('modo', st({ niv: n })), OX.st.niv === 'Todos' ? undefined : n === OX.st.niv)), 'Modo de innovación por intensidad tecnológica');
  });
  dash.draw('c-dui-nivel', (el) => {
    if (dash.data('ind').status !== 'ok') { el.textContent = '—'; return; }
    const v = NIV.map((n) => ({ n, d: val(OX.get('modo', st({ niv: n })), 'DUI'), m: val(OX.get('modo', st({ niv: n })), 'Mixto STI+DUI') })).filter((x) => x.d != null);
    if (v.length < 2) return sinDatos(el);
    const ds = v.map((x) => x.d), rango = Math.max(...ds) - Math.min(...ds);
    const alta = v.find((x) => x.n === 'Alta'), baja = v.find((x) => x.n === 'Baja');
    let txt = 'Entre niveles tecnológicos el DUI puro varía ' + f1(rango) + ' puntos (de ' + pct(Math.min(...ds)) + ' a ' + pct(Math.max(...ds)) + '). ';
    txt += rango < 5 ? 'Es casi igual en sectores de alta y de baja tecnología: aprender haciendo no es propio de los sectores tradicionales. ' : 'Hay diferencias, pero el DUI aparece en todos los niveles. ';
    if (alta && baja && alta.m != null && baja.m != null) txt += 'Lo que sí cambia es el modo mixto: ' + pct(alta.m) + ' en intensidad alta frente a ' + pct(baja.m) + ' en baja.';
    el.textContent = txt;
  });

  // Sectores (tabla de sectores de MiPymes)
  // Registros idénticos: en algunas actividades una parte de los registros del DANE repite exactamente
  // las respuestas de otros (bloque_identico, % de la actividad). Desde REP_MIN se advierte y la cifra
  // no se usa en las conclusiones automáticas.
  const REP_MIN = 10;
  function sectRows() {
    const d = dash.data('sect'); if (d.status !== 'ok') return null;
    return d.data.filter((r) => OX.st.enc === 'Total' || r.encuesta === OX.st.enc)
      .map((r) => { const rep = OX.num(r.bloque_identico); const alerta = rep != null && rep >= REP_MIN; return { label: r.sector + (OX.st.enc === 'Total' ? (r.encuesta === 'Manufactura' ? ' (M)' : ' (S)') : '') + (alerta ? ' †' : ''), value: OX.num(r.DUI), n: OX.num(r.empresas), mix: OX.num(r['Mixto STI+DUI']), rep, alerta, raw: r }; })
      .filter((r) => r.value != null && r.n >= OX.MIN_N).sort((a, b) => b.value - a.value);
  }
  dash.draw('ch-dui-sector', (el) => {
    if (!OX.ok(el, ['sect'])) return;
    const r = sectRows(); const show = r.slice(0, 15);
    OX.hbars(el, show.map((d) => ({ label: d.label, value: d.value, n: d.n, color: OX.modoColor('DUI'), tipExtra: 'mixto ' + pct(d.mix) + (d.alerta ? '; ' + pct(d.rep) + ' de registros con cifras idénticas a otros' : '') })), { aria: 'Porcentaje DUI por actividad' });
    if (r.length > show.length) { const p = document.createElement('p'); p.className = 'ox-base'; p.textContent = 'Se muestran las 15 actividades con mayor porcentaje DUI de ' + r.length + '. (M) manufactura, (S) servicios y comercio.'; el.appendChild(p); }
    const al = r.filter((d) => d.alerta);
    if (al.length) {
      const p = document.createElement('p'); p.className = 'ox-aviso ox-aviso-rep';
      p.textContent = '† Cifras con cautela. En ' + al.map((d) => d.label.replace(/ \((M|S)\)| †/g, '') + ' (' + pct(d.rep) + ')').join(', ') +
        ', esa proporción de los registros del DANE comparte exactamente las mismas cifras de dinero y empleo con otros registros de la actividad, aunque sus respuestas sí/no difieren. El patrón es compatible con un promedio por grupos para anonimizar los datos (inferencia del observatorio, no documentada por el DANE). Como las cifras de inversión son iguales, en alojamiento, aguas residuales y residuos el porcentaje mixto no es interpretable, y el tamaño por ingresos tampoco es confiable. Estas actividades no se usan en las conclusiones.' +
        (al.some((d) => !show.includes(d)) ? ' Algunas no están entre las 15 que muestra el gráfico.' : '');
      el.appendChild(p);
    }
  });
  dash.draw('c-dui-sector', (el) => {
    const r = sectRows(); if (!r) { el.textContent = '—'; return; } if (r.length < 3) return sinDatos(el);
    const rc = r.filter((d) => !d.alerta); if (rc.length < 3) return sinDatos(el);
    const t = rc.slice(0, 3), b = rc[rc.length - 1];
    const nom = (d) => d.label.replace(/ \((M|S)\)| †/g, '');
    const conDui = rc.filter((d) => d.value >= 5).length;
    el.textContent = 'Las actividades con más MiPymes DUI son ' + t.map((d) => nom(d) + ' (' + pct(d.value) + ')').join(', ') + '. En ' + conDui + ' de las ' + rc.length + ' actividades al menos 5 de cada 100 MiPymes son DUI, lo que sugiere un modo extendido entre actividades. La menor proporción está en ' + nom(b) + ' (' + pct(b.value) + ')' + (b.mix != null && b.mix > 2 * b.value ? ', donde predomina el modo mixto (' + pct(b.mix) + ').' : '.');
  });

  // Inversión por modo
  const INV = [['I+D y propiedad intelectual', 1], ['Maquinaria, TIC y edificaciones', 3], ['Diseño, capacitación, consultoría, organización y mercadeo', 2]];
  dash.draw('ch-dui-inv', (el) => {
    if (!OX.ok(el, ['ind'])) return;
    const rows = OX.get('pol_inv_modo'); el.replaceChildren();
    OX.legend(el, [['I+D y propiedad intelectual', OX.C()[1]], ['Maquinaria, TIC y edificaciones', OX.C()[3]], ['Diseño, capacitación y otras', OX.C()[2]]]);
    const box = document.createElement('div'); box.className = 'ox-bars'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Composición de la inversión en ACTI por modo');
    for (const m of ['DUI', 'Mixto STI+DUI', 'STI', 'Solo adquisición de tecnología']) {
      const row = document.createElement('div'); row.className = 'ox-row' + (m === 'DUI' ? ' ox-sel' : '');
      const lab = document.createElement('span'); lab.className = 'ox-lab'; lab.textContent = m;
      const tr = document.createElement('div'); tr.className = 'ox-stack'; const v = document.createElement('span'); v.className = 'ox-val';
      const segs = INV.map(([g, c]) => ({ g, c, r: OX.find(rows, m, g) }));
      const n = segs[0].r ? segs[0].r.n : null;
      if (n == null || n < OX.MIN_N) { v.textContent = n == null ? 's. d.' : 'oculto'; v.classList.add('ox-oculto'); }
      else { for (const s of segs) { if (!s.r || !(s.r.value > 0)) continue; const d = document.createElement('div'); d.style.width = s.r.value + '%'; d.style.background = OX.C()[s.c]; tr.appendChild(d); } v.textContent = pct(segs[2].r ? segs[2].r.value : null); }
      row.append(lab, tr, v);
      bind(el, row, m + ': ' + segs.map((s) => s.g + ' ' + pct(s.r ? s.r.value : null)).join(' · ') + (n != null ? ' · base ' + f0(n) + ' empresas que invirtieron' : ''));
      box.appendChild(row);
    }
    el.appendChild(box);
    const p = document.createElement('p'); p.className = 'ox-base'; p.textContent = 'La cifra a la derecha es la parte invertida en diseño, capacitación, consultoría, organización y mercadeo.'; el.appendChild(p);
  });
  dash.draw('c-dui-inv', (el) => {
    const rows = OX.get('pol_inv_modo'); if (!rows || !rows.length) return sinDatos(el);
    const maq = OX.find(rows, 'DUI', INV[1][0]), apr = OX.find(rows, 'DUI', INV[2][0]), id = OX.find(rows, 'DUI', INV[0][0]);
    if (!maq || maq.n < OX.MIN_N) return sinDatos(el);
    el.textContent = 'De cada 100 pesos que las empresas DUI invierten en ACTI, ' + f0(maq.value) + ' van a maquinaria, TIC y edificaciones, ' + f0(apr ? apr.value : 0) + ' a aprender a usarlas (diseño, capacitación, consultoría, organización y mercadeo) y menos de ' + f0(Math.max(1, Math.ceil(id ? id.value : 0))) + ' a I+D. En las empresas DUI, la inversión se concentra en tecnología y en las actividades para incorporarla; el gasto en aprendizaje es difícil de registrar contablemente.';
  });

  // Resultados por modo
  const RES = ['Innovó en proceso', 'Innovó en organización o comercialización', 'Innovó en producto', 'Impacto alto en ventas o productividad', 'Marcas', 'Producto nuevo para el mercado'];
  dash.draw('ch-dui-logros', (el) => {
    if (!OX.ok(el, ['ind'])) return;
    const rows = OX.get('resultado_por_modo'); const items = [];
    for (const g of RES) for (const m of ['DUI', 'Mixto STI+DUI', 'STI']) { const r = OX.find(rows, m, g); if (r) items.push({ ...r, label: g + ' · ' + (m === 'Mixto STI+DUI' ? 'Mixto' : m), color: OX.modoColor(m), group: '' }); }
    OX.hbars(el, items, { max: 100, aria: 'Resultados de innovación por modo' });
  });
  dash.draw('c-dui-logros', (el) => {
    const rows = OX.get('resultado_por_modo'); if (!rows || !rows.length) return sinDatos(el);
    const g = (m, x) => { const r = OX.find(rows, m, x); return okv(r) ? r.value : null; };
    const pd = g('DUI', 'Innovó en proceso'), prd = g('DUI', 'Innovó en producto'), prm = g('Mixto STI+DUI', 'Innovó en producto'), nd = g('DUI', 'Producto nuevo para el mercado'), nm = g('Mixto STI+DUI', 'Producto nuevo para el mercado');
    if (pd == null || prd == null) return sinDatos(el);
    el.textContent = 'La empresa DUI innova sobre todo en procesos (' + pct(pd) + ') y en organización o mercadeo, y menos en productos (' + pct(prd) + (prm != null ? ', frente a ' + pct(prm) + ' de las mixtas' : '') + '). La proporción con productos nuevos para el mercado es baja (' + pct(nd) + (nm != null ? ' frente a ' + pct(nm) + ' en el mixto' : '') + '). La literatura asocia este patrón con la menor vinculación con conocimiento científico, que favorece las mejoras incrementales.';
  });

  // Prácticas DUI
  dash.draw('ch-dui-prac', (el) => {
    if (!OX.ok(el, ['ind'])) return;
    const rows = OX.get('practicas').filter((d) => /^DUI/.test(d.group));
    OX.hbars(el, rows.map((d) => ({ ...d, color: d.group === 'DUI interno' ? OX.C()[2] : d.group === 'DUI con usuarios' ? '#A9530D' : '#FBB46B', tipExtra: d.group })), { aria: 'Prácticas DUI' });
    OX.legend(el, [['Interno', OX.C()[2]], ['Con usuarios', '#A9530D'], ['Externo', '#FBB46B']]);
  });
  dash.draw('c-dui-prac', (el) => {
    const rows = (OX.get('practicas') || []).filter((d) => /^DUI/.test(d.group) && okv(d)); if (!rows.length) return sinDatos(el);
    const t = rows.slice().sort((a, b) => b.value - a.value);
    const cli = OX.find(rows, 'Ideas de clientes'), cap = OX.find(rows, 'Capacitación o personal en cursos de 40 h o más');
    el.textContent = 'La práctica más extendida es «' + t[0].label.toLowerCase() + '» (' + pct(t[0].value) + '), seguida de «' + t[1].label.toLowerCase() + '» (' + pct(t[1].value) + '). Los clientes inspiran ideas al ' + (cli ? pct(cli.value) : 's. d.') + ' y la capacitación de 40 horas o más llega al ' + (cap ? pct(cap.value) : 's. d.') + '. El frente interno es el más común; la cooperación formal con clientes y proveedores es el menos frecuente.';
  });

  // Registro en los filtros compartidos
  ['d-dui-pct', 'd-dui-lat', 'd-dui-acti', 'ch-dui-tamano', 'c-dui-tamano', 'ch-dui-nivel', 'c-dui-nivel', 'ch-dui-sector', 'c-dui-sector', 'ch-dui-inv', 'c-dui-inv', 'ch-dui-logros', 'c-dui-logros', 'ch-dui-prac', 'c-dui-prac'].forEach((n) => { if (!OX.DRAWS.includes(n)) OX.DRAWS.push(n); });
  document.querySelectorAll('#leyenda-dui [data-color]').forEach((i) => { const k = +i.getAttribute('data-color'); i.style.background = OX.C()[k] || 'var(--cds-chart-muted)'; });
})();
