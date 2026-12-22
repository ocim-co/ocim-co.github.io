/* OCIM · encabezado, pie, registro de visitantes con autorización de datos (Ley 1581 de 2012)
   aportes y preguntas breves al descargar datos. Sin dependencias. */
(function () {
  'use strict';
  const CFG = window.OCIM_CONFIG || {};
  const RAIZ = document.documentElement.getAttribute('data-raiz') || '';
  const K_REG = 'ocim.registro', K_COLA = 'ocim.cola', K_SES = 'ocim.sesion';

  const LOGO = () => '<svg viewBox="0 0 420 300" role="img" aria-label="Logo del Observatorio Colombiano de Innovación en MiPymes"><path d="M210 49.7A113 113 0 0 1 210 250.3A113 113 0 0 1 210 49.7Z" fill="#27AE60"/><circle cx="158" cy="150" r="130" fill="none" stroke="#F28C28" stroke-width="34"/><circle cx="262" cy="150" r="130" fill="none" stroke="#2E86DE" stroke-width="34"/></svg>';
  const IMG = (n, cls, alt, blanco) => blanco === true ? '<img src="' + RAIZ + 'assets/img/' + n + '-blanco.png" alt="' + alt + '" class="' + cls + '">'
    : '<img src="' + RAIZ + 'assets/img/' + n + '.png" alt="' + alt + '" class="' + cls + ' solo-claro"><img src="' + RAIZ + 'assets/img/' + n + '-blanco.png" alt="' + alt + '" class="' + cls + ' solo-oscuro">';
  const ALIADOS = (blanco) => '<span class="aliados"><a href="https://www.cuc.edu.co/" target="_blank" rel="noopener" title="Universidad de la Costa">' + IMG('cuc', 'al-cuc', 'Universidad de la Costa', blanco) + '</a><span class="al-sep" aria-hidden="true"></span>' + IMG('creatio', 'al-creatio', 'CREATIO, Centro de Innovación y Productividad', blanco) + '</span>';
  window.OCIM_ALIADOS = ALIADOS;
  window.OCIM_LOGO = LOGO;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* almacenamiento bloqueado */ } };

  /* ---------------- Encabezado y pie ---------------- */
  function barra(activo) {
    const L = [['inicio', 'index.html', 'Inicio'], ['explorador', 'explorador/', 'Explorador'], ['sectores', 'sectores/', 'Sectores'], ['datos', 'index.html#datos', 'Datos abiertos'], ['encuesta', 'encuesta/', 'Encuesta DUI'], ['resumen', 'resumen/', 'Resumen'], ['acerca', 'index.html#acerca', 'Acerca'], ['aportes', 'aportes/', 'Aporte']];
    return '<div class="contenedor"><a class="marca" href="' + RAIZ + 'index.html">' + LOGO() + '<span class="marca-n"><small>Observatorio Colombiano de</small><b>Innovación en MiPymes</b></span></a>' + ALIADOS(false) +
      '<button class="tema-btn" type="button" data-ocim-tema aria-label="Cambiar a modo oscuro" title="Modo claro u oscuro"></button><button class="menu-btn" aria-expanded="false" aria-controls="menu">Menú</button><nav class="menu" id="menu" aria-label="Principal">' +
      L.map(([id, href, t]) => '<a href="' + RAIZ + href + '"' + (id === activo ? ' aria-current="page"' : '') + '>' + t + '</a>').join('') +
      '<a class="boton" href="' + RAIZ + 'explorador/#inicio">Explorar datos</a></nav></div>';
  }
  function correosHTML(c) {
    const l = [].concat(c || []).filter(Boolean);
    return l.map((x) => '<a href="mailto:' + esc(x) + '">' + esc(x) + '</a>').join(' o ');
  }
  function contactoPie() {
    const k = CFG.contacto; if (!k) return '';
    const tel = k.telefono ? '<li><a href="tel:' + esc(k.telefono.replace(/[^+0-9]/g, '')) + '">' + esc(k.telefono) + '</a></li>' : '';
    return '<div><h4>Contacto</h4><ul><li><b>' + esc(k.nombre) + '</b></li><li>' + esc(k.cargo) + '</li><li>' + esc(k.institucion) + '</li>' +
      [].concat(k.correos || []).map((x) => '<li><a href="mailto:' + esc(x) + '">' + esc(x) + '</a></li>').join('') + tel + '</ul></div>';
  }
  function pie() {
    return '<div class="contenedor"><div class="pie-grid"><div><a class="marca" href="' + RAIZ + 'index.html" style="color:#fff">' + LOGO() + '<span class="marca-n"><small style="color:#C9D3E1">Observatorio Colombiano de</small><b>Innovación en MiPymes</b></span></a>' +
      '<div class="pie-aliados">' + ALIADOS(true) + '</div><p style="margin-top:14px;max-width:30rem">Evidencia abierta sobre cómo innovan las micro, pequeñas y medianas empresas de Colombia, como insumo para el diseño y la evaluación de la política de ciencia, tecnología e innovación.</p></div>' +
      '<div><h4>Observatorio</h4><ul><li><a href="' + RAIZ + 'explorador/">Explorador de datos</a></li><li><a href="' + RAIZ + 'sectores/">Fichas por sector</a></li><li><a href="' + RAIZ + 'index.html#datos">Datos abiertos</a></li><li><a href="' + RAIZ + 'encuesta/">Encuesta DUI</a></li><li><a href="' + RAIZ + 'autodiagnostico/">Autodiagnóstico</a></li><li><a href="' + RAIZ + 'datos/METODOLOGIA.md">Metodología</a></li><li><a href="' + RAIZ + 'index.html#acerca">Quiénes somos</a></li><li><a href="' + RAIZ + 'resumen/">Resumen de uso</a></li><li><a href="' + RAIZ + 'aportes/">Aporte</a></li></ul></div>' +
      '<div><h4>Sus datos</h4><ul><li><a href="' + RAIZ + 'privacidad.html">Política de tratamiento de datos</a></li><li><button class="enlace" data-ocim-misdatos>Ver o actualizar mis datos</button></li><li><button class="enlace" data-ocim-revocar>Revocar mi autorización</button></li></ul></div>' + contactoPie() + '</div>' +
      '<div class="legal"><span>© 2026 Universidad de la Costa · CREATIO. Datos y textos con licencia CC BY 4.0.</span><span>Fuentes: DANE (EDIT X y EDITS VIII), DNP, OMPI.</span></div></div>';
  }
  const SOL = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  const LUNA = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  function pintarTema(b) { const o = document.documentElement.getAttribute('data-tema') === 'oscuro'; b.innerHTML = o ? SOL : LUNA; b.setAttribute('aria-label', o ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); }
  function montarTema(b) {
    if (!b) return; pintarTema(b);
    b.addEventListener('click', () => {
      const o = document.documentElement.getAttribute('data-tema') !== 'oscuro';
      if (o) document.documentElement.setAttribute('data-tema', 'oscuro'); else document.documentElement.removeAttribute('data-tema');
      try { localStorage.setItem('ocim.tema', o ? 'oscuro' : 'claro'); } catch (e) { /* sin almacenamiento */ }
      pintarTema(b); window.dispatchEvent(new CustomEvent('ocim-tema', { detail: o ? 'oscuro' : 'claro' }));
    });
  }
  function montarMarco() {
    const h = document.querySelector('[data-ocim="barra"]');
    if (h) {
      h.className = 'barra'; h.innerHTML = barra(h.getAttribute('data-activo')); montarTema(h.querySelector('[data-ocim-tema]'));
      const b = h.querySelector('.menu-btn'), m = h.querySelector('.menu');
      b.addEventListener('click', () => { const a = m.classList.toggle('abierto'); b.setAttribute('aria-expanded', a); });
      m.addEventListener('click', (e) => { if (e.target.tagName === 'A') { m.classList.remove('abierto'); b.setAttribute('aria-expanded', 'false'); } });
    }
    const f = document.querySelector('[data-ocim="pie"]');
    if (f) { f.className = 'pie'; f.innerHTML = pie(); }
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-ocim-misdatos]')) abrirRegistro(true);
      if (e.target.closest('[data-ocim-revocar]')) revocar();
    });
  }

  /* ---------------- Envío al servidor (con cola local) ---------------- */
  function enviar(obj) {
    const cola = leer(K_COLA, []); cola.push(obj); guardar(K_COLA, cola.slice(-50));
    return vaciarCola();
  }
  let enviando = false;
  async function vaciarCola() {
    if (!CFG.endpoint || enviando) return false;
    enviando = true;
    try {
      // Se relee la cola en cada vuelta: otros envíos pueden sumarse mientras tanto.
      for (let cola = leer(K_COLA, []); cola.length; cola = leer(K_COLA, [])) {
        // text/plain evita la consulta previa de CORS; Apps Script lee el cuerpo como texto.
        await fetch(CFG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(cola[0]) });
        const resto = leer(K_COLA, []); resto.shift(); guardar(K_COLA, resto);
      }
      return true;
    } catch (e) { return false; } finally { enviando = false; }
  }
  const base = () => ({ fecha: new Date().toISOString(), pagina: location.pathname + location.hash, navegador: navigator.userAgent.slice(0, 180), version_clausula: CFG.versionClausula });
  const registro = () => { const r = leer(K_REG, null); return r && r.version_clausula === CFG.versionClausula && r.autoriza ? r : null; };
  window.OCIM = { registro, enviar, base };

  /* ---------------- Cláusula y registro ---------------- */
  function clausulaHTML() {
    const contacto = correosHTML(CFG.correoDatos) || 'los canales de atención publicados por la Universidad de la Costa';
    return '<p><b>Autorización para el tratamiento de datos personales.</b> En cumplimiento de la Ley Estatutaria 1581 de 2012 y del Decreto 1377 de 2013 (compilado en el Decreto Único 1074 de 2015), autorizo de manera previa, expresa e informada a la ' + esc(CFG.responsable) + ', ' + esc(CFG.direccion) + ', como responsable, para que, a través del Observatorio Colombiano de Innovación en MiPymes y del centro CREATIO, recolecte, almacene, use y suprima mis datos de identificación y contacto (nombres, apellidos, correo electrónico, número de móvil, empresa, cargo, tipo de organización y ciudad) y el registro de mis accesos, de las secciones que consulto y de mis observaciones en este sitio.</p>' +
      '<p><b>Finalidades:</b> (1) conocer quién consulta el observatorio y elaborar estadísticas de uso; (2) recibir, analizar y responder las observaciones que envíe sobre cada sección; (3) contactarme en relación con esas observaciones; (4) informes institucionales y estadísticas públicas de uso con datos agregados y anónimos, que no me identifican. Si lo autorizo aparte, también para (5) invitarme a eventos, encuestas, validaciones y boletines del observatorio.</p>' +
      '<p><b>Encargados y transferencia:</b> los datos se guardan en servicios de Google (hojas de cálculo) y el sitio se aloja en GitHub Pages, con servidores fuera de Colombia. Autorizo esa transmisión a encargados que ofrecen niveles adecuados de protección. Los datos no se venden ni se ceden a terceros con fines comerciales.</p>' +
      '<p><b>Mis derechos (art. 8, Ley 1581):</b> conocer, actualizar y rectificar mis datos; pedir prueba de esta autorización; ser informado del uso dado; revocar la autorización o pedir la supresión cuando no se respeten los principios y deberes legales; presentar quejas ante la Superintendencia de Industria y Comercio; y acceder gratis a mis datos. Puedo ejercerlos a través de ' + contacto + '. Las consultas se atienden en máximo 10 días hábiles y los reclamos en 15 días hábiles.</p>' +
      '<p>No pedimos datos sensibles ni datos de menores de edad. Responder es facultativo, pero el registro es necesario para consultar el observatorio. Más detalles en la <a href="' + RAIZ + 'privacidad.html" target="_blank" rel="noopener">política de tratamiento de datos del observatorio</a>.</p>';
  }
  window.OCIM_CLAUSULA = clausulaHTML;

  const VAL = {
    nombres: (v) => /^[\p{L} '.-]{2,60}$/u.test(v) || 'Escriba sus nombres (solo letras).',
    apellidos: (v) => /^[\p{L} '.-]{2,60}$/u.test(v) || 'Escriba sus apellidos (solo letras).',
    correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Escriba un correo válido, por ejemplo nombre@empresa.com.',
    movil: (v) => { const d = v.replace(/[\s().-]/g, ''); return /^(\+57)?3\d{9}$/.test(d) || /^\+\d{8,15}$/.test(d) || 'Escriba un móvil colombiano de 10 dígitos (3XX XXX XXXX) o un número internacional con +.'; },
    empresa: (v) => v.length >= 2 || 'Escriba la empresa u organización (o «Independiente»).',
    cargo: (v) => v.length >= 2 || 'Escriba su cargo u ocupación.',
    tipo_org: (v) => v.length > 0 || 'Seleccione el tipo de organización.',
    ciudad: (v) => /^[\p{L} '.-]{3,60}$/u.test(v) || 'Escriba la ciudad donde trabaja.'
  };
  const CAMPOS = [['nombres', 'Nombres', 'text', 'given-name'], ['apellidos', 'Apellidos', 'text', 'family-name'], ['correo', 'Correo electrónico', 'email', 'email'], ['movil', 'Número de móvil', 'tel', 'tel'], ['empresa', 'Empresa u organización', 'text', 'organization'], ['cargo', 'Cargo', 'text', 'organization-title']];

  const TIPOS_ORG = ['Microempresa', 'Pequeña empresa', 'Mediana empresa', 'Gran empresa', 'Emprendimiento o independiente', 'Universidad o centro de investigación', 'Entidad de gobierno', 'Gremio o cámara de comercio', 'Estudiante', 'Otro'];
  const CIUDADES = ['Barranquilla', 'Bogotá', 'Medellín', 'Cali', 'Cartagena', 'Santa Marta', 'Bucaramanga', 'Cúcuta', 'Pereira', 'Manizales', 'Armenia', 'Ibagué', 'Villavicencio', 'Pasto', 'Montería', 'Sincelejo', 'Valledupar', 'Riohacha', 'Neiva', 'Popayán', 'Tunja', 'Yopal', 'Quibdó', 'Florencia', 'Soledad', 'Malambo', 'Puerto Colombia', 'Soacha', 'Envigado', 'Itagüí', 'Bello', 'Rionegro', 'Palmira', 'Buenaventura', 'Tuluá', 'Floridablanca', 'Girón', 'Duitama', 'Sogamoso', 'Chía', 'Zipaquirá', 'Fuera de Colombia'];
  const sinTilde = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  function ciudadCanonica(v) {
    const t = v.trim().replace(/\s+/g, ' '); const k = sinTilde(t);
    const c = CIUDADES.find((x) => sinTilde(x) === k);
    return c || t.replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  }
  function camposExtra(previo) {
    return '<div class="campo"><label for="r-tipo_org">Tipo de organización <span class="req" aria-hidden="true">*</span></label><select id="r-tipo_org" name="tipo_org" required aria-describedby="e-tipo_org"><option value="">Seleccione…</option>' +
      TIPOS_ORG.map((t) => '<option' + (previo.tipo_org === t ? ' selected' : '') + '>' + t + '</option>').join('') + '</select><span class="error" id="e-tipo_org"></span></div>' +
      '<div class="campo"><label for="r-ciudad">Ciudad <span class="req" aria-hidden="true">*</span></label><input id="r-ciudad" name="ciudad" type="text" list="l-ciudades" autocomplete="address-level2" required maxlength="60" value="' + esc(previo.ciudad || '') + '" aria-describedby="e-ciudad"><datalist id="l-ciudades">' +
      CIUDADES.map((c) => '<option value="' + c + '">').join('') + '</datalist><span class="error" id="e-ciudad"></span></div>';
  }

  function abrirRegistro(edicion) {
    if (document.querySelector('.reg-fondo')) return;
    const previo = leer(K_REG, {}) || {};
    const fondo = document.createElement('div'); fondo.className = 'reg-fondo';
    fondo.innerHTML = '<div class="reg-caja" role="dialog" aria-modal="true" aria-labelledby="reg-t">' +
      '<div class="reg-cab">' + LOGO() + '<div><h2 id="reg-t">' + (edicion ? 'Sus datos de registro' : 'Bienvenido al Observatorio') + '</h2><p>Observatorio Colombiano de Innovación en MiPymes · Universidad de la Costa · CREATIO</p></div></div>' +
      '<div class="reg-cuerpo"><p>' + (edicion ? 'Puede corregir sus datos. Al guardarlos, enviaremos la actualización al observatorio.' : 'La consulta es gratuita. Para saber quién usa el observatorio y poder responder sus observaciones, le pedimos registrarse una sola vez en este navegador.') + '</p>' +
      '<form novalidate><div class="campos">' + CAMPOS.map(([id, lab, type, ac]) => '<div class="campo"><label for="r-' + id + '">' + lab + ' <span class="req" aria-hidden="true">*</span></label><input id="r-' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + ac + '" required maxlength="120" value="' + esc(previo[id] || '') + '" aria-describedby="e-' + id + '"><span class="error" id="e-' + id + '"></span></div>').join('') + camposExtra(previo) + '</div>' +
      '<div class="trampa" aria-hidden="true"><label>No llenar <input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<div class="clausula" tabindex="0" aria-label="Texto de la autorización">' + clausulaHTML() + '</div>' +
      '<label class="check"><input type="checkbox" name="autoriza" required' + (previo.autoriza && previo.version_clausula === CFG.versionClausula ? ' checked' : '') + '><span>He leído y <b>autorizo el tratamiento de mis datos personales</b> para las finalidades 1 a 4 descritas. <span class="req" style="color:#C2410C">*</span></span></label>' +
      '<label class="check"><input type="checkbox" name="comunicaciones"' + (previo.comunicaciones ? ' checked' : '') + '><span>Autorizo además la finalidad 5: recibir invitaciones, encuestas y boletines del observatorio (opcional).</span></label>' +
      '<div class="estado" role="status" aria-live="polite"></div>' +
      '<div class="reg-pie"><small>Los campos con * son obligatorios.</small><span style="display:flex;gap:10px">' + (edicion ? '<button type="button" class="btn btn-sec btn-peq" data-cerrar>Cancelar</button>' : '') + '<button type="submit" class="btn btn-osc">' + (edicion ? 'Guardar cambios' : 'Registrarme y entrar') + '</button></span></div></form></div></div>';
    document.body.appendChild(fondo); document.body.classList.add('bloqueado');
    const form = fondo.querySelector('form');
    const cerrar = () => { fondo.remove(); document.body.classList.remove('bloqueado'); };
    fondo.querySelector('[data-cerrar]') && fondo.querySelector('[data-cerrar]').addEventListener('click', cerrar);
    if (edicion) fondo.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
    setTimeout(() => form.querySelector('input').focus(), 50);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = {}; let primero = null;
      for (const id of CAMPOS.map((c) => c[0]).concat(['tipo_org', 'ciudad'])) {
        const inp = form.elements[id]; const v = inp.value.trim().replace(/\s+/g, ' '); d[id] = v;
        const r = VAL[id](v); const err = fondo.querySelector('#e-' + id);
        if (r !== true) { err.textContent = r; inp.setAttribute('aria-invalid', 'true'); primero = primero || inp; } else { err.textContent = ''; inp.removeAttribute('aria-invalid'); }
      }
      const est = fondo.querySelector('.estado');
      if (!form.elements.autoriza.checked) { est.innerHTML = '<p class="aviso-err">Para registrarse debe autorizar el tratamiento de sus datos personales.</p>'; primero = primero || form.elements.autoriza; }
      else est.innerHTML = '';
      if (primero) { primero.focus(); return; }
      if (form.elements.website.value) { cerrar(); return; } // robot
      d.ciudad = ciudadCanonica(d.ciudad); d.correo = d.correo.toLowerCase(); d.movil = d.movil.replace(/[\s().-]/g, '');
      Object.assign(d, { autoriza: true, comunicaciones: form.elements.comunicaciones.checked, version_clausula: CFG.versionClausula, fecha_autorizacion: new Date().toISOString() });
      guardar(K_REG, d);
      enviar(Object.assign(base(), { tipo: edicion ? 'actualizacion' : 'registro' }, d));
      sessionStorage.setItem(K_SES, '1');
      est.innerHTML = '<p class="aviso-ok">¡Gracias, ' + esc(d.nombres.split(' ')[0]) + '! Ya puede consultar el observatorio.</p>';
      setTimeout(cerrar, edicion ? 700 : 900);
      document.dispatchEvent(new CustomEvent('ocim:registrado'));
    });
  }

  function revocar() {
    const r = leer(K_REG, null);
    if (!r) { alertaSuave('No hay datos de registro guardados en este navegador.'); return; }
    const fondo = document.createElement('div'); fondo.className = 'reg-fondo';
    fondo.innerHTML = '<div class="reg-caja" role="dialog" aria-modal="true" aria-labelledby="rv-t"><div class="reg-cab">' + LOGO() + '<div><h2 id="rv-t">Revocar la autorización</h2><p>Ley 1581 de 2012, artículo 8, literal e</p></div></div><div class="reg-cuerpo"><p>Enviaremos al observatorio su solicitud de revocar la autorización y suprimir sus datos (' + esc(r.correo) + '). Se borrarán también de este navegador y ya no podrá consultar el observatorio sin registrarse de nuevo.</p><div class="reg-pie"><span></span><span style="display:flex;gap:10px"><button class="btn btn-sec btn-peq" data-no>Cancelar</button><button class="btn btn-osc btn-peq" data-si>Revocar y suprimir</button></span></div></div></div>';
    document.body.appendChild(fondo);
    fondo.querySelector('[data-no]').onclick = () => fondo.remove();
    fondo.querySelector('[data-si]').onclick = () => {
      enviar(Object.assign(base(), { tipo: 'revocacion', correo: r.correo, nombres: r.nombres, apellidos: r.apellidos }));
      localStorage.removeItem(K_REG); sessionStorage.removeItem(K_SES); fondo.remove();
      alertaSuave('Solicitud enviada. Responderemos en máximo 15 días hábiles.', () => location.reload());
    };
  }
  function alertaSuave(t, fin) {
    const d = document.createElement('div'); d.className = 'reg-fondo';
    d.innerHTML = '<div class="reg-caja" role="alertdialog" aria-modal="true"><div class="reg-cuerpo"><p style="color:var(--tinta);font-size:1rem">' + esc(t) + '</p><div class="reg-pie"><span></span><button class="btn btn-osc btn-peq">Entendido</button></div></div></div>';
    document.body.appendChild(d); const b = d.querySelector('button'); b.focus(); b.onclick = () => { d.remove(); fin && fin(); };
  }

  /* ---------------- Retroalimentación por sección ---------------- */
  const CATS = ['Sugerencia o idea', 'Posible error en los datos', 'Interpretación o conclusión', 'Diseño o facilidad de uso', 'Otra'];
  function montarRetro(host) {
    if (host.dataset.montado) return; host.dataset.montado = '1';
    const id = host.getAttribute('data-retro'), titulo = host.getAttribute('data-retro-titulo') || id;
    host.classList.add('retro');
    host.innerHTML = '<div class="retro-cab"><div><b>¿Qué opina de «' + esc(titulo) + '»?</b><br><span>Sus observaciones ayudan a mejorar el observatorio. Las leemos todas.</span></div>' +
      '<div class="retro-utilidad" role="group" aria-label="¿Le fue útil esta sección?">' + ['Útil', 'Más o menos', 'Poco útil'].map((u) => '<button type="button" class="chip" aria-pressed="false" data-u="' + u + '">' + u + '</button>').join('') + '</div></div>' +
      '<form hidden novalidate><div class="fila"><div class="campo"><label for="rc-' + id + '">Tipo de observación</label><select id="rc-' + id + '" name="categoria">' + CATS.map((c) => '<option>' + c + '</option>').join('') + '</select></div>' +
      '<div class="campo"><label for="rt-' + id + '">Su observación</label><textarea id="rt-' + id + '" name="comentario" maxlength="2000" placeholder="¿Qué le sirvió, qué falta, qué no se entiende o qué cifra le parece rara?"></textarea></div></div>' +
      '<div class="trampa" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>' +
      '<label class="check" style="margin:0"><input type="checkbox" name="contacto" checked><span>Pueden contactarme por correo sobre esta observación.</span></label>' +
      '<div class="retro-pie"><span class="estado" role="status" aria-live="polite">Se enviará con su nombre y correo de registro.</span><button class="btn btn-osc btn-peq" type="submit">Enviar observación</button></div></form>';
    const form = host.querySelector('form'); let util = '';
    host.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => {
      host.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === c ? 'true' : 'false'));
      util = c.dataset.u; form.hidden = false;
      enviar(Object.assign(base(), { tipo: 'valoracion', seccion: id, titulo, utilidad: util }, quien()));
      form.querySelector('textarea').focus();
    }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = form.elements.comentario.value.trim(); const est = form.querySelector('.estado');
      if (t.length < 3) { est.textContent = 'Escriba su observación antes de enviarla.'; form.elements.comentario.focus(); return; }
      if (form.elements.website.value) return;
      enviar(Object.assign(base(), { tipo: 'retroalimentacion', seccion: id, titulo, utilidad: util, categoria: form.elements.categoria.value, comentario: t, acepta_contacto: form.elements.contacto.checked }, quien()));
      form.reset(); est.innerHTML = '<b style="color:var(--mix-t)">¡Gracias! Recibimos su observación.</b>';
    });
  }
  function quien() { const r = registro() || {}; return { correo: r.correo || '', nombres: r.nombres || '', apellidos: r.apellidos || '', empresa: r.empresa || '' }; }
  window.OCIM_montarRetro = () => document.querySelectorAll('[data-retro]').forEach(montarRetro);

  /* ---------------- Tres preguntas breves al descargar datos ---------------- */
  const K_DESC = 'ocim.desc.preguntado';
  function preguntasDescarga(archivo) {
    if (sessionStorage.getItem(K_DESC) || document.querySelector('.desc-p')) return;
    sessionStorage.setItem(K_DESC, '1');
    const P = [['uso', '¿Para qué usará los datos?', ['Investigación o docencia', 'Diseño o evaluación de política', 'Gestión empresarial o gremial', 'Periodismo o divulgación', 'Otro']],
      ['perfil', 'Usted pertenece a', ['Empresa', 'Academia', 'Gobierno', 'Gremio', 'Otro']],
      ['encontro', '¿Encontró los datos que buscaba?', ['Sí', 'En parte', 'No']]];
    const d = document.createElement('aside'); d.className = 'desc-p'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Preguntas breves sobre la descarga');
    d.innerHTML = '<div class="desc-cab"><b>Tres preguntas breves (opcional)</b><button type="button" class="desc-x" aria-label="Cerrar">×</button></div><form>' +
      P.map(([n, q, ops]) => '<label>' + q + '<select name="' + n + '"><option value="">Seleccione</option>' + ops.map((o) => '<option>' + o + '</option>').join('') + '</select></label>').join('') +
      '<div class="desc-pie"><button type="button" class="enlace desc-omitir">Omitir</button><button class="btn btn-osc btn-peq" type="submit">Enviar</button></div></form>';
    document.body.appendChild(d);
    const cerrar = () => d.remove();
    d.querySelector('.desc-x').onclick = cerrar; d.querySelector('.desc-omitir').onclick = cerrar;
    d.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target.elements;
      if (!f.uso.value && !f.perfil.value && !f.encontro.value) return cerrar();
      enviar(Object.assign(base(), { tipo: 'retroalimentacion', seccion: 'descarga', titulo: archivo, utilidad: f.encontro.value, categoria: 'Uso: ' + (f.uso.value || 'sin respuesta') + ' · Perfil: ' + (f.perfil.value || 'sin respuesta'), comentario: '' }, quien()));
      d.innerHTML = '<div class="desc-cab"><b>Gracias. Respuesta registrada.</b></div>'; setTimeout(cerrar, 2200);
    });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href') || '';
    if (a.hasAttribute('download') || /\.(csv|json|xlsx|zip|cff)(\?|$)/i.test(h)) setTimeout(() => preguntasDescarga(h.split('/').pop().split('?')[0]), 400);
  });
  window.OCIM_preguntasDescarga = preguntasDescarga;

  /* ---------------- Estadísticas de uso (anónimas) ----------------
     Cada página vista y el tiempo de lectura por sección se envían con un identificador aleatorio
     del navegador, el tipo de organización y la ciudad del registro; sin nombre ni correo. */
  const idAleatorio = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, '').slice(0, 16);
  function visitante() { let v = leer('ocim.vid', null); if (!v) { v = 'v' + idAleatorio(); guardar('ocim.vid', v); } return v; }
  function sesionId() { try { let v = sessionStorage.getItem('ocim.sid'); if (!v) { v = 's' + idAleatorio(); sessionStorage.setItem('ocim.sid', v); } return v; } catch (e) { return ''; } }
  const PAGINAS = { '': 'Inicio', 'index.html': 'Inicio', explorador: 'Explorador', sectores: 'Sectores', encuesta: 'Encuesta DUI', autodiagnostico: 'Autodiagnóstico', aportes: 'Aporte', 'privacidad.html': 'Política de datos', resumen: 'Resumen' };
  function nombrePagina() { const p = location.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '').split('/').pop(); return PAGINAS[p] || p || 'Inicio'; }
  function anonimo() {
    const r = registro() || {};
    return { visitante: visitante(), sesion: sesionId(), pagina_nombre: nombrePagina(), tipo_org: r.tipo_org || '', ciudad: r.ciudad || '', dispositivo: window.matchMedia && matchMedia('(max-width: 760px)').matches ? 'Móvil' : 'Escritorio' };
  }
  function contarVisita() {
    let ref = '';
    try { if (document.referrer) { const h = new URL(document.referrer).host; if (h !== location.host) ref = h; } } catch (e) { /* sin referencia */ }
    enviar(Object.assign({ tipo: 'visita', fecha: new Date().toISOString(), pagina: location.pathname + location.hash, referencia: ref }, anonimo()));
  }
  const tiempos = new Map(), activos = new Set();
  function nombreSeccion(el) {
    const d = el.getAttribute('data-lectura'); if (d) return d;
    const h = el.querySelector('h1,h2,h3');
    return (h ? h.textContent : el.id).replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  function enviarLecturas() {
    const l = [];
    tiempos.forEach((t, k) => { if (t >= 5) { l.push({ s: k, t: t }); tiempos.delete(k); } });
    if (!l.length || !CFG.endpoint) return;
    const body = JSON.stringify(Object.assign({ tipo: 'lectura', fecha: new Date().toISOString(), pagina: location.pathname, secciones: l.slice(0, 40) }, anonimo()));
    try { if (navigator.sendBeacon && navigator.sendBeacon(CFG.endpoint, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) { /* sigue con fetch */ }
    fetch(CFG.endpoint, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }).catch(() => {});
  }
  function medirLectura() {
    if (!('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver((es) => es.forEach((e) => {
      const visible = e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= innerHeight * 0.5);
      if (visible) activos.add(e.target); else activos.delete(e.target);
    }), { threshold: [0, 0.25, 0.5, 0.75, 1] });
    const marcar = () => document.querySelectorAll('main section[id], main article[id], [data-lectura]').forEach((el) => { if (!el.__ocimLec) { el.__ocimLec = 1; obs.observe(el); } });
    marcar(); setTimeout(marcar, 1500); setTimeout(marcar, 4000);
    setInterval(() => {
      if (document.visibilityState !== 'visible' || document.querySelector('.reg-fondo')) return;
      activos.forEach((el) => { if (!el.isConnected) { activos.delete(el); return; } const k = nombreSeccion(el); if (k) tiempos.set(k, (tiempos.get(k) || 0) + 1); });
    }, 1000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviarLecturas(); });
    window.addEventListener('pagehide', enviarLecturas);
  }
  function contadorPie() {
    const f = document.querySelector('.pie .legal'); if (!f || !CFG.endpoint) return;
    const pintar = (n) => {
      if (!(n > 0)) return;
      const s = document.createElement('span'); s.className = 'contador';
      s.innerHTML = '<a href="' + RAIZ + 'resumen/">' + Number(n).toLocaleString('es-CO') + (n == 1 ? ' visita' : ' visitas') + '</a> al observatorio';
      f.appendChild(s);
    };
    let c = null; try { c = sessionStorage.getItem('ocim.contador'); } catch (e) { /* sin almacenamiento */ }
    if (c) { pintar(+c); return; }
    fetch(CFG.endpoint + '?accion=contador').then((r) => r.json()).then((d) => { try { sessionStorage.setItem('ocim.contador', d.visitas || 0); } catch (e) { /* */ } pintar(d.visitas); }).catch(() => {});
  }
  window.OCIM_nombrePagina = nombrePagina;

  /* ---------------- Arranque ---------------- */
  montarMarco();
  window.OCIM_montarRetro();
  const libre = document.documentElement.hasAttribute('data-sin-registro');
  const r = registro();
  medirLectura(); contadorPie();
  if (!libre && !r) { abrirRegistro(false); document.addEventListener('ocim:registrado', contarVisita, { once: true }); }
  else contarVisita();
  if (r && !sessionStorage.getItem(K_SES)) { // un acceso por sesión
    sessionStorage.setItem(K_SES, '1');
    enviar(Object.assign(base(), { tipo: 'acceso' }, quien()));
  } else vaciarCola();
})();
