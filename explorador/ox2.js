(function () {
  const OX = window.OX, f1 = OX.f1, f0 = OX.f0, pct = OX.pct, okv = OX.okv;
  const top = (rows, k) => rows.filter(okv).sort((a, b) => b.value - a.value).slice(0, k || 1);
  const G = () => OX.nombreGrupo();
  const sinDatos = (el) => { el.textContent = dash.data('ind').status === 'ok' ? 'No hay datos suficientes para este grupo.' : '—'; };

  // 1. Tipología
  dash.draw('ch-tipologia', (el) => { if (!OX.ok(el, ['ind'])) return; OX.hbars(el, OX.get('tipologia').map((d) => ({ ...d, color: OX.C()[d.label === 'No innovadora' ? 4 : 0] })), { max: 100, aria: 'Tipología de innovación' }); });
  dash.draw('c-tipologia', (el) => {
    const r = OX.get('tipologia'); if (!r || !r.length) return sinDatos(el);
    const e = OX.find(r, 'Estricta'), a = OX.find(r, 'Amplia'), no = OX.find(r, 'No innovadora'), po = OX.find(r, 'Potencial'), ci = OX.find(r, 'Con intención');
    if (!okv(a) || !okv(no)) return sinDatos(el);
    const inn = (e && e.value || 0) + a.value, prox = (po && po.value || 0) + (ci && ci.value || 0);
    el.textContent = 'En ' + G() + ', ' + pct(inn) + ' innovó (casi todo en sentido amplio, es decir, algo nuevo para la propia empresa) y ' + pct(no.value) + ' no innovó. Hay un ' + pct(prox) + ' con proyectos en curso o intención de innovar, un grupo cercano a la innovación.';
  });

  // Modo
  dash.draw('ch-modo', (el) => { if (!OX.ok(el, ['ind'])) return; const r = OX.get('modo'); OX.hbars(el, OX.MODOS.map((m) => OX.find(r, m)).filter(Boolean).map((d) => ({ ...d, color: OX.modoColor(d.label) })), { max: 100, aria: 'Modos de innovación' }); });
  dash.draw('c-modo', (el) => {
    const r = OX.get('modo'); if (!r || !r.length) return sinDatos(el);
    const sin = OX.find(r, 'Sin ACTI identificable'); const act = r.filter((d) => d.label !== 'Sin ACTI identificable' && okv(d));
    if (!okv(sin) || !act.length) return sinDatos(el);
    const t = act.sort((a, b) => b.value - a.value)[0]; const tot = act.reduce((s, d) => s + d.value, 0);
    const im = (dash.data('imim').data || []).find((x) => x.encuesta === OX.st.enc && x.nivel === OX.st.niv && x.tamano === OX.st.tam);
    const dui = (OX.find(r, 'DUI') || {}).value || 0, mix = (OX.find(r, 'Mixto STI+DUI') || {}).value || 0;
    el.textContent = 'En ' + G() + ', ' + pct(sin.value) + ' no tiene actividad de CTeI identificable. Entre las que sí, el modo más frecuente es «' + t.label + '» (' + pct(t.value) + ' del total). Sumando DUI y mixto, ' + f1(im && im.peso_dui_en_acti !== '' ? +im.peso_dui_en_acti : tot ? (100 * (dui + mix)) / tot : 0) + ' de cada 100 empresas con ACTI están en modos basados en la práctica (DUI o mixto).';
  });

  // 2. Actividades
  dash.draw('ch-actividades', (el) => { if (!OX.ok(el, ['ind'])) return; OX.hbars(el, OX.get('empresas_actividad').slice().sort((a, b) => (b.value || 0) - (a.value || 0)), { aria: 'Actividades de CTeI' }); });
  dash.draw('c-actividades', (el) => {
    const r = OX.get('empresas_actividad'); if (!r || !r.length) return sinDatos(el);
    const t = top(r, 1)[0]; const id = OX.find(r, 'I+D interna'); const dui = top(r.filter((d) => d.group === 'DUI'), 1)[0];
    if (!t) return sinDatos(el);
    el.textContent = 'La actividad más extendida es «' + t.label + '» (' + pct(t.value) + '). Entre las de aprendizaje práctico destaca «' + (dui ? dui.label : 's. d.') + '» (' + (dui ? pct(dui.value) : 's. d.') + '), mientras que la I+D interna llega al ' + (okv(id) ? pct(id.value) : 's. d.') + '. En este grupo, la adquisición y adaptación de tecnología es más frecuente que la investigación.';
  });

  // Ideas
  dash.draw('ch-ideas', (el) => { if (!OX.ok(el, ['ind'])) return; OX.hbars(el, OX.get('ideas').slice().sort((a, b) => (b.value || 0) - (a.value || 0)), { aria: 'Fuentes de ideas' }); });
  dash.draw('c-ideas', (el) => {
    const r = OX.get('ideas'); if (!r || !r.length) return sinDatos(el);
    const t = top(r, 3); const u = OX.find(r, 'Universidades'); const cl = OX.find(r, 'Clientes');
    if (!t.length) return sinDatos(el);
    el.textContent = 'Las tres fuentes de ideas más citadas son ' + t.map((d) => d.label.toLowerCase() + ' (' + pct(d.value) + ')').join(', ') + '. Los clientes inspiran al ' + (okv(cl) ? pct(cl.value) : 's. d.') + ' y las universidades al ' + (okv(u) ? pct(u.value) : 's. d.') + '. Predominan las fuentes internas y de mercado sobre las científicas.';
  });

  // Cooperación
  dash.draw('ch-coop', (el) => { if (!OX.ok(el, ['ind'])) return; OX.hbars(el, OX.get('cooperacion').slice().sort((a, b) => (b.value || 0) - (a.value || 0)), { aria: 'Cooperación' }); });
  dash.draw('c-coop', (el) => {
    const r = OX.get('cooperacion'); if (!r || !r.length) return sinDatos(el);
    const t = top(r, 1)[0]; const sti = r.filter((d) => d.group === 'STI' && okv(d)).reduce((s, d) => Math.max(s, d.value), 0);
    if (!t) return sinDatos(el);
    el.textContent = 'La cooperación es poco frecuente: el socio más citado, «' + t.label.toLowerCase() + '», aparece en solo el ' + pct(t.value) + ' de las empresas, y ningún actor del sistema científico pasa del ' + pct(sti) + '. La baja cooperación con el sistema científico limita el vínculo entre los modos DUI y STI.';
  });

  // 3. Resultados
  dash.draw('ch-resultados', (el) => { if (!OX.ok(el, ['ind'])) return; OX.hbars(el, OX.get('resultados').map((d) => ({ ...d, color: OX.C()[/^Producto/.test(d.label) ? 0 : /^Proceso/.test(d.label) ? 1 : 2] })), { aria: 'Resultados de innovación' }); });
  dash.draw('c-resultados', (el) => {
    const r = OX.get('resultados'); if (!r || !r.length) return sinDatos(el);
    const t = top(r, 1)[0]; const mk = r.filter((d) => /mercado/.test(d.label) && okv(d)).reduce((s, d) => s + d.value, 0);
    if (!t) return sinDatos(el);
    el.textContent = 'El resultado más común es «' + t.label + '» (' + pct(t.value) + '). Los productos nuevos o mejorados para el mercado nacional o internacional suman ' + pct(mk) + ' (pueden repetirse empresas). Predominan las innovaciones de procesos, información y gestión.';
  });

  // IMIM
  const TAMS = ['Micro', 'Pequeña', 'Mediana', 'MiPymes', 'Grande'];
  const imimRows = () => { const d = dash.data('imim'); if (d.status !== 'ok') return null; return TAMS.map((t) => d.data.find((r) => r.encuesta === OX.st.enc && r.nivel === OX.st.niv && r.tamano === t)).filter(Boolean); };
  dash.draw('ch-imim', (el) => {
    if (!OX.ok(el, ['imim'])) return; const rows = imimRows();
    OX.hbars(el, rows.map((r) => ({ label: r.tamano, value: OX.num(r.imim), n: OX.num(r.empresas), sel: r.tamano === OX.st.tam, color: r.tamano === 'Grande' ? 'var(--cds-chart-muted)' : OX.C()[0], tipExtra: 'modo predominante: ' + r.modo_predominante })), { max: 100, fmt: f1, aria: 'IMIM por tamaño' });
  });
  dash.draw('tb-imim', (tb) => {
    tb.replaceChildren(); const rows = imimRows(); if (!rows) return;
    for (const r of rows) {
      const tr = document.createElement('tr'); tr.setAttribute('data-key', [r.encuesta, r.nivel, r.tamano].map(encodeURIComponent).join(','));
      const low = +r.empresas < OX.MIN_N;
      [r.tamano, r.amplitud, r.intensidad_dui, r.intensidad_sti, r.combinacion, r.modo_predominante].forEach((v, i) => { const td = document.createElement('td'); if (i > 0 && i < 5) { td.className = 'n'; td.textContent = low ? 'oculto' : f1(OX.num(v)); } else td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    }
  });
  dash.draw('c-imim', (el) => {
    const rows = imimRows(); if (!rows) { el.textContent = '—'; return; }
    const m = rows.find((r) => r.tamano === 'MiPymes'), g = rows.find((r) => r.tamano === 'Grande'), mi = rows.find((r) => r.tamano === 'Micro');
    if (!m || !g) { el.textContent = 'No hay datos suficientes para este grupo.'; return; }
    el.textContent = 'Las MiPymes marcan ' + f1(+m.imim) + ' de 100 frente a ' + f1(+g.imim) + ' de las grandes' + (mi ? ' y ' + f1(+mi.imim) + ' de las micro' : '') + '. En las MiPymes la intensidad DUI (' + f1(+m.intensidad_dui) + ') ' + (+m.intensidad_dui > +m.intensidad_sti ? 'supera' : 'no supera') + ' a la STI (' + f1(+m.intensidad_sti) + ') y el modo predominante es «' + m.modo_predominante + '»; las grandes pasan a «' + g.modo_predominante + '».';
  });

  // 4. Obstáculos
  dash.draw('ch-obstaculos', (el) => { if (!OX.ok(el, ['ind'])) return; OX.hbars(el, OX.get('obstaculos').slice().sort((a, b) => (b.value || 0) - (a.value || 0)).map((d) => ({ ...d, color: OX.C()[/recursos|financ/i.test(d.label) ? 0 : /demanda|imitaci|competencia/i.test(d.label) ? 1 : 2] })), { aria: 'Obstáculos' }); });
  dash.draw('c-obstaculos', (el) => {
    const r = OX.get('obstaculos'); if (!r || !r.length) return sinDatos(el);
    const t = top(r, 3); if (!t.length) return sinDatos(el);
    const inf = OX.find(r, 'Poca información sobre apoyo público');
    el.textContent = 'Los obstáculos más citados son ' + t.map((d) => d.label.toLowerCase() + ' (' + pct(d.value) + ')').join(', ') + '. Los obstáculos financieros y de mercado se citan más que los de capacidades. Además, ' + (okv(inf) ? pct(inf.value) : 's. d.') + ' dice tener poca información sobre el apoyo público.';
  });

  // 5. Alineación
  dash.draw('ch-alineacion', (el) => {
    if (!OX.ok(el, ['ind'])) return; el.replaceChildren();
    const r = OX.get('pol_alineacion'); if (!r.length) { el.textContent = 'Esta comparación solo está disponible para las MiPymes y sus tamaños, no para el filtro elegido.'; return; }
    const pobl = Array.from(new Set(r.map((d) => d.label)));
    const modos = OX.MODOS.slice(0, 4);
    OX.legend(el, modos.map((m) => [m, OX.modoColor(m)]));
    const box = document.createElement('div'); box.className = 'ox-bars'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Reparto por modo de las MiPymes con ACTI y de las que reciben apoyo');
    for (const p of pobl) {
      const rs = r.filter((d) => d.label === p); const n = rs[0] && rs[0].n;
      const lab = document.createElement('div'); lab.className = 'ox-que'; lab.textContent = p + (n != null ? ' (' + f0(n) + ' empresas)' : '');
      const st = document.createElement('div'); st.className = 'ox-stack';
      if (n != null && n < OX.MIN_N) { st.textContent = 'oculto: menos de 30 empresas'; st.classList.add('ox-oculto'); }
      else for (const m of modos) { const d = rs.find((x) => x.group === m); if (!d || d.value == null) continue; const s = document.createElement('div'); s.style.width = d.value + '%'; s.style.background = OX.modoColor(m); st.appendChild(s); const tipT = p + ' · ' + m + ': ' + pct(d.value); s.addEventListener('pointerenter', () => { lab.textContent = tipT; }); s.addEventListener('pointerleave', () => { lab.textContent = p + (n != null ? ' (' + f0(n) + ' empresas)' : ''); }); }
      box.append(lab, st);
    }
    el.appendChild(box);
    const p = document.createElement('p'); p.className = 'ox-base'; p.textContent = 'Pase el puntero por un color para ver su porcentaje. Cada barra suma 100 %.'; el.appendChild(p);
  });
  dash.draw('c-alineacion', (el) => {
    const r = OX.get('pol_alineacion'); if (!r || !r.length) return sinDatos(el);
    const a = r.find((d) => d.label === 'MiPymes con ACTI' && d.group === 'DUI'), b = r.find((d) => d.label === 'Reciben recursos públicos para ACTI' && d.group === 'DUI');
    const am = r.find((d) => d.label === 'MiPymes con ACTI' && d.group === 'Mixto STI+DUI'), bm = r.find((d) => d.label === 'Reciben recursos públicos para ACTI' && d.group === 'Mixto STI+DUI');
    if (!a || !b || a.value == null || b.value == null || (b.n != null && b.n < OX.MIN_N)) { el.textContent = 'Muy pocas empresas de este grupo reciben recursos públicos para sacar una conclusión.'; return; }
    el.textContent = 'Las empresas DUI son el ' + pct(a.value) + ' de las que hacen ACTI, pero solo el ' + pct(b.value) + ' de las que reciben recursos públicos. Las mixtas pasan de ' + pct(am && am.value) + ' a ' + pct(bm && bm.value) + '. La participación del modo mixto en el apoyo es superior a su peso, y la del DUI, inferior.';
  });

  // Convocatorias
  const accColor = (a) => { const c = OX.C(); return +a >= 3 ? c[1] : +a >= 2 ? c[0] : +a >= 1 ? c[3] : 'var(--cds-chart-status-critical)'; };
  dash.draw('ch-conv', (el) => {
    if (!OX.ok(el, ['conv'])) return; el.replaceChildren();
    OX.legend(el, [['Accesibilidad alta (3)', accColor(3)], ['Media (2)', accColor(2)], ['Baja (1)', accColor(1)], ['Nula (0)', accColor(0)]]);
    const rows = dash.data('conv').data.slice().sort((a, b) => b.alineacion_dui_0_100 - a.alineacion_dui_0_100);
    const host = document.createElement('div'); el.appendChild(host);
    OX.hbars(host, rows.map((r) => ({ label: r.instrumento, value: +r.alineacion_dui_0_100, color: accColor(r.accesibilidad_mipyme_0_3), tipExtra: 'requisitos STI ' + r.requisitos_sti_0_3 + ' de 3, accesibilidad ' + r.accesibilidad_mipyme_0_3 + ' de 3' })), { max: 100, fmt: f0, noBase: true, aria: 'Alineación DUI de instrumentos' });
  });
  dash.draw('c-conv', (el) => {
    const d = dash.data('conv'); if (d.status !== 'ok') { el.textContent = '—'; return; }
    const rows = d.data.slice().sort((a, b) => b.alineacion_dui_0_100 - a.alineacion_dui_0_100);
    const n = (k, r) => +r[k];
    const media = (l) => (l.length ? f0(d3.mean(l, (r) => +r.alineacion_dui_0_100)) : 's. d.');
    const alto = rows.filter((r) => n('requisitos_sti_0_3', r) >= 3), bajo = rows.filter((r) => n('requisitos_sti_0_3', r) <= 1);
    const directo = (l) => l.filter((r) => n('accesibilidad_mipyme_0_3', r) >= 2).length;
    const ap = rows.filter((r) => n('obj1_aprendizaje_en_empresa', r) >= 2), ambos = ap.filter((r) => n('obj3_puentes_dui_sti', r) >= 2);
    const conR = rows.filter((r) => +r.recursos_millones_cop > 0), tot = d3.sum(conR, (r) => +r.recursos_millones_cop), ra = d3.sum(conR.filter((r) => n('requisitos_sti_0_3', r) >= 3), (r) => +r.recursos_millones_cop);
    el.textContent = 'Los ' + alto.length + ' instrumentos con mayor exigencia científica promedian ' + media(alto) + ' de 100 en alineación y los ' + bajo.length + ' con exigencia nula o baja, ' + media(bajo) + '. La diferencia se observa en el acceso: la accesibilidad para una MiPyme es media o alta en ' + directo(alto) + ' de los primeros y en ' + directo(bajo) + ' de los segundos. De los ' + ap.length + ' instrumentos con dos o más puntos en aprendizaje en la empresa, ' + ambos.length + ' también los obtiene en puentes con la ciencia. Entre los ' + conR.length + ' con monto publicado, los de mayor exigencia científica suman el ' + f0(100 * ra / tot) + ' % de los recursos.';
  });
  dash.draw('tb-conv', (tb) => {
    tb.replaceChildren(); const d = dash.data('conv'); if (d.status !== 'ok') return;
    for (const r of d.data.slice().sort((a, b) => b.alineacion_dui_0_100 - a.alineacion_dui_0_100)) {
      const tr = document.createElement('tr'); tr.setAttribute('data-key', encodeURIComponent(r.instrumento));
      [r.instrumento, r.entidad, r.estado_2026_12_21, r.alineacion_dui_0_100, r.obj1_aprendizaje_en_empresa, r.obj2_conocimiento_interactivo, r.obj3_puentes_dui_sti, r.requisitos_sti_0_3, r.accesibilidad_mipyme_0_3, r.rol_mipyme, r.lectura, r.lectura_tdr].forEach((v, i) => { const td = document.createElement('td'); if (i >= 3 && i <= 8) td.className = 'n'; td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    }
  });

  // Normatividad
  const G_SIS = 'Sistema y fomento de la CTeI', G_PRO = 'Desarrollo productivo y extensión';
  const normaColor = (g) => (g === G_PRO ? '#27AE60' : g === G_SIS ? '#7C6BB5' : '#8E99AB');
  const OBJ = [['Aprendizaje en la empresa', 'obj1_aprendizaje_en_empresa'], ['Conocimiento con usuarios', 'obj2_conocimiento_interactivo'], ['Puentes DUI-STI', 'obj3_puentes_dui_sti']];
  const alinN = (r) => OBJ.reduce((s, o) => s + +r[o[1]], 0) / 9 * 100;
  const porAlin = (l) => l.slice().sort((a, b) => alinN(b) - alinN(a));
  dash.draw('ch-normas', (el) => {
    if (!OX.ok(el, ['normas'])) return; el.replaceChildren();
    OX.legend(el, [G_SIS, G_PRO].map((g) => [g, normaColor(g)]));
    const host = document.createElement('div'); el.appendChild(host);
    OX.hbars(host, porAlin(dash.data('normas').data).map((r) => ({ label: r.nombre_corto, value: +r.alineacion_dui_0_100, color: normaColor(r.grupo), tipExtra: 'orientación STI ' + r.orientacion_sti_0_3 + ' de 3, reconocimiento de la MiPyme ' + r.reconocimiento_mipyme_0_3 + ' de 3' })), { max: 100, fmt: f0, noBase: true, aria: 'Alineación DUI de normas' });
  });
  dash.draw('c-normas', (el) => {
    const d = dash.data('normas'); if (d.status !== 'ok') { el.textContent = '—'; return; }
    const de = (g) => d.data.filter((r) => r.grupo === g), a = de(G_SIS), b = de(G_PRO);
    const media = (l) => f0(d3.mean(l, alinN)), mip = (l) => l.filter((r) => +r.reconocimiento_mipyme_0_3 >= 2).length;
    el.textContent = 'Las ' + a.length + ' normas del sistema y fomento de la CTeI promedian ' + media(a) + ' de 100 y las ' + b.length + ' de desarrollo productivo y extensión, ' + media(b) + '. Prevén al menos una medida dirigida a MiPymes o pequeños productores ' + mip(a) + ' de las primeras y ' + mip(b) + ' de las segundas. Según esta lectura, los elementos del modo DUI están presentes en la normatividad, sobre todo fuera de las normas propias del sector de CTeI.';
  });
  dash.draw('ch-normas-obj', (el) => {
    if (!OX.ok(el, ['normas', 'conv'])) return; el.replaceChildren();
    const n = dash.data('normas').data;
    const series = [[G_SIS, n.filter((r) => r.grupo === G_SIS)], [G_PRO, n.filter((r) => r.grupo === G_PRO)], ['Convocatorias', dash.data('conv').data]];
    OX.legend(el, series.map((s) => [s[0] + ' (' + s[1].length + ')', normaColor(s[0])]));
    for (const [nom, k] of OBJ) {
      const h = document.createElement('p'); h.className = 'ox-que'; h.style.margin = '12px 0 4px'; h.style.fontWeight = '600'; h.textContent = nom;
      const host = document.createElement('div'); el.append(h, host);
      OX.hbars(host, series.map((s) => ({ label: s[0], value: d3.mean(s[1], (r) => +r[k]), color: normaColor(s[0]) })), { max: 3, fmt: f1, noBase: true, aria: nom + ', puntaje promedio de 0 a 3' });
    }
  });
  dash.draw('c-normas-obj', (el) => {
    const d = dash.data('normas'), c = dash.data('conv'); if (d.status !== 'ok' || c.status !== 'ok') { el.textContent = '—'; return; }
    const a = d.data.filter((r) => r.grupo === G_SIS), m = (l, k) => f1(d3.mean(l, (r) => +r[k]));
    const al = OX.get('pol_alineacion') || [], dui = al.find((x) => x.label === 'MiPymes con ACTI' && x.group === 'DUI');
    el.textContent = 'En las normas del sistema de CTeI, el puntaje menor corresponde al conocimiento con usuarios (' + m(a, OBJ[1][1]) + ' de 3) y el mayor, a los puentes con la ciencia (' + m(a, OBJ[2][1]) + '). ' + (dui && dui.value != null ? 'Según la EDIT, el modo DUI, basado en la práctica y la interacción, corresponde al ' + pct(dui.value) + ' de las MiPymes con actividades de CTeI del filtro elegido.' : '');
  });
  dash.draw('tb-normas', (tb) => {
    tb.replaceChildren(); const d = dash.data('normas'); if (d.status !== 'ok') return;
    for (const r of porAlin(d.data)) {
      const tr = document.createElement('tr'); tr.setAttribute('data-key', encodeURIComponent(r.nombre_corto));
      [r.nombre_corto, r.grupo, r.alineacion_dui_0_100, r.obj1_aprendizaje_en_empresa, r.obj2_conocimiento_interactivo, r.obj3_puentes_dui_sti, r.orientacion_sti_0_3, r.reconocimiento_mipyme_0_3, r.lectura, r.articulos_calificados].forEach((v, i) => { const td = document.createElement('td'); if (i >= 2 && i <= 7) td.className = 'n'; td.textContent = v; tr.appendChild(td); });
      const td = document.createElement('td'), a = document.createElement('a'); a.href = r.fuente; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Texto oficial'; a.setAttribute('aria-label', 'Texto oficial: ' + r.nombre_corto); td.appendChild(a); tr.appendChild(td);
      tb.appendChild(tr);
    }
  });

  // 6. IDIC
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  dash.draw('ch-idic', (el) => {
    if (!OX.ok(el, ['idic'])) return; el.replaceChildren();
    const q = (OX.st.dep || '').trim();
    const prom = dash.data('idic_prom').data;
    const rows = dash.data('idic').data.slice().sort((a, b) => b.idic_2024 - a.idic_2024);
    if (prom != null) { const p = document.createElement('p'); p.className = 'ox-base'; p.textContent = 'Promedio simple de los departamentos: ' + f1(prom) + '. En gris, los que están por debajo.'; el.appendChild(p); }
    const host = document.createElement('div'); el.appendChild(host);
    OX.hbars(host, rows.map((r) => ({ label: r.posicion + '. ' + r.departamento, value: +r.idic_2024, sel: q ? norm(r.departamento).includes(norm(q)) : undefined, color: prom != null && +r.idic_2024 < prom ? 'var(--cds-chart-muted)' : OX.C()[0], tipExtra: 'grupo ' + r.grupo_desempeno + ', sofisticación de negocios ' + r.pilar_sofisticacion_negocios })), { max: 100, fmt: f1, noBase: true, aria: 'IDIC 2024 por departamento' });
  });
  dash.draw('c-idic', (el) => {
    const d = dash.data('idic'); if (d.status !== 'ok') { el.textContent = '—'; return; }
    const rows = d.data.slice().sort((a, b) => b.idic_2024 - a.idic_2024); const prom = dash.data('idic_prom').data;
    const nb = prom == null ? 0 : rows.filter((r) => +r.idic_2024 < prom).length;
    const q = (OX.st.dep || '').trim(); const s = q ? rows.find((r) => norm(r.departamento).includes(norm(q))) : rows.find((r) => r.departamento === 'Atlántico');
    let t = rows[0].departamento + ' lidera con ' + f1(+rows[0].idic_2024) + ' y ' + rows[rows.length - 1].departamento + ' cierra con ' + f1(+rows[rows.length - 1].idic_2024) + '; ' + nb + ' de ' + rows.length + ' departamentos quedan por debajo del promedio.';
    if (s) t += ' ' + s.departamento + ' ocupa el puesto ' + s.posicion + ' (' + f1(+s.idic_2024) + '), con ' + f1(+s.pilar_sofisticacion_negocios) + ' en sofisticación de negocios, el pilar más ligado a la innovación empresarial.';
    else if (q) t += ' No encontramos «' + q + '».';
    el.textContent = t;
  });

  // Cobertura y diseños
  const univ = (tema, ind) => { const d = dash.data('univ'); return d.status === 'ok' ? d.data.filter((r) => r.tema === tema && (!ind || r.indicador === ind)) : null; };
  dash.draw('ch-cobertura', (el) => { if (!OX.ok(el, ['univ'])) return; const r = univ('Cobertura de la EDIT'); const ree = univ('Universo de empresas'); OX.hbars(el, r.map((x) => { const u = ree.find((y) => y.segmento === x.segmento && y.anio === '2024'); return { label: x.segmento, value: +x.valor, color: OX.C()[0], tipExtra: u ? 'empresas activas en el REE: ' + f0(+u.valor) : '' }; }), { max: 100, fmt: (v) => (v < 1 ? v.toFixed(2).replace('.', ',') : f1(v)) + ' %', noBase: true, aria: 'Cobertura de la EDIT frente al REE' }); });
  dash.draw('c-cobertura', (el) => {
    const r = univ('Cobertura de la EDIT'); if (!r) { el.textContent = '—'; return; }
    const g = (s) => { const x = r.find((y) => y.segmento === s); return x ? +x.valor : null; };
    el.textContent = 'La EDIT llega al ' + f1(g('Grande')) + ' % de las grandes empresas y al ' + f1(g('Mediana')) + ' % de las medianas, pero solo al ' + f1(g('Pequeña')) + ' % de las pequeñas y a menos del 0,1 % de las micro. Las conclusiones sobre micro y pequeñas se refieren a las formales y establecidas; para el resto se requieren otras fuentes, como una encuesta propia.';
  });
  dash.draw('ch-disenos', (el) => {
    if (!OX.ok(el, ['univ'])) return; el.replaceChildren();
    const r = univ('Propiedad industrial', 'Diseños industriales en solicitudes').sort((a, b) => a.anio - b.anio); if (!r.length) { el.textContent = 'Sin datos.'; return; } const max = d3.max(r, (x) => +x.valor) || 1;
    const box = document.createElement('div'); box.className = 'ox-cols'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Diseños industriales solicitados por año, de ' + r[0].anio + ' a ' + r[r.length - 1].anio);
    for (const x of r) { const c = document.createElement('div'); c.className = 'ox-col'; const v = document.createElement('b'); v.textContent = f0(+x.valor); const bar = document.createElement('div'); bar.style.height = ((100 * +x.valor) / max) * 0.8 + '%'; bar.style.background = OX.C()[1]; const y = document.createElement('span'); y.textContent = x.anio; c.append(v, bar, y); box.appendChild(c); }
    el.appendChild(box);
  });
  dash.draw('c-disenos', (el) => {
    const r = univ('Propiedad industrial'); if (!r) { el.textContent = '—'; return; }
    const ds = r.filter((x) => x.indicador === 'Diseños industriales en solicitudes').sort((a, b) => a.anio - b.anio); if (!ds.length) { el.textContent = 'Sin datos.'; return; }
    const res = r.find((x) => x.indicador === 'Solicitudes de patente en la oficina de Colombia' && x.segmento === 'Residentes'), tot = r.find((x) => x.indicador === 'Solicitudes de patente en la oficina de Colombia' && x.segmento === 'Total');
    const a = ds[0], b = ds[ds.length - 1];
    el.textContent = 'Los diseños solicitados pasaron de ' + f0(+a.valor) + ' en ' + a.anio + ' a ' + f0(+b.valor) + ' en ' + b.anio + '. En patentes, en cambio, los residentes presentaron ' + (res ? f0(+res.valor) : 's. d.') + ' de ' + (tot ? f0(+tot.valor) : 's. d.') + ' solicitudes en ' + (tot ? tot.anio : '') + '. La participación de residentes es mayor en diseños que en patentes.';
  });

  // 7. Región
  dash.draw('tb-region', (tb) => {
    tb.replaceChildren(); const d = dash.data('latam'); if (d.status !== 'ok') return;
    for (const r of d.data) {
      const tr = document.createElement('tr'); tr.setAttribute('data-key', encodeURIComponent(r.pais));
      [r.pais, r.encuesta, r.periodo, r.indicador, r.valor, r.cobertura].forEach((v, i) => { const td = document.createElement('td'); if (i === 4) td.className = 'n'; td.textContent = i === 4 && OX.num(v) != null ? f1(OX.num(v)) : v; tr.appendChild(td); });
      const td = document.createElement('td'); if (/^https:\/\//.test(r.enlace || '')) { const a = document.createElement('a'); a.href = r.enlace; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir'; td.appendChild(a); } else td.textContent = r.enlace || ''; tr.appendChild(td);
      tb.appendChild(tr);
    }
  });

  // Buscador
  dash.draw('sel-sec', (sel) => {
    const d = dash.data('dicc'); const opts = d.status === 'ok' ? d.data : [];
    sel.replaceChildren(new Option('Todos los temas', ''), ...opts.map((r) => new Option(r.descripcion.split(/[.(:]/)[0].slice(0, 60) + ' [' + r.seccion + ']', r.seccion)));
    sel.value = OX.st.sec;
  });
  dash.draw('desc-sec', (el) => { const d = dash.data('dicc'); if (d.status !== 'ok') { el.textContent = '—'; return; } const r = d.data.find((x) => x.seccion === OX.st.sec); el.textContent = r ? 'Tema elegido: ' + r.descripcion : 'Sin tema elegido: se busca en todos.'; });
  const buscar = () => {
    const m = OX.idx(); if (!m) return null; const q = norm(OX.st.q.trim()); const out = [];
    for (const [k, rows] of m) {
      const [e, n, t, s] = k.split('|'); if (e !== OX.st.enc || n !== OX.st.niv || t !== OX.st.tam) continue; if (OX.st.sec && s !== OX.st.sec) continue;
      for (const r of rows) if (!q || norm(r.label + ' ' + r.group + ' ' + s).includes(q)) out.push(r);
    }
    return out;
  };
  dash.draw('n-busqueda', (el) => { const r = buscar(); if (!r) { el.textContent = '—'; return; } el.textContent = f0(r.length) + ' indicadores encontrados para ' + OX.nombreGrupo() + (r.length > 200 ? ' (se muestran los primeros 200)' : '') + '.'; });
  dash.draw('tb-buscar', (tb) => {
    tb.replaceChildren(); const r = buscar(); if (!r) return;
    for (const x of r.slice(0, 200)) {
      const w = x.raw; const tr = document.createElement('tr'); tr.setAttribute('data-key', [w.encuesta, w.nivel, w.tamano, w.seccion, w.indicador, w.grupo].map((v) => encodeURIComponent(v || '')).join(','));
      const low = x.n != null && x.n < OX.MIN_N;
      [w.seccion, w.indicador, w.grupo, x.value == null ? 'suprimido' : (x.unidad === '%' ? f1(x.value) : x.value.toLocaleString('es-CO', { maximumFractionDigits: 2 })), w.unidad, x.n == null ? '' : f0(x.n), low && x.value != null ? 'pocas empresas: leer con cautela' : w.calidad].forEach((v, i) => { const td = document.createElement('td'); if (i === 3 || i === 5) td.className = 'n'; td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    }
  });
})();
