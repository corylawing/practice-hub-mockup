/* Home-Brace's service worker - phone and computer ALERTS only (22/10/2026, Cory: "yes for phone alerts we need that").
   No page caching and no offline copy: every page still comes straight from the site. A push shows the alert; tapping it
   opens (or brings forward) the page it points to. Open pages are told too, so they can update. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

/* THE RED NUMBER ON THE APP ICON (20/11/2026, Cory: on Android a chat message puts a red number on the app, "but it
   doesn't do that on my Iphone"). Android counts the alerts by itself; an iPhone (home-screen app, alerts on) only shows
   the number the app sets. Each alert adds one; opening Home-Brace sets it to the unread chats (user.js appBadge). The
   one number is kept in the browser's cache store - the only thing ever put there (still no copies of pages). */
const BADGE = 'ph-badge', BADGE_KEY = 'ph-badge-count';
function badgeAdd() {
  const nav = self.navigator;
  if (!nav || !nav.setAppBadge || !self.caches) return Promise.resolve();
  return caches.open(BADGE).then(c => c.match(BADGE_KEY).then(r => r ? r.text() : '0').then(v => {
    const n = Math.min(99, (parseInt(v, 10) || 0) + 1);
    return c.put(BADGE_KEY, new Response(String(n))).then(() => nav.setAppBadge(n));
  })).catch(() => {});
}

/* ONE ALERT PER CHAT MESSAGE (02/12/2026, Cory: chat alerts "sometimes" don't come - "it should be the same for
   everyone"). A chat message now reaches a phone two ways - from Home-Brace (whoever sent it) and from Microsoft's
   instant link - both carrying the message's id (mid). The first one alerts; a second with the same id only quietly
   re-shows that alert (no sound, no buzz, nothing added to the icon's number) - a phone must show something for every
   alert it gets, or an iPhone stops delivering them. Ids are remembered here, and the last 50 in the badge store for
   when the phone has put this worker to sleep in between. */
const SEEN_KEY = 'ph-seen-mids', SEEN = new Set();
function seenBefore(mid) {
  if (!mid) return Promise.resolve(false);
  if (SEEN.has(mid)) return Promise.resolve(true);
  SEEN.add(mid);                                                     // at once, so two arriving together can't both alert
  if (!self.caches) return Promise.resolve(false);
  return caches.open(BADGE).then(c => c.match(SEEN_KEY).then(r => r ? r.text() : '[]').then(v => {
    let list = []; try { list = JSON.parse(v); } catch (_) {}
    if (!Array.isArray(list)) list = [];
    if (list.indexOf(mid) >= 0) return true;
    return c.put(SEEN_KEY, new Response(JSON.stringify(list.concat([mid]).slice(-50)))).then(() => false);
  })).catch(() => false);
}

/* AN IPHONE DOESN'T REPLACE (04/12/2026, Cory's lock screen: "Heather Beal - Yes for sure" twice). Android and Windows
   put a quiet re-show with the same tag IN PLACE of the first alert; an iPhone adds it as a second one (WebKit bugs
   258922, 319860). So a repeat first closes the alert it repeats (same mid), then shows - still one alert for every push
   (a phone must show something), and one on the screen. The sender also sends a message to a device only once
   (api-push/webpush.js); this is for when the two copies reach different copies of the sender. */
function closeSame(mid) {
  const reg = self.registration;
  if (!mid || !reg || !reg.getNotifications) return Promise.resolve();
  return reg.getNotifications().then(list => (list || []).forEach(n => {
    if (n && n.data && n.data.mid === mid && n.close) n.close();
  })).catch(() => {});
}

/* A ROLE'S NAME, NOT A PERSON'S (08/12/2026, Cory: "I don't want that anywhere"): a chat alert's title is the sender's Microsoft
   name, and some mailboxes are named after the role ("Clovis Treatment Coordinator"). The pages keep this device's list of
   those names and the person on the staff list (user.js ph_names -> cache store ph-badge / ph-names); a chat alert's title
   on it is swapped for the person. Anything not on it is left as it came. */
function personTitle(m) {
  if (!m || !/^hb-chat/.test(String(m.tag || '')) || !m.title || !self.caches) return Promise.resolve(m);   // 'hb-chat' or a chat's own 'hb-chat-…' (09/12/2026)
  return caches.open(BADGE).then(c => c.match('ph-names').then(r => r ? r.json() : {})).then(map => {
    const n = map && typeof map === 'object' && map[m.title];
    if (typeof n === 'string' && n.trim()) m.title = n.slice(0, 80);
    return m;
  }).catch(() => m);
}

/* ONE AT A TIME (09/12/2026, Cory: double alerts, both "now" - while a copy arriving 10 minutes later DID replace the first
   on his iPhone). Two copies arriving together were handled side by side: the second looked for the first to close it
   before the phone had put the first on the screen, found nothing, and both stayed. Now each alert waits until the one
   before it is on the screen (never more than 3 seconds, so one stuck alert can't hold the rest back). */
let QUEUE = Promise.resolve();
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (_) { m = { body: e.data ? e.data.text() : '' }; }
  const mid = typeof m.mid === 'string' ? m.mid.slice(0, 120) : '';
  const run = () => personTitle(m).then(() => seenBefore(mid)).then(again => (again ? closeSame(mid) : Promise.resolve()).then(() => Promise.all([
    again ? null : badgeAdd(),
    self.registration.showNotification(m.title || 'Home-Brace', {
      body: m.body || '', icon: '../assets/icons/icon-192.png',
      tag: m.tag || undefined, renotify: !again && !!m.tag, silent: again, data: { url: m.url || '', mid: mid } }),
    again ? null : self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(list => list.forEach(c => c.postMessage({ type: 'ph-alert', message: m })))
  ])));
  const before = Promise.race([QUEUE, new Promise(r => setTimeout(r, 3000))]);
  const mine = before.then(run, run);
  QUEUE = mine.catch(() => {});
  e.waitUntil(mine);
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || 'home.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url === url);
    return open && open.focus ? open.focus() : self.clients.openWindow(url);
  }));
});
