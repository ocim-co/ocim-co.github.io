/* OCIM · Encuesta DUI: cuestionario por módulos, guardado parcial, cálculo de índices,
   informe inmediato y envío a la hoja del observatorio (tipo "encuesta_dui").
   Diseño: Alhusen et al. (2021); Reher, Runst, Thomä y Bizer (2024); Reher, Thomä y Bizer (2025);
   Jensen et al. (2007); Nonaka y Takeuchi (1995); Lee y Choi (2003); Manual de Oslo (2018). */
(function () {
  'use strict';
  const VERSION = 'dui-2026-12-15';
  const K_BORR = 'ocim.encuesta.borrador', K_HECHA = 'ocim.encuesta.resultado';
  const UMBRAL = 60;
  const UVT_2025 = 49799; // Resolución DIAN 000193 de 2024
  // Decreto 957 de 2019: límites superiores de ingresos en UVT (micro, pequeña, mediana)
  const UMBRALES = { Manufactura: [23563, 204995, 1736565], Servicios: [32988, 131951, 483034], Comercio: [44769, 431196, 2160692] };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };

  const DEPTOS = ['Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada'];
  const LIKERT = ['Totalmente en desacuerdo', 'En desacuerdo', 'Ni de acuerdo ni en desacuerdo', 'De acuerdo', 'Totalmente de acuerdo'];
  const INICIO = 'En 2025 y 2026, en nuestra empresa…';

  // Tipos: sel (lista), radio (una opción), multi (varias), num, texto, lik (escala 1-5 + No aplica), sino, esc5 (1-5 sin No aplica)
  const MODULOS = [
    { id: 'A', t: 'Perfil de la empresa', d: 'Estos datos permiten comparar su empresa con otras de su sector y tamaño, y con la Encuesta de Desarrollo e Innovación Tecnológica (EDIT) del DANE.', p: [
      { id: 'A1', t: 'Actividad principal de la empresa', tipo: 'sel', op: null, req: true },
      { id: 'A2', t: 'Departamento donde está la sede principal', tipo: 'sel', op: DEPTOS, req: true },
      { id: 'A3', t: 'Año en que la empresa empezó a operar', tipo: 'num', min: 1900, max: 2026, req: true },
      { id: 'A4', t: 'Personal ocupado promedio en 2025', tipo: 'radio', op: ['1 a 10', '11 a 50', '51 a 200', 'Más de 200'], req: true },
      { id: 'A5', t: 'Ingresos por actividades ordinarias en 2025, en millones de pesos', ayuda: 'Con este dato y su actividad calculamos si es micro, pequeña o mediana según el Decreto 957 de 2019. Si prefiere no informarlo, déjelo en blanco.', tipo: 'num', min: 0, max: 100000000 },
      { id: 'A6', t: '¿Vendió bienes o servicios al exterior en 2025?', tipo: 'radio', op: ['Sí', 'No'], req: true },
      { id: 'A6b', t: 'Si exportó, ¿qué porcentaje aproximado de sus ventas?', tipo: 'num', min: 0, max: 100, si: ['A6', 'Sí'] },
      { id: 'A7', t: '¿La empresa forma parte de un grupo empresarial?', tipo: 'radio', op: ['Sí', 'No'], req: true },
      { id: 'A8', t: 'El propietario principal es…', tipo: 'radio', op: ['El fundador', 'La familia del fundador', 'Otra persona o empresa'], req: true },
      { id: 'A9', t: 'Máximo nivel de formación del gerente', tipo: 'radio', op: ['Bachiller', 'Técnico o tecnólogo', 'Profesional', 'Especialización', 'Maestría o doctorado'], req: true },
      { id: 'A10', t: 'Su cargo en la empresa', tipo: 'radio', op: ['Propietario o gerente', 'Jefe de área', 'Otro'], req: true }
    ] },
    { id: 'D1', t: 'Aprender haciendo', d: 'Cómo aprende la empresa en su trabajo diario.', inicio: true, p: [
      { id: 'D1_1', t: 'Aprendimos al incorporar tecnologías nuevas traídas de fuera (máquinas, equipos, software).' },
      { id: 'D1_2', t: 'Mejoramos por nuestra cuenta las tecnologías, equipos o métodos que ya usábamos.' },
      { id: 'D1_3', t: 'El personal recibió capacitación periódica en habilidades generales (digitales, gestión, idiomas).' },
      { id: 'D1_4', t: 'El personal recibió formación en conocimientos propios de nuestro oficio o producto.' },
      { id: 'D1_5', t: 'Hay espacio para probar nuevas formas de trabajar, aunque algunas no funcionen.' },
      { id: 'D1_6', t: 'La experiencia acumulada y los errores se registran y se usan para cambiar la forma de trabajar.' }
    ] },
    { id: 'D2', t: 'Interacción interna', d: 'Cómo circula el conocimiento dentro de la empresa.', inicio: true, p: [
      { id: 'D2_1', t: 'Hacemos reuniones periódicas del equipo para revisar problemas y proponer mejoras.' },
      { id: 'D2_2', t: 'Personas de distintas áreas o tareas intercambian conocimiento con regularidad.' },
      { id: 'D2_3', t: 'Los empleados tienen autonomía para decidir cómo hacer su trabajo y resolver problemas.' },
      { id: 'D2_4', t: 'Existe un mecanismo (buzón, reunión, plataforma) para recoger y evaluar las ideas de los empleados.' },
      { id: 'D2_5', t: 'Formamos equipos con personas de varias áreas para resolver problemas o desarrollar productos.' },
      { id: 'D2_6', t: 'Cualquier persona puede plantear un problema o una idea a la gerencia sin barreras.' }
    ] },
    { id: 'D3', t: 'Aprender usando', d: 'Cómo aprende la empresa con y desde sus clientes.', inicio: true, p: [
      { id: 'D3_1', t: 'Pedimos activamente la opinión de los clientes sobre nuestros productos o servicios.' },
      { id: 'D3_2', t: 'Mantenemos un contacto frecuente y duradero con clientes exigentes de los que aprendemos.' },
      { id: 'D3_3', t: 'Adaptamos productos o servicios a las necesidades particulares de cada cliente.' },
      { id: 'D3_4', t: 'Los clientes participan en el diseño o la mejora de nuestros productos o servicios.' },
      { id: 'D3_5', t: 'Usamos reclamos, servicio posventa o redes sociales para detectar mejoras.' }
    ] },
    { id: 'D4', t: 'Interacción externa', d: 'Cómo aprende la empresa con otras organizaciones.', inicio: true, p: [
      { id: 'D4_1', t: 'Trabajamos con proveedores para mejorar productos o procesos.' },
      { id: 'D4_2', t: 'Cooperamos con otras empresas de nuestro sector para innovar.' },
      { id: 'D4_3', t: 'Cooperamos con empresas de otros sectores para innovar.' },
      { id: 'D4_4', t: 'Aprendemos de consultores, el SENA, cámaras de comercio u otros servicios de apoyo empresarial.' },
      { id: 'D4_5', t: 'Participamos en gremios, ferias, redes o eventos empresariales donde aprendemos.' },
      { id: 'D4_6', t: 'Observamos lo que hacen los competidores y aprendemos de ello.' }
    ] },
    { id: 'K', t: 'Flujos de conocimiento', d: 'Cómo pasa el conocimiento de las personas a la empresa y de vuelta a las personas.', inicio: true, p: [
      { id: 'K1', s: 'S', t: 'El personal nuevo aprende trabajando al lado de personas con más experiencia.' },
      { id: 'K2', s: 'S', t: 'Compartimos experiencias y trucos del oficio en conversaciones informales, visitas a clientes o a otras empresas.' },
      { id: 'K3', s: 'E', t: 'Convertimos lo que saben las personas con experiencia en procedimientos, guías, fichas o videos.' },
      { id: 'K4', s: 'E', t: 'Usamos dibujos, prototipos, ejemplos o comparaciones para explicar ideas nuevas.' },
      { id: 'K5', s: 'C', t: 'Reunimos información de distintas fuentes (informes, datos de ventas, normas, catálogos) para decidir o crear productos.' },
      { id: 'K6', s: 'C', t: 'Tenemos un lugar común (carpeta compartida, sistema, intranet) donde se guarda y actualiza lo que sabe la empresa.' },
      { id: 'K7', s: 'I', t: 'El personal pone en práctica en su puesto lo aprendido en manuales, cursos o documentos.' },
      { id: 'K8', s: 'I', t: 'Probamos o simulamos los procedimientos nuevos antes de aplicarlos de lleno.' }
    ] },
    { id: 'E', t: 'Base científica', d: 'Preguntas sobre investigación y conocimiento científico, en 2025 y 2026.', p: [
      { id: 'E1', t: '¿Hizo investigación y desarrollo (I+D) dentro de la empresa?', ayuda: 'I+D es trabajo creativo y sistemático para generar conocimiento nuevo o aplicarlo de forma original, con un resultado incierto (Manual de Frascati, OCDE).', tipo: 'radio', op: ['Sí', 'No'], req: true },
      { id: 'E2', t: '¿Contrató I+D con universidades, centros de investigación u otras empresas?', tipo: 'radio', op: ['Sí', 'No'], req: true },
      { id: 'E3', t: '¿Cuántas personas con maestría o doctorado trabajan en la empresa?', tipo: 'radio', op: ['0', '1', '2 a 4', '5 o más'], req: true },
      { id: 'E4', t: '¿Cooperó con universidades o centros de investigación o de desarrollo tecnológico para innovar?', tipo: 'radio', op: ['Sí', 'No'], req: true },
      { id: 'E5', t: '¿Solicitó o tiene patentes, modelos de utilidad, diseños industriales o registros de software?', tipo: 'radio', op: ['Sí', 'No'], req: true },
      { id: 'E6', t: '¿Qué tan importante es el conocimiento científico y técnico (propio o de universidades) para innovar en su empresa?', tipo: 'esc5', op: ['Nada', 'Poco', 'Algo', 'Bastante', 'Muy importante'], req: true }
    ] },
    { id: 'F', t: 'Resultados de innovación', d: 'Lo que la empresa logró en 2025 y 2026.', p: [
      { id: 'F1', t: '¿Introdujo bienes o servicios nuevos o significativamente mejorados?', tipo: 'radio', op: ['Sí', 'No'], req: true },
      { id: 'F2', t: '¿Alguno fue nuevo para el mercado, y no solo para su empresa?', tipo: 'radio', op: ['Sí, nuevo para el mundo', 'Sí, nuevo para Colombia', 'No, solo nuevo para la empresa'], si: ['F1', 'Sí'], req: true },
      { id: 'F3', t: '¿Introdujo procesos de negocio nuevos o mejorados? Marque todos los que apliquen.', tipo: 'multi', op: ['Producción de bienes o servicios', 'Logística y distribución', 'Sistemas de información y comunicación', 'Administración y organización', 'Mercadeo y ventas', 'Desarrollo de productos', 'Ninguno'] },
      { id: 'F4', t: '¿Qué parte de las ventas de 2026 vino de productos introducidos en 2025 y 2026?', tipo: 'radio', op: ['0 %', '1 % a 10 %', '11 % a 25 %', '26 % a 50 %', 'Más del 50 %'], req: true },
      { id: 'F5', t: '¿Tiene proyectos de innovación en alguno de estos estados?', tipo: 'multi', op: ['En curso', 'Suspendidos', 'Abandonados', 'Ninguno'] },
      { id: 'F6', t: 'Principales efectos de sus innovaciones (hasta tres)', tipo: 'multi', max: 3, op: ['Mejor calidad', 'Nuevos mercados o clientes', 'Menores costos', 'Mayor productividad', 'Cumplir normas o requisitos', 'Menor impacto ambiental', 'No hubo innovaciones'] },
      { id: 'F7', t: '¿De dónde salieron principalmente las ideas para innovar?', tipo: 'radio', op: ['Personal propio', 'Clientes', 'Proveedores', 'Competidores', 'Consultores o servicios de apoyo', 'Universidades o centros de investigación', 'Internet, ferias o publicaciones'], req: true }
    ] },
    { id: 'G', t: 'Política de CTeI y obstáculos', d: 'Su relación con los apoyos públicos a la ciencia, la tecnología y la innovación.', p: [
      { id: 'G1', t: '¿Cuáles de estos instrumentos conoce?', tipo: 'multi', op: ['Beneficios tributarios de CTeI', 'Convocatorias de Minciencias', 'Sistema General de Regalías (CTeI)', 'iNNpulsa Colombia', 'SENAInnova', 'Fábricas de Productividad', 'Ninguno'] },
      { id: 'G2', t: '¿Cuáles usó en 2025 o 2026?', tipo: 'multi', op: ['Beneficios tributarios de CTeI', 'Convocatorias de Minciencias', 'Sistema General de Regalías (CTeI)', 'iNNpulsa Colombia', 'SENAInnova', 'Fábricas de Productividad', 'Ninguno'] },
      { id: 'G3', t: 'Si no usó ninguno, ¿cuál fue la razón principal?', tipo: 'radio', op: ['No los conocía', 'Exigen I+D, grupo de investigación o alianza con universidad', 'Trámites complejos', 'Exigen contrapartida', 'No apoyan el tipo de innovación que hacemos', 'No los necesitábamos'] },
      { id: 'G4', t: 'Los tres obstáculos más importantes para innovar', tipo: 'multi', max: 3, op: ['Falta de recursos propios', 'Costo del crédito', 'Falta de personal calificado', 'Falta de información sobre tecnología o mercados', 'Incertidumbre de la demanda', 'Dificultad para encontrar socios', 'Regulación'] },
      { id: 'G5', t: 'El apoyo que más le serviría', tipo: 'radio', op: ['Formación práctica', 'Asistencia técnica en planta', 'Financiar maquinaria o TIC', 'Conexión con clientes y proveedores', 'Proyectos de I+D con universidades', 'Deducciones tributarias'], req: true },
      { id: 'G6', t: 'Comentario (opcional)', tipo: 'texto' }
    ] }
  ];
  MODULOS.forEach((m) => m.p.forEach((q) => { if (!q.tipo) { q.tipo = 'lik'; q.req = true; } }));
  const PREG = {}; MODULOS.forEach((m) => m.p.forEach((q) => { PREG[q.id] = q; }));

  let SECTORES = [];
  let est = leer(K_BORR, null) || { paso: 0, r: {}, inicio: Date.now() };
  const raiz = document.getElementById('encuesta');
  if (!raiz) return;

  /* ---------------- Sectores (lista de la EDIT) ---------------- */
  function cargarSectores() {
    return fetch('../datos/sectores_mipyme.csv?v=1').then((r) => r.text()).then((t) => {
      const L = t.trim().split(/\r?\n/); const h = L[0].split(',');
      SECTORES = L.slice(1).map((l) => { const v = l.split(','); const o = {}; h.forEach((k, i) => { o[k] = v[i]; }); return o; });
    }).catch(() => { SECTORES = []; });
  }
  function macro(ciiu) { const c = +ciiu; return c >= 10 && c <= 33 ? 'Manufactura' : (c >= 45 && c <= 47 ? 'Comercio' : 'Servicios'); }
  function opcionesSector() {
    const g = { Manufactura: [], Servicios: [] };
    SECTORES.forEach((s) => g[s.encuesta === 'Manufactura' ? 'Manufactura' : 'Servicios'].push(s));
    let h = '<option value="">Seleccione…</option>';
    Object.keys(g).forEach((k) => { h += '<optgroup label="' + (k === 'Manufactura' ? 'Industria manufacturera' : 'Comercio y servicios') + '">' + g[k].map((s) => '<option value="' + s.ciiu + '">' + esc(s.sector) + ' (CIIU ' + s.ciiu + ')</option>').join('') + '</optgroup>'; });
    h += '<optgroup label="Otras"><option value="otra-manufactura">Otra actividad manufacturera</option><option value="otra-comercio">Otra actividad de comercio</option><option value="otra-servicios">Otra actividad de servicios</option><option value="otra-primaria">Agropecuaria, minería o construcción</option></optgroup>';
    return h;
  }

  /* ---------------- Pintar ---------------- */
  const TOTAL = MODULOS.length;
  function visible(q) { return !q.si || est.r[q.si[0]] === q.si[1]; }
  function campo(q) {
    const v = est.r[q.id]; const nm = 'q-' + q.id;
    const ayuda = q.ayuda ? '<p class="enc-ayuda">' + esc(q.ayuda) + '</p>' : '';
    const oculto = visible(q) ? '' : ' hidden';
    if (q.tipo === 'lik') {
      return '<fieldset class="enc-lik" data-q="' + q.id + '"' + oculto + '><legend>' + esc(q.t) + '</legend><div class="enc-escala">' +
        LIKERT.map((l, i) => '<label><input type="radio" name="' + nm + '" value="' + (i + 1) + '"' + (String(v) === String(i + 1) ? ' checked' : '') + '><span><b>' + (i + 1) + '</b><small>' + l + '</small></span></label>').join('') +
        '<label class="na"><input type="radio" name="' + nm + '" value="NA"' + (v === 'NA' ? ' checked' : '') + '><span><b>–</b><small>No aplica</small></span></label></div><span class="error"></span></fieldset>';
    }
    if (q.tipo === 'esc5') {
      return '<fieldset class="enc-lik" data-q="' + q.id + '"' + oculto + '><legend>' + esc(q.t) + '</legend><div class="enc-escala">' +
        q.op.map((l, i) => '<label><input type="radio" name="' + nm + '" value="' + (i + 1) + '"' + (String(v) === String(i + 1) ? ' checked' : '') + '><span><b>' + (i + 1) + '</b><small>' + l + '</small></span></label>').join('') + '</div><span class="error"></span></fieldset>';
    }
    if (q.tipo === 'radio' || q.tipo === 'multi') {
      const tipo = q.tipo === 'radio' ? 'radio' : 'checkbox'; const sel = [].concat(v || []);
      return '<fieldset class="enc-op" data-q="' + q.id + '"' + oculto + '><legend>' + esc(q.t) + (q.max ? ' <small>(máximo ' + q.max + ')</small>' : '') + '</legend>' + ayuda + '<div class="enc-ops">' +
        q.op.map((o) => '<label><input type="' + tipo + '" name="' + nm + '" value="' + esc(o) + '"' + (sel.indexOf(o) >= 0 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>').join('') + '</div><span class="error"></span></fieldset>';
    }
    if (q.tipo === 'sel') {
      const ops = q.id === 'A1' ? opcionesSector() : '<option value="">Seleccione…</option>' + q.op.map((o) => '<option>' + esc(o) + '</option>').join('');
      return '<div class="campo enc-campo" data-q="' + q.id + '"' + oculto + '><label for="' + nm + '">' + esc(q.t) + '</label><select id="' + nm + '" name="' + nm + '">' + ops + '</select><span class="error"></span></div>';
    }
    if (q.tipo === 'num') {
      return '<div class="campo enc-campo" data-q="' + q.id + '"' + oculto + '><label for="' + nm + '">' + esc(q.t) + '</label>' + ayuda + '<input id="' + nm + '" name="' + nm + '" type="number" inputmode="decimal" min="' + q.min + '" max="' + q.max + '" step="any" value="' + esc(v == null ? '' : v) + '"><span class="error"></span></div>';
    }
    return '<div class="campo enc-campo" data-q="' + q.id + '"><label for="' + nm + '">' + esc(q.t) + '</label><textarea id="' + nm + '" name="' + nm + '" maxlength="1500" rows="4">' + esc(v || '') + '</textarea></div>';
  }
  function pintarPaso() {
    const i = est.paso; const m = MODULOS[i - 1];
    const pct = Math.round((i - 1) / TOTAL * 100);
    raiz.innerHTML = '<div class="enc-avance" role="progressbar" aria-valuemin="0" aria-valuemax="' + TOTAL + '" aria-valuenow="' + (i - 1) + '" aria-label="Avance de la encuesta"><span style="width:' + pct + '%"></span></div>' +
      '<p class="enc-paso">Parte ' + i + ' de ' + TOTAL + '</p><h2>' + esc(m.t) + '</h2><p class="enc-desc">' + esc(m.d) + '</p>' +
      (m.inicio ? '<p class="enc-inicio">' + INICIO + '</p>' : '') +
      '<form novalidate class="enc-form">' + m.p.map(campo).join('') +
      '<div class="enc-nav"><button type="button" class="btn btn-sec btn-peq" data-atras>' + (i === 1 ? 'Volver a la presentación' : 'Anterior') + '</button><span class="enc-guardado" aria-live="polite">Sus respuestas se guardan en este navegador.</span><button type="submit" class="btn btn-osc">' + (i === TOTAL ? 'Enviar y ver mi informe' : 'Siguiente') + '</button></div></form>';
    const f = raiz.querySelector('form');
    f.addEventListener('change', (e) => { leerForm(f, m); if (e.target.type === 'checkbox') limitar(e.target); refrescarCondicionales(f, m); });
    f.addEventListener('input', () => leerForm(f, m));
    raiz.querySelector('[data-atras]').addEventListener('click', () => { leerForm(f, m); est.paso = i - 1; guardar(K_BORR, est); render(); });
    f.addEventListener('submit', (e) => {
      e.preventDefault(); leerForm(f, m);
      const malo = validar(f, m);
      if (malo) { malo.scrollIntoView({ behavior: 'smooth', block: 'center' }); const inp = malo.querySelector('input,select,textarea'); inp && inp.focus({ preventScroll: true }); return; }
      if (i === TOTAL) finalizar(); else { est.paso = i + 1; guardar(K_BORR, est); render(); }
    });
    window.scrollTo({ top: raiz.getBoundingClientRect().top + window.scrollY - 90 });
  }
  function limitar(cb) {
    const q = PREG[cb.name.slice(2)]; if (!q) return;
    const caja = cb.closest('fieldset'); const marcados = caja.querySelectorAll('input:checked');
    const exclusivas = ['Ninguno', 'No hubo innovaciones'];
    if (cb.checked && exclusivas.indexOf(cb.value) >= 0) marcados.forEach((x) => { if (x !== cb) x.checked = false; });
    else if (cb.checked) caja.querySelectorAll('input').forEach((x) => { if (exclusivas.indexOf(x.value) >= 0) x.checked = false; });
    if (q.max && caja.querySelectorAll('input:checked').length > q.max) cb.checked = false;
    leerForm(caja.closest('form'), MODULOS[est.paso - 1]);
  }
  function refrescarCondicionales(f, m) { m.p.forEach((q) => { if (q.si) { const el = f.querySelector('[data-q="' + q.id + '"]'); el.hidden = !visible(q); } }); }
  function leerForm(f, m) {
    m.p.forEach((q) => {
      const nm = 'q-' + q.id;
      if (q.tipo === 'multi') est.r[q.id] = Array.from(f.querySelectorAll('input[name="' + nm + '"]:checked')).map((x) => x.value);
      else if (q.tipo === 'lik' || q.tipo === 'esc5' || q.tipo === 'radio') { const x = f.querySelector('input[name="' + nm + '"]:checked'); if (x) est.r[q.id] = x.value; }
      else { const x = f.elements[nm]; if (x) est.r[q.id] = x.value.trim(); }
    });
    guardar(K_BORR, est);
  }
  function validar(f, m) {
    let primero = null;
    m.p.forEach((q) => {
      const el = f.querySelector('[data-q="' + q.id + '"]'); const err = el.querySelector('.error'); let msg = '';
      const v = est.r[q.id];
      if (visible(q)) {
        if (q.req && (v == null || v === '' || (Array.isArray(v) && !v.length))) msg = q.tipo === 'lik' ? 'Elija una opción o «No aplica».' : 'Esta pregunta es obligatoria.';
        else if (q.tipo === 'num' && v !== '' && v != null && (isNaN(+v) || +v < q.min || +v > q.max)) msg = 'Escriba un valor entre ' + q.min + ' y ' + q.max + '.';
      }
      if (err) err.textContent = msg;
      el.classList.toggle('enc-falta', !!msg);
      if (msg && !primero) primero = el;
    });
    return primero;
  }

  /* ---------------- Cálculo ---------------- */
  const a100 = (m) => (m == null ? null : Math.round((m - 1) / 4 * 1000) / 10);
  function media(ids) {
    const v = ids.map((id) => est.r[id]).filter((x) => x && x !== 'NA').map(Number);
    if (v.length < Math.ceil(ids.length * 0.7)) return null;
    return v.reduce((a, b) => a + b, 0) / v.length;
  }
  const ids = (pref) => Object.keys(PREG).filter((k) => k.indexOf(pref) === 0);
  function tamano(r) {
    const ing = parseFloat(r.A5); const c = r.A1 || '';
    if (isNaN(ing) || !c) return 'No informado';
    const sec = /^otra-/.test(c) ? ({ 'otra-manufactura': 'Manufactura', 'otra-comercio': 'Comercio' }[c] || 'Servicios') : macro(c);
    const uvt = ing * 1e6 / UVT_2025; const u = UMBRALES[sec];
    return uvt <= u[0] ? 'Micro' : uvt <= u[1] ? 'Pequeña' : uvt <= u[2] ? 'Mediana' : 'Grande';
  }
  function calcular() {
    const r = est.r;
    const d = { D1: a100(media(ids('D1_'))), D2: a100(media(ids('D2_'))), D3: a100(media(ids('D3_'))), D4: a100(media(ids('D4_'))) };
    const dim = { interna: a100(media(ids('D1_').concat(ids('D2_')))), usuario: d.D3, externa: d.D4 };
    const vd = Object.values(dim).filter((x) => x != null);
    const dui = vd.length ? Math.round(vd.reduce((a, b) => a + b, 0) / vd.length * 10) / 10 : null;
    const activas = Object.values(dim).filter((x) => x != null && x >= UMBRAL).length;
    const seci = {}; ['S', 'E', 'C', 'I'].forEach((s) => { seci[s] = a100(media(ids('K').filter((k) => PREG[k].s === s))); });
    const espiral = ['S', 'E', 'C', 'I'].every((s) => seci[s] != null && seci[s] >= UMBRAL);
    const senales = ['E1', 'E2', 'E4', 'E5'].filter((k) => r[k] === 'Sí');
    const esSTI = senales.length > 0, esDUI = activas >= 2;
    const modo = esSTI && esDUI ? 'Mixto' : esSTI ? 'STI' : esDUI ? 'DUI' : 'Aprendizaje bajo';
    return { d, dim, dui, activas, seci, espiral, senales, modo, tamano: tamano(r) };
  }

  /* ---------------- Envío ---------------- */
  function finalizar() {
    const c = calcular(); const reg = (window.OCIM && window.OCIM.registro()) || {};
    const fila = Object.assign((window.OCIM && window.OCIM.base()) || {}, {
      tipo: 'encuesta_dui', version_encuesta: VERSION,
      correo: reg.correo || '', nombres: reg.nombres || '', apellidos: reg.apellidos || '', empresa: reg.empresa || '', cargo: reg.cargo || '',
      duracion_min: Math.round((Date.now() - (est.inicio || Date.now())) / 60000)
    });
    Object.keys(PREG).forEach((k) => { const v = visible(PREG[k]) ? est.r[k] : ''; fila[k] = Array.isArray(v) ? v.join('; ') : (v == null ? '' : v); });
    const sec = SECTORES.find((s) => s.ciiu === est.r.A1);
    Object.assign(fila, {
      sector: sec ? sec.sector : est.r.A1, tamano: c.tamano,
      idx_d1: c.d.D1, idx_d2: c.d.D2, idx_d3: c.d.D3, idx_d4: c.d.D4,
      idx_interna: c.dim.interna, idx_usuario: c.dim.usuario, idx_externa: c.dim.externa, indice_dui: c.dui, dimensiones_activas: c.activas,
      seci_s: c.seci.S, seci_e: c.seci.E, seci_c: c.seci.C, seci_i: c.seci.I, espiral_seci: c.espiral,
      senales_sti: c.senales.join('; '), modo: c.modo
    });
    if (window.OCIM) window.OCIM.enviar(fila);
    guardar(K_HECHA, { fecha: new Date().toISOString(), r: est.r, c: c });
    localStorage.removeItem(K_BORR);
    informe({ r: est.r, c: c }, true);
  }

  /* ---------------- Informe ---------------- */
  const COL = { DUI: 'var(--dui)', STI: 'var(--sti)', Mixto: 'var(--mix)', 'Aprendizaje bajo': 'var(--adq)' };
  function barras(items, color) {
    return '<div class="enc-barras">' + items.map(([lab, v]) => '<div class="enc-b"><span class="enc-b-l">' + esc(lab) + '</span><span class="enc-b-p"><i style="width:' + (v == null ? 0 : v) + '%;background:' + color + '"></i><em class="enc-umbral" style="left:' + UMBRAL + '%" title="Umbral de 60"></em></span><b>' + (v == null ? 's. d.' : String(v).replace('.', ',')) + '</b></div>').join('') + '</div>' +
      '<p class="leyenda enc-ley"><span><i style="background:' + color + '"></i>Puntaje de su empresa (0 a 100)</span><span><i class="enc-ley-umbral"></i>Umbral de 60: práctica activa</span></p>';
  }
  function recomendaciones(c) {
    const L = [];
    const nom = { D1: 'aprender haciendo', D2: 'interacción interna', D3: 'aprender usando con sus clientes', D4: 'interacción externa' };
    const tips = {
      D1: 'Reserve tiempo para probar mejoras en pequeño y registre lo que funcionó y lo que no. Las Fábricas de Productividad y el SENA ofrecen acompañamiento práctico.',
      D2: 'Cree un espacio corto y fijo (por ejemplo, 20 minutos a la semana) donde personas de distintas áreas propongan mejoras, y deje constancia de las ideas y de su respuesta.',
      D3: 'Pregunte de forma sistemática a sus clientes qué mejorarían e invite a los más exigentes a probar versiones nuevas antes de lanzarlas.',
      D4: 'Busque un proyecto conjunto con un proveedor o con otra empresa del sector; los gremios y las cámaras de comercio suelen facilitar esos encuentros.'
    };
    const orden = Object.keys(c.d).filter((k) => c.d[k] != null).sort((a, b) => c.d[a] - c.d[b]);
    if (orden.length) L.push('<b>Fortalezca la ' + nom[orden[0]] + '.</b> Es su puntaje más bajo (' + String(c.d[orden[0]]).replace('.', ',') + '). ' + tips[orden[0]]);
    const s = c.seci;
    if (s.E != null && s.S != null && s.E < UMBRAL && s.S >= UMBRAL) L.push('<b>Documente lo que sabe su gente.</b> Su empresa comparte bien el conocimiento de persona a persona, pero lo convierte poco en guías o procedimientos. Así ese saber depende de pocas personas.');
    else if (!c.espiral) L.push('<b>Complete el ciclo del conocimiento.</b> Uno o más de los cuatro flujos (compartir, documentar, combinar, aplicar) está por debajo de 60. El conocimiento se pierde en ese punto.');
    if (c.modo === 'DUI') L.push('<b>Sume una base científica.</b> Su empresa aprende en la práctica. La literatura asocia el modo mixto, que añade I+D o cooperación con universidades, con innovaciones de mayor novedad. Un primer paso puede ser un proyecto pequeño con una universidad o un centro de desarrollo tecnológico.');
    if (c.modo === 'STI') L.push('<b>Aproveche más a sus clientes y a su equipo.</b> Su empresa tiene base científica, pero aprende poco en la práctica. La literatura asocia la combinación de ambos modos con mejores resultados.');
    if (c.modo === 'Aprendizaje bajo') L.push('<b>Empiece por lo cercano.</b> Las prácticas de aprendizaje más baratas son escuchar a los clientes y reunir al equipo para proponer mejoras.');
    return L;
  }
  function informe(h, recien) {
    const c = h.c; const r = h.r; const sec = SECTORES.find((s) => s.ciiu === r.A1);
    const textoModo = {
      DUI: 'Su empresa aprende e innova sobre todo en la práctica: haciendo, usando e interactuando. Es el modo más común entre las MiPymes que innovan en Colombia.',
      STI: 'Su empresa innova apoyada en conocimiento científico (I+D, posgrados, universidades o propiedad intelectual), con poco aprendizaje práctico.',
      Mixto: 'Su empresa combina el aprendizaje práctico con una base científica. La literatura lo asocia con mejores resultados de innovación.',
      'Aprendizaje bajo': 'Su empresa todavía tiene pocas prácticas de aprendizaje activas y no tiene base científica para innovar.'
    }[c.modo];
    let ctx = '';
    if (sec) {
      const fil = [['DUI', +sec.DUI, 'var(--dui)'], ['STI', +sec.STI, 'var(--sti)'], ['Mixto', +sec['Mixto STI+DUI'], 'var(--mix)'], ['Solo adquisición de tecnología', +sec['Solo adquisición de tecnología'], 'var(--adq)'], ['Sin actividades de innovación', +sec['Sin ACTI identificable'], '#C9CED6']];
      ctx = '<section class="caja-info enc-ctx"><h3>Su sector en la EDIT del DANE</h3><p>De las ' + Number(sec.empresas).toLocaleString('es-CO') + ' MiPymes de «' + esc(sec.sector) + '» que respondieron la EDIT, así se reparten los modos de innovación (clasificación del observatorio):</p>' +
        '<div class="enc-pila" role="img" aria-label="Distribución de modos en el sector">' + fil.map(([l, v, col]) => '<i style="width:' + v + '%;background:' + col + '" title="' + l + ': ' + String(v).replace('.', ',') + ' %"></i>').join('') + '</div>' +
        '<p class="leyenda">' + fil.map(([l, v, col]) => '<span><i style="background:' + col + '"></i>' + l + ' ' + String(v).replace('.', ',') + ' %</span>').join('') + '</p>' +
        '<p class="enc-nota">La EDIT mide prácticas distintas a las de esta encuesta, así que la comparación es orientativa. Cuando la Encuesta DUI reúna al menos cinco empresas de su sector, publicaremos los promedios comparables.</p></section>';
    }
    raiz.innerHTML = (recien ? '<div class="aviso-ok enc-gracias">¡Gracias! Recibimos sus respuestas. Este es el perfil de aprendizaje e innovación de su empresa.</div>' : '') +
      '<div class="enc-res-cab"><div class="enc-kpi"><span>Índice DUI</span><b>' + (c.dui == null ? 's. d.' : String(c.dui).replace('.', ',')) + '</b><small>de 100</small></div>' +
      '<div class="enc-modo" style="--c:' + COL[c.modo] + '"><span>Modo de innovación</span><b>' + esc(c.modo) + '</b><p>' + textoModo + '</p></div></div>' +
      '<p class="enc-meta">Tamaño según ingresos (Decreto 957 de 2019): <b>' + esc(c.tamano) + '</b> · Dimensiones DUI activas: <b>' + c.activas + ' de 3</b> · Señales STI: <b>' + (c.senales.length ? c.senales.length + ' de 4' : 'ninguna') + '</b></p>' +
      '<section class="enc-bloque"><h3>Cómo aprende su empresa</h3><p>Puntaje de 0 a 100 en cada módulo. Una dimensión está activa cuando su puntaje llega a 60.</p>' +
      barras([['Aprender haciendo', c.d.D1], ['Interacción interna', c.d.D2], ['Aprender usando (clientes)', c.d.D3], ['Interacción externa', c.d.D4]], 'var(--dui)') + '</section>' +
      '<section class="enc-bloque"><h3>Flujos de conocimiento (modelo SECI)</h3><p>Cómo pasa el conocimiento entre las personas y la empresa (Nonaka y Takeuchi, 1995). ' + (c.espiral ? 'Su empresa <b>completa la espiral</b>: los cuatro flujos están activos.' : 'Su empresa <b>no completa la espiral</b>: al menos un flujo está por debajo de 60.') + '</p>' +
      barras([['Socialización: compartir de persona a persona', c.seci.S], ['Externalización: documentar lo que se sabe', c.seci.E], ['Combinación: reunir y organizar información', c.seci.C], ['Internalización: aplicar lo documentado', c.seci.I]], 'var(--mix)') + '</section>' +
      ctx +
      '<section class="enc-bloque"><h3>Recomendaciones</h3><ul class="enc-reco">' + recomendaciones(c).map((x) => '<li>' + x + '</li>').join('') + '</ul></section>' +
      '<div class="enc-nav"><button type="button" class="btn btn-sec btn-peq" data-imprimir>Imprimir o guardar en PDF</button><button type="button" class="btn btn-sec btn-peq" data-nueva>Responder de nuevo</button></div>';
    raiz.querySelector('[data-imprimir]').onclick = () => window.print();
    raiz.querySelector('[data-nueva]').onclick = () => { localStorage.removeItem(K_HECHA); est = { paso: 0, r: {}, inicio: Date.now() }; guardar(K_BORR, est); render(); };
    window.scrollTo({ top: raiz.getBoundingClientRect().top + window.scrollY - 90 });
  }

  /* ---------------- Presentación ---------------- */
  function presentacion() {
    const hecha = leer(K_HECHA, null);
    raiz.innerHTML = '<div class="enc-intro">' +
      '<p class="enc-corta">¿Tiene solo cinco minutos? Haga primero el <a href="../autodiagnostico/">autodiagnóstico</a>: 22 prácticas y resultado inmediato.</p>' +
      '<h2>Qué buscamos medir</h2><p>Cómo aprende e innova su empresa en el día a día: haciendo, usando sus productos con los clientes e interactuando con proveedores, otras empresas y entidades de apoyo. También cómo circula el conocimiento entre las personas, qué base científica tiene su innovación y qué resultados ha logrado. Según la EDIT, entre las MiPymes con actividades de innovación predomina este aprendizaje práctico, que las encuestas oficiales registran solo en parte.</p>' +
      '<h2>Para qué</h2><ol><li><b>Para su empresa:</b> al terminar recibe gratis su perfil de aprendizaje e innovación, con recomendaciones y el contexto de su sector.</li><li><b>Para el país:</b> sus respuestas, sumadas a las de otras empresas, aportan evidencia para el diseño y la evaluación de normas, incentivos y convocatorias de ciencia, tecnología e innovación.</li></ol>' +
      '<div class="enc-datos"><div><b>Quién responde</b><span>El propietario, el gerente o alguien que conozca la operación completa.</span></div><div><b>Tiempo</b><span>Unos 17 minutos, en 9 partes. Puede pausar y seguir después en este navegador.</span></div><div><b>Sus datos</b><span>Ley 1581 de 2012. No publicamos respuestas individuales, solo resultados de grupos de al menos 5 empresas. <a href="../privacidad.html">Política de datos</a>.</span></div></div>' +
      '<div class="enc-nav"><span></span>' + (hecha ? '<button type="button" class="btn btn-sec btn-peq" data-ver>Ver mi último informe</button>' : '') + '<button type="button" class="btn btn-pri" data-empezar>' + (est.paso > 0 || Object.keys(est.r).length ? 'Continuar la encuesta' : 'Empezar la encuesta') + '</button></div>' +
      '<details class="enc-base"><summary>Base científica de la encuesta</summary><p>Las dimensiones DUI siguen la propuesta de medición de Alhusen et al. (2021, <i>Research Policy</i>) y la escala corta validada por Reher, Thomä y Bizer (2025) con 429 MiPymes. La clasificación en modos DUI, STI y mixto sigue a Jensen, Johnson, Lorenz y Lundvall (2007) y usa las mismas reglas que el observatorio aplica a la EDIT del DANE. Los flujos de conocimiento siguen el modelo SECI de Nonaka y Takeuchi (1995) y la escala de Lee y Choi (2003). Los resultados de innovación siguen el Manual de Oslo (OCDE y Eurostat, 2018).</p></details></div>';
    raiz.querySelector('[data-empezar]').onclick = () => { if (!est.paso) { est.paso = 1; est.inicio = est.inicio || Date.now(); } guardar(K_BORR, est); render(); };
    const v = raiz.querySelector('[data-ver]'); if (v) v.onclick = () => informe(hecha, false);
  }

  function render() { if (!est.paso) presentacion(); else pintarPaso(); }
  cargarSectores().then(render);
})();
