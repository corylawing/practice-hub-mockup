/* POST /api/leads - Home-Brace's window onto Practice Beacon, for the new patient funnel (28/12/2026).
   Practice Beacon is GoHighLevel underneath (https://services.leadconnectorhq.com). Each office has a list there, "<Office> - New
   Patient Opportunities": one card per person who called or filled in a form, moved from step to step by the team.

   WHAT IT ANSWERS - COUNTS, NEVER PEOPLE:
     {idt, ym:'2026-11'} -> {ok, ym, lists:[{office, cards, existing, booked, won, steps}], newSteps:[names]}
       cards     every card created that month (what Practice Beacon itself shows for "created in November")
       existing  those marked "Existing Patient"
       booked    got an appointment or further. "Pending" = came for the exam but didn't start (Selene, 28/12/2026)
       won       marked "Started Treatment"
       steps     [{s:step name, n:how many, k}] in Practice Beacon's own order, existing patients left out, so they add up to the leads
                 (Selene 29/12/2026: how is "booked" figured out?). k = booked | open (still being called) | later (not ready) | out (not a candidate)
     Names, phones, emails and ids are never sent back, kept or logged.

   THE KEYS are the site's settings, typed into Azure by Cory - never in git, in a page, in an answer or in a log. One per Practice
   Beacon account: PRACTICE_BEACON_KEY for the account whose lists carry the office in their name; an account that is one office,
   with a list just called "New Patient Opportunities", gets the office from the setting's own name: PRACTICE_BEACON_KEY_MANSFIELD.
   A new office in the first account needs nothing; a new account = one more setting.

   ALL OR NOTHING: a key or a page of cards that doesn't come through is an error, never a lower number that looks right.
   Only people signed in to the practice (idtoken.js), only from a Home-Brace page. Answers are kept 10 minutes. It only reads. */
'use strict';
const { verify } = require('../idtoken');

const ORIGINS = ['http://localhost:8790', 'https://kind-hill-00da87410.3.azurestaticapps.net'];
const API = 'https://services.leadconnectorhq.com', KEY_NAME = /^PRACTICE_BEACON_KEY(?:_([A-Z0-9_]+))?$/;
const LIST_NAME = /^(?:(.+?)\s*-\s*)?New Patient Opportunities$/i;
const EXISTING = 'existing patient', STARTED = 'started treatment';
const BOOKED = ['appointment scheduled', 'cancelled appointment', 'no show', 'pending', 'observation', 'scheduled to start',
  'declined treatment (at consult)', STARTED];
const BEFORE = ['virtual consult', 'web contact', 'responded to reactivation campaign', 'referrals', 'requested appointment', 'called + vm 1', 'called + vm 2',
  'called + vm 3', 'interested', 'not ready for exam (nurture)', 'not candidate / do not contact'];
const KNOWN = new Set([EXISTING].concat(BOOKED, BEFORE));
const LATER = 'not ready for exam (nurture)', OUT = 'not candidate / do not contact';
const kind = s => BOOKED.indexOf(s) >= 0 ? 'booked' : s === LATER ? 'later' : s === OUT ? 'out' : 'open';
const KEEP_MS = 10 * 60e3, PAGE = 100, MOST_PAGES = 60, DAY = 864e5;
const clip = (v, n) => String(v == null ? '' : v).slice(0, n);
const low = v => String(v == null ? '' : v).trim().toLowerCase();

let deps = { verify, fetch: (...a) => fetch(...a), env: () => process.env, now: () => Date.now() };
let cache = new Map(), places = new Map();
function reset() { cache = new Map(); places = new Map(); }

function fail(code, msg, status) { const e = new Error(msg); e.code = code; if (status) e.status = status; return e; }
async function ask(key, path, version, post) {
  const ac = typeof AbortController === 'function' ? new AbortController() : null, t = ac ? setTimeout(() => ac.abort(), 25000) : null;
  const headers = { Authorization: 'Bearer ' + key, Accept: 'application/json', Version: version }; if (post) headers['Content-Type'] = 'application/json';
  let r;
  try { r = await deps.fetch(API + path, Object.assign({ method: post ? 'POST' : 'GET', headers }, post ? { body: JSON.stringify(post) } : {}, ac ? { signal: ac.signal } : {})); }
  catch (_) { throw fail('net', 'Practice Beacon could not be reached'); }
  finally { if (t) clearTimeout(t); }
  if (r.status === 401 || r.status === 403) throw fail('auth', 'Practice Beacon did not accept a key (' + r.status + ')', r.status);   // its words are never passed on
  if (!r.ok) throw fail('api', 'Practice Beacon answered ' + r.status, r.status);
  try { return (await r.json()) || {}; } catch (_) { throw fail('api', 'Practice Beacon sent something that is not JSON'); }
}
/* the accounts: [{key, office}] - office only when the setting's name says it ("SAN_ANGELO" -> "San Angelo") */
function accounts() {
  const e = deps.env();
  return Object.keys(e).sort().map(n => { const m = KEY_NAME.exec(n), key = m && String(e[n] || '').trim(); if (!key) return null;
    return { key, office: (m[1] || '').split('_').filter(Boolean).map(w => w[0] + w.slice(1).toLowerCase()).join(' ') }; }).filter(Boolean);
}
/* which Practice Beacon account a key opens - the only way it says so is on a contact, so one is asked for and only that field is read */
async function place(key) {
  if (places.has(key)) return places.get(key);
  const j = await ask(key, '/contacts/search', 'v4', { pageLimit: 1, page: 1 });
  const id = j.contacts && j.contacts[0] && j.contacts[0].locationId; if (!id) throw fail('api', 'Practice Beacon did not say which account a key is for');
  places.set(key, String(id)); return String(id);
}
const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
async function cardsOf(key, loc, ym) {
  const y = +ym.slice(0, 4), m = +ym.slice(5, 7), mm = ym.slice(5, 7);
  const page = n => ask(key, '/opportunities/search?' + new URLSearchParams({ location_id: loc, date: mm + '-01-' + y, endDate: mm + '-' + lastDay(y, m) + '-' + y,
    status: 'all', limit: String(PAGE), page: String(n) }), '2021-07-28');
  const first = await page(1), total = +(first.meta && first.meta.total) || 0, pages = Math.ceil(total / PAGE);
  if (!Array.isArray(first.opportunities)) throw fail('api', 'Practice Beacon sent no list of cards');
  if (pages > MOST_PAGES) throw fail('api', 'Practice Beacon sent more cards than one month can hold');
  const got = [first.opportunities];
  for (let n = 2; n <= pages; n += 3) got.push(...(await Promise.all([n, n + 1, n + 2].filter(k => k <= pages).map(page))).map(j => {
    if (!Array.isArray(j.opportunities)) throw fail('api', 'Practice Beacon sent no list of cards'); return j.opportunities; }));
  /* Practice Beacon's own calendar decides the month; a day either side allows for time zones. If it ever ignored the dates, older cards stop here. */
  const from = Date.UTC(y, m - 1, 1) - DAY, to = Date.UTC(y, m, 1) + DAY, seen = new Map();
  [].concat(...got).forEach(o => { const at = Date.parse(o && o.createdAt); if (o && o.id && at >= from && at < to) seen.set(o.id, o); });
  return [...seen.values()];
}
async function account(a, ym, steps) {
  const loc = await place(a.key);
  const [P, cards] = await Promise.all([ask(a.key, '/opportunities/pipelines?' + new URLSearchParams({ locationId: loc }), 'v4'), cardsOf(a.key, loc, ym)]);
  const lists = {}, step = {}, at = {};
  (Array.isArray(P.pipelines) ? P.pipelines : []).forEach(p => { const m = LIST_NAME.exec(String(p.name || '').trim()), office = m && clip((m[1] || a.office || '').trim(), 60); if (!office) return;
    lists[p.id] = { office, cards: 0, existing: 0, booked: 0, won: 0, steps: [] };
    (p.stages || []).slice().sort((x, y) => (+x.position || 0) - (+y.position || 0)).forEach(s => { step[s.id] = clip(s.name, 60); at[s.id] = lists[p.id].steps.push({ s: step[s.id], n: 0, k: kind(low(step[s.id])) }) - 1; }); });
  if (!Object.keys(lists).length) throw fail('api', 'Practice Beacon has no "New Patient Opportunities" list for a key');
  cards.forEach(o => { const L = lists[o.pipelineId]; if (!L) return; const s = low(step[o.pipelineStageId]);
    if (s !== EXISTING) { if (at[o.pipelineStageId] === undefined) at[o.pipelineStageId] = L.steps.push({ s: '(no step)', n: 0, k: 'open' }) - 1; L.steps[at[o.pipelineStageId]].n++; }
    L.cards++; if (s === EXISTING) L.existing++; if (BOOKED.indexOf(s) >= 0) L.booked++; if (s === STARTED) L.won++;
    if (!KNOWN.has(s)) steps.add(step[o.pipelineStageId] || '(no step)'); });
  return Object.values(lists).map(L => Object.assign(L, { steps: L.steps.filter(x => x.n) }));
}
async function month(ym) {
  const A = accounts(); if (!A.length) throw fail('setup', 'Practice Beacon is not set up: its keys are not in the site settings');
  const steps = new Set(), all = [].concat(...(await Promise.all(A.map(a => account(a, ym, steps)))));
  return { ok: true, ym, lists: all, newSteps: [...steps].sort().slice(0, 20) };
}
function answer(b) {
  const ym = String((b && b.ym) || ''); if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(ym)) throw fail('bad', 'which month?');
  const hit = cache.get(ym); if (hit && deps.now() - hit.at < KEEP_MS) return hit.v;
  if (cache.size > 60) cache.clear();
  const mine = { at: deps.now(), v: month(ym) }; cache.set(ym, mine);                 // several people at once share one read
  mine.v.catch(() => { if (cache.get(ym) === mine) cache.delete(ym); });
  return mine.v;
}

async function handler(context, req) {
  const h = req.headers || {}, origin = h.origin || h.Origin || '';
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (ORIGINS.indexOf(origin) >= 0) { headers['Access-Control-Allow-Origin'] = origin; headers.Vary = 'Origin'; }
  const reply = (status, body) => { context.res = { status, headers, body: JSON.stringify(body) }; };
  if (req.method === 'OPTIONS') { headers['Access-Control-Allow-Methods'] = 'POST'; headers['Access-Control-Allow-Headers'] = 'Content-Type'; return reply(204, {}); }
  if (ORIGINS.indexOf(origin) < 0) return reply(403, { ok: false, error: 'not from a Home-Brace page' });
  let b;
  try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body && typeof req.body === 'object' ? req.body : JSON.parse(req.rawBody || '{}')); }
  catch (_) { return reply(400, { ok: false, error: 'not JSON' }); }
  try { await deps.verify(b && b.idt); }
  catch (e) { return reply(401, { ok: false, signin: true, error: clip(e && e.message, 80) }); }
  try { return reply(200, await answer(b)); }
  catch (e) {
    const code = (e && e.code) || 'err', status = code === 'bad' ? 400 : code === 'setup' ? 503 : 502;
    return reply(status, { ok: false, code, status: e && e.status, error: e && e.code ? clip(e.message, 160) : 'something went wrong' });
  }
}
module.exports = handler;
module.exports._t = { setDeps: d => { deps = Object.assign({}, deps, d); }, reset, ORIGINS, BOOKED };
