/**
 * Melron field tools: office job log.
 * Receives saved jobs from the troubleshooter apps and writes them to the "Jobs" tab.
 *
 * Setup (once): Project Settings > Script properties > add CREW_CODE = <your crew code>.
 * Deploy: Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 * The crew code is what keeps strangers from posting: share it only with the crew.
 */
const SHEET = 'Jobs';
const HEAD = ['Saved', 'Tool', 'Site', 'Equipment', 'Tech', 'State', 'Result', 'Cause', 'Confidence',
              'Checks', 'Notes', 'Calibration', 'Report', 'Job ID'];

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: 'bad request' }); }
  const code = PropertiesService.getScriptProperties().getProperty('CREW_CODE');
  if (!code || String(d.code || '').trim() !== code.trim()) return out({ ok: false, error: 'wrong crew code' });
  if (d.ping) return out({ ok: true, ping: true });

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet();
    const saved = [];
    for (const j of (d.jobs || [])) {
      if (!j || !j.id) continue;
      const row = [new Date(j.saved || Date.now()), j.tool, j.site, j.equipment, j.tech, j.state,
                   j.found ? 'Found' : 'Open', j.cause, j.score, j.checks, j.notes, j.calibration, j.report, j.id]
                  .map(clean);
      row[0] = new Date(j.saved || Date.now());
      const n = sh.getLastRow() - 1;
      const ids = n > 0 ? sh.getRange(2, HEAD.length, n, 1).getValues().flat() : [];
      const i = ids.indexOf(j.id);
      if (i >= 0) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);   // same job saved again: update it
      else sh.appendRow(row);
      saved.push(j.id);
    }
    return out({ ok: true, saved: saved });
  } finally {
    lock.releaseLock();
  }
}

function sheet() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
    sh.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
  }
  return sh;
}

// Text from phones must never run as a formula in the sheet.
function clean(v) {
  if (v === null || v === undefined) return '';
  if (typeof v !== 'string') return v;
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
