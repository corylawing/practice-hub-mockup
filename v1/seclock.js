/* PRIVATE SECTIONS ARE LOCKED IN SHAREPOINT TOO (03/12/2026).

   Cory: "I created an employee files section to where only the OMs for that specific location and admins can see the
   folders. They are also completely secure ...?" They weren't: Home-Brace hid them, but every Home-Brace member could
   still READ all of Home-Brace Documents in SharePoint itself (and find it in Microsoft 365 search). Cory: "we should
   do that automatically". A test on a throwaway folder (03/12/2026, live) showed Home-Brace can lock a folder by itself
   (docs.js lockApply). Then: "build it in the sandbox but make sure it works", and "you realize that she does share
   with just some OMs right?" - she does it ITEM BY ITEM: Individual Employee Files is open to everyone at the section
   level, and each employee's folder is set to "Only certain people: Office Managers + that office" (64 of them, live
   03/12). So the lock covers both: the section's folders, and every item set to "Only certain people".

   This file is the PLAN only - pure: no SharePoint, no storage - so it is checked in node (test/seclock.test.js).
   Everything here answers ONE question - who does Documents show this to? - for ANY person on the team list (not
   only the one signed in), mirroring documents.html liveCap() / roots() / seesItem():
     - a section's level for a person: the Teams & Access grid (their own Admin -> People setting first); a section an
       admin made that the grid gives nothing to falls back to its own "which teams / which offices";
     - per office (or brand): they see their own offices' folders - every office if they see all offices;
     - an item set to "Only certain people": managers of the section and admins always; otherwise their team must be
       on it (if it names teams) and one of their offices (if it names offices) - and the same for every folder above
       it that is set that way (inside a folder you can't open, you can't open anything).
   SharePoint then gets exactly that: "Add files" or more = edit, "Can open" = read, nobody else. */
(function(global){
  'use strict';
  var RANK = { none: 0, view: 1, add: 2, edit: 3, manage: 4 };
  // The six sections Home-Brace started with (documents.html FOLDERS). Anything else an admin made: a custom section.
  var BUILT_IN = ['hr', 'officedocs', 'forms', 'vendors', 'filing', 'eom'];

  function lc(s){ return String(s == null ? '' : s).trim().toLowerCase(); }
  function emailOk(em){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em); }
  function lvlOk(l){ return Object.prototype.hasOwnProperty.call(RANK, l); }
  function under(p, top){ p = lc(p); top = lc(top); return p === top || p.indexOf(top + '/') === 0; }

  /* One person from the team list (PH.rosterView()), as this plan needs them. */
  function person(p, ctx){
    p = p || {};
    var teams = (p.teams || []).map(function(t){ return String(t).trim(); }).filter(Boolean);
    var offs = Array.isArray(p.offices) ? p.offices : (p.offices ? [p.offices] : []);
    var all = offs.indexOf('All offices') >= 0 || !!(ctx.teamsSeeAll && ctx.teamsSeeAll(teams));
    return { name: String(p.name || p.email || '').trim(), email: lc(p.email), teams: teams, all: all,
             offices: offs.filter(function(o){ return (ctx.offices || []).indexOf(o) >= 0; }),
             access: (p.access && typeof p.access === 'object') ? p.access : {} };
  }
  /* Their level for one key: Admin -> People's own setting for them beats the team grid (user.js fromProfile). */
  function gridLevel(P, k, ctx){
    if(P.access[k] !== undefined) return lvlOk(P.access[k]) ? P.access[k] : 'none';
    var l = ctx.levelForTeams ? ctx.levelForTeams(P.teams, k) : 'none';
    return lvlOk(l) ? l : 'none';
  }
  function isAdmin(P, ctx){ return gridLevel(P, 'admin', ctx) === 'manage'; }
  function meets(P, locs){ return (P.offices || []).some(function(o){ return (locs || []).indexOf(o) >= 0; }); }

  /* What Documents lets this person do in this section (documents.html liveCap + customCap). */
  function level(P, sec, ctx){
    var admin = isAdmin(P, ctx);
    if(!admin && sec.locMode === 'some' && !P.all && !meets(P, sec.locs)) return 'none';
    var g = gridLevel(P, sec.k, ctx);
    if(BUILT_IN.indexOf(sec.k) >= 0) return g;
    if(g !== 'none') return g;
    // A section an admin made that the grid gives nothing to: its own "who can see it".
    var tl = (sec.teams || []).map(lc);
    var teamOk = sec.teamMode === 'all' || admin || P.teams.some(function(t){ return tl.indexOf(lc(t)) >= 0; });
    var locOk = sec.locMode !== 'some' || P.all || meets(P, sec.locs);
    return (teamOk && locOk) ? (admin ? 'manage' : 'view') : 'none';
  }

  function split(sec){ return sec.structure === 'byLocation' || sec.structure === 'byBrand'; }
  function brandsOf(offices, ctx){
    var out = [];
    (offices || []).forEach(function(o){ var b = (ctx.brandOf || {})[o]; if(b && out.indexOf(b) < 0) out.push(b); });
    return out;
  }
  /* The section's folders in SharePoint: its own folder, then one per office / brand when it is kept that way. */
  function targets(sec, ctx){
    var f = sec.folder, out = [ctx.path(f)];
    if(sec.structure === 'byLocation') (ctx.offices || []).forEach(function(o){ out.push(ctx.path(f, o)); });
    else if(sec.structure === 'byBrand') brandsOf(ctx.offices, ctx).forEach(function(b){ out.push(ctx.path(f, b)); });
    return out;
  }
  /* The folders Documents shows this person in this section (documents.html roots()). */
  function seen(P, sec, ctx){
    var f = sec.folder, offs = P.all ? (ctx.offices || []).slice() : P.offices.slice();
    if(sec.structure === 'byLocation') return offs.map(function(o){ return ctx.path(f, o); });
    if(sec.structure === 'byBrand') return brandsOf(offs, ctx).map(function(b){ return ctx.path(f, b); });
    return [ctx.path(f)];
  }
  /* The section's FOLDERS need locking when someone can't see it at all, or - kept per office / brand - can't see
     every office's folder. (A section everyone sees whole needs no folder lock; its "Only certain people" items may.) */
  function foldersPrivate(sec, ps, ctx){
    var n = targets(sec, ctx).length - 1;
    return ps.some(function(P){
      if(level(P, sec, ctx) === 'none') return true;
      return split(sec) && seen(P, sec, ctx).length < n;
    });
  }

  /* "Only certain people" (documents.html seesItem) - on one item's own setting. */
  function passes(P, aud, lvl, ctx){
    if(!aud) return true;
    if(lvl === 'manage' || isAdmin(P, ctx)) return true;
    var mine = P.teams.map(lc);
    var teamOk = !(aud.teams || []).length || aud.teams.some(function(t){ return mine.indexOf(lc(t)) >= 0; });
    var offOk = !(aud.offices || []).length || P.all || meets(P, aud.offices);
    return teamOk && offOk;
  }

  /* Which section an item is in, and which of that section's top folders (its own, or an office's / brand's). */
  function placeOf(itemPath, secs, ctx){
    for(var i = 0; i < secs.length; i++){
      var s = secs[i], tg = targets(s, ctx);
      if(!under(itemPath, tg[0]) || lc(itemPath) === lc(tg[0])) continue;
      var root = tg[0];
      for(var j = 1; j < tg.length; j++) if(under(itemPath, tg[j])){ root = tg[j]; break; }
      return { sec: s, root: root, isRoot: tg.some(function(t){ return lc(t) === lc(itemPath); }) };
    }
    return null;
  }

  /* Who gets what in SharePoint.
       secs     the sections (Admin's list: k, n, folder, structure, locMode, locs, teamMode, teams)
       people   the team list
       locked   {sectionKey: {folders?}} - the sections whose lock an admin said yes to (or that locked themselves)
       items    [{id, path, aud}] - every item set to "Only certain people" (aud = {teams, offices}), and every item
                locked before whose setting was since taken off (aud = null: it stays locked, open to whoever sees it)
     -> { want: {path: {email: role}}, ids: {path: itemId}, pathSec: {path: k}, noEmail: [names],
          secs: {k: {private, locked, folders: [paths], items: n}} } */
  function plan(secs, people, locked, ctx, items){
    locked = locked || {}; items = items || [];
    var want = {}, ids = {}, pathSec = {}, noEmail = [], info = {};
    var ps = (people || []).map(function(p){ return person(p, ctx); });
    var list = (secs || []).filter(function(s){ return s && s.k && s.k !== 'sensitive' && s.folder; });
    var lv = {};                                    // level per section, per person - asked once
    list.forEach(function(s){ lv[s.k] = ps.map(function(P){ return level(P, s, ctx); }); });
    function give(path, P, role){
      if(!emailOk(P.email)){ if(noEmail.indexOf(P.name) < 0) noEmail.push(P.name); return; }
      if(want[path][P.email] !== 'write') want[path][P.email] = role;
    }
    // The items, placed in their sections; the "Only certain people" settings by path, for the folders above each.
    var placed = [], auds = [];
    items.forEach(function(it){
      if(!it || !it.path) return;
      var pl = placeOf(it.path, list, ctx);
      if(!pl || pl.isRoot) return;                  // not inside a section, or a section's own folder: never an item lock
      placed.push({ id: it.id, path: it.path, aud: it.aud || null, sec: pl.sec, root: pl.root });
      if(it.aud) auds.push({ path: it.path, aud: it.aud });
    });
    list.forEach(function(sec){
      var rec = locked[sec.k], on = !!rec;
      var priv = foldersPrivate(sec, ps, ctx);
      var mine = placed.filter(function(x){ return x.sec === sec; });
      var tg = targets(sec, ctx), folders = (on && (priv || (rec && rec.folders))) ? tg : [];
      info[sec.k] = { private: priv, locked: on, folders: folders, items: mine.filter(function(x){ return !!x.aud; }).length };
      if(!on) return;
      // 1. The section's folders: the section's own (only people who see every office, when it is kept per office), then each office's.
      folders.forEach(function(t){ want[t] = want[t] || {}; pathSec[t] = sec.k; });
      ps.forEach(function(P, i){
        var l = lv[sec.k][i]; if(RANK[l] < RANK.view || !folders.length) return;
        var role = RANK[l] >= RANK.add ? 'write' : 'read', paths = seen(P, sec, ctx);
        if(split(sec) && P.all) paths = [tg[0]].concat(paths);
        paths.forEach(function(x){ if(want[x]) give(x, P, role); });
      });
      // 2. Each item set to "Only certain people" (or locked before): whoever sees it, through every setting above it.
      mine.forEach(function(x){
        want[x.path] = want[x.path] || {}; ids[x.path] = x.id; pathSec[x.path] = sec.k;
        var chain = auds.filter(function(a){ return under(x.path, a.path); });
        ps.forEach(function(P, i){
          var l = lv[sec.k][i]; if(RANK[l] < RANK.view) return;
          var roots = seen(P, sec, ctx); if(split(sec) && P.all) roots = [tg[0]].concat(roots);
          if(!roots.some(function(r){ return lc(r) === lc(x.root); })) return;
          if(!chain.every(function(a){ return passes(P, a.aud, l, ctx); })) return;
          give(x.path, P, RANK[l] >= RANK.add ? 'write' : 'read');
        });
      });
    });
    return { want: want, ids: ids, pathSec: pathSec, noEmail: noEmail, secs: info };
  }

  /* Before locking a section that's already there: who on the team list would no longer be able to open it in
     SharePoint at all (Home-Brace doesn't show it to them either), how many see only their own offices' part, and how
     many of its items are set to "Only certain people". */
  function losers(sec, people, ctx, itemCount){
    var none = [], part = 0, see = 0, n = targets(sec, ctx).length - 1;
    (people || []).forEach(function(p){
      var P = person(p, ctx), l = level(P, sec, ctx);
      if(l === 'none'){ if(P.name) none.push(P.name); return; }
      see++;
      if(split(sec) && seen(P, sec, ctx).length < n) part++;
    });
    none.sort(function(a, b){ return a.localeCompare(b); });
    return { none: none, partial: part, see: see, items: itemCount || 0 };
  }

  /* Paths Home-Brace keeps locked: everything in the plan, and anywhere it has given access before. */
  function managed(planned, given){
    var out = {};
    Object.keys((planned && planned.want) || {}).forEach(function(p){ out[p] = true; });
    Object.keys(given || {}).forEach(function(p){ out[p] = true; });
    return out;
  }
  /* Edit rights the Documents sync gave (ph_docgrants {path: [emails]}) on folders that are now locked move to the lock's
     record as 'write' - one record per folder, so two syncs never give and take on the same folder. Pure. */
  function migrate(docgrants, isManaged){
    var moved = {}, keep = {};
    Object.keys(docgrants || {}).forEach(function(p){
      var list = Array.isArray(docgrants[p]) ? docgrants[p] : [];
      if(isManaged[p]){ if(list.length){ moved[p] = {}; list.forEach(function(em){ moved[p][lc(em)] = 'write'; }); } }
      else keep[p] = list.slice();
    });
    return { moved: moved, keep: keep };
  }
  /* An item that was moved or renamed since it was locked: its record follows it to the new path. Pure.
       given {path: {email: role}}, was {id: oldPath}, now {id: newPath} -> the record with the entries moved. */
  function follow(given, was, now){
    var next = JSON.parse(JSON.stringify(given || {}));
    Object.keys(now || {}).forEach(function(id){
      var a = (was || {})[id], b = now[id];
      if(!a || !b || a === b || !next[a]) return;
      next[b] = Object.assign({}, next[a], next[b] || {});
      delete next[a];
    });
    return next;
  }

  global.PH_SECLOCK = { RANK: RANK, BUILT_IN: BUILT_IN, person: person, level: level, targets: targets, seen: seen,
    passes: passes, placeOf: placeOf, foldersPrivate: function(sec, people, ctx){ return foldersPrivate(sec, (people || []).map(function(p){ return person(p, ctx); }), ctx); },
    plan: plan, losers: losers, managed: managed, migrate: migrate, follow: follow };
})(typeof window !== 'undefined' ? window : this);
