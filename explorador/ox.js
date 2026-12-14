(function () {
  const OX = (window.OX = window.OX || {});
  OX.st = { enc: 'Total', niv: 'Todos', tam: 'MiPymes', q: '', sec: '', dep: '' };
  const loc = d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['$', ''] });
  const f1 = loc.format(',.1f'), f0 = loc.format(',.0f'), f2 = loc.format(',.2f');
  OX.f1 = f1; OX.f0 = f0;
  OX.pct = (v) => (v == null ? 's. d.' : f1(v) + ' %');
  OX.num = (v) => { if (v == null || v === '') return null; const x = +String(v).replace(',', '.'); return isFinite(x) ? x : null; };
  OX.MIN_N = 30;
  // Paleta de la identidad del observatorio: 0 Mixto (verde), 1 STI (azul), 2 DUI (naranja), 3 adquisición (gris pizarra).
  const MARCA = ['#27AE60', '#2E86DE', '#F28C28', '#7C8AA0'];
  const C = () => MARCA.concat((dash.colors || []).slice(4));
  OX.C = C;
  OX.grpColor = (g) => { const c = C(); return g === 'STI' ? c[1] : g === 'DUI' ? c[2] : g === 'Adquisición' ? c[3] : 'var(--cds-chart-muted)'; };
  OX.modoColor = (m) => { const c = C(); return m === 'Mixto STI+DUI' ? c[0] : m === 'STI' ? c[1] : m === 'DUI' ? c[2] : m === 'Solo adquisición de tecnología' ? c[3] : 'var(--cds-chart-muted)'; };
  OX.MODOS = ['Mixto STI+DUI', 'STI', 'DUI', 'Solo adquisición de tecnología', 'Sin ACTI identificable'];

  // Índice de la tabla de indicadores
  OX.idx = function () {
    const d = dash.data('ind');
    if (d.status !== 'ok') return null;
    if (OX._raw === d.data && OX._map) return OX._map;
    const m = new Map();
    for (const r of d.data) {
      const k = r.encuesta + '|' + r.nivel + '|' + r.tamano + '|' + r.seccion;
      let a = m.get(k); if (!a) m.set(k, (a = []));
      a.push({ label: r.indicador, group: r.grupo || '', value: OX.num(r.valor), n: OX.num(r.base_n), unidad: r.unidad, calidad: r.calidad, raw: r });
    }
    OX._raw = d.data; OX._map = m; return m;
  };
  OX.get = function (sec, st) {
    st = st || OX.st; const m = OX.idx(); if (!m) return null;
    return m.get(st.enc + '|' + st.niv + '|' + st.tam + '|' + sec) || [];
  };
  OX.nombreGrupo = function (st) {
    st = st || OX.st;
    const enc = st.enc === 'Total' ? 'manufactura, servicios y comercio' : st.enc.toLowerCase();
    const tam = st.tam === 'MiPymes' ? 'MiPymes' : st.tam === 'Grande' ? 'grandes empresas' : st.tam === 'Micro' ? 'microempresas' : st.tam === 'Pequeña' ? 'pequeñas empresas' : 'medianas empresas';
    const niv = st.niv === 'Todos' ? '' : ', intensidad tecnológica ' + st.niv.toLowerCase();
    return tam + ' de ' + enc + niv;
  };

  // Estado de carga: devuelve true si se puede dibujar
  OX.ok = function (el, ids) {
    for (const id of ids) {
      const s = dash.data(id).status;
      if (s === 'error') { el.textContent = 'No se pudieron cargar los datos de esta gráfica.'; return false; }
      if (s !== 'ok') { el.textContent = '—'; return false; }
    }
    return true;
  };

  // Tooltip dentro del dibujo
  function tip(el) {
    let t = el.querySelector(':scope > .ox-tip');
    if (!t) { t = document.createElement('div'); t.className = 'ox-tip'; t.hidden = true; el.appendChild(t); }
    return t;
  }
  function bindTip(el, node, text) {
    node.addEventListener('pointerenter', () => { const t = tip(el); t.textContent = text; t.hidden = false; });
    node.addEventListener('pointermove', (e) => { const t = tip(el); const b = el.getBoundingClientRect(); let x = e.clientX - b.left + 12; if (x + 260 > b.width) x = Math.max(0, b.width - 262); t.style.left = x + 'px'; t.style.top = (e.clientY - b.top + 12) + 'px'; });
    node.addEventListener('pointerleave', () => { tip(el).hidden = true; });
  }

  // Barras horizontales en HTML
  OX.hbars = function (el, items, o) {
    o = o || {};
    el.replaceChildren();
    if (!items.length) { el.textContent = 'No hay datos para este grupo. Pruebe con otro filtro.'; return; }
    const vis = items.filter((d) => d.value != null && !(d.n != null && d.n < OX.MIN_N && !o.noBase));
    const max = o.max || d3.max(vis, (d) => d.value) || 1;
    const box = document.createElement('div'); box.className = 'ox-bars'; box.setAttribute('role', 'img');
    box.setAttribute('aria-label', (o.aria || 'Gráfico de barras') + ': ' + vis.slice(0, 5).map((d) => d.label + ' ' + (o.fmt || OX.pct)(d.value)).join('; '));
    for (const d of items) {
      const row = document.createElement('div'); row.className = 'ox-row' + (d.sel ? ' ox-sel' : '');
      const lab = document.createElement('span'); lab.className = 'ox-lab'; lab.textContent = d.label;
      const tr = document.createElement('div'); tr.className = 'ox-track';
      const val = document.createElement('span'); val.className = 'ox-val';
      const oculto = d.value == null || (!o.noBase && d.n != null && d.n < OX.MIN_N);
      if (oculto) { val.textContent = d.value == null ? 'suprimido' : 'oculto'; val.classList.add('ox-oculto'); }
      else {
        const fi = document.createElement('div'); fi.className = 'ox-fill';
        fi.style.width = Math.max(0, Math.min(100, (100 * d.value) / max)) + '%';
        fi.style.background = d.color || OX.grpColor(d.group);
        if (d.sel === false) fi.style.opacity = '0.35';
        tr.appendChild(fi);
        val.textContent = (o.fmt || OX.pct)(d.value);
      }
      row.append(lab, tr, val);
      const t = d.label + ': ' + (oculto ? (d.value == null ? 'valor suprimido por confidencialidad' : 'oculto, base de ' + d.n + ' empresas') : (o.fmt || OX.pct)(d.value)) + (d.group ? ' · ' + d.group : '') + (d.n != null && !o.noBase ? ' · base ' + f0(d.n) + ' empresas' : '') + (d.tipExtra ? ' · ' + d.tipExtra : '');
      bindTip(el, row, t);
      box.appendChild(row);
    }
    el.appendChild(box);
    if (!o.noBase) {
      const ns = Array.from(new Set(items.map((d) => d.n).filter((n) => n != null))).sort((a, b) => a - b);
      if (ns.length) { const p = document.createElement('p'); p.className = 'ox-base'; p.textContent = 'Base: ' + (ns.length === 1 ? f0(ns[0]) : f0(ns[0]) + ' a ' + f0(ns[ns.length - 1])) + ' empresas. Se ocultan los valores con menos de 30.'; el.appendChild(p); }
    }
  };
  OX.legend = function (el, pairs) {
    const l = document.createElement('div'); l.className = 'ox-leg';
    for (const [name, color] of pairs) { const s = document.createElement('span'); const i = document.createElement('i'); i.style.background = color; s.append(i, document.createTextNode(name)); l.appendChild(s); }
    el.appendChild(l);
  };
  const okv = (d) => d && d.value != null && !(d.n != null && d.n < OX.MIN_N);
  OX.okv = okv;
  OX.find = (rows, label, group) => (rows || []).find((r) => r.label === label && (group == null || r.group === group));

  // Valores marcados sueltos (data-where)
  function parseWhere(s) { const o = {}; (s || '').split('&').forEach((p) => { const i = p.indexOf('='); if (i > 0) o[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1)); }); return o; }
  dash.draw('dato', (el) => {
    const id = el.getAttribute('data-source'), f = el.getAttribute('data-field');
    const d = dash.data(id);
    if (d.status !== 'ok') { el.textContent = '—'; return; }
    const w = parseWhere(el.getAttribute('data-where'));
    const r = d.data.find((row) => Object.keys(w).every((k) => String(row[k]) === w[k]));
    const v = r ? OX.num(r[f]) : null;
    const fmt = el.getAttribute('data-fmt');
    el.textContent = v == null ? 's. d.' : fmt === 'pct' ? f1(v) + ' %' : fmt === 'int' ? f0(v) : fmt === 'ent' ? f0(v) : fmt === 'dec2' ? f2(v) : f1(v);
  });

  // Pestañas
  const TABS_EDIT = ['cuantas', 'como', 'dui', 'logran', 'frena', 'apoyo', 'explorar'];
  function abrir(name, push) {
    const secs = document.querySelectorAll('.ox-sec');
    if (!Array.from(secs).some((s) => s.getAttribute('data-sec') === name)) name = 'inicio';
    secs.forEach((s) => { s.hidden = s.getAttribute('data-sec') !== name; });
    document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.getAttribute('data-tab') === name ? 'true' : 'false'));
    document.querySelectorAll('#filtros').forEach((f) => { f.hidden = !TABS_EDIT.includes(name); });
    if (push !== false && dash.setLink) dash.setLink(name);
  }
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => abrir(b.getAttribute('data-tab'))));
  document.querySelectorAll('[data-ir]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); abrir(a.getAttribute('data-ir')); window.scrollTo({ top: 0 }); }));
  abrir((location.hash || '').replace('#', '') || 'inicio', false);

  // Colores de la leyenda fija
  document.querySelectorAll('[data-color]').forEach((i) => { const k = +i.getAttribute('data-color'); i.style.background = k === 3 ? (C()[3] || 'var(--cds-chart-muted)') : C()[k]; });

  // Filtros
  OX.DRAWS = ['grupo', 'ch-tipologia', 'c-tipologia', 'ch-modo', 'c-modo', 'ch-actividades', 'c-actividades', 'ch-ideas', 'c-ideas', 'ch-coop', 'c-coop', 'ch-resultados', 'c-resultados', 'ch-imim', 'tb-imim', 'c-imim', 'ch-obstaculos', 'c-obstaculos', 'ch-alineacion', 'c-alineacion', 'n-busqueda', 'tb-buscar', 'desc-sec'];
  OX.redraw = (names) => (names || OX.DRAWS).forEach((n) => dash.draw(n));
  const bind = (sel, key, names, ev) => document.querySelectorAll(sel).forEach((s) => s.addEventListener(ev || 'change', () => { OX.st[key] = s.value; OX.redraw(names); }));
  bind('#f-enc', 'enc'); bind('#f-niv', 'niv'); bind('#f-tam', 'tam');
  bind('#q-texto', 'q', ['n-busqueda', 'tb-buscar'], 'input');
  bind('#q-sec', 'sec', ['n-busqueda', 'tb-buscar', 'desc-sec']);
  bind('#q-dep', 'dep', ['ch-idic', 'c-idic'], 'input');

  dash.draw('grupo', (el) => {
    const r = OX.find(OX.get('resumen'), 'Empresas');
    if (!r) { el.textContent = dash.data('ind').status === 'ok' ? 'sin datos para esta combinación' : '—'; return; }
    el.textContent = OX.nombreGrupo() + ' (' + f0(r.value) + ' empresas)' + (r.value < OX.MIN_N ? '. Pocas empresas: muchas barras quedarán ocultas.' : '');
  });

  dash.calc('idic_prom', {
    inputs: ['idic'], title: 'Promedio simple del IDIC 2024',
    description: 'Media aritmética del puntaje IDIC 2024 de los 33 departamentos (no ponderada).',
    fn: (idic) => { const v = idic.map((r) => +r.idic_2024).filter((x) => isFinite(x)); return v.length ? Math.round((10 * v.reduce((a, b) => a + b, 0)) / v.length) / 10 : null; }
  });
})();
