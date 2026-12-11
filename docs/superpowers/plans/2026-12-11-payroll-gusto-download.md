# Payroll: Download for Gusto - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Download for Gusto" button on the payroll manager's combined sheet that makes one Gusto "Import payroll data" CSV per company.

**Architecture:** Pure rules in `v1/payrules.js` (column list, one row from a person's sums, the file text, the name match to the staff list) so Node tests run them; `v1/payroll.html` gathers the sent sheets per section (`sections()` / `combEntries` / `entryCalc`, as the Excel download does) and shows a dialog with one download per company. The worker code = the staff list's Employee ID (Admin -> People can edit it; `user.js rosterView` carries Admin's value as `empAdmin`, a new field so no existing key changes).

**Tech Stack:** plain JS, Node tests (`test/*.test.js`, `test/all.sh`).

**Spec:** `docs/superpowers/specs/2026-12-11-payroll-gusto-download-design.md`

## Global Constraints
- Header exactly: `last_name,first_name,title,worker_code,regular_hours,overtime_hours,double_overtime_hours,missed_break_hours,holiday_hours,vacation_hours,sick_hours,bonus,commission,paycheck_tips,cash_tips,correction_payment,reimbursement,personal_note`
- Lines end CRLF, no BOM, a final CRLF (as Gusto's own file).
- Hours columns `0` when nothing; bonus/commission/tips/correction empty when nothing; reimbursement `0` when nothing; personal_note and title empty.
- regular_hours = Regular + ER hours; overtime_hours = OT wk1 + wk2; holiday_hours = holiday hours; vacation_hours = PTO; sick_hours = Sick; bonus = Total; reimbursement = Reimburse. Doctors left out.
- Made-up names only in tests and the sandbox; no real names, codes or companies in code.
- Excel download unchanged.

## Review Focus
- A person on two offices' sheets in one company (Cruces entered together): one row, hours added (combEntries does it).
- Someone with no Employee ID: left out of the file and named on screen, never a row with an empty worker_code.
- A name on the staff list twice (two people "Maria Lopez"): no code guessed.
- An office not sent yet: its people aren't in the file, the dialog says so.
- A CSV cell with a comma or quote in a name: quoted, never a broken row.

### Task 1: Gusto rules in payrules.js + Admin's Employee ID in rosterView

**Files:** Modify `v1/payrules.js`, `v1/user.js` (rosterView), Create `test/paygusto.test.js`, Modify `test/all.sh`

**Interfaces (produces):**
- `PAYRULES.GUSTO_COLS` (the header list)
- `PAYRULES.gustoRow(p, c, code) -> Array` (p: {first,last}; c: calc() result with reg, ers, ot1, ot2, holH, pto, sick, total, reimb)
- `PAYRULES.gustoCsv(rows) -> string` (header + rows, CRLF, quoted where needed)
- `PAYRULES.gustoCode(p, roster) -> {code, row} | {why:'none'|'two'|'noid'}` (staff list row by email, else by name: list name, `_was`, nickname; one match only; code = `empAdmin` if set, else `empId`)
- `PAYRULES.gustoName(cos, payDay) -> 'slug-timesheet-YYYY-MM-DD.csv'`

- [ ] Write tests: mapping (ER hours into regular; bonus = total; empty bonus when 0; reimbursement 0), header + CRLF + no BOM, quoting a name with a comma, code by email, by name, by nickname / `_was`, two matches -> 'two', no ID -> 'noid', Admin's ID wins; rosterView sets `empAdmin` and leaves `empId` alone.
- [ ] Run: `node test/paygusto.test.js` -> fails (functions missing)
- [ ] Implement in payrules.js; rosterView: `if(typeof o.emp==='string') v.empAdmin=o.emp.trim();`
- [ ] Run tests -> pass; add `paygusto` to test/all.sh

### Task 2: The button and the dialog in payroll.html

**Files:** Modify `v1/payroll.html`; tests in `test/paygusto.test.js` run the page's own `gustoFiles(n)` (sliced from the page like paytogether does).

**Interfaces (consumes):** Task 1 functions; `sections()`, `combEntries(n, ks)`, `entryCalc(n, pr, en)`, `get(n,k).status`, `P(n).pay`, `OFF[k].co`.
**Produces:** `gustoFiles(n) -> [{ks, cos, name, rows:[{p,code}], csv, missing:[{p, why}], notSent:[k]}]`, `gustoDlg()`, act `gusto` / `gustodl`.

- [ ] Tests: two offices entered together -> one file with one row for a two-office person; a not-sent office -> notSent, its people absent; missing people listed with why; the Excel `csv(n)` code unchanged (source check).
- [ ] Implement: button "⬇ Download for Gusto" beside "⬇ Download for Excel"; dialog (openDlg/top/dm-body/dm-foot) - per company: name, "N people", Download; "Not sent yet"; "Left out - no Employee ID: ..." + "Add it in Admin -> People -> Employee ID (the code from Gusto)"; "Same name twice on the staff list: ..." ; a line saying how to upload in Gusto (Run payroll -> Import payroll data). Mock-up (sandbox): made-up codes for made-up people except one per office, so the "left out" list shows.
- [ ] Run all tests; check on screen desktop + phone; stamp; CLAUDE.md note; commit; push to the sandbox.
