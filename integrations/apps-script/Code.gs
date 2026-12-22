const SPREADSHEET_ID = '1lwnxVXJGKds_moD5B_MejfGtbOty3eQXiwflu6LkjkM';
const SHEET_NAME = 'Задача 2';
const HEADERS = ['Email', 'Получено (UTC)', 'Update ID'];

function setupSheet() {
  const sheet = getStorageSheet();
  if (!hasExpectedHeaders(sheet)) throw new Error('unexpected_sheet_headers');
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#e8f4ec');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 260);
  sheet.setColumnWidth(2, 200);
  sheet.setColumnWidth(3, 125);
}

function doPost(event) {
  let request;
  try {
    request = JSON.parse(event.postData.contents);
  } catch (error) {
    return jsonResponse(false, 'invalid_request');
  }
  if (!request || typeof request !== 'object') return jsonResponse(false, 'invalid_request');

  const secret = PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_SHARED_SECRET');
  if (!secretMatches(request.secret, secret)) return jsonResponse(false, 'unauthorized');
  if (!isEmail(request.email) || typeof request.updateId !== 'string' || !/^\d{1,16}$/.test(request.updateId)) {
    return jsonResponse(false, 'invalid_request');
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = getStorageSheet();
    if (!hasExpectedHeaders(sheet)) return jsonResponse(false, 'unexpected_sheet_headers');
    const lastRow = sheet.getLastRow();
    if (lastRow > 1 && sheet.getRange(2, 3, lastRow - 1, 1).createTextFinder(request.updateId).matchEntireCell(true).findNext()) {
      return jsonResponse(true, 'duplicate');
    }
    if (lastRow === sheet.getMaxRows()) sheet.insertRowsAfter(lastRow, 1);
    const values = [request.email, new Date().toISOString(), request.updateId].map(value =>
      SpreadsheetApp.newRichTextValue().setText(value).build()
    );
    sheet.getRange(lastRow + 1, 1, 1, 3).setRichTextValues([values]);
    SpreadsheetApp.flush();
    return jsonResponse(true, 'inserted');
  } catch (error) {
    return jsonResponse(false, 'storage_error');
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getStorageSheet() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('missing_storage_sheet');
  return sheet;
}

function hasExpectedHeaders(sheet) {
  const actual = sheet.getRange(1, 1, 1, 3).getDisplayValues()[0];
  return HEADERS.every((value, index) => actual[index] === value);
}

function secretMatches(actual, expected) {
  if (typeof actual !== 'string' || !expected || actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index++) {
    difference |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

// Match the server-side email grammar and keep all spreadsheet values as text.
function isEmail(value) {
  if (typeof value !== 'string' || value.length > 254) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || !domain) return false;
  if (!/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/.test(local)) return false;
  const labels = domain.split('.');
  return labels.length >= 2 && labels.every(label => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label));
}

function jsonResponse(ok, status) {
  return ContentService.createTextOutput(JSON.stringify({ ok, status })).setMimeType(ContentService.MimeType.JSON);
}
