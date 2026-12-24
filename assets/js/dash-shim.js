/* Capa mínima que reproduce la interfaz `dash` usada por el explorador (ox.js, ox2.js, oxdui.js)
   para que funcione como sitio estático: carga los CSV de /datos y vuelve a dibujar al llegar. */
(function () {
  const RAIZ = document.documentElement.getAttribute('data-raiz') || '';
  const FUENTES = {
    ind: 'datos/indicadores_edit.csv',
    imim: 'datos/indice_imim.csv',
    conv: 'datos/calificacion_convocatorias.csv',
    normas: 'datos/calificacion_normas.csv',
    idic: 'datos/idic_2024_departamentos.csv',
    univ: 'datos/universo_y_propiedad_industrial.csv',
    latam: 'datos/tasas_publicadas.csv',
    es: 'datos/latam_enterprise_surveys.csv',
    gii: 'datos/latam_gii_2026.csv',
    dicc: 'datos/diccionario_secciones.csv',
    sect: 'datos/sectores_mipyme.csv'
  };
  const datos = {}, draws = {}, calcs = {};
  Object.keys(FUENTES).forEach((k) => (datos[k] = { status: 'loading', data: null }));
  const pintar = (name) => {
    const fn = draws[name]; if (!fn) return;
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => { try { fn(el); } catch (e) { console.error('[ocim] ' + name, e); } });
  };
  const todo = () => Object.keys(draws).forEach(pintar);
  function calcular() {
    for (const [id, c] of Object.entries(calcs)) {
      const ins = c.inputs.map((i) => datos[i]);
      if (ins.some((d) => d.status === 'error')) datos[id] = { status: 'error', data: null };
      else if (ins.every((d) => d.status === 'ok')) datos[id] = { status: 'ok', data: c.fn(...ins.map((d) => d.data)) };
    }
  }
  window.dash = {
    colors: ['#27AE60', '#2E86DE', '#F28C28', '#7C8AA0', '#C9CED6', '#16263D', '#A9530D', '#1F6FC0', '#1C7F45', '#5A6478'],
    data: (id) => datos[id] || { status: 'error', data: null },
    draw: (name, fn) => { if (fn) draws[name] = fn; pintar(name); },
    calc: (id, c) => { calcs[id] = c; datos[id] = { status: 'loading', data: null }; calcular(); },
    setLink: (name) => { history.replaceState(null, '', '#' + name); }
  };
  const avance = document.getElementById('carga');
  let pendientes = Object.keys(FUENTES).length;
  Object.entries(FUENTES).forEach(([id, ruta]) => {
    d3.csv(RAIZ + ruta).then((rows) => { datos[id] = { status: 'ok', data: rows }; })
      .catch((e) => { console.error('[ocim] no se pudo cargar', ruta, e); datos[id] = { status: 'error', data: null }; })
      .finally(() => { pendientes--; calcular(); todo(); if (!pendientes && avance) avance.hidden = true; });
  });
})();
