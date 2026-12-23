// Se lipește în Google Apps Script (deschis dintr-un Google Sheet).
const OWNER_EMAIL = "salon@example.com";
const OPEN = 9, CLOSE = 18, CLOSED_DAYS = [0]; // 0 = duminică
const MONTHS = 4, ZONE = "Europe/Bucharest";
const HEAD = ["Primit", "Cod", "Nume", "Telefon", "E-mail", "Serviciu", "Ziua", "Ora", "Durata", "Observații"];

function sheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName("Programari");
  if (!s) {
    s = book.insertSheet("Programari");
    s.getRange("A:J").setNumberFormat("@");
    s.appendRow(HEAD);
  }
  return s;
}
const rows = () => sheet().getDataRange().getDisplayValues().slice(1);
const hoursOf = r => Array.from({ length: Number(r[8]) || 1 }, (_, i) => parseInt(r[7], 10) + i);
const digits = v => String(v || "").replace(/\D/g, "").slice(-9);
const now = () => Utilities.formatDate(new Date(), ZONE, "yyyy-MM-dd HH");

// Trimite doar orele ocupate, fără date despre clienți.
function doGet() {
  const busy = {};
  rows().forEach(r => { if (r[6] >= now().slice(0, 10)) busy[r[6]] = (busy[r[6]] || []).concat(hoursOf(r)); });
  return json({ ok: true, busy, open: OPEN, close: CLOSE, closed: CLOSED_DAYS, months: MONTHS });
}

// Parola se pune în Project Settings > Script properties (ADMIN_PASSWORD), nu în acest fișier.
function isOwner(password) {
  const saved = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD");
  return !!saved && saved.length >= 12 && password === saved;
}
const upcoming = () => ({ ok: true, list: rows().filter(r => r[6] >= now().slice(0, 10))
  .sort((a, b) => (a[6] + a[7].padStart(5, "0")).localeCompare(b[6] + b[7].padStart(5, "0"))) });
function remove(code) {
  const i = rows().findIndex(r => code && r[1] === code);
  if (i >= 0) sheet().deleteRow(i + 2);
  return upcoming();
}

function doPost(e) {
  const d = e.parameter, admin = d.action === "admin" || d.action === "delete";
  if (admin && !isOwner(d.password)) {
    Utilities.sleep(2000); // încetinește ghicirea parolei
    return json({ ok: false });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // împiedică două rezervări pe aceeași oră
  try {
    if (admin) return json(d.action === "delete" ? remove(d.code) : upcoming());
    return json(d.action === "cancel" ? cancel(d) : book(d));
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

function book(d) {
  const start = parseInt(d.time, 10), length = Math.min(Math.max(parseInt(d.hours, 10) || 1, 1), 4);
  const day = new Date(d.date + "T12:00:00Z");
  const limit = new Date();
  limit.setMonth(limit.getMonth() + MONTHS);
  const last = Utilities.formatDate(limit, ZONE, "yyyy-MM-dd");
  if (d.website || !d.name || digits(d.phone).length < 9 || !/^\d{4}-\d\d-\d\d$/.test(d.date) ||
      isNaN(day) || d.date > last || CLOSED_DAYS.includes(day.getUTCDay()) ||
      !(start >= OPEN && start + length <= CLOSE) ||
      d.date + " " + String(start).padStart(2, "0") <= now()) return { ok: false };
  const all = rows();
  const taken = all.filter(r => r[6] === d.date).flatMap(hoursOf);
  for (let h = start; h < start + length; h++) if (taken.includes(h)) return { ok: false, error: "taken" };
  const active = all.filter(r => digits(r[3]) === digits(d.phone) && r[6] >= now().slice(0, 10));
  if (active.length >= 2) return { ok: false, error: "limit" };
  const code = Utilities.getUuid().slice(0, 8).toUpperCase();
  const values = [now() + ":00", code, d.name, d.phone, d.email, d.service, d.date, start + ":00", length, d.notes];
  // Apostroful împiedică rularea textului ca formulă.
  sheet().appendRow(values.map(v => "'" + String(v || "").slice(0, 500)));
  notify("Programare nouă", values);
  return { ok: true, code };
}

function cancel(d) {
  const code = String(d.code || "").trim().toUpperCase();
  const i = rows().findIndex(r => r[1] === code && digits(r[3]) === digits(d.phone) && r[6] >= now().slice(0, 10));
  if (!code || i < 0) return { ok: false };
  const row = rows()[i];
  sheet().deleteRow(i + 2);
  notify("Programare anulată", row);
  return { ok: true };
}

function notify(subject, v) {
  MailApp.sendEmail(OWNER_EMAIL, subject + ": " + v[6] + " " + v[7],
    HEAD.map((h, i) => h + ": " + (v[i] || "")).join("\n"));
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
