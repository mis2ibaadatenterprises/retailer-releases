/*************************************************************
 *  Retailer Connect — party matching
 *
 *  Add this as a NEW script file in the "Retailer Connect API"
 *  Apps Script project, then make the two small edits to Code.gs
 *  listed at the bottom of this file and redeploy.
 *
 *  Why: the office uploads come out of Tally, where the shop name
 *  is printed once as a heading and every bill under it has a BLANK
 *  party cell — and the value is the shop NAME, not the party code
 *  the retailer signs in with. rcData_ compared that raw value to
 *  the login code, so nothing ever matched and every party saw zero.
 *************************************************************/

/** One key for any party value: I3-W1-MH-4-97847, MH-187484, 97847,
 *  "I3-W1-MH-4-97847_Shanaya Fashion", or the shop name on its own. */
function rcKey_(v) {
  var t = String(v == null ? '' : v).trim();
  if (!t) return '';
  t = t.split(/[_|]/)[0].trim();
  return t.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** The account number on the end of a code: I3-W1-MH-4-97847 -> 97847 */
function rcTail_(v) {
  var p = String(v == null ? '' : v).trim().split(/[_|]/)[0].split(/[^A-Za-z0-9]+/)
            .filter(function (x) { return !!x; });
  var t = p.length ? p[p.length - 1] : '';
  return /^\d{4,}$/.test(t) ? t : '';
}

var RC_PIDX = null;

/** code key -> code, name key -> code, trailing account number -> code.
 *  A name or number shared by two parties is dropped, so it can never
 *  show one shop another shop's bills. */
function rcPartyIndex_() {
  if (RC_PIDX) return RC_PIDX;
  var rows = rcRows_(), code = {}, name = {}, num = {}, dupN = {}, dupX = {};
  rows.forEach(function (r) {
    if (String(r.role || '').toLowerCase() === 'admin') return;
    var k = rcKey_(r.code);
    if (!k) return;
    code[k] = r.code;
    var n = rcKey_(r.name);
    if (n && n !== k) { if (name[n] && name[n] !== r.code) dupN[n] = 1; else name[n] = r.code; }
    var x = rcTail_(r.code);
    if (x) { if (num[x] && num[x] !== r.code) dupX[x] = 1; else num[x] = r.code; }
  });
  Object.keys(dupN).forEach(function (n) { delete name[n]; });
  Object.keys(dupX).forEach(function (x) { delete num[x]; });
  RC_PIDX = { code: code, name: name, num: num };
  return RC_PIDX;
}

/** The real login code for any party value, or '' if it resolves to nobody. */
function rcPartyCode_(v) {
  var ix = rcPartyIndex_(), k = rcKey_(v);
  if (!k) return '';
  if (ix.code[k]) return ix.code[k];
  if (ix.name[k]) return ix.name[k];
  var x = rcTail_(v);
  if (x && ix.num[x]) return ix.num[x];
  return '';
}

function rcSameParty_(a, b) {
  var ka = rcKey_(rcPartyCode_(a) || a), kb = rcKey_(rcPartyCode_(b) || b);
  return !!ka && ka === kb;
}

/** Clean a pushed data set: carry the shop heading down the blank rows of a
 *  grouped Tally statement, drop heading and grand-total lines, and store the
 *  party code rather than whatever the file happened to call the party. */
function rcNormRows_(kind, rows) {
  var grouped = { outstanding: 1, ledger: 1, gr: 1, cheques: 1 };
  var all = rows || [];
  var anchored = all.some(function (r) {
    return String(r.date == null ? '' : r.date).trim() || String(r.bill == null ? '' : r.bill).trim();
  });
  var last = '', matched = 0, unmatched = {}, out = [];
  all.forEach(function (r) {
    var cell = String(r.party == null ? '' : r.party).trim();
    if (grouped[kind]) {
      var hasDate = !!String(r.date == null ? '' : r.date).trim();
      var hasBill = !!String(r.bill == null ? '' : r.bill).trim();
      var money = Number(r.amount || 0) || Number(r.debit || 0) || Number(r.credit || 0);
      if (/^(total|grand total|opening balance|closing balance)$/i.test(cell)) return;
      // a heading row carries the shop and nothing else
      if (cell && !money && (!anchored || (!hasDate && !hasBill))) { last = cell; return; }
      // a row with no date and no bill is a subtotal
      if (anchored && !hasDate && !hasBill) return;
      cell = (rcPartyCode_(cell) ? cell : '') || last || cell;
    }
    if (!cell) return;
    var code = rcPartyCode_(cell);
    if (code) matched++; else unmatched[cell] = (unmatched[cell] || 0) + 1;
    r.party = code || cell;
    out.push(r);
  });
  return { rows: out, matched: matched, unmatched: Object.keys(unmatched) };
}

/*************************************************************
 *  TWO EDITS IN Code.gs
 *
 *  1) In rcData_, replace the "mine" function with:
 *
 *       var mine = function (rows) {
 *         return rows.filter(function (r) { return rcSameParty_(r.party, code); });
 *       };
 *
 *  2) In rcPush_, replace:
 *
 *       var n = rcReplace_(kind, b.rows || []);
 *       return rcJson_({ ok: true, kind: kind, rows: n });
 *
 *     with:
 *
 *       var fix = rcNormRows_(kind, b.rows || []);
 *       var n = rcReplace_(kind, fix.rows);
 *       return rcJson_({ ok: true, kind: kind, rows: n,
 *                        matched: fix.matched, unmatched: fix.unmatched });
 *
 *  Then Deploy -> Manage deployments -> Edit -> New version -> Deploy,
 *  keeping "Who has access: Anyone".
 *************************************************************/
