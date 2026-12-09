/* THE ALERT SENDER'S FLIGHT RECORDER (09/12/2026, Cory: "I keep receiving double notifications" + "Heathers notifications
   are hit or miss ... make it stable"). Each copy of the sender keeps its last 400 alert events in memory: when an alert
   went, by which road (Home-Brace's own 'push' or Microsoft's 'note'), what the phone service answered, whether it was a
   repeat held back, how old a chat message was when Microsoft's notice came, how long the answer to Microsoft took, and
   Microsoft's "renew me" / "removed" notices. NOTHING that says who or what: devices, messages and links appear only as
   6-character scrambles (a one-way hash) or the last 6 characters of a link id. Read back by a signed-in practice
   person: POST /api/push {idt, diag:true}. Forgotten when that copy of the sender stops. */
'use strict';
const crypto = require('crypto');

const COPY = crypto.randomBytes(3).toString('hex'), SINCE = new Date().toISOString(), MAX = 400, RING = [];
const h6 = v => v ? crypto.createHash('sha256').update(String(v)).digest('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 6) : '';
function log(e) {
  try { RING.push(Object.assign({ t: new Date().toISOString() }, e)); while (RING.length > MAX) RING.shift(); } catch (_) {}
}
function dump() { return { copy: COPY, since: SINCE, now: new Date().toISOString(), events: RING.slice() }; }

module.exports = { log, dump, h6, COPY, _ring: RING };
