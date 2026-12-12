// Saves each form submission as a row in the spreadsheet this script is attached to.
//  - Downloads go to the first tab.
//  - Pro key requests (type=quote) go to a tab called "Pro key requests", created automatically.
function doPost(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (p.type === 'quote') {
    var q = ss.getSheetByName('Pro key requests') || ss.insertSheet('Pro key requests');
    if (q.getLastRow() === 0) {
      q.appendRow(['Time', 'Name', 'Email', 'Organisation', 'Country', 'Users', 'Message', 'Consent']);
      q.setFrozenRows(1);
    }
    q.appendRow([new Date(), p.name || '', p.email || '', p.org || '', p.country || '', p.users || '', p.message || '', p.consent || '']);
    return ContentService.createTextOutput('ok');
  }
  var sheet = ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Time', 'Name', 'Email', 'Organisation', 'Country', 'Role', 'App version', 'Consent']);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([new Date(), p.name || '', p.email || '', p.org || '', p.country || '', p.role || '', p.version || '', p.consent || '']);
  return ContentService.createTextOutput('ok');
}
