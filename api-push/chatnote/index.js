/* POST /api/chatnote?d=<sealed> - Microsoft calls this when a message arrives in one of the person's Teams chats
   (see ../chatkeys.js). It answers Microsoft's "is this you?" check (validationToken), opens the sealed address, checks
   the value Microsoft repeats (clientState), decrypts the message, SKIPS the person's own, and sends one alert to that
   device. Lifecycle notices (&l=1: "renew me", "removed", "missed") need nothing here - the sender never holds anyone's
   sign-in, so it can't confirm a link; any open Home-Brace page of that person renews all their links every 45 minutes
   (alerts.js linksAwake, 02/12/2026), and Home-Brace's own chat alert reaches every device anyway. Each alert carries
   the message's id (mid) so a phone that gets it both ways shows it once (sw.js).
   It always answers quickly (Microsoft wants an answer within 3 seconds) and says nothing
   about why something was skipped. */
'use strict';
const { send } = require('../webpush');
const K_ = require('../chatkeys');
const D = require('../diag');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clip = (v, n) => String(v == null ? '' : v).slice(0, n);
const STALE_S = 30 * 60;                                              // a message older than 30 minutes: no alert from here

module.exports = async function (context, req) {
  const q = req.query || {};
  const t0 = Date.now();
  if (q.validationToken) { D.log({ k: 'hello' }); context.res = { status: 200, headers: { 'Content-Type': 'text/plain' }, body: clip(q.validationToken, 2000) }; return; }
  const done = () => { context.res = { status: 202, headers: { 'Content-Type': 'text/plain' }, body: '' }; };
  const tail = v => String(v || '').slice(-6);
  const K = K_.keys(); if (!K) return done();
  let b = {};
  try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body && typeof req.body === 'object' ? req.body : JSON.parse(req.rawBody || '{}')); }
  catch (_) { return done(); }
  if (q.l) {                                                         // a lifecycle notice: only noted (../diag.js)
    (Array.isArray(b && b.value) ? b.value : []).slice(0, 50).forEach(n => { if (n) D.log({ k: 'life', ev: clip(n.lifecycleEvent, 30), sub: tail(n.subscriptionId) }); });
    return done();
  }
  const sealed = String(q.d || ''), box = K_.open(sealed, K);
  if (!box || !box.u || !box.s) return done();
  const cs = K_.clientState(sealed, K), jobs = [];
  (Array.isArray(b && b.value) ? b.value : []).slice(0, 50).forEach(n => {
    if (!n || n.clientState !== cs) return;                           // not Microsoft calling about this link
    if (n.tenantId && n.tenantId !== K_.TENANT) return;
    if (n.lifecycleEvent || n.changeType !== 'created' || !n.encryptedContent) return;
    const m = K_.decrypt(n.encryptedContent, K);
    if (!m || m.messageType !== 'message' || m.deletedDateTime) return;
    const from = m.from && m.from.user;
    if (!from || !from.id || from.id === box.u) return;               // their own message: no alert
    const chatId = m.chatId || ((/chats\('([^']+)'\)/.exec(n.resource || '') || [])[1]) || '';
    const age = Math.round((Date.now() - (Date.parse(m.createdDateTime) || Date.now())) / 1000), ev = { k: 'note', sub: tail(n.subscriptionId), mid: D.h6(m.id), ep: D.h6(box.s.endpoint), age };
    /* AN OLD MESSAGE DOESN'T ALERT (09/12/2026, Cory: "I keep receiving double notifications"). Microsoft holds back notices
       while a link waits to be renewed and sends them all - up to 4 hours of them - once someone opens Home-Brace again
       (learn.microsoft.com/graph/change-notifications-delivery-webhooks: retries "for up to 4 hours"); a slow answer is
       also sent again. Those reached the phone a second time, long after Home-Brace's own alert (an iPhone can't merge
       the two). Microsoft's normal delay is under 1 minute; anything older than STALE_S is history, not news. */
    if (age > STALE_S) { D.log(Object.assign(ev, { st: 'old' })); return; }
    jobs.push(send(box.s, { title: clip(from.displayName || 'Home-Brace', 80), body: K_.preview(m),
      url: '/v1/chat.html' + (chatId ? '#chat=' + encodeURIComponent(chatId) : ''), tag: K_.chatTag(chatId), mid: clip(m.id, 120) }, K.alert, K.alert.subject || K_.SUBJECT)
      .then(r => { D.log(Object.assign(ev, { st: r.status, once: !!r.once })); return r; }, e => { D.log(Object.assign(ev, { st: 0, err: clip(e && e.message, 40) })); return null; }));
  });
  if (jobs.length) await Promise.race([Promise.all(jobs), sleep(1500)]);   // well inside Microsoft's 3 seconds (was 2.5 s); a send still under way finishes after
  D.log({ k: 'answer', n: jobs.length, ms: Date.now() - t0 });
  done();
};
