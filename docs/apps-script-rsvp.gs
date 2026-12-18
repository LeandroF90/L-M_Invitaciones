/**
 * Google Apps Script de referencia para recibir confirmaciones (RSVP)
 * y guardarlas automáticamente en una hoja de Google Sheets.
 *
 * INSTRUCCIONES DE USO:
 * 1. Creá una hoja de cálculo en Google Sheets.
 * 2. Andá a Extensiones -> Apps Script y pegá este código.
 * 3. Guardá el proyecto y hacé clic en "Implementar" -> "Nueva implementación".
 * 4. Tipo: "Aplicación web".
 *    - Ejecutar como: "Yo"
 *    - Quién tiene acceso: "Cualquier usuario"
 * 5. Copiá la URL generada y pegala en la constante RSVP_SCRIPT_URL de js/main.js.
 */

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);

    // Si la hoja está vacía, agregamos los encabezados la primera vez
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Fecha de registro',
        'Nombre y apellido',
        '¿Asiste?',
        'Acompañantes',
        'Restricción alimentaria',
        'Comentarios / Canción',
      ]);
    }

    sheet.appendRow([
      new Date(),
      data.nombre || '',
      data.asistencia || '',
      data.acompanantes || '',
      data.restriccion || '',
      data.comentarios || '',
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, message: 'Confirmación registrada' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: error.message })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ status: 'ok', service: 'RSVP Wedding Endpoint' })
  ).setMimeType(ContentService.MimeType.JSON);
}
