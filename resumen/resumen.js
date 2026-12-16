/* Resumen público de uso: consulta agregada y anónima al receptor de Apps Script. */
(function () {
  'use strict';
  const CFG = window.OCIM_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const f = $('#rs-filtros'), est = $('#rs-estado');
  const fmt = (n) => n == null ? '—' : Number(n).toLocaleString('es-CO');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const hoy = () => new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
  const restar = (d) => new Date(Date.now() - 5 * 3600e3 - d * 864e5).toISOString().slice(0, 10);

  function parametros() {
    const E = f.elements, p = { accion: 'resumen', agrupar: E.agrupar.value || 'mes', tipo: E.tipo.value, ciudad: E.ciudad.value, pagina: E.pagina.value };
    const per = E.periodo.value;
    if (/^\d+$/.test(per)) p.desde = restar(+per - 1);
    else if (per === 'anio') p.desde = hoy().slice(0, 4) + '-01-01';
    else if (per === 'otro') { p.desde = E.desde.value; p.hasta = E.hasta.value; }
    return p;
  }

  function llenar(sel, lista, todos) {
    const v = sel.value;
    sel.innerHTML = '<option value="">' + todos + '</option>' + lista.map((x) => '<option>' + esc(x) + '</option>').join('');
    if (lista.indexOf(v) >= 0) sel.value = v;
  }

  // Barras horizontales: [{nombre, valor, sub, oculto}]
  function barras(el, filas, color, unidad) {
    if (!filas.length) { el.innerHTML = '<p class="rs-vacio">Sin datos con estos filtros.</p>'; return; }
    const max = Math.max(1, ...filas.map((x) => x.valor || 0));
    el.innerHTML = '<div class="rs-barras">' + filas.map((x) => '<div class="rs-b' + (x.oculto ? ' oculto' : '') + '"><span class="rs-n" title="' + esc(x.nombre) + '">' + esc(x.nombre) + '</span>' +
      '<span class="rs-t"><i style="width:' + (x.oculto ? 100 : Math.max(1.5, 100 * (x.valor || 0) / max)) + '%;background:' + (x.oculto ? '' : color) + '"></i></span>' +
      '<em>' + (x.oculto ? 'menos de 5 visitantes' : fmt(x.valor) + (unidad ? ' ' + unidad : '')) + (x.sub && !x.oculto ? '<small>' + x.sub + '</small>' : '') + '</em></div>').join('') + '</div>';
  }

  function serie(el, s) {
    if (!s.length) { el.innerHTML = '<p class="rs-vacio">Sin datos con estos filtros.</p>'; return; }
    const max = Math.max(1, ...s.map((x) => Math.max(x.visitas || 0, x.visitantes || 0)));
    el.innerHTML = '<div class="rs-cols" style="min-width:' + Math.max(0, s.length * 46) + 'px">' + s.map((x) => {
      const h = (v) => Math.max(v > 0 ? 2 : 0, 100 * (v || 0) / max);
      const t = x.oculto ? x.etiqueta + ': menos de 5 visitantes' : x.etiqueta + ': ' + fmt(x.visitas) + ' visitas, ' + fmt(x.visitantes) + ' visitantes';
      return '<div class="rs-col" title="' + esc(t) + '"><div class="rs-par">' + (x.oculto ? '<i class="rs-oc" style="height:100%"></i>'
        : '<i style="height:' + h(x.visitas) + '%;background:#2E86DE"><b>' + (x.visitas ? fmt(x.visitas) : '') + '</b></i><i style="height:' + h(x.visitantes) + '%;background:#F28C28"></i>') +
        '</div><span>' + esc(x.etiqueta.replace('Semana del ', '')) + '</span></div>';
    }).join('') + '</div>';
  }

  function pintar(r) {
    $('#rs-total').textContent = fmt(r.contador); $('.rs-contador span').textContent = r.contador == 1 ? 'visita al observatorio' : 'visitas al observatorio';
    if (r.primer_dia) { const d = r.primer_dia.split('-'); $('#rs-desde').textContent = 'desde el ' + (+d[2]) + ' de ' + MESES[+d[1] - 1] + ' de ' + d[0]; }
    llenar(f.elements.tipo, r.opciones.tipos, 'Todos'); llenar(f.elements.ciudad, r.opciones.ciudades, 'Todas'); llenar(f.elements.pagina, r.opciones.paginas, 'Todas');
    const k = r.kpi;
    document.querySelectorAll('#rs-kpi [data-k]').forEach((b) => { b.textContent = fmt(k[b.getAttribute('data-k')]); });
    est.textContent = k.oculto ? (r.contador ? 'Con estos filtros hay menos de 5 visitantes; las cifras no se muestran para proteger el anonimato. Pruebe con un período más amplio o con menos filtros.' : 'Aún no hay visitas suficientes para mostrar estadísticas.') : '';
    est.hidden = !est.textContent;
    serie($('#rs-serie'), r.serie);
    const lista = (a, m, sub) => a.map((x) => ({ nombre: x.nombre, valor: x[m], oculto: x.oculto, sub: sub ? fmt(x.visitantes) + ' visitantes' : '' }));
    barras($('#rs-secciones'), lista(r.secciones.slice(0, 10), 'minutos', true), '#27AE60', 'min');
    barras($('#rs-paginas'), lista(r.paginas, 'visitas', true), '#2E86DE');
    barras($('#rs-tipos'), lista(r.tipos, 'visitas', true), 'var(--tinta)');
    barras($('#rs-ciudades'), lista(r.ciudades, 'visitas', true), '#F28C28');
    barras($('#rs-dispositivos'), lista(r.dispositivos, 'visitas', true), '#7C8AA0');
  }

  let pedido = 0;
  function cargar() {
    if (!CFG.endpoint) { est.textContent = 'El servicio de estadísticas no está configurado.'; return; }
    const p = parametros(), n = ++pedido;
    est.hidden = false; est.textContent = 'Cargando estadísticas…';
    document.body.classList.add('rs-cargando');
    fetch(CFG.endpoint + '?' + new URLSearchParams(p).toString()).then((x) => x.json()).then((r) => {
      if (n !== pedido) return;
      if (!r || !r.kpi) throw new Error('sin datos');
      pintar(r);
    }).catch(() => { if (n === pedido) est.textContent = 'Las estadísticas no están disponibles en este momento. Intente de nuevo más tarde.'; })
      .finally(() => { if (n === pedido) document.body.classList.remove('rs-cargando'); });
  }

  f.addEventListener('change', (e) => {
    if (e.target.name === 'periodo') document.querySelectorAll('.rs-fechas').forEach((x) => { x.hidden = e.target.value !== 'otro'; });
    if (e.target.name === 'periodo' && e.target.value === 'otro' && !f.elements.desde.value) return;
    cargar();
  });
  f.addEventListener('reset', () => setTimeout(() => { document.querySelectorAll('.rs-fechas').forEach((x) => { x.hidden = true; }); cargar(); }, 0));
  f.addEventListener('submit', (e) => e.preventDefault());
  cargar();
})();
