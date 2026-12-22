/* Globos informativos: definiciones breves al pasar el cursor, enfocar con el teclado o tocar en el celular.
   Marca la primera aparición de cada término por sección. También acepta [data-def="clave"] en cualquier elemento. */
(function () {
  const G = {
    'dui': ['Modo DUI', 'Innovación basada en hacer, usar e interactuar (Doing, Using, Interacting): la empresa aprende de su operación, de sus clientes y de sus proveedores. Jensen, Johnson, Lorenz y Lundvall (2007).'],
    'sti': ['Modo STI', 'Innovación basada en ciencia, tecnología e innovación (Science, Technology, Innovation): I+D, personal de investigación, cooperación con universidades o centros y patentes.'],
    'mixto': ['Modo mixto', 'Empresas que combinan prácticas del modo DUI y del modo STI. La literatura lo asocia con mayor novedad de las innovaciones.'],
    'adq': ['Solo adquisición', 'Empresas que compran maquinaria, equipo o software para innovar sin prácticas DUI ni STI identificables.'],
    'acti': ['ACTI', 'Actividades de ciencia, tecnología e innovación: I+D, compra de maquinaria o software para innovar, diseño, capacitación, consultoría, entre otras. Miden el esfuerzo; la innovación es el resultado.'],
    'ctei': ['CTeI', 'Ciencia, tecnología e innovación.'],
    'edit': ['EDIT', 'Encuesta de Desarrollo e Innovación Tecnológica del DANE. Se usan la EDIT X (manufactura, 2019-2020) y la EDITS VIII (servicios y comercio, 2020-2021). Es un censo de las empresas de las encuestas anuales, sin factores de expansión.'],
    'edits': ['EDITS', 'Versión de la EDIT para servicios y comercio. La edición VIII cubre 2020-2021.'],
    'mipyme': ['MiPyme', 'Micro, pequeña y mediana empresa. El observatorio asigna el tamaño por ingresos, según el Decreto 957 de 2019 (UVT por sector), no por número de empleados.'],
    'id': ['I+D', 'Investigación y desarrollo experimental: trabajo creativo y sistemático para ampliar el conocimiento y crear nuevas aplicaciones (Manual de Frascati, OCDE).'],
    'imim': ['IMIM', 'Índice de Modos de Innovación MiPyme, de 0 a 100. Promedio de cuatro componentes: amplitud, intensidad DUI, intensidad STI y combinación de modos. Lo calcula el observatorio.'],
    'seci': ['Modelo SECI', 'Modelo de conversión del conocimiento de Nonaka y Takeuchi (1995): socialización, exteriorización, combinación e interiorización.'],
    'oslo': ['Manual de Oslo', 'Guía de la OCDE y Eurostat para medir la innovación empresarial. La 4.ª edición (2018) define la innovación de producto y de procesos de negocio.'],
    'gii': ['Índice Global de Innovación', 'Índice anual de la OMPI que ordena 139 economías según sus insumos de innovación (instituciones, capital humano, infraestructura, mercados, empresas) y sus productos (conocimiento, tecnología, creatividad).'],
    'idic': ['IDIC', 'Índice Departamental de Innovación para Colombia, calculado por el DNP. Mide capacidades y resultados de innovación de cada departamento en una escala de 0 a 100.'],
    'ree': ['REE', 'Registro Estadístico de Empresas del DANE. Sirve como referencia del total de empresas activas del país.'],
    'es': ['Enterprise Surveys', 'Encuestas de Empresas del Banco Mundial. Aplican un cuestionario común a empresas formales de 5 o más empleados en cada país, lo que permite comparar entre países.'],
    'creatio': ['CREATIO', 'Centro de Innovación y Productividad de la Universidad de la Costa. El observatorio está adscrito a CREATIO.']
  };
  // Orden: frases largas primero. Cada patrón usa límites de palabra compatibles con tildes.
  const T = [
    ['gii', 'Índice Global de Innovación'], ['oslo', 'Manual de Oslo'], ['es', 'Enterprise Surveys|Encuestas de Empresas'],
    ['adq', 'Solo adquisición|solo adquisición'], ['mixto', 'modo mixto|Mixto'], ['edits', 'EDITS'], ['edit', 'EDIT'],
    ['mipyme', 'MiPymes|MiPyme'], ['id', 'I\\+D'], ['imim', 'IMIM'], ['seci', 'SECI'], ['idic', 'IDIC'], ['ree', 'REE'],
    ['acti', 'ACTI'], ['ctei', 'CTeI'], ['dui', 'DUI'], ['sti', 'STI'], ['creatio', 'CREATIO']
  ];
  const RE = new RegExp('(^|[^\\p{L}\\p{N}])(' + T.map((t) => t[1]).join('|') + ')(?=$|[^\\p{L}\\p{N}])', 'u');
  const clave = (txt) => { for (const [k, p] of T) if (new RegExp('^(?:' + p + ')$', 'u').test(txt)) return k; return null; };
  const EXCL = '.antetitulo,a,button,label,select,option,textarea,input,svg,script,style,h1,h2,h3,header,footer,.kicker,.def,.leyenda,.ox-leg,.reg-fondo,.desc-p,.marca,.ox-tabs,.ox-tab,.mh-cifra,.ox-num,[data-def],.no-def,code';

  function marcar(raiz) {
    const secciones = raiz.querySelectorAll('main section, main > .contenedor, main.pagina-texto, .ox section, .ox-panel');
    (secciones.length ? secciones : [raiz]).forEach((sec) => {
      if (sec.closest && sec.closest('.no-def')) return;
      const vistos = new Set([...sec.querySelectorAll('.def')].map((x) => x.dataset.def));
      const w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (!n.nodeValue.trim() || n.parentElement.closest(EXCL) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      const nodos = []; while (w.nextNode()) nodos.push(w.currentNode);
      for (let n of nodos) {
        let guard = 0;
        while (n && guard++ < 6) {
          const m = RE.exec(n.nodeValue); if (!m) break;
          const k = clave(m[2]); const ini = m.index + m[1].length;
          if (!k || vistos.has(k)) { // saltar esta aparición y seguir en el resto del texto
            const resto = n.splitText(ini + m[2].length); n = resto; continue;
          }
          vistos.add(k);
          const desde = n.splitText(ini); const resto = desde.splitText(m[2].length);
          const s = document.createElement('span'); s.className = 'def'; s.dataset.def = k; s.textContent = desde.nodeValue;
          desde.replaceWith(s); n = resto;
        }
      }
    });
    raiz.querySelectorAll('[data-def]').forEach(prep);
  }
  function prep(el) {
    if (el.dataset.defListo || !G[el.dataset.def]) return; el.dataset.defListo = '1';
    if (!el.hasAttribute('tabindex') && !/^(A|BUTTON)$/.test(el.tagName)) el.setAttribute('tabindex', '0');
    el.setAttribute('aria-describedby', 'def-globo');
  }

  const globo = document.createElement('div'); globo.id = 'def-globo'; globo.className = 'def-globo'; globo.setAttribute('role', 'tooltip'); globo.hidden = true;
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(globo));
  let actual = null;
  function mostrar(el) {
    const g = G[el.dataset.def]; if (!g) return; actual = el;
    if (!globo.isConnected) document.body.appendChild(globo);
    globo.innerHTML = '<b>' + g[0] + '</b><span>' + g[1] + '</span>'; globo.hidden = false;
    const r = el.getBoundingClientRect(), gw = globo.offsetWidth, gh = globo.offsetHeight, m = 10;
    let x = Math.min(Math.max(m, r.left + r.width / 2 - gw / 2), innerWidth - gw - m);
    let y = r.top - gh - 10, abajo = false; if (y < 70) { y = r.bottom + 10; abajo = true; }
    globo.style.left = x + 'px'; globo.style.top = y + 'px';
    globo.style.setProperty('--fx', Math.min(Math.max(14, r.left + r.width / 2 - x), gw - 14) + 'px');
    globo.classList.toggle('abajo', abajo);
  }
  function ocultar() { globo.hidden = true; actual = null; }
  const objetivo = (e) => e.target.closest && e.target.closest('[data-def]');
  let tactil = false;
  document.addEventListener('touchstart', () => { tactil = true; }, { passive: true });
  document.addEventListener('mouseover', (e) => { if (tactil) return; const t = objetivo(e); if (t) mostrar(t); });
  document.addEventListener('mouseout', (e) => { if (tactil) return; const t = objetivo(e); if (t && !t.contains(e.relatedTarget)) ocultar(); });
  document.addEventListener('focusin', (e) => { if (tactil) return; const t = objetivo(e); if (t) mostrar(t); });
  document.addEventListener('focusout', (e) => { if (objetivo(e)) ocultar(); });
  document.addEventListener('click', (e) => {
    const t = objetivo(e);
    if (t && tactil) { if (actual === t) ocultar(); else mostrar(t); return; }
    if (!t) ocultar();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') ocultar(); });
  addEventListener('scroll', () => { if (actual) mostrar(actual); }, { passive: true });

  const correr = () => marcar(document);
  window.OCIM_GLOSARIO = { G, marcar: correr };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', correr); else correr();
  addEventListener('load', () => { setTimeout(correr, 1200); setTimeout(correr, 3500); });
  addEventListener('hashchange', () => setTimeout(correr, 600));
})();
