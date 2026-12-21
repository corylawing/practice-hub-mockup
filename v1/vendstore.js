/* VENDORS & BILLS STORAGE - two locked folders on the live site, ONE FOLDER PER OFFICE in each.

   21/12/2026. Heather: "each location to have a page where they put in their logins and passwords for vendors as well
   as the companies they use. This makes things easier if we were to lose an employee or OM." Logins and passwords
   are the most sensitive thing in Home-Brace after patient details, so - like the TC Tracker and Payroll - they live
   as files in folders of the Home-Brace site's Documents library, beside Home-Brace Documents and never inside it,
   and NEVER in the shared list (HomeBraceData) that everyone in Home-Brace can read:
       Documents / Home-Brace Vendors /             admins (Vendors "Everything")
           Carlsbad /  companies.json               that office's "See" (read) and "Fill in" (write) people
       Documents / Home-Brace Vendor Logins /       admins
           Carlsbad /  logins.json, opened_2026.json   that office's "Fill in" people ONLY - "See" never gets the logins
   companies.json = {v, cos: [company], paid: {'YYYY-MM': {companyId: {amt, at, by}}}, notHere: [category key]}
   logins.json    = {v, l: {companyId: [login]}}
   opened_YYYY.json = {v, e: [{at, by, em, act: 'show'|'copy', co, lg}]}   - one file a year, so it never grows forever
   Admin makes both folders, locks them (Home-Brace Members and Visitors taken off - docs.js vendLock) and gives each
   person their offices' folders from Teams & Access (admin.html runVendSync). This page never makes a folder.

   The same rules as Payroll (paystore.js), because this is passwords:
     - Nothing is ever deleted. A file is read, changed and written back; SharePoint keeps earlier versions.
     - A file that cannot be read is never written over.
     - Two saves at once: SharePoint refuses the second (If-Match), it reads again and re-applies its change.
     - Busy (429/503/504) or a dropped connection: a few more tries - safe, for the same reason.
     - Nothing is cached in the browser, and a read or save that fails says so.
   Live only: the sandbox page keeps its made-up data in the browser and never calls this. */
(function(global){
  'use strict';
  var GRAPH = 'https://graph.microsoft.com/v1.0';
  var HOST = 'omegaorthodontics.sharepoint.com', SITE_PATH = '/sites/Home-Brace';
  var COS = 'Home-Brace Vendors', LOGINS = 'Home-Brace Vendor Logins';
  var RETRY_WAITS = [800, 2500, 6000];

  function fail(status, msg){ var e = new Error(msg); e.status = status; return e; }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function isBlob(b){ return typeof Blob !== 'undefined' && b instanceof Blob; }
  var enc = function(p){ return String(p).split('/').map(encodeURIComponent).join('/'); };

  function send(method, path, body, headers){
    return global.PH_AUTH.token().then(function(t){
      var h = { Authorization: 'Bearer ' + t };
      if(body !== undefined && !isBlob(body)) h['Content-Type'] = 'application/json';
      Object.keys(headers || {}).forEach(function(k){ h[k] = headers[k]; });
      return global.fetch(path.indexOf('https://') === 0 ? path : GRAPH + path, { method: method, headers: h,
        body: body === undefined ? undefined : (isBlob(body) ? body : JSON.stringify(body)) });
    }).then(function(res){
      if(res.status === 204) return {};
      return res.json().catch(function(){ return {}; }).then(function(j){
        if(!res.ok) throw fail(res.status, 'SharePoint ' + res.status + ': ' + ((j.error && j.error.message) || res.statusText || ''));
        return j;
      });
    });
  }
  function withRetry(run){
    var i = 0;
    function attempt(){
      return run().catch(function(e){
        var busy = !e.status || e.status === 429 || e.status === 503 || e.status === 504;
        if(!busy || i >= RETRY_WAITS.length) throw e;
        return sleep(RETRY_WAITS[i++]).then(attempt);
      });
    }
    return attempt();
  }
  var driveP = null;
  function drive(){
    if(driveP) return driveP;
    driveP = withRetry(function(){ return send('GET', '/sites/' + HOST + ':' + SITE_PATH + '?$select=id'); })
      .then(function(site){ return withRetry(function(){ return send('GET', '/sites/' + site.id + '/drive?$select=id'); }); })
      .then(function(d){ return d.id; })
      .catch(function(e){ driveP = null; throw e; });
    return driveP;
  }
  function readFile(item){
    var url = item && item['@microsoft.graph.downloadUrl'];
    if(!url) return Promise.reject(fail(0, 'SharePoint gave no download address for ' + (item && item.name) + '.'));
    return withRetry(function(){
      return global.fetch(url).then(function(res){
        if(!res.ok) throw fail(res.status, 'SharePoint ' + res.status + ' reading ' + item.name);
        return res.text();
      });
    }).then(function(txt){ return txt ? JSON.parse(txt) : null; });
  }
  function body(value){
    var txt = JSON.stringify(value);
    return (typeof Blob !== 'undefined') ? new Blob([txt], { type: 'application/json' }) : txt;
  }

  /* One of the two folder trees. `what` names it in messages ("Vendors" / "the logins"). */
  function tree(ROOT, what){
    var NO_ACCESS = function(sub){ return 'Your account can’t open ' + what + ' for ' + sub + '. Home-Brace gives it from Admin → ' +
      'Teams & Access (the Vendors column), once an admin has opened Admin - ask your administrator.'; };
    var NOT_SET_UP = function(sub){ return what.charAt(0).toUpperCase() + what.slice(1) + ' for ' + sub + ' isn’t set up yet. It’s made ' +
      'and locked when an admin opens Admin - ask one to open it once.'; };
    var subs = {}, ids = {}, listing = {};
    function folder(sub){
      if(subs[sub]) return subs[sub];
      subs[sub] = drive().then(function(d){
        return withRetry(function(){ return send('GET', '/drives/' + d + '/root:/' + enc(ROOT + '/' + sub) + '?$select=id,folder'); })
          .then(function(f){
            if(!f.folder) throw fail(409, 'There is a file called “' + sub + '” where a folder should be.');
            return { drive: d, id: f.id };
          }, function(e){
            if(e.status === 403) throw fail(403, NO_ACCESS(sub));
            if(e.status === 404) throw fail(404, NOT_SET_UP(sub));   // not made yet, or locked away from this person
            throw e;
          });
      }).catch(function(e){ delete subs[sub]; throw e; });
      return subs[sub];
    }
    function files(sub, F){
      if(listing[sub]) return listing[sub];
      var out = [];
      function page(url, n){
        return withRetry(function(){ return send('GET', url); }).then(function(r){
          out = out.concat(((r && r.value) || []).filter(function(i){ return i.file; }));
          var next = r && r['@odata.nextLink'];
          return (next && n < 50) ? page(next, n + 1) : out;
        });
      }
      var p = page('/drives/' + F.drive + '/items/' + F.id + '/children?$top=200', 0).then(function(list){
        ids[sub] = {}; list.forEach(function(i){ ids[sub][i.name] = i.id; });
        return list;
      });
      listing[sub] = p;
      var clear = function(){ if(listing[sub] === p) delete listing[sub]; };
      p.then(clear, clear);
      return p;
    }
    function at(sub){
      sub = String(sub || '').trim();
      if(!sub || /[\/\\]/.test(sub) || sub === '.' || sub === '..') throw fail(0, 'Not an office folder: ' + sub);
      /* One record, or undefined when there isn't one yet. A file that is there but can't be read is an error. */
      function get(key){
        return folder(sub).then(function(F){
          return files(sub, F).then(function(list){
            var it = list.filter(function(f){ return f.name === key + '.json'; })[0];
            if(!it) return undefined;
            var byId = function(){ return withRetry(function(){ return send('GET', '/drives/' + F.drive + '/items/' + it.id); }).then(readFile); };
            return (it['@microsoft.graph.downloadUrl'] ? readFile(it).catch(byId) : byId()).then(function(v){ return v === null ? undefined : v; });
          });
        });
      }
      /* Change one record: read it, hand it to `mutate` (undefined when new), write what it returns (undefined = nothing
         to write). Resolves {value}. Never writes over a file it could not read. */
      function update(key, mutate){
        var tries = 0, name = key + '.json';
        function once(){
          return folder(sub).then(function(F){
            var known = (ids[sub] && ids[sub][name]) ? Promise.resolve(ids[sub][name]) : files(sub, F).then(function(){ return ids[sub][name] || null; });
            return known.then(function(id){
              if(!id){
                var next = mutate(undefined);
                if(next === undefined) return { value: undefined, unchanged: true };
                return withRetry(function(){ return send('PUT', '/drives/' + F.drive + '/items/' + F.id + ':/' + encodeURIComponent(name) + ':/content?@microsoft.graph.conflictBehavior=fail', body(next)); })
                  .then(function(made){ ids[sub] = ids[sub] || {}; ids[sub][name] = made.id; return { value: next }; });
              }
              return withRetry(function(){ return send('GET', '/drives/' + F.drive + '/items/' + id); }).then(function(item){
                return readFile(item).then(function(cur){
                  var next = mutate(cur === null ? undefined : cur);
                  if(next === undefined) return { value: cur, unchanged: true };
                  var h = item.eTag ? { 'If-Match': item.eTag } : {};
                  return withRetry(function(){ return send('PUT', '/drives/' + F.drive + '/items/' + id + '/content', body(next), h); })
                    .then(function(){ return { value: next }; });
                }, function(){
                  throw fail(422, 'The saved file ' + sub + '/' + name + ' could not be read, so it was not written over. Nothing was changed.');
                });
              });
            });
          }).catch(function(e){
            if((e.status === 412 || e.status === 409) && tries++ < 3){ delete ids[sub]; return sleep(300 * tries).then(once); }
            throw e;
          });
        }
        return once();
      }
      return { sub: sub, get: get, update: update };
    }
    return { at: at, ROOT: ROOT, _reset: function(){ subs = {}; ids = {}; listing = {}; } };
  }

  var C = tree(COS, 'Vendors'), L = tree(LOGINS, 'the logins');
  global.VENDSTORE = { cos: C, logins: L, COS: COS, LOGINS: LOGINS,
    _reset: function(){ driveP = null; C._reset(); L._reset(); } };
  if(typeof module !== 'undefined' && module.exports) module.exports = global.VENDSTORE;
})(typeof window !== 'undefined' ? window : globalThis);
