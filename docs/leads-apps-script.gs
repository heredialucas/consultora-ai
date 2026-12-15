/**
 * Nodo IA · recibe los leads del formulario de la web y los anota en la pestaña "Leads".
 *
 * Cómo instalarlo (una sola vez, 3 minutos):
 * 1. Abrí la planilla "Nodo IA · Leads" → Extensiones → Apps Script.
 * 2. Borrá lo que haya, pegá todo este archivo y guardá.
 * 3. Implementar → Nueva implementación → tipo "Aplicación web".
 *    Ejecutar como: Yo. Quién tiene acceso: Cualquier persona. → Implementar → Autorizar.
 * 4. Copiá la "URL de la aplicación web" (termina en /exec) y pasásela a Claude:
 *    va en Vercel como LEADS_WEBHOOK_URL. No la publiques en ningún lado.
 *
 * La web manda un JSON con los mismos nombres que los encabezados de la fila 1,
 * así que podés mover o agregar columnas sin tocar este código.
 */
const SHEET_NAME = 'Leads'
const NOTIFY = true // manda un mail a la cuenta dueña del script por cada lead nuevo

function doPost(e) {
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const data = JSON.parse(e.postData.contents)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    const row = headers.map(function (h) {
      if (h === 'Fecha') return new Date()
      return clean(data[h])
    })
    sheet.appendRow(row)

    if (NOTIFY) {
      const lines = headers
        .filter(function (h) { return h !== 'Fecha' && data[h] })
        .map(function (h) { return h + ': ' + clean(data[h]) })
      MailApp.sendEmail(
        Session.getEffectiveUser().getEmail(),
        'Nuevo lead (' + clean(data['Prioridad']) + '): ' + clean(data['Nombre']),
        lines.join('\n') + '\n\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
      )
    }
    return json({ ok: true })
  } catch (err) {
    return json({ ok: false })
  } finally {
    lock.releaseLock()
  }
}

// Texto plano y corto. Si empieza con = + - @ se le antepone ' para que la planilla no lo tome como fórmula.
function clean(v) {
  const s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 300)
  return /^[=+\-@]/.test(s) ? "'" + s : s
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
