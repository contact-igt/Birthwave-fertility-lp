const LEAD_HEADERS = [
  'Timestamp', 'Name', 'Phone', 'Email', 'Consultation Interest', 'Callback Time',
  'Consent', 'Service', 'Source', 'UTM Source', 'UTM Medium', 'UTM Campaign',
  'GCLID', 'FBCLID', 'UTM Content', 'UTM Term', 'Form Location'
];
const LEDGER_NAME = '_Birthwave Lead Ledger';
const LEDGER_HEADERS = ['Saved At Epoch', 'Request Hash', 'Phone Hash', 'Enquiry Hash'];
const WINDOWS = { signature: 120000, duplicate: 600000, phone: 3600000, retry: 86400000 };
const INTERESTS = ['', 'Preconception care', 'Fertility consultation', 'Difficulty conceiving', 'IUI or IVF', 'Egg freezing or fertility preservation', 'Not sure yet'];
const CALLBACK_TIMES = ['', 'Morning', 'Afternoon', 'Evening'];
const UTM_COLUMNS = {
  utm_source: 'UTM Source', utm_medium: 'UTM Medium', utm_campaign: 'UTM Campaign',
  utm_content: 'UTM Content', utm_term: 'UTM Term'
};

// Run once from the editor after setting Script Properties and enabling Sheets.
function setupBirthwaveLeadIntegration() {
  const config = getConfig_();
  if (!config) throw new Error('Set SPREADSHEET_ID, SHEET_NAME, and SHARED_SECRET in Script Properties.');
  if (typeof Sheets === 'undefined') throw new Error('Enable the Advanced Google Sheets service.');
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const spreadsheet = SpreadsheetApp.openById(config.id);
    const leads = spreadsheet.getSheetByName(config.sheetName);
    if (!leads || !getHeaders_(leads)) throw new Error('Check the Leads tab and its row 1 headers.');
    let ledger = spreadsheet.getSheetByName(LEDGER_NAME);
    if (!ledger) {
      ledger = spreadsheet.insertSheet(LEDGER_NAME);
      ledger.getRange(1, 1, 1, LEDGER_HEADERS.length).setValues([LEDGER_HEADERS]);
    }
    if (!isLedger_(ledger)) throw new Error('The existing ledger has unexpected headers.');
    ledger.hideSheet();
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function doPost(event) {
  try {
    const config = getConfig_();
    if (!config) return json_('unavailable');
    if (!event || !event.postData || event.postData.length > 8192 ||
        !/^application\/json(?:;|$)/i.test(event.postData.type)) return json_('invalid');
    const envelope = parse_(event.postData.contents);
    if (!envelope || !Number.isSafeInteger(envelope.issued) ||
        Math.abs(Date.now() - envelope.issued) > WINDOWS.signature ||
        typeof envelope.payload !== 'string' || envelope.payload.length > 4096 ||
        typeof envelope.signature !== 'string' || !/^[0-9a-f]{64}$/.test(envelope.signature)) {
      return json_('unauthorized');
    }
    const expected = sign_(config.secret, envelope.issued + '.' + envelope.payload);
    if (!equalSignature_(envelope.signature, expected)) return json_('unauthorized');
    const lead = parse_(envelope.payload);
    if (!validLead_(lead)) return json_('invalid');
    return saveLead_(config, lead);
  } catch (error) {
    // Never log an exception, the incoming data, or Script Properties.
    return json_('unavailable');
  }
}

function saveLead_(config, lead) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return json_('unavailable');
  try {
    const now = Date.now();
    const spreadsheet = SpreadsheetApp.openById(config.id);
    const sheet = spreadsheet.getSheetByName(config.sheetName);
    const ledger = spreadsheet.getSheetByName(LEDGER_NAME);
    const headers = sheet && getHeaders_(sheet);
    if (!headers || !isLedger_(ledger)) return json_('unavailable');

    const requestHash = sign_(config.secret, 'request:' + lead.id);
    const phoneHash = sign_(config.secret, 'phone:' + lead.phone);
    // The same lead submitted from the other form or a new browser still counts
    // as a duplicate. Campaign tags and form placement don't define uniqueness.
    const enquiryHash = sign_(config.secret, 'lead:' + JSON.stringify([
      lead.name.toLowerCase(), lead.phone, lead.email.toLowerCase(), lead.interest, lead.callback
    ]));
    const count = ledger.getLastRow() - 1;
    const rows = count ? ledger.getRange(2, 1, count, LEDGER_HEADERS.length).getValues() : [];
    const recent = rows.filter(row => row[0] > now - WINDOWS.retry);
    const existing = recent.find(row => row[1] === requestHash);
    if (existing) return existing[3] === enquiryHash ? json_('saved', lead.id) : json_('duplicate');
    if (recent.some(row => row[3] === enquiryHash && row[0] > now - WINDOWS.duplicate)) return json_('duplicate');
    if (recent.filter(row => row[0] > now - WINDOWS.duplicate).length >= 20 ||
        recent.filter(row => row[2] === phoneHash && row[0] > now - WINDOWS.phone).length >= 3) {
      return json_('rate_limited');
    }

    const data = {
      'Timestamp': new Date(now).toISOString(),
      'Name': lead.name,
      'Phone': lead.phone,
      'Email': lead.email,
      'Consultation Interest': lead.interest,
      'Callback Time': lead.callback,
      'Consent': 'Yes',
      'Service': 'Fertility & Preconception Care',
      'Source': 'Birthwave Fertility Landing Page',
      'GCLID': '',
      'FBCLID': '',
      'Form Location': lead.location
    };
    Object.keys(UTM_COLUMNS).forEach(function (key) {
      const candidate = lead.utm[key];
      data[UTM_COLUMNS[key]] = typeof candidate === 'string' && /^[a-z0-9_.~-]{1,80}$/i.test(candidate) ? candidate : '';
    });

    const requests = [
      append_(sheet.getSheetId(), headers.map(header =>
        Object.prototype.hasOwnProperty.call(data, header) ? data[header] : null
      )),
      append_(ledger.getSheetId(), [now, requestHash, phoneHash, enquiryHash])
    ];
    // Ledger rows are appended in chronological order. Trim only the expired
    // prefix and never the header row or any Leads rows.
    const firstRecent = rows.findIndex(row => row[0] > now - WINDOWS.retry);
    const expired = firstRecent < 0 ? rows.length : firstRecent;
    if (expired) requests.push({
      deleteDimension: { range: { sheetId: ledger.getSheetId(), dimension: 'ROWS', startIndex: 1, endIndex: expired + 1 } }
    });

    // Both records are committed atomically. Explicit stringValue stores a
    // literal value, including +91 phone numbers and formula-like input.
    Sheets.Spreadsheets.batchUpdate({ requests }, config.id);
    return json_('saved', lead.id);
  } finally {
    lock.releaseLock();
  }
}

function getConfig_() {
  const properties = PropertiesService.getScriptProperties();
  const id = properties.getProperty('SPREADSHEET_ID');
  const sheetName = properties.getProperty('SHEET_NAME');
  const secret = properties.getProperty('SHARED_SECRET');
  return id && /^[\w-]+$/.test(id) && sheetName && sheetName !== LEDGER_NAME &&
    secret && /^[0-9a-f]{64}$/.test(secret) ? { id, sheetName, secret } : null;
}

function getHeaders_(sheet) {
  const columns = sheet.getLastColumn();
  if (!columns) return null;
  const headers = sheet.getRange(1, 1, 1, columns).getDisplayValues()[0].map(value => value.trim());
  return LEAD_HEADERS.every(header => headers.indexOf(header) >= 0 && headers.indexOf(header) === headers.lastIndexOf(header)) ? headers : null;
}

function isLedger_(sheet) {
  return Boolean(sheet && sheet.getLastColumn() === LEDGER_HEADERS.length &&
    sheet.getRange(1, 1, 1, LEDGER_HEADERS.length).getValues()[0].every((value, index) => value === LEDGER_HEADERS[index]));
}

function validLead_(lead) {
  if (!lead || typeof lead.id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(lead.id) ||
      !['Hero Form', 'Bottom Form'].includes(lead.location) || lead.consent !== true ||
      typeof lead.name !== 'string' || !lead.name.trim() || lead.name.length > 120 || /\p{Cc}/u.test(lead.name) ||
      typeof lead.phone !== 'string' || !/^\+[1-9]\d{7,14}$/.test(lead.phone) ||
      (lead.phone.startsWith('+91') && !/^\+91[1-9]\d{9}$/.test(lead.phone)) ||
      typeof lead.email !== 'string' || lead.email.length > 254 ||
      (lead.email && !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(lead.email))) return false;
  return INTERESTS.includes(lead.interest) && CALLBACK_TIMES.includes(lead.callback) &&
    lead.utm && typeof lead.utm === 'object' && !Array.isArray(lead.utm);
}

function append_(sheetId, cells) {
  return {
    appendCells: {
      sheetId: sheetId,
      rows: [{ values: cells.map(cell => cell === null ? {} : {
        userEnteredValue: typeof cell === 'number' ? { numberValue: cell } : { stringValue: cell }
      }) }],
      fields: 'userEnteredValue'
    }
  };
}

function sign_(secret, content) {
  return Utilities.computeHmacSha256Signature(content, secret, Utilities.Charset.UTF_8)
    .map(byte => (byte & 255).toString(16).padStart(2, '0')).join('');
}

function equalSignature_(actual, expected) {
  let difference = 0;
  for (let index = 0; index < 64; index++) {
    difference |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

function parse_(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

function json_(code, id) {
  return ContentService.createTextOutput(JSON.stringify(id ? { code, id } : { code }))
    .setMimeType(ContentService.MimeType.JSON);
}
