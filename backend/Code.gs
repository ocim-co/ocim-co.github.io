/**
 * Observatorio Colombiano de Innovación en MiPymes
 * Receptor de registros, accesos y retroalimentación del sitio web.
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
    if (d.tipo === 'revocacion') avisar(d);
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

// Envía un correo al dueño de la hoja cuando alguien revoca su autorización (plazo legal: 15 días hábiles).
function avisar(d) {
  try {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
      'OCIM: solicitud de revocatoria de datos personales',
      'Titular: ' + d.nombres + ' ' + d.apellidos + ' <' + d.correo + '>\nFecha: ' + d.fecha +
      '\n\nDebe suprimir sus filas de la hoja Registros y responder en máximo 15 días hábiles (Ley 1581 de 2012, art. 15).');
  } catch (e) { /* sin permiso de correo: queda en la hoja Revocaciones */ }
}

function salida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
