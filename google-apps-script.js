// Saves each download registration as a row in the spreadsheet this script is attached to.
function doPost(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Time', 'Name', 'Email', 'Organisation', 'Country', 'Role', 'App version', 'Consent']);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([new Date(), p.name || '', p.email || '', p.org || '', p.country || '', p.role || '', p.version || '', p.consent || '']);
  return ContentService.createTextOutput('ok');
}
