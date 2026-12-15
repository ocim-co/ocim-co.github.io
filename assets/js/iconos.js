/* OCIM · íconos de línea propios (24×24, trazo 1,8). Uso: OCIM_ICONO('ideas') o <i data-icono="ideas"></i> */
(function () {
  const P = {
    inicio: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    cuantas: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M14 14.4c.8-.3 1.6-.4 2.5-.4 2.3 0 4.2 1.6 4.8 4.5"/>',
    como: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    dui: '<path d="M14.7 6.3a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.7-7.7"/><path d="M14.7 6.3l3-3M9 16l-5 5"/><path d="M4 4l4.5 4.5M3 8l2-1M8 3L7 5"/>',
    logran: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3 3 0 0 0 3.6 4M16 6h3.5a3 3 0 0 1-3.6 4"/><path d="M12 13v4M8.5 20.5h7M10 17h4l.5 3.5h-5z"/>',
    frena: '<rect x="3" y="8" width="18" height="6" rx="1.5"/><path d="M7 8l-3 6M12 8l-3 6M17 8l-3 6M21 9.5L19.5 14M6 14v6M18 14v6M6 8V5M18 8V5"/>',
    apoyo: '<path d="M3 10l9-5.5 9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18"/>',
    territorio: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    region: '<circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c2.6 2.6 3.8 5.6 3.8 9S14.6 18.4 12 21M12 3C9.4 5.6 8.2 8.6 8.2 12s1.2 6.4 3.8 9"/>',
    cruces: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M13.5 17h7M17 13.5v7"/>',
    buscar: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    metodo: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7.5h8M8 11h6"/>',
    ideas: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    escala: '<path d="M4 20V15h4v5M10 20V10h4v10M16 20V4h4v16M2.5 20.5h19"/>',
    investigar: '<path d="M9 3h6M10 3v6l-5.2 8.7A2.2 2.2 0 0 0 6.7 21h10.6a2.2 2.2 0 0 0 1.9-3.3L14 9V3"/><path d="M7.5 15h9"/>',
    diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.6"/>',
    dinero: '<circle cx="12" cy="12" r="9"/><path d="M15 8.8c-.6-.9-1.7-1.3-3-1.3-1.7 0-3 .8-3 2.2 0 3 6 1.6 6 4.6 0 1.4-1.3 2.3-3 2.3-1.4 0-2.6-.5-3.2-1.5M12 5.5v13"/>',
    alerta: '<path d="M10.3 4.2L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.5M12 17.2v.3"/>',
    clientes: '<path d="M4 20c0-3.6 3.6-6 8-6s8 2.4 8 6"/><circle cx="12" cy="7.5" r="4"/>',
    cohete: '<path d="M14 4.5c3-1.5 5.5-1.5 5.5-1.5s0 2.5-1.5 5.5L12 14.5 9.5 12z"/><path d="M9.5 12L6 11.5 8.5 8.5h4M12 14.5l.5 3.5 3-2.5v-4M6.5 17.5c-1 1-1.5 3-1.5 3s2-.5 3-1.5"/>',
    portafolio: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12.5h18"/>',
    contacto: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>',
    telefono: '<path d="M5 3.5h3.5l1.5 4-2.2 1.4a11 11 0 0 0 5.3 5.3l1.4-2.2 4 1.5V17a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 5.7a2 2 0 0 1 2-2.2z"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    descarga: '<path d="M12 3.5v12M7 11l5 5 5-5M4 20.5h16"/>',
    aprendizaje: '<path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.5 1.5 3.4 2.2 5.5 2.2s4-.7 5.5-2.2V11M21.5 9v5"/>'
  };
  const ICONO = (n, cls) => '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.inicio) + '</svg>';
  window.OCIM_ICONO = ICONO;
  const pintar = (raiz) => (raiz || document).querySelectorAll('[data-icono]').forEach((e) => { if (!e.firstChild) e.innerHTML = ICONO(e.getAttribute('data-icono')); });
  window.OCIM_PINTAR_ICONOS = pintar;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => pintar()); else pintar();
})();
