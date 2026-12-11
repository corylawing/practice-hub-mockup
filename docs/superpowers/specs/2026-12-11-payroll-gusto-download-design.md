# Payroll: Download for Gusto (short design)

**Ask (Cory, 11/12/2026):** "We need to give Heather the ability to download the Payroll in format for Gusto so she can
automatically upload" - "Excel download like we have and also Gusto Format Download". The practice's payroll software
is Gusto; today Heather types every sheet into it by hand.

**Gusto's format** = the file Gusto gives for "Import payroll data" (one company, one row per employee):
`last_name, first_name, title, worker_code, regular_hours, overtime_hours, double_overtime_hours, missed_break_hours,
holiday_hours, vacation_hours, sick_hours, bonus, commission, paycheck_tips, cash_tips, correction_payment,
reimbursement, personal_note`. `worker_code` is Gusto's own id for the person; Gusto finds people by it. Gusto's help
says its own template is the safest layout to upload.

## Decisions
- **Excel download unchanged.** A second button "Download for Gusto" beside it (Combined sheet).
- **One file per Gusto company** = one section of the combined sheet (`sections()`), so offices Heather enters
  together (the two Cruces) come out as one file. Only sent sheets, like the Excel download.
- **Columns** (Heather 11/12 answered the two open ones):
  - regular_hours = Regular hours + ER hours ("ER hours equal 1 per patient seen and are regular hours")
  - overtime_hours = OT week 1 + OT week 2
  - holiday_hours = holiday hours (only someone paid holiday in hours); vacation_hours = PTO; sick_hours = Sick hrs
  - bonus = the row's Total (PP bonus, Goal, TC/OM, holiday $, on call, Phone/DIBS/POG, Extra, special bonus, extra
    $ columns, Add to payroll) - Gusto has one bonus column; the sum equals the Excel download's Total
  - reimbursement = the row's Reimburse (mileage + reimbursements)
  - personal_note empty (Gusto prints it on the pay stub; our notes are for the payroll manager)
  - title = the title in Gusto's file; double overtime, missed break, commission, tips, correction = 0 / empty as in
    Gusto's own file
  - doctors paid by the day: left out ("leave doctors out")
- **Worker codes = the staff list's Employee ID** (Cory 11/12: "are you sure we don't have employee id somewhere?").
  Checked read-only on Cory's Mac: the staff list's employee IDs ARE Gusto's worker codes (same 6-character codes;
  7 of the 10 people in Gusto's Clovis file have theirs on the list - the other 3 aren't on the list's IDs: newer
  people). Admin -> People already shows "Employee ID (admin can edit)" and Add a person asks for it. A payroll person
  is linked to the staff list by email, else by name (Admin's name, the list's own name, nickname; a name that fits
  two people is never guessed). Nothing new is stored. The download is named "<company> timesheet <pay date>.csv".
- **Shown before downloading:** per company: ready (N people) and anyone on the sheet with no Employee ID (left out
  of that company's file until it's added in Admin -> People -> Employee ID, as it is in Gusto).
- **Scalable:** companies come from the offices list and "Entered together"; no names, codes or companies in code.
  A new office or company works the same way.

## Not in this
- Uploading to Gusto for her (needs Gusto's API + their approval) - later, if wanted.
- Contractors / doctors' day pay.

## Tests
Made-up people only (the real file has staff names - never committed). The page's own functions: column mapping
(ER hours into regular, Total = bonus, Reimburse), two offices entered together = one file, unmatched people listed,
a name that fits two people is never guessed, Admin's Employee ID wins, the CSV text (header exactly Gusto's, quoting), the Excel download
untouched.
