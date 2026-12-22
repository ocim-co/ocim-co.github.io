/* Autodiagnóstico de innovación (versión corta de la Encuesta DUI).
   Las respuestas se guardan solo en localStorage del navegador (clave ocim.autodiag.1); no se envían. */
(function () {
  const D = window.OCIM_AD; if (!D) return;
  const G = D.G, S = D.S;
  // [id, frente, pregunta, aclaración, etiqueta corta, cómo empezar]
  const Q = [
    ['a1', 'S', 'Invirtió en investigación y desarrollo', 'Propia o contratada a un tercero', 'Investigación y desarrollo', 'Convierta un problema técnico que se repite en un proyecto corto con una pregunta, un responsable y un presupuesto.'],
    ['a2', 'S', 'Tuvo al menos una persona dedicada a I+D', '', 'Personal de I+D', ''],
    ['a3', 'S', 'Trabajó en un proyecto de innovación con una universidad o centro tecnológico', '', 'Cooperación con universidades o centros', 'Lleve un problema concreto a una universidad o a un centro de desarrollo tecnológico y proponga un trabajo pequeño, con fecha de cierre.'],
    ['a4', 'S', 'Tiene patentes o modelos de utilidad', 'Vigentes u obtenidos en el periodo', 'Patentes o modelos de utilidad', ''],
    ['a5', 's', 'Tomó ideas de universidades, centros de investigación o bases científicas', '', 'Ideas de fuentes científicas', ''],
    ['a6', 's', 'Tiene personal con maestría o doctorado en actividades de innovación', '', 'Personal con posgrado', ''],
    ['a7', 's', 'Recibió apoyo de MinCiencias para innovar', '', 'Apoyo de MinCiencias', ''],
    ['b1', 'I', 'Capacitó a su personal para innovar o en cursos de 40 horas o más', '', 'Capacitación', 'Elija el proceso que más fallas le da y forme en él a una o dos personas que después enseñen al resto.'],
    ['b2', 'I', 'Tiene personal con competencias laborales certificadas', 'Por ejemplo, por el SENA', 'Competencias certificadas', 'Certifique lo que su gente ya sabe hacer; el SENA evalúa y certifica competencias laborales.'],
    ['b3', 'I', 'Invirtió en ingeniería, diseño o prototipos', '', 'Ingeniería y diseño', 'Haga un prototipo sencillo de su próximo producto y pruébelo antes de comprar equipos o materiales.'],
    ['b4', 'I', 'Cambió la forma de organizar el trabajo', 'Nuevos métodos, turnos, áreas o responsabilidades', 'Cambios organizativos', 'Ensaye un cambio de organización en una sola área durante un mes y compare tiempos y errores.'],
    ['b5', 'I', 'Reunió personas de distintas áreas para buscar mejoras', '', 'Grupos entre áreas', 'Reúna cada quince días a producción, ventas y administración para resolver un solo problema.'],
    ['b6', 'I', 'Puso en marcha ideas de producción, ventas o mercadeo', '', 'Ideas del personal', 'Abra un registro simple de ideas del equipo y pruebe al menos una cada mes.'],
    ['b7', 'I', 'Tiene certificación de calidad de sus procesos', 'Por ejemplo, ISO 9001', 'Calidad de procesos', ''],
    ['c1', 'U', 'Usó ideas o reclamos de sus clientes para cambiar un producto o proceso', '', 'Ideas de clientes', 'Pregunte a cinco clientes qué cambiarían de su producto y haga uno de esos cambios.'],
    ['c2', 'U', 'Desarrolló o probó algo junto con un cliente', '', 'Cooperación con clientes', 'Invite a un cliente exigente a probar una versión preliminar antes de lanzarla.'],
    ['d1', 'E', 'Tomó ideas de proveedores o competidores', '', 'Ideas de proveedores o competidores', 'Pida a su proveedor principal una visita para mostrarle qué hacen otras empresas con el mismo material o equipo.'],
    ['d2', 'E', 'Tomó ideas de gremios, cámaras de comercio o ferias', '', 'Ideas de gremios o ferias', 'Vaya a una feria de su sector con dos preguntas preparadas y comparta las respuestas con su equipo.'],
    ['d3', 'E', 'Desarrolló algo junto con un proveedor o competidor', '', 'Cooperación con proveedores', 'Proponga a un proveedor una prueba conjunta de un material, un empaque o un ajuste.'],
    ['d4', 'E', 'Contrató consultoría o asistencia técnica para innovar', '', 'Consultoría o asistencia técnica', 'Busque asistencia técnica en planta para un problema medible y pida que su equipo participe en la solución.'],
    ['d5', 'E', 'Recibió apoyo del SENA, un gremio, una cámara o un centro de productividad', '', 'Apoyo de SENA, gremios o centros', 'Consulte en su cámara de comercio y en el SENA qué programas de acompañamiento están abiertos.'],
    ['t', 'T', 'Compró maquinaria, equipos o software para hacer algo nuevo o mejor', '', 'Compra de tecnología', '']];
  const B = [['I', 'Su equipo', 'Lo que la empresa aprende de su propia gente.', '--dui'], ['U', 'Sus clientes', 'Lo que aprende de quienes compran o usan.', '--dui'], ['E', 'Sus aliados', 'Proveedores, gremios, consultores y entidades de apoyo.', '--dui'], ['T', 'Tecnología', '', '--adq'], ['Ss', 'Investigación', 'Trabajo con conocimiento científico.', '--sti']];
  const N = { M: 'Mixto: práctica e investigación', S: 'STI: innova investigando', D: 'DUI: innova en la práctica', A: 'Compra tecnología para innovar', N: 'Aún sin un modo definido' };
  const NC = ['Mixto', 'STI', 'DUI', 'Solo compra tecnología', 'Sin actividad identificable'], CC = ['--mix', '--sti', '--dui', '--adq', '--linea'], IX = { M: 0, S: 1, D: 2, A: 3, N: 4 };
  const REP_MIN = 10; // % de registros idénticos desde el cual no se da la cifra de la actividad
  const $ = (i) => document.getElementById('ad-' + i), KEY = 'ocim.autodiag.1';
  const nf = (v, d = 1) => v.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
  const UVT = 49799, UV = { m: [23563, 204995, 1736565], s: [32988, 131951, 483034], c: [44769, 431196, 2160692] }, TM = ['Micro', 'Pequeña', 'Mediana'];
  const mm = (u) => nf(Math.round(u * UVT / 1e6), 0), mill = (u) => mm(u) + ' millones';
  const grp = ['Manufactura', 'Comercio', 'Servicios'];
  const qel = (id) => document.getElementById('ad-q-' + id);

  $('sec').innerHTML = '<option value="">Elija una actividad</option>' + grp.map((g) => '<optgroup label="' + g + '">' + S.map((x, i) => [x, i]).filter(([x]) => x.g === g).map(([x, i]) => '<option value="' + i + '">' + x.s + '</option>').join('') + '</optgroup>').join('') + '<optgroup label="Otro"><option value="' + (S.length - 1) + '">' + S[S.length - 1].s + '</option></optgroup>';
  $('qs').innerHTML = B.map(([k, t, d, c]) => '<fieldset style="--c:var(' + c + ')"><legend>' + t + '</legend>' + (d ? '<p class="ad-m">' + d + '</p>' : '<div></div>') + Q.filter((q) => k.includes(q[1])).map((q) => '<label class="ad-q"><input type="checkbox" id="ad-q-' + q[0] + '"><span>' + q[2] + (q[3] ? '<small>' + q[3] + '</small>' : '') + '</span></label>').join('') + '</fieldset>').join('');

  const tams = () => {
    const x = S[$('sec').value], v = $('tam').value, u = UV[x ? x.u : 'm'];
    $('tam').disabled = !x;
    $('tam').innerHTML = x ? '<option value="">Elija un rango</option><option value="0">Micro: hasta $' + mill(u[0]) + '</option><option value="1">Pequeña: $' + mm(u[0]) + ' a $' + mill(u[1]) + '</option><option value="2">Mediana: $' + mm(u[1]) + ' a $' + mill(u[2]) + '</option><option value="3">Grande: más de $' + mill(u[2]) + '</option>' : '<option value="">Primero elija la actividad</option>';
    if (x) $('tam').value = v;
  };
  const calc = (on) => {
    const has = (f) => Q.filter((q) => q[1] === f && on[q[0]]).length, d = ['I', 'U', 'E'].map(has), dui = d.filter(Boolean).length >= 2, sti = has('S') > 0;
    return { d, dui, sti, k: dui && sti ? 'M' : sti ? 'S' : dui ? 'D' : on.t ? 'A' : 'N', iD: 100 * (d[0] / 7 + d[1] / 2 + d[2] / 5) / 3, iS: 100 * (has('S') + has('s')) / 7 };
  };
  const grupo = () => {
    const x = S[$('sec').value], t = $('tam').value; if (!x || t === '' || t === '3') return null;
    for (const k of [[x.e, x.n, TM[t]], [x.e, 'Todos', TM[t]]]) { const g = G[k.join('|')]; if (g) return { g, x, t: +t, ex: k[1] !== 'Todos' && k[1] === x.n, n: k[1] }; }
    return null;
  };
  const nomG = (o) => ['microempresas', 'pequeñas empresas', 'medianas empresas'][o.t] + ' de ' + (o.x.e === 'Manufactura' ? 'manufactura' : o.x.e === 'Total' ? 'manufactura, servicios y comercio' : 'servicios y comercio') + (o.ex && o.n !== 'Sin clasificar' ? ' con intensidad tecnológica ' + o.n.toLowerCase() : o.ex ? ' (salud y educación)' : '');
  const EX = { M: 'Aprende de su gente, sus clientes o sus aliados y además trabaja con conocimiento científico.', S: 'Se apoya en la investigación y registra poco aprendizaje con clientes, proveedores o su propio equipo.', D: 'Aprende haciendo y en relación con otros, sin investigación formal. Según la EDIT, es el modo más frecuente entre las MiPymes con actividades de innovación.', A: 'Renueva equipos o software, pero todavía sin prácticas de aprendizaje en dos frentes.', N: '' };
  let last = '';
  const pasos = (r, on, o) => {
    const p = o ? o.g.p : [], out = [], add = (q) => { if (q && out.length < 3 && !out.includes(q)) out.push(q); };
    const av = (f) => Q.map((q, i) => [q, i]).filter(([q]) => f.includes(q[1]) && !on[q[0]] && q[5]).sort((a, b) => (p[b[1]] ?? 0) - (p[a[1]] ?? 0)).map((a) => a[0]);
    const o3 = ['I', 'U', 'E'].map((f, i) => [f, r.d[i] / [7, 2, 5][i]]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
    o3.filter((f) => !r.d['IUE'.indexOf(f)]).slice(0, r.k === 'D' ? 1 : 3).forEach((f) => add(av(f)[0]));
    if (r.k === 'D' && !on.a3) add(Q[2]);
    if (r.k === 'S' || r.k === 'M') add(av('S')[0]);
    o3.forEach((f) => add(av(f)[0])); o3.forEach((f) => add(av(f)[1]));
    return out;
  };
  const draw = () => {
    const on = {}; Q.forEach((q) => { on[q[0]] = qel(q[0]).checked; });
    const n = Object.values(on).filter(Boolean).length, r = calc(on), o = grupo(), t = $('tam').value, k = r.k;
    $('cd').setAttribute('fill-opacity', r.dui ? 0.45 : 0.1); $('cs').setAttribute('fill-opacity', r.sti ? 0.45 : 0.1); $('cm').setAttribute('fill-opacity', k === 'M' ? 0.95 : 0);
    $('pt').setAttribute('transform', 'translate(' + { M: '170 118', S: '250 132', D: '90 132', A: '170 188', N: '170 188' }[k] + ')'); $('pt').style.display = n ? '' : 'none';
    $('mo').textContent = n ? N[k] : 'Marque sus prácticas para ver el resultado';
    $('bm').textContent = n ? { M: 'Modo mixto', S: 'Modo STI', D: 'Modo DUI', A: 'Compra tecnología', N: 'Sin modo definido' }[k] : 'Sin respuestas';
    const fr = ['su equipo', 'sus clientes', 'sus aliados'], si = fr.filter((_, i) => r.d[i]);
    $('ex').textContent = !n ? 'El punto se ubicará en uno de los círculos, en la zona común o por fuera.' : k === 'N' ? (si.length ? 'Ya aprende de ' + si[0] + '. Con una práctica en otro frente pasaría al modo DUI.' : 'Sus respuestas son señales de cercanía a la ciencia, pero no bastan para asignar un modo.') : EX[k];
    $('dm').innerHTML = ['Equipo', 'Clientes', 'Aliados'].map((x, i) => '<div class="' + (r.d[i] ? 'on' : '') + '"><b>' + x + '</b>' + r.d[i] + ' de ' + [7, 2, 5][i] + '</div>').join('');
    // comparación
    const av = !$('sec').value || t === '' ? 'Elija la actividad y los ingresos de su empresa para compararse.' : t === '3' ? 'Con esos ingresos la empresa es grande. La comparación solo cubre MiPymes.' : null;
    $('gr').textContent = av || (nf(o.g.n, 0) + ' ' + nomG(o) + ', según la EDIT del DANE.');
    $('st').hidden = $('lg').hidden = $('cv').hidden = !!av;
    if (!av) {
      const g = o.g, y = n ? IX[k] : -1;
      $('st').innerHTML = g.m.map((v, i) => '<div style="width:' + v + '%;background:var(' + CC[i] + ')"></div>').join('');
      $('st').setAttribute('aria-label', NC.map((x, i) => x + ' ' + nf(g.m[i]) + ' %').join(', '));
      $('lg').innerHTML = NC.map((x, i) => '<span class="' + (i === y ? 'yo' : '') + '"><i style="background:var(' + CC[i] + ')"></i>' + x + ' ' + nf(g.m[i]) + ' %' + (i === y ? ' (usted)' : '') + '</span>').join('');
      let s = ''; const it = n && k !== 'N' ? g.i[IX[k]] : null;
      if (it) { const q = k === 'S' ? 1 : 0, me = q ? r.iS : r.iD; s = 'Su intensidad ' + (q ? 'STI' : 'DUI') + ' es ' + nf(me, 0) + ' de 100. Las empresas de su mismo modo en este grupo promedian ' + nf(it[q], 0) + '. '; }
      const x = o.x;
      if (x.d != null) s += x.b >= REP_MIN ? 'No se da la cifra de ' + x.s.toLowerCase() + ': ' + nf(x.b, 0) + ' de cada 100 registros del DANE comparten las mismas cifras de dinero y empleo con otros, lo que impide interpretar el reparto por modo. ' : 'En ' + x.s.toLowerCase() + ', el ' + nf(x.d) + ' % de ' + nf(x.k, 0) + ' MiPymes es DUI y el ' + nf(x.m) + ' % es mixta. ';
      if (x.o) s += 'Las encuestas del DANE no cubren su actividad, así que la comparación es solo una referencia. ';
      $('cv').textContent = s + 'Los datos son de 2019 a 2021.';
    }
    // pasos
    const ps = n ? pasos(r, on, o) : [];
    $('pa').innerHTML = ps.map((q) => '<li><b>' + q[4] + '.</b> ' + q[5] + '</li>').join(''); $('pa').hidden = !n;
    $('ins').innerHTML = !n ? '<p class="ad-m">Los pasos aparecen cuando marque su primera práctica o su compra de tecnología.</p>' : '<p class="ad-m">Programa para revisar: ' + (r.sti ? '<a href="https://minciencias.gov.co/innovacion/beneficios-tributarios" target="_blank" rel="noopener">beneficios tributarios de MinCiencias</a>, si tiene un proyecto de I+D y renta gravable' : '<a href="https://www.innpulsacolombia.com/wp-content/uploads/2026/08/V18TC_FPS-1.pdf" target="_blank" rel="noopener">Fábricas de Productividad y Sostenibilidad</a>, con asistencia técnica en planta para empresas de dos años y al menos cuatro empleados (términos de agosto de 2026)') + '. Confirme que esté abierto antes de prepararse.</p>';
    // prácticas
    $('pg').textContent = av ? 'Elija actividad e ingresos para ver los porcentajes. Las que usted marcó llevan un visto.' : 'Porcentaje de empresas con cada práctica entre ' + nomG(o) + '. Las preguntas con asterisco solo las respondieron ' + nf(o.g.c, 0) + ' de las ' + nf(o.g.n, 0) + ', en general las que ya innovaban; su porcentaje se calcula sobre ellas.';
    const cap = [2, 4, 6, 11, 12, 14, 15, 16, 17, 18, 19, 20];
    $('tb').innerHTML = B.filter((b) => b[0] !== 'T').map(([f, tt, , cc]) => '<div><h3>' + tt + '</h3>' + Q.map((q, i) => [q, i]).filter(([q]) => f.includes(q[1])).map(([q, i]) => { const v = av ? null : o.g.p[i], l = q[4] + (cap.includes(i) ? ' *' : ''); return '<div class="ad-row">' + (on[q[0]] ? '<b>' + l + '</b>' : '<span>' + l + '</span>') + '<div class="t"><i style="width:' + (v ?? 0) + '%;background:var(' + cc + ')"></i></div><span class="n">' + (v == null ? 's. d.' : v + ' %') + '</span></div>'; }).join('') + '</div>').join('');
    last = 'Autodiagnóstico de innovación MiPyme (Observatorio Colombiano de Innovación en MiPymes)\nActividad: ' + ($('sec').value ? S[$('sec').value].s : 'sin indicar') + '\nTamaño: ' + (t === '' ? 'sin indicar' : [...TM, 'Grande'][t]) + '\nModo: ' + (n ? N[k] : 'sin respuestas') + '\nFrentes: equipo ' + r.d[0] + ' de 7, clientes ' + r.d[1] + ' de 2, aliados ' + r.d[2] + ' de 5\nIntensidad DUI ' + nf(r.iD, 0) + ' y STI ' + nf(r.iS, 0) + ' de 100\nPrácticas: ' + (Q.filter((q) => on[q[0]]).map((q) => q[4]).join('; ') || 'ninguna') + '\nPasos sugeridos: ' + (ps.map((q) => q[4]).join('; ') || 'ninguno') + '\n' + location.origin + location.pathname;
    try { localStorage.setItem(KEY, JSON.stringify({ s: $('sec').value, t, on })); } catch (e) { /* sin almacenamiento */ }
  };
  const put = (s, t, ids) => { $('sec').value = s; tams(); $('tam').value = t; Q.forEach((q) => { qel(q[0]).checked = ids.includes(q[0]); }); draw(); };
  $('f').addEventListener('change', (e) => { if (e.target.id === 'ad-sec') tams(); $('ok').textContent = ''; draw(); });
  $('ej').onclick = () => { put(S.findIndex((x) => x.s === 'Alimentos') + '', '1', ['b2', 'b6', 'c1', 't']); $('ok').textContent = 'Está viendo un ejemplo inventado.'; };
  $('bor').onclick = () => { put('', '', []); $('ok').textContent = ''; };
  $('cp').onclick = async () => { try { await navigator.clipboard.writeText(last); $('ok').textContent = 'Copiado.'; } catch (e) { $('ok').textContent = 'El navegador no permitió copiar.'; } };
  let sv = null; try { sv = JSON.parse(localStorage.getItem(KEY)); } catch (e) { sv = null; }
  if (sv && sv.on) put(sv.s || '', sv.t || '', Object.keys(sv.on).filter((i) => sv.on[i])); else put('', '', []);
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => document.body.classList.toggle('ad-v', e[0].isIntersecting)).observe($('res'));
})();
