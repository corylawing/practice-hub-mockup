# Dashboard starts from OrthoFi - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Production Dashboard's starts = OrthoFi's Starts report count (contracts signed that month), from November 2026, instead of the production ÷ case-fee estimate.

**Architecture:** A small browser module `v1/startsofi.js` (PH_STARTSOFI) asks OrthoFi through the existing `PH_ORTHOFI.ask` + `plan()` ('stt' list) and counts with the Monthly Report's own rule (`ways().starts`, way `stt.all`). It lays the counts over each office's `sAct` and marks them (`sOfi`); `index.html` calls it after its numbers load and after every repaint from Home-Brace's books. Answers are kept on the device (no SharePoint writes).

**Tech Stack:** plain JS (no build), node tests in `test/`.

**Spec:** `docs/superpowers/specs/2026-12-11-dashboard-starts-orthofi-design.md`

## Global Constraints
- From `PH_ORTHOFI.AUTO.starts.since` ([2026,11]) on; earlier months keep the estimate.
- No Medicaid starts added; goals unchanged.
- Production (live) only asks OrthoFi; the sandbox never calls it (it only marks Nov 2026 on, to show the label).
- Device cache `ph_ofstarts_<YYYY-MM>` = `{at, by:{office:n}}`: this month fresh 30 min, a finished month 12 h.
- Labels: "Counted in OrthoFi" / "Estimated from production" / "<months> counted in OrthoFi · <months> estimated".
- The page waits at most 6 s for OrthoFi before the first paint.

## Review Focus
- OrthoFi down / 403 / timeout -> estimate stays (or a stale device copy), labelled "Estimated", no error painted over the card.
- An office missing from the OrthoFi map (a 9th office) -> its estimate stays; All Offices then reads "mixed".
- A repaint from the Schedule / production fill (`takeHB`) must not put the estimate back over OrthoFi's count.
- A year before 2026-11 or a past year's view (2025) -> nothing asked, no label change beyond "Estimated".
- January 2027: Jan asked as the current month; 2026's Nov/Dec only when 2026 is viewed.

---

### Task 1: PH_STARTSOFI rules + load

**Files:** Create `v1/startsofi.js`; Test `test/startsofi.test.js` (add `startsofi` to `test/all.sh`).

**Interfaces (produces):**
- `monthsFor(year:number, todayYM:'YYYY-MM') -> string[]` months from max(since, year-01) to min(year-12, todayYM).
- `fresh(entry, ym, todayYM, nowMs) -> boolean`.
- `countFor(answer, ids:number[]) -> number|null` = `PH_ORTHOFI.ways({stt:answer}, ids).starts` way `stt.all`.
- `apply(offices, year, counts:{ym:{office:n}}) -> number` sets `o.sAct[i]`, `o.sOfi[i]=true`; returns how many set.
- `markDemo(offices, year, todayYM)` sets `o.sOfi[i]=true` for monthsFor (sandbox).
- `label(flags:boolean[], L:number[]) -> string`.
- `load(year, opts?) -> Promise<{counts, errors}>` (live: map from `ph_orthofi`, cache, 3 months at a time; never throws).

- [ ] Write the tests: months 2026 in Dec -> ['2026-11','2026-12'], 2025 -> [], 2027 in Jan 2027 -> ['2027-01']; fresh 29 min yes / 31 min no this month, 11 h yes / 13 h no finished; countFor sums every type for the office's ids only, null with no answer; apply sets 2 months and leaves Oct; unmapped office untouched; label all / none / mixed "Nov–Dec counted in OrthoFi · Jan–Oct estimated"; load with a stand-in ask: one call per month, cache used when fresh, stale cache used when ask fails, nothing at all = empty counts + error, never a rejection.
- [ ] Run `node test/startsofi.test.js` - FAIL (module missing).
- [ ] Build `v1/startsofi.js` (IIFE on `global`, `module.exports` for node, OrthoFi rules from `global.PH_ORTHOFI`).
- [ ] Run - PASS.

### Task 2: the dashboard uses it

**Files:** Modify `v1/index.html` (script tag after `orthofi.js`; `hydrate` live paths; `takeHB`; `group`; `gauges` footer; sandbox path). Test: source checks in `test/startsofi.test.js`.

- [ ] Tests: script loaded; `takeHB` ends by laying OrthoFi's counts again; hydrate waits on `startsOfi()` raced with 6000 ms; a late answer repaints only after boot; group carries `sOfi` (every office in it); the starts footer shows `PH_STARTSOFI.label`; the sandbox calls `markDemo`, never `load`.
- [ ] FAIL, build, PASS; `./test/all.sh` all green.
- [ ] UX pass: local sandbox desktop + 375 px, the card footer label on an office and All Offices, Month / Year so far.

### Task 3: ship to the sandbox
- [ ] Stamp hc358 -> hc359 across v1; CLAUDE.md §0 note (Heather's words, what, why); commit; `git push`.
