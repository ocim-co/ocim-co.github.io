/**
 * Observatorio Colombiano de Innovación en MiPymes
 * Receptor de registros, accesos, visitas, lecturas, retroalimentación y Encuesta DUI del sitio web,
 * pestaña privada «Resumen» con filtros y estadísticas públicas agregadas y anónimas.
 *
 * Instalación (ver LEEME.md):
 *  1. Cree una hoja de cálculo de Google con la cuenta institucional del observatorio.
 *  2. Extensiones > Apps Script. Pegue este archivo y guarde.
 *  3. Implementar > Nueva implementación > Aplicación web.
 *     Ejecutar como: Yo. Quién tiene acceso: Cualquier persona.
 *  4. Copie la URL que termina en /exec y péguela en assets/js/config.js (endpoint).
 *  Tras cambiar este archivo: Implementar > Gestionar implementaciones > editar > Versión nueva.
 */

const HOJAS = {
  registro:          ['Registros', ['fecha', 'tipo', 'nombres', 'apellidos', 'correo', 'movil', 'empresa', 'cargo', 'autoriza', 'comunicaciones', 'version_clausula', 'fecha_autorizacion', 'pagina', 'navegador', 'tipo_org', 'ciudad']],
  actualizacion:     ['Registros', null],
  revocacion:        ['Revocaciones', ['fecha', 'tipo', 'correo', 'nombres', 'apellidos', 'pagina', 'atendida', 'fecha_respuesta']],
  acceso:            ['Accesos', ['fecha', 'correo', 'nombres', 'apellidos', 'empresa', 'pagina', 'navegador']],
  // Visitas y lecturas: anónimas (identificador aleatorio del navegador, sin nombre ni correo).
  visita:            ['Visitas', ['fecha', 'visitante', 'sesion', 'pagina', 'pagina_nombre', 'tipo_org', 'ciudad', 'dispositivo', 'referencia']],
  lectura:           ['Lecturas', ['fecha', 'visitante', 'sesion', 'pagina_nombre', 'seccion', 'segundos', 'tipo_org', 'ciudad', 'dispositivo']],
  valoracion:        ['Retroalimentacion', null],
  // Encuesta DUI (encuesta/index.html): respuestas A1-G6 e índices calculados en el navegador.
  encuesta_dui:      ['EncuestaDUI', ['fecha', 'version_encuesta', 'correo', 'nombres', 'apellidos', 'empresa', 'cargo', 'duracion_min', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A6b', 'A7', 'A8', 'A9', 'A10', 'D1_1', 'D1_2', 'D1_3', 'D1_4', 'D1_5', 'D1_6', 'D2_1', 'D2_2', 'D2_3', 'D2_4', 'D2_5', 'D2_6', 'D3_1', 'D3_2', 'D3_3', 'D3_4', 'D3_5', 'D4_1', 'D4_2', 'D4_3', 'D4_4', 'D4_5', 'D4_6', 'K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'sector', 'tamano', 'idx_d1', 'idx_d2', 'idx_d3', 'idx_d4', 'idx_interna', 'idx_usuario', 'idx_externa', 'indice_dui', 'dimensiones_activas', 'seci_s', 'seci_e', 'seci_c', 'seci_i', 'espiral_seci', 'senales_sti', 'modo', 'pagina', 'navegador']],
  retroalimentacion: ['Retroalimentacion', ['fecha', 'tipo', 'seccion', 'titulo', 'utilidad', 'categoria', 'comentario', 'acepta_contacto', 'correo', 'nombres', 'apellidos', 'empresa', 'pagina', 'estado', 'respuesta']]
};
const LARGO_MAX = 2000;
const UMBRAL_PUBLICO = 5;          // cifras de menos de 5 visitantes no se publican
const ZONA = 'America/Bogota';

/* ===================== Recepción ===================== */

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.website) return salida({ ok: true });            // trampa para robots
    const def = HOJAS[d.tipo];
    if (!def) return salida({ ok: false, error: 'tipo no válido' });
    const columnas = def[1] || HOJAS[d.tipo === 'actualizacion' ? 'registro' : 'retroalimentacion'][1];
    const hoja = asegurarHoja(def[0], columnas);
    d.fecha_servidor = new Date().toISOString();
    const valor = function (o, c) { return limpiar(c === 'fecha' ? (o.fecha || d.fecha_servidor) : o[c]); };

    if (d.tipo === 'lectura') {
      const filas = [].concat(d.secciones || []).slice(0, 40).map(function (x) {
        const seg = Math.max(0, Math.min(3600, Math.round(Number(x && x.t) || 0)));
        const o = Object.assign({}, d, { seccion: x && x.s, segundos: seg });
        return columnas.map(function (c) { return c === 'segundos' ? seg : valor(o, c); });
      }).filter(function (f) { return f[columnas.indexOf('segundos')] > 0 && f[columnas.indexOf('seccion')]; });
      if (filas.length) hoja.getRange(hoja.getLastRow() + 1, 1, filas.length, columnas.length).setValues(filas);
      return salida({ ok: true });
    }
    hoja.appendRow(columnas.map(function (c) { return valor(d, c); }));
    if (d.tipo === 'visita') {
      const p = PropertiesService.getScriptProperties();
      p.setProperty('contador_visitas', String(contadorVisitas() + 1));
    }
    return salida({ ok: true });
  } catch (err) {
    return salida({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function asegurarHoja(nombre, columnas) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = ss.getSheetByName(nombre);
  if (!hoja) {
    hoja = ss.insertSheet(nombre);
    hoja.appendRow(columnas);
    hoja.setFrozenRows(1);
  } else {
    // Hojas creadas con una versión anterior: se agregan los encabezados que falten.
    const n = hoja.getLastColumn();
    if (n < columnas.length) hoja.getRange(1, n + 1, 1, columnas.length - n).setValues([columnas.slice(n)]);
  }
  hoja.getRange(1, 1, 1, columnas.length).setFontWeight('bold').setBackground('#16263D').setFontColor('#FFFFFF');
  return hoja;
}

/* ===================== Consultas públicas (agregadas) ===================== */

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.accion === 'contador') return salida({ ok: true, visitas: contadorVisitas() });
  if (p.accion === 'resumen') {
    const clave = 'resumen:' + ['agrupar', 'desde', 'hasta', 'tipo', 'ciudad', 'pagina'].map(function (k) { return String(p[k] || '').slice(0, 60); }).join('|');
    const cache = CacheService.getScriptCache();
    const guardado = cache.get(clave);
    if (guardado) return ContentService.createTextOutput(guardado).setMimeType(ContentService.MimeType.JSON);
    const r = agregar(leerDatos(), p, UMBRAL_PUBLICO);
    r.ok = true;
    r.contador = contadorVisitas();
    const txt = JSON.stringify(r);
    if (txt.length < 90000) cache.put(clave, txt, 600);
    return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.JSON);
  }
  return salida({ ok: true, servicio: 'Observatorio Colombiano de Innovación en MiPymes' });
}

function contadorVisitas() {
  const p = PropertiesService.getScriptProperties();
  const v = p.getProperty('contador_visitas');
  if (v !== null) return Number(v) || 0;
  const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Visitas');
  const n = h ? Math.max(0, h.getLastRow() - 1) : 0;
  p.setProperty('contador_visitas', String(n));
  return n;
}

function filasComoObjetos(nombre) {
  const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nombre);
  if (!h || h.getLastRow() < 2) return [];
  const v = h.getRange(1, 1, h.getLastRow(), h.getLastColumn()).getValues();
  const cab = v[0].map(String);
  return v.slice(1).map(function (f) { const o = {}; cab.forEach(function (c, i) { o[c] = f[i]; }); return o; });
}

function leerDatos() {
  return {
    visitas: filasComoObjetos('Visitas'),
    lecturas: filasComoObjetos('Lecturas'),
    registros: filasComoObjetos('Registros').filter(function (r) { return r.tipo === 'registro'; })
  };
}

/* ===================== Agregación (pública y privada) ===================== */

// Día calendario en Bogotá (UTC-5, sin horario de verano) como 'aaaa-mm-dd'.
function diaBogota(f) {
  const t = (f instanceof Date) ? f.getTime() : Date.parse(String(f).replace(/^'/, ''));
  if (isNaN(t)) return '';
  return new Date(t - 5 * 3600 * 1000).toISOString().slice(0, 10);
}
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function periodo(dia, agrupar) {
  if (agrupar === 'anio') return dia.slice(0, 4);
  if (agrupar === 'semana') {
    const d = new Date(dia + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  }
  return dia.slice(0, 7);
}
function siguientePeriodo(p, agrupar) {
  if (agrupar === 'anio') return String(Number(p) + 1);
  if (agrupar === 'semana') { const d = new Date(p + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); }
  let a = Number(p.slice(0, 4)), m = Number(p.slice(5, 7)) + 1;
  if (m > 12) { m = 1; a++; }
  return a + '-' + (m < 10 ? '0' : '') + m;
}
function etiquetaPeriodo(p, agrupar) {
  if (agrupar === 'anio') return p;
  if (agrupar === 'semana') return 'Semana del ' + Number(p.slice(8, 10)) + ' ' + MESES[Number(p.slice(5, 7)) - 1] + ' ' + p.slice(0, 4);
  return MESES[Number(p.slice(5, 7)) - 1] + ' ' + p.slice(0, 4);
}
const SIN_DATO = 'Sin dato';
const txt = function (v) { const s = String(v == null ? '' : v).replace(/^'/, '').trim(); return s || SIN_DATO; };

/**
 * Agrega visitas, lecturas y registros con los filtros dados.
 * umbral > 0 (consulta pública): las categorías con menos visitantes que el umbral se unen en «Otros»
 * y las cifras que siguen por debajo se ocultan (null). Solo se aceptan filtros de categorías publicables.
 */
function agregar(D, f, umbral) {
  f = f || {}; umbral = umbral || 0;
  const agrupar = ['semana', 'mes', 'anio'].indexOf(f.agrupar) >= 0 ? f.agrupar : 'mes';
  const desde = /^\d{4}-\d{2}-\d{2}$/.test(f.desde || '') ? f.desde : '';
  const hasta = /^\d{4}-\d{2}-\d{2}$/.test(f.hasta || '') ? f.hasta : '';

  const V = D.visitas.map(function (r) { return { dia: diaBogota(r.fecha), vis: String(r.visitante || ''), ses: String(r.sesion || ''), pag: txt(r.pagina_nombre), tipo: txt(r.tipo_org), ciudad: txt(r.ciudad), disp: txt(r.dispositivo) }; }).filter(function (r) { return r.dia && r.vis; });
  const L = D.lecturas.map(function (r) { return { dia: diaBogota(r.fecha), vis: String(r.visitante || ''), pag: txt(r.pagina_nombre), sec: txt(r.seccion), seg: Number(r.segundos) || 0, tipo: txt(r.tipo_org), ciudad: txt(r.ciudad) }; }).filter(function (r) { return r.dia && r.vis && r.seg > 0; });
  const R = D.registros.map(function (r) { return { dia: diaBogota(r.fecha), tipo: txt(r.tipo_org), ciudad: txt(r.ciudad) }; }).filter(function (r) { return r.dia; });

  // Opciones de filtro: en público, solo categorías con al menos `umbral` visitantes en todo el periodo.
  function opciones(campo) {
    const m = {};
    V.forEach(function (r) { (m[r[campo]] = m[r[campo]] || {})[r.vis] = 1; });
    return Object.keys(m).filter(function (k) { return k !== SIN_DATO && Object.keys(m[k]).length >= umbral; }).sort(function (a, b) { return a.localeCompare(b, 'es'); });
  }
  const op = { tipos: opciones('tipo'), ciudades: opciones('ciudad'), paginas: opciones('pag') };
  const valido = function (lista, x) { return x && (lista.indexOf(x) >= 0 || (umbral === 0 && x === SIN_DATO)) ? x : ''; };
  const tipo = valido(op.tipos, f.tipo), ciudad = valido(op.ciudades, f.ciudad), pagina = valido(op.paginas, f.pagina);

  const pasa = function (r) {
    return (!desde || r.dia >= desde) && (!hasta || r.dia <= hasta) && (!tipo || r.tipo === tipo) && (!ciudad || r.ciudad === ciudad) && (!pagina || r.pag === undefined || r.pag === pagina);
  };
  const v = V.filter(pasa), l = L.filter(pasa), reg = R.filter(function (r) { return pasa({ dia: r.dia, tipo: r.tipo, ciudad: r.ciudad }); });

  const nVis = function (filas) { const s = {}; filas.forEach(function (r) { s[r.vis] = 1; }); return Object.keys(s).length; };
  const oculto = function (n) { return umbral > 0 && n < umbral; };

  // Totales
  const visitantes = nVis(v);
  const kpi = oculto(visitantes) ? { visitas: null, visitantes: null, sesiones: null, minutos: null, registros: null, oculto: true }
    : { visitas: v.length, visitantes: visitantes, sesiones: Object.keys(v.reduce(function (s, r) { if (r.ses) s[r.ses] = 1; return s; }, {})).length, minutos: Math.round(l.reduce(function (s, r) { return s + r.seg; }, 0) / 60), registros: reg.length };

  // Serie temporal (con periodos vacíos para que la línea de tiempo sea continua)
  const porP = {};
  const celda = function (p) { return porP[p] = porP[p] || { v: [], l: [], r: 0 }; };
  v.forEach(function (r) { celda(periodo(r.dia, agrupar)).v.push(r); });
  l.forEach(function (r) { celda(periodo(r.dia, agrupar)).l.push(r); });
  reg.forEach(function (r) { celda(periodo(r.dia, agrupar)).r++; });
  const claves = Object.keys(porP).sort();
  const serie = [];
  if (claves.length) {
    for (let p = claves[0], i = 0; p <= claves[claves.length - 1] && i < 400; p = siguientePeriodo(p, agrupar), i++) {
      const c = porP[p] || { v: [], l: [], r: 0 };
      const n = nVis(c.v);
      serie.push(oculto(n) && (c.v.length || c.r) ? { periodo: p, etiqueta: etiquetaPeriodo(p, agrupar), visitas: null, visitantes: null, minutos: null, registros: null, oculto: true }
        : { periodo: p, etiqueta: etiquetaPeriodo(p, agrupar), visitas: c.v.length, visitantes: n, minutos: Math.round(c.l.reduce(function (s, r) { return s + r.seg; }, 0) / 60), registros: c.r });
    }
  }

  // Distribuciones por categoría, con «Otros» para los grupos pequeños
  function distribucion(filas, clave, otros, medida, max) {
    const g = {};
    filas.forEach(function (r) { const k = clave(r); (g[k] = g[k] || []).push(r); });
    let lista = Object.keys(g).map(function (k) { return { nombre: k, filas: g[k], n: nVis(g[k]) }; });
    if (umbral > 0) {
      const chicos = lista.filter(function (x) { return x.n < umbral || x.nombre === SIN_DATO; });
      lista = lista.filter(function (x) { return !(x.n < umbral || x.nombre === SIN_DATO); });
      if (chicos.length) {
        const todas = [].concat.apply([], chicos.map(function (x) { return x.filas; }));
        lista.push({ nombre: otros, filas: todas, n: nVis(todas), resto: true });
      }
    }
    lista = lista.map(function (x) {
      const o = { nombre: x.nombre, visitantes: x.n };
      if (medida === 'minutos') o.minutos = Math.round(x.filas.reduce(function (s, r) { return s + r.seg; }, 0) / 60);
      else o.visitas = x.filas.length;
      if (x.resto) o.resto = true;
      if (oculto(x.n)) { o.visitantes = null; o[medida] = null; o.oculto = true; }
      return o;
    });
    lista.sort(function (a, b) { return (a.resto ? 1 : 0) - (b.resto ? 1 : 0) || (b[medida] || 0) - (a[medida] || 0); });
    return max ? lista.slice(0, max) : lista;
  }

  return {
    actualizado: new Date().toISOString(),
    umbral: umbral,
    filtros: { agrupar: agrupar, desde: desde, hasta: hasta, tipo: tipo, ciudad: ciudad, pagina: pagina },
    opciones: op,
    primer_dia: V.length ? V.reduce(function (m, r) { return r.dia < m ? r.dia : m; }, V[0].dia) : '',
    kpi: kpi,
    serie: serie.slice(-60),
    secciones: distribucion(l, function (r) { return r.pag + ' · ' + r.sec; }, 'Otras secciones', 'minutos', 15),
    paginas: distribucion(v, function (r) { return r.pag; }, 'Otras páginas', 'visitas', 12),
    tipos: distribucion(v, function (r) { return r.tipo; }, umbral > 0 ? 'Otros tipos o sin dato' : 'Otros', 'visitas', 0),
    ciudades: distribucion(v, function (r) { return r.ciudad; }, umbral > 0 ? 'Otras ciudades o sin dato' : 'Otras', 'visitas', 15),
    dispositivos: distribucion(v, function (r) { return r.disp; }, 'Otros', 'visitas', 0)
  };
}

/* ===================== Pestaña privada «Resumen» ===================== */

const RES = { hoja: 'Resumen', filaTablas: 44 };
const FILTROS = [['Agrupar por', ['Semana', 'Mes', 'Año'], 'Mes'], ['Desde (fecha)', null, ''], ['Hasta (fecha)', null, ''], ['Tipo de organización', 'tipos', 'Todos'], ['Ciudad', 'ciudades', 'Todas'], ['Página del sitio', 'paginas', 'Todas']];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Observatorio').addItem('Actualizar resumen', 'construirResumen').addToUi();
  try { construirResumen(); } catch (e) { /* se puede actualizar desde el menú */ }
}

function onEdit(e) {
  const r = e && e.range;
  if (r && r.getSheet().getName() === RES.hoja && r.getColumn() === 2 && r.getRow() >= 4 && r.getRow() <= 3 + FILTROS.length) construirResumen();
}

function construirResumen() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let h = ss.getSheetByName(RES.hoja);
  if (!h) {
    h = ss.insertSheet(RES.hoja, 0);
    h.getRange('A1').setValue('Resumen de uso del observatorio').setFontSize(16).setFontWeight('bold');
    h.getRange('A2').setValue('Cambie los filtros de la columna B; el resumen se recalcula solo. También puede usar el menú Observatorio > Actualizar resumen.').setFontColor('#5A6478');
    FILTROS.forEach(function (x, i) { h.getRange(4 + i, 1).setValue(x[0]).setFontWeight('bold'); h.getRange(4 + i, 2).setValue(x[2]).setBackground('#FFF7E6'); });
    h.getRange(5, 2, 2, 1).setNumberFormat('dd/mm/yyyy').setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true).build());
    h.setColumnWidth(1, 170); h.setColumnWidth(2, 190);
  }
  const val = h.getRange(4, 2, FILTROS.length, 1).getValues().map(function (x) { return x[0]; });
  const fecha = function (x) { return x instanceof Date ? Utilities.formatDate(x, ZONA, 'yyyy-MM-dd') : ''; };
  const f = {
    agrupar: { 'Semana': 'semana', 'Mes': 'mes', 'Año': 'anio' }[val[0]] || 'mes',
    desde: fecha(val[1]), hasta: fecha(val[2]),
    tipo: ['Todos', ''].indexOf(val[3]) >= 0 ? '' : val[3],
    ciudad: ['Todas', ''].indexOf(val[4]) >= 0 ? '' : val[4],
    pagina: ['Todas', ''].indexOf(val[5]) >= 0 ? '' : val[5]
  };
  const r = agregar(leerDatos(), f, 0);

  // Listas desplegables de los filtros
  FILTROS.forEach(function (x, i) {
    if (!x[1]) return;
    const lista = typeof x[1] === 'string' ? [x[2]].concat(r.opciones[x[1]], [SIN_DATO]) : x[1];
    h.getRange(4 + i, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(lista, true).setAllowInvalid(false).build());
  });

  // Indicadores
  const k = r.kpi;
  const ind = [['Visitas (páginas vistas)', k.visitas], ['Visitantes distintos', k.visitantes], ['Sesiones', k.sesiones], ['Minutos de lectura', k.minutos], ['Registros nuevos', k.registros]];
  h.getRange(4, 4, 2, ind.length).setValues([ind.map(function (x) { return x[0]; }), ind.map(function (x) { return x[1]; })]);
  h.getRange(4, 4, 1, ind.length).setFontColor('#5A6478').setWrap(true);
  h.getRange(5, 4, 1, ind.length).setFontSize(20).setFontWeight('bold').setHorizontalAlignment('left');
  h.getRange(7, 4).setValue('Actualizado: ' + Utilities.formatDate(new Date(), ZONA, 'dd/MM/yyyy HH:mm') + ' (hora de Colombia). Primer registro de visita: ' + (r.primer_dia || 'sin datos')).setFontColor('#5A6478');

  // Tablas de datos
  const fila = RES.filaTablas;
  const maxFilas = Math.max(h.getMaxRows(), fila + 80);
  if (h.getMaxRows() < maxFilas) h.insertRowsAfter(h.getMaxRows(), maxFilas - h.getMaxRows());
  if (h.getMaxColumns() < 21) h.insertColumnsAfter(h.getMaxColumns(), 21 - h.getMaxColumns());
  h.getRange(fila - 1, 1, maxFilas - fila + 2, 21).clearContent().clearFormat();
  h.getRange(fila - 1, 1).setValue('Datos de los gráficos').setFontWeight('bold').setFontSize(12);
  const tablas = [
    [1, ['Período', 'Visitas', 'Visitantes', 'Minutos de lectura', 'Registros nuevos'], r.serie.map(function (x) { return [x.etiqueta, x.visitas, x.visitantes, x.minutos, x.registros]; })],
    [7, ['Sección', 'Minutos de lectura', 'Visitantes'], r.secciones.map(function (x) { return [x.nombre, x.minutos, x.visitantes]; })],
    [11, ['Página', 'Visitas', 'Visitantes'], r.paginas.map(function (x) { return [x.nombre, x.visitas, x.visitantes]; })],
    [15, ['Tipo de organización', 'Visitas', 'Visitantes'], r.tipos.map(function (x) { return [x.nombre, x.visitas, x.visitantes]; })],
    [19, ['Ciudad', 'Visitas', 'Visitantes'], r.ciudades.map(function (x) { return [x.nombre, x.visitas, x.visitantes]; })]
  ];
  tablas.forEach(function (t) {
    const filas = [t[1]].concat(t[2].length ? t[2] : [[ 'Sin datos con estos filtros' ].concat(t[1].slice(1).map(function () { return ''; }))]);
    h.getRange(fila, t[0], filas.length, t[1].length).setValues(filas);
    h.getRange(fila, t[0], 1, t[1].length).setFontWeight('bold').setBackground('#16263D').setFontColor('#FFFFFF');
    t.n = t[2].length;
  });

  // Gráficos (se rehacen en cada actualización)
  h.getCharts().forEach(function (c) { h.removeChart(c); });
  const graf = function (tipo, col, ncol, n, titulo, f0, c0, colores) {
    if (!n) return;
    const b = h.newChart().setChartType(tipo).addRange(h.getRange(fila, col, n + 1, ncol)).setNumHeaders(1)
      .setPosition(f0, c0, 0, 0).setOption('title', titulo).setOption('width', 620).setOption('height', 300)
      .setOption('legend', { position: 'bottom' }).setOption('colors', colores);
    h.insertChart(b.build());
  };
  const C = Charts.ChartType;
  graf(C.COLUMN, 1, 3, tablas[0].n, 'Visitas y visitantes por período', 10, 1, ['#2E86DE', '#F28C28']);
  graf(C.BAR, 7, 2, Math.min(tablas[1].n, 10), 'Secciones más leídas (minutos)', 10, 7, ['#27AE60']);
  graf(C.BAR, 15, 2, tablas[3].n, 'Visitas por tipo de organización', 26, 1, ['#2E86DE']);
  graf(C.BAR, 19, 2, Math.min(tablas[4].n, 10), 'Visitas por ciudad', 26, 7, ['#F28C28']);
}

/* ===================== Utilidades ===================== */

// Evita la inyección de fórmulas en la hoja y recorta textos largos.
function limpiar(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'boolean') return v ? 'sí' : 'no';
  let s = String(v).slice(0, LARGO_MAX);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

function salida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
