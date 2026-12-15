/**
 * Observatorio Colombiano de Innovación en MiPymes
 * Receptor de registros, accesos, retroalimentación y Encuesta DUI del sitio web.
 *
 * Instalación (ver LEEME.md):
 *  1. Cree una hoja de cálculo de Google con la cuenta institucional del observatorio.
 *  2. Extensiones > Apps Script. Pegue este archivo y guarde.
 *  3. Implementar > Nueva implementación > Aplicación web.
 *     Ejecutar como: Yo. Quién tiene acceso: Cualquier persona.
 *  4. Copie la URL que termina en /exec y péguela en assets/js/config.js (endpoint).
 */

const HOJAS = {
  registro:          ['Registros', ['fecha', 'tipo', 'nombres', 'apellidos', 'correo', 'movil', 'empresa', 'cargo', 'autoriza', 'comunicaciones', 'version_clausula', 'fecha_autorizacion', 'pagina', 'navegador']],
  actualizacion:     ['Registros', null],
  revocacion:        ['Revocaciones', ['fecha', 'tipo', 'correo', 'nombres', 'apellidos', 'pagina', 'atendida', 'fecha_respuesta']],
  acceso:            ['Accesos', ['fecha', 'correo', 'nombres', 'apellidos', 'empresa', 'pagina', 'navegador']],
  valoracion:        ['Retroalimentacion', null],
  // Encuesta DUI (encuesta/index.html): respuestas A1-G6 e índices calculados en el navegador.
  encuesta_dui:      ['EncuestaDUI', ['fecha', 'version_encuesta', 'correo', 'nombres', 'apellidos', 'empresa', 'cargo', 'duracion_min', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A6b', 'A7', 'A8', 'A9', 'A10', 'D1_1', 'D1_2', 'D1_3', 'D1_4', 'D1_5', 'D1_6', 'D2_1', 'D2_2', 'D2_3', 'D2_4', 'D2_5', 'D2_6', 'D3_1', 'D3_2', 'D3_3', 'D3_4', 'D3_5', 'D4_1', 'D4_2', 'D4_3', 'D4_4', 'D4_5', 'D4_6', 'K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'sector', 'tamano', 'idx_d1', 'idx_d2', 'idx_d3', 'idx_d4', 'idx_interna', 'idx_usuario', 'idx_externa', 'indice_dui', 'dimensiones_activas', 'seci_s', 'seci_e', 'seci_c', 'seci_i', 'espiral_seci', 'senales_sti', 'modo', 'pagina', 'navegador']],
  retroalimentacion: ['Retroalimentacion', ['fecha', 'tipo', 'seccion', 'titulo', 'utilidad', 'categoria', 'comentario', 'acepta_contacto', 'correo', 'nombres', 'apellidos', 'empresa', 'pagina', 'estado', 'respuesta']]
};
const LARGO_MAX = 2000;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.website) return salida({ ok: true });            // trampa para robots
    const def = HOJAS[d.tipo];
    if (!def) return salida({ ok: false, error: 'tipo no válido' });
    const nombreHoja = def[0];
    const columnas = def[1] || HOJAS[d.tipo === 'actualizacion' ? 'registro' : 'retroalimentacion'][1];
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let hoja = ss.getSheetByName(nombreHoja);
    if (!hoja) {
      hoja = ss.insertSheet(nombreHoja);
      hoja.appendRow(columnas);
      hoja.setFrozenRows(1);
      hoja.getRange(1, 1, 1, columnas.length).setFontWeight('bold').setBackground('#16263D').setFontColor('#FFFFFF');
    }
    d.fecha_servidor = new Date().toISOString();
    hoja.appendRow(columnas.map(function (c) { return limpiar(c === 'fecha' ? (d.fecha || d.fecha_servidor) : d[c]); }));
    return salida({ ok: true });
  } catch (err) {
    return salida({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return salida({ ok: true, servicio: 'Observatorio Colombiano de Innovación en MiPymes' });
}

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
