/* Explorador · simbología fija para cada gráfico (se agrega debajo del gráfico si no tiene una propia). */
(function () {
  const C = { dui: '#F28C28', sti: '#2E86DE', mix: '#27AE60', adq: '#7C8AA0', sin: '#C9CED6', tinta: '#16263D' };
  const MODOS = [['DUI: aprender en la práctica', C.dui], ['Mixto: práctica e investigación', C.mix], ['STI: investigación', C.sti], ['Solo adquisición de tecnología', C.adq], ['Sin actividades de CTeI', C.sin]];
  const L = {
    'g-tipologia': [['Innovadora, potencial o con intención', C.mix], ['No innovadora', C.sin]],
    'g-modo': MODOS, 'g-dui-tamano': MODOS, 'g-dui-nivel': MODOS,
    'g-actividades': [['Actividad del modo DUI', C.dui], ['Actividad del modo STI', C.sti], ['Adquisición de tecnología', C.adq]],
    'g-ideas': [['Fuente del modo DUI', C.dui], ['Fuente del modo STI', C.sti]],
    'g-coop': [['Socio del modo DUI', C.dui], ['Socio del modo STI', C.sti], ['Otro', C.sin]],
    'g-dui-sector': [['% de MiPymes de la actividad en modo DUI', C.dui]],
    'g-dui-logros': [['DUI', C.dui], ['Mixto', C.mix], ['STI', C.sti]],
    'g-resultados': [['Innovación de producto', C.mix], ['Innovación de proceso', C.sti], ['Organización y comercialización', C.dui]],
    'g-imim': [['MiPymes (según el filtro)', C.mix], ['Grandes (referencia)', C.sin]],
    'g-obstaculos': [['Financieros', C.mix], ['De mercado', C.sti], ['De conocimiento e institucionales', C.dui]],
    'g-idic': [['Sobre el promedio nacional', C.mix], ['Bajo el promedio nacional', C.sin]],
    'g-cobertura': [['% de empresas del REE cubiertas por la EDIT', C.mix]],
    'g-disenos': [['Solicitudes de diseños industriales por año', C.sti]],
    'g-es': [['Colombia', C.mix], ['Otros países', '#B8C4D4'], ['Promedio de América Latina y el Caribe (línea)', C.tinta], ['Promedio de todos los países (línea)', C.adq]]
  };
  function poner() {
    Object.entries(L).forEach(([id, pares]) => {
      const card = document.getElementById(id); if (!card || card.querySelector('.ox-leg-fija')) return;
      const ch = card.querySelector('.ox-chart'); if (!ch) return;
      const l = document.createElement('div'); l.className = 'ox-leg ox-leg-fija';
      pares.forEach(([n, c]) => { const s = document.createElement('span'); const i = document.createElement('i'); i.style.background = c; s.append(i, document.createTextNode(n)); l.appendChild(s); });
      ch.after(l);
    });
    // Análisis cruzado: escala de color
    const mapa = document.querySelector('[data-draw="cx-mapa"]');
    if (mapa && !mapa.parentNode.querySelector('.ox-leg-fija')) {
      const l = document.createElement('div'); l.className = 'ox-leg ox-leg-fija ox-leg-grad';
      l.innerHTML = '<span>Menor porcentaje</span><i class="ox-grad"></i><span>Mayor porcentaje</span><span class="ox-leg-nota">· «n&lt;30»: menos de 30 empresas, se oculta</span>';
      mapa.after(l);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner); else poner();
})();
