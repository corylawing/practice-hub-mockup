# Monthly Report: one Summary page - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (Cory: "Build it and deploy" - native, this session).

**Goal:** Overview + Results become one "Summary" tab: four blocks of practice totals, each office and the month-by-month detail under arrows; A/R ratio gone.
**Architecture:** All in `v1/monthly.html` (the page's existing IIFE); `v1/monthly.js` loses the A/R-ratio conversation lines. The Results renderer (`yearHTML`) becomes the Summary; the Overview's useful top/bottom pieces move into it as helpers.
**Tech Stack:** plain JS/HTML, node tests (`test/monthly.test.js`, `./test/all.sh`).
**Spec:** `docs/superpowers/specs/2026-12-09-monthly-summary-design.md`

## Global Constraints
- No change to how any number is calculated; no data written. Offices / Medicaid offices / targets read from Admin + Settings.
- Words: "Summary", "Each office", "Month by month". Sandbox first; production only after all tests + desktop/phone screenshots.

## Review Focus
- A quarter or year: office rows add flows, take each office's latest balance in the window, average OECD -> test `offWin`.
- One office picked (or a manager with one office): no "Each office" arrow.
- A month still going (open month): banner shown, no "reports in" line; office table still works.
- An office with no numbers that period: its row shows dashes, never NaN, and it isn't counted in the totals row.
- Old links `monthly.html#overview` / `#results` / a saved tab 'overview' land on Summary.

### Task 1: A/R ratio out of everything a person sees
Files: `v1/monthly.html` (One office glance rows, Results tile + months column, summaryText, Settings TGT list, goalTxt stays), `v1/monthly.js` (insights: drop the two `k:'ratio'` lines), `test/monthly.test.js`.
- [ ] Test: `M.insights` for a month far outside the old ratio range returns no item with `k==='ratio'`; the page source has no `'A/R ratio'` label and no `{k:'ratio'` in the Settings target list. Run -> FAIL.
- [ ] Remove; keep `M.calc().ratio`, `DEF_GOALS.ratio` (stored settings stay readable). Run -> PASS. Commit.

### Task 2: Summary tab replaces Overview + Results
Files: `v1/monthly.html` (tabsFor, boot hash, MONTHLY.tab, lyExams re-render, yearHTML, new helpers `topHTML(offs,y,m)`, `talkHTML(offs,y,m)`, `offWin(o,y,A,B)`, `offTable(cols, offs, ...)`, tour), `test/monthly.test.js`.
- Interfaces: `offWin(o, y, A, B) -> {gp,gc,adj,np,disc,starts,rip,npe,dbc,dbp,cmfa,appts,mds,mda,mdd,mdb,mdp,mdc (sums), ar_tot,ar_pd,ar_91,act,delpct (latest in window), oecd (average), colpct, adjpct, cmfpct} | null`.
- [ ] Tests (source + a vm-run of `offWin` copied out of the page): tabs are Summary/One office(My report)/Settings, `#overview` and `#results` open Summary; each block has `<details class="yoff">` "Each office" (only when all offices) and `<details class="ymonths">` "Month by month"; headline + "On a roll" gone from the page; "Worth a conversation" after the blocks; offWin sums/latest/average as in Review Focus. Run -> FAIL.
- [ ] Implement; Summary opens on All offices + Month for whoever sees many offices. Run -> PASS. Commit.

### Task 3: Check and ship
- [ ] `./test/all.sh` all green; stamp hc356 -> hc357; screenshots desktop + phone (Month, Quarter, one office, arrows open); CLAUDE.md note; commit + push (sandbox); deploy (prodpatch62) with the usual checks; read back live.
