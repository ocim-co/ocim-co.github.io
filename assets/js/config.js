/* Configuración del sitio del Observatorio Colombiano de Innovación en MiPymes.
   Edite este archivo para conectar el registro y la retroalimentación con la hoja de cálculo
   (ver backend/LEEME.md). Mientras `endpoint` esté vacío, los datos quedan guardados solo en el
   navegador del visitante y se envían la próxima vez que entre, cuando el endpoint ya exista. */
window.OCIM_CONFIG = {
  // URL de la aplicación web de Google Apps Script (termina en /exec).
  endpoint: 'https://script.google.com/macros/s/AKfycbzDBk3H7KjN9A7Xm1mrBnmL89QGZLza1xDRlEH_1RS-aSFET1MGtxQXqFa0WYgUm8AgHg/exec',

  // Responsable del tratamiento de los datos personales (Ley 1581 de 2012).
  responsable: 'Corporación Universidad de la Costa (CUC)',
  direccion: 'Calle 58 # 55-66, Barranquilla, Atlántico, Colombia',
  // Correos para consultas, reclamos y revocatoria de la autorización.
  correoDatos: ['emartine62@cuc.edu.co', 'emerbox00@gmail.com'],
  // Contacto visible del observatorio (pie de página y política de datos).
  contacto: {
    nombre: 'Emerson Martínez Palacios',
    cargo: 'Director CREATIO',
    institucion: 'Universidad de la Costa',
    correos: ['emartine62@cuc.edu.co', 'emerbox00@gmail.com'],
    telefono: '+57 315 616 2067'
  },
  // Enlace a la política institucional de tratamiento de datos de la Universidad de la Costa.
  politicaInstitucional: 'https://www.cuc.edu.co/',

  // Versión de la cláusula. Súbala cada vez que cambie el texto: se pedirá autorizar de nuevo.
  versionClausula: '2026-12-16'
};
