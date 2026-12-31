# Home-Brace — Project Guide (for Claude Code)

> Read this first. It is the full context for **Home-Brace** so any session (including on a phone)
> can pick this up cold. Keep it current — the user asks for that explicitly.
> Last full update: **2026-09-07**.

---

## 0. WHERE WE ARE RIGHT NOW (read before anything else)

**CURRENT STATE (30/12/2026): production = hc397 (commit `9c1215e`, 98 files, prodpatch89). Sandbox = hc398 (waits for Cory's "deploy"). Next stamp hc399, next deploy folder prodpatch90. Open work and how-to: `HANDOFF.md` (private, on Cory's Mac only).
Older notes below each say what was true on their own date.**

**hc398 (SANDBOX 31/12/2026): THE MONTH STILL GOING IS TINTED AND DOTTED IN THE DASHBOARD'S MONTH CHARTS** (Cory, December orange at 106% of goal: "Why is the december month ... showing orange where above it shows they reached the goal?" -> "It should be green tint but dotted (like we have done in other dashboards) to show its not a finished month").
- index.html only. One rule for Production and Starts, computer and phone: barCls / going (the month partial() names) / goingKey. Finished = solid green or red as before. Still going = light tint + dotted edge: green once its goal is reached, amber until then, NEVER red (it was solid amber whatever the goal; Starts on a computer had no "still going" at all). The key says it: "December so far, goal reached". Hover says "so far". The last day counted = solid.
- The amounts are centred over their bars (December's was cut at the right edge on a laptop) with a white edge, so a goal line behind one no longer looks like it crosses it out. Tests: dashyoy 25.

**hc397 LIVE 30/12/2026 (Cory "Deploy"; prodpatch89, commit 9c1215e, verified 98/98 and on the real Payroll -> Settings; an office's own side checked on the sandbox only): HEATHER'S ANSWERS ON PAYROLL.** "It's 768. I did already pay the Clovis to Lubbock commute. We will use whatever the IRS rate is for each time it changes"; "maybe we don't allow for the OMs to add a person to payroll. I will add them in the admin section with their employee ID and if I forget it will make them ask me."
- LUBBOCK-CRUCES LCO = 768 miles (payrules.js MILES): every pair has its miles now. The #1 commute she paid herself needs nothing: commuter pay starts with #2.
- THE IRS RATE CHANGES BY ITSELF: payrules.js IRS_MILE (76.5 cents from Jan 1, 2027 - IR-2026-155, Notice 2027-2; checked on irs.gov 30/12). payroll.html irsCh turns each into a change that starts with the first pay period beginning on or after its day (#3 of 2027, Jan 10; #2 keeps 76, never above the IRS rate for a December mile). Settings shows it under Mileage and in Rate changes ("the IRS rate from ..."), nothing to undo. Her own change still works; the one that starts later wins, hers on a tie. WHEN THE IRS ANNOUNCES A NEW ONE: add it to IRS_MILE (it changed mid-year in 2026, so not only in December). If nobody did, her board asks from the new year on (mileAsk) until a rate starts that year.
- ONLY WHOEVER MANAGES PAYROLL ADDS SOMEONE (canAdd): an office reads "Someone missing? Ask the payroll manager to add them."; the handler refuses it too (a page left open). Someone an office adds has no employee ID, so they never reach Gusto. Doctors paid by the day are still added by their office (not in Gusto). Tests: paymiles 25, payrates 27, newhires 45.

**hc396 LIVE 30/12/2026 (Cory "Deploy"; prodpatch88, commit e6936a3, verified 98/98, previewed on the real Admin -> Holidays, and that day's New Year look still showing on the real Home): MARDI GRAS** (Jessica via Cory: "a Mardi Gras dress up ... the icon not having a hat but having a mask"; Cory: "Also the banner and house inside the app too like the rest of the dress ups").
- v1/holidays.js only: a 14th holiday `mardi`, 47 days before Easter (always a Tuesday; Feb 9, 2027), usual days Wednesday before to Mardi Gras, greeting "Happy Mardi Gras", purple/green/gold. ONE mask drawing (MASKART, on the logo's own 512 x 512) worn by the logo (class `mk`, laid exactly over the logo, above the wire so the brackets are the smile), the house and the garland (with beads and doubloons). House: street lamp with beads, king cake.
- WHEN TWO OVERLAP changed (`over`): the holiday whose own day comes first shows, and a one-day holiday shows over a week or month (`long`); else the one that started last, as before. Why: in 2027 Valentine's starts dressing up on Mardi Gras day itself. Nothing else moved (tested day by day for 20 years).
- Never put the pop-in (a-pop) on something that must be there: a page opened in the background pauses it at its first, invisible frame. Tests: test/holidays.test.js (68).

**hc395 LIVE 30/12/2026 (Cory "deploy"; prodpatch87, commit b36dd17, verified 98/98 and on the real Documents page: results, no match, Show in folder): A SEARCH BOX ON DOCUMENTS** (Cory: "documents should definatley have a search so users can search for what they have access to").
- One search, not two: the page calls the top bar's `PH.searchDocs(q, true)` (names and inside the files, same access rules: section level, own office/brand, "Only certain people", Sensitive Material's own list). `true` = every match: up to 5 pages of 200 from SharePoint, 100 shown, name matches first, "mentioned inside the file" said. The top bar keeps its first 12.
- SharePoint's next page comes as a whole address; `PH_AUTH.graph` wants what follows `/v1.0` (measured live, read-only). Access, links or folders changed on the page -> `PH.docsChanged()`, the next search reads the rules again.
- Results stand in for the folders while something is typed. "Show in folder" opens the section and folders down to the file and marks it (`SHOWN`). The sandbox searches its sample files by the "Viewing as" person. Tests: `test/docsearch.test.js` (45).

**hc394 LIVE 30/12/2026 (Cory "put in production once finished"; prodpatch86, commit 736a319, verified 98/98 and on the real Payroll page): ADMIN -> PEOPLE AND PAYROLL ARE LINKED** (Heather: "when I remove someone from Home brace they do not automatically get removed from payroll ... if I update someone's name on the admin side, it does not update on the payroll side"; "I can't change last names on the payroll side of things at all").
NAMES: the link was built 01/12 but someone whose Payroll name holds a nickname ("Ana (Annie)") and who has no email was never matched; now payrules.js teamRow (email, else name with or without the nickname, the old one included; two could be them = nobody) + shownName. Payroll's own list is still never rewritten.
REMOVED IN ADMIN = OFF PAYROLL, worked out each time, never saved in Payroll: Admin keeps the day (ph_roster_extra.left {personKey: date}; user.js cleanExtra, leftView). payroll.html LEFT + isOff(p,n): they stay on the pay period they were removed in (last hours) with a "Left <day>" mark, off from the next; anything typed keeps its row; past sheets never change; Restore in Admin = back. Settings: "Take off now" / "Keep on payroll" (stay, in their office file). Removed before the day was kept = off at once unless something is typed. Gusto's file still finds a leaver's worker code.
EDIT NAME in Payroll -> Settings -> People: only for someone who isn't in Admin (NOTIN); the old name is kept in their entry (names). Doctors paid by the day are NOT linked (added and taken off in Payroll). Test: paylink (34).
**hc393 LIVE 30/12/2026 (went out with hc394): COMMUTER PAY WORKED OUT BY ITSELF** (Heather's "Commuter Mileage Pay" file: "This is what I use per trip to a location"; Cory: "remember scalable, so she should have the ability to change this in the future").
Round-trip miles between the two offices x the mileage rate (RATES.mile, the same rate as every other mile) -> the REIMBURSE column, never Total, and Gusto's reimbursement. Why Reimburse: her Business Travel & Mileage Reimbursement Policy ("The travel pay will now be a tax-free reimbursement ... the standard rate off the chart"; offices within 15 miles get none) and her own #20 sheet.
payrules.js: MILES (the starting chart, 27 pairs, checked cell by cell against her file), cleanMiles / milesOn (changes, each from a pay period), commutePay(row) -> {amt, why}. payroll.html: comPay / comSay, withAdds puts it in x.cpay (worked out each time, NEVER saved), calc adds it to reimb; the offices' own sheet is unchanged (they type trips + where).
SETTINGS -> COMMUTER PAY: her chart (pay in bold, miles under it); press a box = that office's miles to every other office + "Starting with pay period" (only one no office is entered for), Undo, history. Shared list 'ph_pay_miles'. A new office is in the chart by itself with "Set miles". A pair with no miles pays nothing and says so (red under Reimburse, "Set miles" in Worth a second look) - never a guess.
STARTS WITH #2 OF 2027 (MILES_FROM 2026-12-27): #1 and before were entered already and keep what they were. DEPLOY BEFORE JAN 12 (#2 is entered then) or move MILES_FROM on. Lubbock-Cruces LCO was empty until hc397 (768).
MILEAGE RATE TO A TENTH OF A CENT: 0.765 was saved as 0.77 (cleanRates and the Save box rounded to cents). The IRS rate is 76.5 cents from January 1, 2027 (IR-2026-155): since hc397 it changes by itself. test/all.sh now runs EVERY test file (wide and paycommutes were missing from the deploy's own list). Tests: paycommutes 34, paymiles 25, payrates 19.
**hc392 LIVE 30/12/2026 (Cory "Deploy"; prodpatch85, commit 42721c2, verified 98/98 and on the real Numbers page): THE TILE AROUND THE FUNNEL LAID OUT AGAIN** (Cory: "You need to provide a bit better UI for the funnel tile (the funnel is fine), but it seems put together quick and not well thought out"). Same numbers, same two funnels, same rules.
tc.html: two matching panels (title, source pill, funnel, one line under it); each rate sits on its own step's line (leads side only, as agreed with Selene); By office = one framed list whose column titles carry the colours (no separate key on a computer), a Leads / All new patients switch, no grey tracks; an open office = its months beside "Where the leads are now" (one bar + four lines).
The loose notes went where they belong: "can still go up" under the leads funnel, "starts still from OrthoFi" inside How each number is counted; anything wrong or new stays out in the open (.fnalert). Sizes follow the PANEL's width (@container), not the screen's. Tests: funnel 75.
**hc391 LIVE 30/12/2026 (Cory "Deploy"; prodpatch84, commit 6a26bdc, verified 98/98 and on six real pages): BREATHING ROOM ON THE WIDE PAGES** (Cory on hc390's Home: "should there be a bit more breathing room.. I don't know what best UX calls for" -> "It probably isn't just home its proably all that you changed").
THE RULE FOR ANY NEW SCREEN: tables, charts and number tiles use the full width; a LIST TO READ never does (its button must stay near its words): two in a row, or capped. ONE HOME for the side margin, the room in a card and the gap between cards: user.js --side / --pad / --gap (from 1200px they grow to 44 / 24 / 22; below that 20 / 18 / 16 as before). Pages read them, never set them.
Home: updates take two thirds with "Coming up" as a small card beside them (half and half with tasks; a day someone is celebrated keeps the big banner); all of it is CSS on .hcols, phone order unchanged. TC Tracker: Call list two people a row; Today's outcomes in one column near the names, and a Medicaid patient's name is no longer squeezed by its 12 buttons (an old bug).
Tasks: a list is never wider than half. Documents: rows in an open folder stop at 960. Expenses: the office's list stops at 1160. Team: wider cards, emails on one line. Enter Production: boxes 480 at most. Payroll settings tiles fill the row. Tests: wide 54.
**hc390 LIVE 30/12/2026 (Cory "Deploy"; prodpatch83, commit 0310c25, verified 98/98 and on the real Numbers page): WIDER ON A COMPUTER + A REAL FUNNEL, FIRST ON NUMBERS** (Cory: "Make funnel on numbers TC Tracker more a funnel and have that dashboard tile one be at the top ... on every app on desktop we are missing real estate. The screens on desktop can be wider").
FUNNEL: tc.html fnShape draws joined, tapering bands: each starts as wide as its share (--a, from PH_FUNNEL.shape) and ends where the next one starts (--b); the step's name is beside it, the number on it, never thinner than its number. Same numbers, same colours, still two funnels. funnelCard() is now the FIRST tile, above "Are we on target?".
WIDTH: every page of the app has the same --maxw, 1760px (they were 880 to 1480). A NEW PAGE USES 1760 TOO (test/wide.test.js fails if not). Reading pages without the menu (guide, history, restore, connect) stay narrow. From 1400px: Home puts tasks beside updates (only when there are tasks), Documents and Vendors two in a row
(an open folder takes the whole row), Tasks two lists side by side, Monthly's write-off chart sits beside its tiles. From 1500px: the six targets in one row (3 + 3 below that), Payroll's "Worth a second look" in two columns. Big charts are DRAWN wider (monthly WIDE(), tc yearChart), not blown up. Your day's boxes fill the row (--n). Phones: only the funnel changes. Tests: wide 30.
**hc389 LIVE 30/12/2026 (Cory "Deploy"; prodpatch82, commit e013622, verified 98/98 and on the real Payroll page): COMMUTES SHOW ON THE MAIN PAYROLL SHEET** (Heather: "when someone commutes, it does not translate over to the main payroll sheet ... there is nothing to indicate that on the main sheet").
The office's Commutes + To were saved since the first mock-up but read nowhere on Heather's side (only the rare "exception commuter $" was). Now: "🚙 1 commute · Hobbs" beside the name on the combined sheet, a Commutes group in "Worth a
second look" ("1 round trip to Hobbs", tag "Not in Total"), "[Commuted: ...]" in the Excel download's Notes, and in the look-up by person. Pay periods already entered show it too (it was always saved). PR.commutes(row) has the words.
NO AMOUNT: nothing says how commuter pay is worked out (her form: "based on the federal guidelines at the time of your commute"), so no Total, no Gusto change, and the page says the pay isn't added. OPEN for Heather: how much per round trip
(miles between offices x the IRS rate?) and which column (Extra = in Total, or Reimburse = not in Total). When she answers, build it. Tests: paycommutes 20.
**hc388 (LIVE 30/12/2026 with hc389): NO MORE BLANK CHATS** (Cory: "I got a chat from this person but its blank. It was never there before"). Picking a name in New chat makes the chat at Microsoft at once, so the other person saw an
empty, unread chat though nobody had written. chatgraph.js isBlank: a 1:1 whose newest thing is still Microsoft's "members added" note from the moment it was made (within 60 s). Those stay out of the list, out of unread and out of
the red number (user.js chatUnreadCheck) until someone writes. A message, a call, or no preview is never blank, so a real chat can't be hidden; one you started yourself or have open stays. An empty chat says "No messages yet."
Microsoft sends messageType 'unknownFutureValue' (not 'systemEventMessage') for its own notes: read eventDetail. Nothing is deleted at Microsoft. Tests: chat 147, chatbadge 7. Read-only try on real chats: 1 of 5 left out, the blank one.
**hc387 LIVE 29/12/2026 (Cory "deploy"; prodpatch81, commit d92d3b4, verified 98/98; NEXT STAMP >= hc388, next deploy folder prodpatch82; Expenses stays hidden and closed on live): FUNNEL -> TAP AN OFFICE -> "WHERE DECEMBER'S LEADS ARE NOW"** (Selene, about an office's low bookings: "can you tell me how you figure that out? or can we add that to Home-Brace?").
/api/leads now also sends each list's steps [{s,n,k}] (counts only, existing patients out, k = booked | open | later | out); PH_FUNNEL.where groups them and shows NOTHING if they don't add up to the leads and to "booked". Tests: leads 34, funnel 69.
A deploy of this must leave Expenses hidden on live (hc385/386 already do: show + guard). OPEN: does "Virtual Consult" count as booked? (today no).
**hc386 (SANDBOX ONLY, 29/12/2026): EXPENSES GO BY OFFICE, NEVER BY BRAND** (Cory: "I meant brand like FFO or whatever.. It should be by office"). Buttons, rows and columns use the office's own name from Admin -> Locations
("Cruces LCO", not "LCO"); one row per office; "By office" = all offices side by side (PH_EXP.allOffices) or one alone. Offices on one Xero company still share one LIST until a line has its office. Same rule for anything new.
**hc385 (SANDBOX ONLY, 29/12/2026): CONFIRM EXPENSES, a MOCK-UP for Jessica** (v1/expenses.html, rules in v1/expenses.js, test/expenses.test.js; NAV 'exp', show env()!=='live', the live guard shuts the page).
The CPA codes every transaction in Xero and isn't always right. Each office goes over its own list: "Right", or (Cory's words) FLAG it -> CHOOSE the right category -> EXPLAIN what it's for (all three needed; "I don't recognize this one"
also needs a word). Offices that share one company also say which office it was for (one tap = right + office; "Both" = split evenly). What repeats (same company + category, within 10%) is confirmed in one tap. COO: who's done, one list
of changes for the CPA (CSV), expenses by office, settings as questions (which categories offices see - payroll, taxes, benefits, doctor pay, loans, draws start on No; which offices share a company). Expenses only, no revenue.
Made-up data for any office in Admin -> Locations, this browser only (ph_exp_demo). REAL VERSION waits for: a real General Ledger file (its layout), Jessica's list of hidden categories. The screens are the same whether the numbers come
from the monthly file or a Xero connection (the CPA said ok 29/12; ON HOLD until Cory comes back to it; uncoded bank lines don't come through it, coded ones do). In a page, don't name a table class "two" (a shared grid style). LIVE stays hc384.

**hc384 LIVE 29/12/2026 (Cory "deploy"; prodpatch80, commit 71c4109, verified 96/96): Selene's NEW PATIENT FUNNEL on TC Tracker -> Numbers with the REAL PRACTICE BEACON LEADS (notes after hc376; hc382 = two funnels side by
side). Both keys are in Azure (Cory typed them); checked on the live page: November leads and existing patients equal the agreed numbers for all 7 lists, no unknown steps, ~1 s. SANDBOX = PRODUCTION. NEXT STAMP >= hc385, next deploy folder prodpatch81.** Practice Beacon accounts by Selene's names: Farnsworth = the six offices (PRACTICE_BEACON_KEY), Sunflower = Mansfield (PRACTICE_BEACON_KEY_MANSFIELD).
**Funnel rule settled (Selene, 29/12)**: existing patients are NOT leads (they called the Google number instead of the direct line, so they land in Practice Beacon). Leads = cards CREATED that month minus "Existing Patient" - hc384 already does this. To compare an office by hand, filter Practice Beacon by CREATED, never updated.

**hc384 (28/12; LIVE 29/12)**: THE REAL PRACTICE BEACON CONNECTION. api-push/leads = POST /api/leads {idt, ym} -> counts per office list (cards, existing, booked, won), never a
person; all or nothing (a key or page that fails = an error, never a low number); kept 10 min. Keys = Azure site settings PRACTICE_BEACON_KEY (lists carry the office in their name) and
PRACTICE_BEACON_KEY_<OFFICE> for an account that is one office (PRACTICE_BEACON_KEY_MANSFIELD). funnel.js askLeads/leadsOf: leads = cards - "Existing Patient"; "Las Cruces" list = Cruces FFO (LIST_IS); a list or step
Home-Brace doesn't know is said to managers. No keys yet -> "Coming from Practice Beacon" as before. SELENE 28/12: Pending = came for the exam, didn't start (stays in booked); everyone who starts should be moved to
Started Treatment; LCO isn't in Practice Beacon yet. Her counts = ALL cards created in the month INCLUDING existing patients (matched exactly, one office filtered by updated instead of created). OPEN: do existing
patients count as leads? (her 21/12 rule says no; the table shows them beside the leads). Real counts only in HANDOFF.md. Tests: leads 31, funnel 65.
**hc383 LIVE 27/12 (Cory "deploy"; prodpatch79, commit 71c7688 on local branch live-hc383, verified 95/95; next deploy folder prodpatch80)**: "Observation" is a CONSULT TYPE in the TC Tracker (Selene asked; TC.DEFAULT_LISTS.types, before "Other"). Only a label: no
number reads the type (the OUTCOME Observation is what stays out of conversion). Production has NO saved ph_tclists (read 27/12), so the built-in list is what staff see and a deploy
reaches every office. Production build WITHOUT the funnel = local branch live-hc383 (71c7688, off live-hc381). Tests: tc 229.
Open, no answer from Cory (don't build without his yes): count every Practice Beacon lead + say in the rates' ⓘ that leads include
Medicaid callers; leave Medicaid out of the TC Tracker side of Logged vs OrthoFi / the Monthly review's comparison ("DECIDED 21/12"
in the funnel note). GAP: review.js WORK has no December lines.**
**(OLD - the state on 22/12/2026, see the top of this section for today's): production = hc381 / prodpatch78, commit `14f7ce3` (local branch live-hc381, 95 files) = hc376
(`833c7b3`, prodpatch77, 21/12) + usage counts work days. VENDORS & BILLS IS ON FOR
EVERYONE (VEND_LIVE=true, Cory "Switch it on" 21/12; notes after hc372: hc373 mock-up, hc374 real, hc375 fix, hc376 on). Admin set up
and locked the 16 office folders + 2 roots on Cory's visit (checked read-only: none open to the practice, logins = admins + that
office's manager; Mansfield's logins folder has no office manager - check Mansfield's OM in Admin -> People). Heather's short
message was given to Cory to send. NEXT STAMP >= hc381, next deploy folder prodpatch78.** Live 18/12 (Cory "deploy"): hc372 the Gusto file never writes a 0 (note after hc371). Live 18/12 (Cory "push to production"): hc371 write-offs vs 90+ chart on the Monthly Report (note after hc370). Live 16/12 (Cory "deploy" + "Yes it can go live"): hc369 meeting invites no longer go to the group's followers + repeating meetings (note after hc368); hc370 Clovis payroll company = "David Farnsworth Orthodontics, P.C.". Newest work (notes after the hc357 entry below): hc358 TC Tracker
consult slots only on doctor days (Selene); hc359 Production Dashboard starts from OrthoFi (Heather); hc360 Payroll "Download
for Gusto"; hc361 # of A/R accounts from OrthoFi; hc362 # of insurance A/R from OrthoFi - both switched on for all 8 offices.
All live. RIP is SETTLED - don't re-ask (see the hc362 LIVE note).

**BUILD EVERYTHING SCALABLE (Cory 17/11/2026: "Everything we build needs to be scalable to the best that we can do";
"if the office colors ever change, than it would have to change here. If another office is added it would have to add
to the entire workflow").** Never hard-code offices, their colors, years, rates or people - read the one place the
practice manages them (Admin -> Locations = offices + colors; the production book's tabs; Settings = rates). Before
finishing anything, answer "a 9th office? a new color? next year?" - and say it in the reply. See to-do #15.

**USAGE COUNTS WORK DAYS (hc381, LIVE 22/12/2026, prodpatch78 - Cory "deploy").** Cory: "Our usage in the app is wrong it counts
7 days when a practice is 5 work days not weekends." usage.js: isWork() = Monday to Friday minus the practice's paid holidays
(PAYRULES.holidaysFor + withEdits('ph_pay_holidays'), Payroll's own list). "Work days used" (tile + table "9 of 16"), the chart and
the periods (5 work days / 20 work days / this month / last month) all use it. A weekend visit still makes someone "using it" and
still counts for the apps they opened; it is never a work day. Today is today, even on a Saturday. Nothing about RECORDING changed
(user.js useTick), so past months are right too. review.js untouched: its percentages don't use day counts, and the value calculator
turns calendar days into weeks (/7), which is correct. DEPLOYED ALONE: production = commit 14f7ce3 (local branch live-hc381 = 833c7b3 + usage.js + the stamp); the hc377-380 funnel is NOT in it.
Verified: 95 files same, server up, the live Usage page shows work days.

**HOLIDAY DECORATIONS (02/12/2026, hc327-hc329; Cory said "deploy" 02/12 -> HOL_LIVE=true at hc329, production deploy by the
   LIVE 02/12/2026 (prodpatch38, hc329 - Cory "deply" in the main session): holidays.js + user.js holStart/HOL_LIVE + Admin -> Holidays + home.html; verified: stamp, holidays.js 200, HOL_LIVE true, no private files reachable.
   LIVE 02/12/2026 (prodpatch39, hc330 - Cory "deploy" in the main session): the holiday greeting on Home (PH_HOL.greeting / ph-hol-greet), no words under the house, Admin preview like real Home.
main session).** Cory: "look at the holiday
animation and everything I added to TW Ops ... Plus holiday section just like TW Ops to control it ... same holidays".
`v1/holidays.js` (PH_HOL): TW Ops' 13 US holidays + usual days (~/Documents/tw-ops app/holidays.py), worked out for any
year; overlap = the one that started last shows. On a holiday: Home's little house dresses up beside the greeting
(.whoami, Home's glow takes the holiday colours), a garland (the braces wire from the logo) tops every page's .wrap,
the logo wears a hat (sidebar + phone header). Control = Admin -> Holidays (admin.html#holidays, admins only): plain
questions (dress up at all? where? which holidays, which days - day lists, never typed date boxes) + "Preview any day"
(sandbox: "See this day on every page", this tab only). Record `ph_holidays` via PH_STORE.update (only changes kept,
days as offsets so they roll yearly). Paid days from Payroll (ph_pay_holidays) are marked. PHONES ARE LIGHT (Cory:
"careful about the animation not slowing it down"): html.hol-lite (≤700px, touch, data saver, ≤4 cores) = garland +
hat still, half the falling things left out, the house plays 12 s then rests; everywhere pauses off screen / hidden tab.
Never during the loading screen, pointer-events none, reduced-motion = still, not printed. Started from user.js
(holStart); LIVE SWITCH = user.js `HOL_LIVE=false` -> set true on "deploy". Tests: test/holidays.test.js. hc328 (Cory's first look): hat moved to the logo's top-right, tipped right; house drawn
bolder (navy outline, roof rim + shingles, sills, panelled door, darker braces wire), a bit bigger on Home; Home's initial
stays round on phones. hc329: HOL_LIVE=true (Cory: "deploy"). hc330 (sandbox): on a holiday HOME'S GREETING says it - "Happy Holidays, Priya"
instead of "Good morning"/"Working late?" (Cory: "should change with the right wording and not the house"; religious ones
neutral: Christmas season "Happy Holidays", Easter "Happy Spring") - HOLIDAYS[].greet, PH_HOL.greeting(), home.html greet()
listens for 'ph-hol-greet'; Admin "Where" has a 4th row (greet); the Admin preview = real Home (your initials + first name,
Home's breathing glow). Next stamp ≥ hc331.

**PUBLIC DEMO FOR OTHER PRACTICES (25/11/2026, Cory: "It needs to be demoable for other practices to see what they can
do").** `demo/` = a GENERATED copy of the sandbox (v1/) for a made-up practice ("Brightline", offices Cedar Grove,
Lakeview, Northpoint, Westfield, Brookside, Hillcrest, Riverbend, Meadow Park; owner Dr. Maya Chen; admin Jordan Avery).
URL: https://corylawing.github.io/practice-hub-mockup/demo/home.html. NEVER edit demo/ by hand: change v1/, then run
`python3 deploy/build-demo.py` (copies git-tracked v1 files only, swaps every real name/office/domain via its MAP, puts
`deploy/demo-shim.js` first on every page = pretend Microsoft sign-in, all network refused, saved data under "hbdemo:"
names + a "Start over" button; DEMO banners; leaves out connect/restore/orthofi/auth/alerts-test/datepick/guide pages).
It REFUSES to finish if any real name is left (its list + the real roster v1/_people.json, which exists only on Cory's
Mac - so build it there). A real name added to v1 that isn't in the roster or MAP won't be caught: add it to MAP.
Production never ships demo/. The old repo-root portfolio pages (index.html, chat.html ... "INTERACTIVE PORTFOLIO
DEMO") stay, but the repo-root index.html now opens the demo (old front page kept as classic.html). NAMED "PRACTICE
HUB" in the demo (Cory 25/11: "Don't call it home brace though") - build-demo.py NAME; Home-Brace is only the
practice's own name. Link previews: every demo page + the root carry deploy/demo-share.jpg (Cory's picture, wording
changed to Practice Hub) as demo/share.jpg. Rebuild only when Cory asks ("refresh the demo").

**ADMIN -> MONTHLY REVIEW + USAGE FIX (26/11/2026, hc269, SANDBOX ONLY until Cory says "deploy").** Doctors question
Home-Brace's value; Jessica wants monthly: "What is the ask? Why? What is built ... What is the usage? Value add". Cory:
in Admin, "not data vomit", "high level and clear", "easy to see, use, and understand"; the text-card version was "just
words" (rebuilt numbers-first from an approved mock-up). `v1/review.js` (PH_REVIEW), Admin tab "Monthly review"
(admin.html#review), 4 parts only: (1) four big numbers - staff time given back in $ (the VALUE CALCULATOR), exams
OrthoFi saw that weren't logged (per office max(0, OrthoFi kept new exams - logged exams that happened), else consults
logged), payroll sheets sent (ph_pay_status), % of people using it (vs last month); (2) VALUE BY APP - one card per app:
"Used for" (Cory: "define better what its used for"), usage ring, its counted result, its $; VALUE BELONGS TO THE APP
(Cory: upgrades "should contribute to the overall value of the specific app") - deliveries never get their own number;
(3) THIS MONTH'S WORK = `WORK` in review.js (month, app, kind new|upgrade, before/now, ask/why/built under Details) - ADD
THE MONTH'S LINES WHEN SOMETHING SHIPS. (No week-by-week chart - Cory: the Usage tab has it, "Thats double data".) Copy for email. COUNTING RULE (Cory: "You
shouldn't count people who have never logged in, even if they have access"): only team-list people with a visit record;
an app counts the people who HAVE it (Teams & Access, Admin's per-person access override - rosterView now carries
`access` -, payroll senders, chat pilot list; admins have everything on) and only while it is on for staff
(PH.switches()). VALUE CALCULATOR (Cory: "Estimate time saved per week, average hourly salary"): ph_review_set {rate,
jobs:{paySheets,consults,prodDays,tasksDone: minutes each}, weekly:{schedule,documents,dashboard,monthly,chat: minutes a
week}, by, at} - admins save; Heather/Jessica set the numbers (until then the $ tile asks). Counted results: tasks
(ph_tasks + archive), production days filled (ph_prod_log_<year> how:'schedule' changes), celebrations (ph_celebrate).
Re-counts when the team list lands (AGAIN). Usage tab (usage.js) follows the same rule: adoption = of people who have
signed in; "Never signed in" stays its own tile, in no %; "What they use" = used of those who have each app. Sandbox:
made-up visits/numbers. test/review.test.js (63), usage.test.js updated.
DID WORK vs OPENED (hc270; Cory: "Its a bit vague to just say they used it (meaning they looked at it or did they actually
use it)"): user.js PH.did(<NAV key>) adds d[day].w[app] to the person's ph_use_ record when something they did was SAVED
(same rules as a visit: not viewing-as, not switched off, once per app per 10 min per device). Called from: tc.html
persist(), payroll.html liveFlush (live only), tasks.html save() (not tidy/archive - `chore`) + new task, production.html
stampAudit, monthly.html save/send, schedule.html saveDay, marketing.html save, documents.html uploadGo, chat.html sendReal.
A NEW APP OR SAVE MUST CALL PH.did. review.js APPS: `work` = what counts as work (working apps show "N of M did work in it"
+ what that is + "X more only opened it"), `view` = what checking means (dashboard, team, schedule, documents, marketing,
home show "checked it"). "Did work" starts the day it ships (workSince) - before that the card says "opened it".
PATIENTS WON BACK (hc274; Cory "1. I guess" to showing money found): the first big tile = consults that STARTED in the
month, were not same-day, with a call-list line (r.calls) on or before the start date (review.js wonBack) x the AVERAGE
CASE FEE Heather types in the value calculator (ph_review_set.fee); without a fee it shows the count. It replaced the
"% signed in" tile (Usage tab has that). YOUR DAY ON HOME (hc275, Cory "build it but userfriendly"): `v1/yourday.js` (PH_DAY), home.html #yourday after the
greeting; the app TILES and the "Sees N sections" line are GONE from Home (Cory: they repeat the menu; renderTiles is
unused). Big boxes, each opens its page: doctor = where today (+ tomorrow) from the Schedule (ph_docs name match, last
name only works), consults today there, that office's month vs goal/pace; office manager = office today, consults +
calls due, payroll #n for their sheet, month vs goal; TC = office today, consults + calls; leadership = offices open,
consults across the practice, payroll sheets in (of offices that send), practice month; staff = office today + the
week. A box only when the person can see the source (TC: tc view/admin; payroll: payLevel; month: dashboard view;
production books must be on Home-Brace mode) AND it read - never a false zero (payroll status unread = no box). No
tasks/birthdays (own cards - no double data). Counts only; consults/month counts kept 5/30 min in sessionStorage.
Lazy-loads schedrec / tcstore+tc / workbook+prodbook+prodstore. Sandbox: made-up per persona. test/yourday.test.js.
FOUND BY HOME-BRACE (hc276, Cory "build the found tag"): the Log/Edit consult form asks "Found from the OrthoFi check?"
[REWORDED hc353, LIVE 09/12/2026 (prodpatch59; live == 0c6a4f1 checked first; after: 91 files match, server UP; Cory "Put it in production"): Heather + Selene asked what it meant; Cory: "We are not explaining what it is" -> label
"Logging this late because of the OrthoFi check?" + a help line "Usually No. Yes only when the Logged vs OrthoFi box showed
a consult that was never logged, and this is that patient..."; the OrthoFi check card points to the same words. r.found unchanged.]
(Yes/No, r.found); Save stamps foundAt (practice day) + foundBy, clears both on No. OrthoFi only sends Home-Brace TOTALS,
so the TC says which patient it was. The OrthoFi check card tells TCs to answer Yes. Monthly review: first tile = found
patients who STARTED in the month x average case fee (review.js foundStarts); until there is one it falls back to
"started after a follow-up" (+ "N found so far"). LIVE CHECK 26/11 (read-only, Cory's Safari, counts only): no consult
logged 2+ days late since the check went live 24/11 = nothing caught yet. November so far OrthoFi new exams vs logged:
Carlsbad 45/52, Hobbs 28/31, San Angelo 39/41 (fully logged); Clovis 34/7, Lubbock 29/5, Mansfield 30/0, Cruces LCO 27/0,
Cruces FFO 17/0 = ~125 November exams not in the TC Tracker (5 offices barely/not using it) - asked Cory to find out why.
PRODUCTION = hc277 (26/11/2026, Cory: "You can push the found from Orthofi check"): ONLY the found tag went live. Built as
production's own commit f52f837 (all 72 live files checked byte-for-byte first) + the three tc.html edits + stamp hc277,
deployed from a copy (scratchpad prodpatch, untracked deploy files copied in); all green, server UP, 404s ok, switches
unchanged, review.js/yourday.js 404 on live (Monthly review, Your day, Usage fix, did-work, Monthly Report charts are
still SANDBOX ONLY, waiting on Jessica's OK). The sandbox is hc276 and already has the same found tag: THE NEXT STAMP
MUST BE hc278 OR HIGHER (hc277 = production's patch).
MONTHLY REPORT LIVE FOR STAFF = PRODUCTION hc278 (30/11/2026; Heather: "Is everyone able to see the monthly reporting and
input it already? I would like them to submit things in there this month"; Cory: "It can go out she already gave me the
go"): production's own copy (hc277) + MONTHLY_LIVE=true only (+ the two tests that said "off"); verified (stamp, switches,
404s, server up). LIVE ACCESS 30/11 (read-only): Office Managers = Fill in (8 people), TCs / Executive / Leadership = See,
Admin = Everything, Clinic Managers / Doctors / Staff = none. Heather can change any of it in Teams & Access (Monthly
column) or per person in Admin -> People. The sandbox (hc276) has the same switch now. NEXT SANDBOX STAMP >= hc279.
OFFICE MANAGERS, 30/11 (sandbox hc280; production copy hc279 ready in scratchpad prodpatch3 = live hc278 + only these):
(1) Cory: "it should be like Production numbers and payroll where OMs see their Monthly report only unless Admin gives them
access to others" -> monthly.js cleanSettings everyone = s.everyone===true (was !==false: Heather 18/11 "All office managers
can see all offices" - live had NO settings saved, so every OM read every office for the first hours). Now each person
reads the offices Admin -> People gives them; Heather's Settings switch "Everyone reads every office" still exists, off.
(2) Cory: "extremely good ux ... easy to use for the OMs" -> whoever fills in (edit, not manage, own offices) opens on My
report every time (the month due); three steps (type the yellow boxes / check At a glance / Send the report) until sent.
DEPLOYED = PRODUCTION hc279 (30/11, Cory "deploy"; verified: stamp, own-office default, landing, steps, switches, found
tag, 404s, roster, server UP). Production is still NOT the sandbox: review.js / yourday.js / Usage fix / did-work /
Monthly Report hc266-268 charts are sandbox only. Production patches so far are built from f52f837 + edits (scratchpad
prodpatch*). NEXT STAMP >= hc281 (sandbox is hc280).
CHAT LIVE FOR EVERYONE = PRODUCTION hc281 (30/11/2026; Heather "Good to go live", Cory "deploy chat"): chatgraph.js
CHAT_LIVE=true (TEST off, pilot off) + user.js CHAT_EVERYONE=true (chatPilotMe() = signed in and not a guest -> chat button,
unread badge, instant chat alerts for all). Guests still off (CHAT_GUESTS=false in both files). Admin -> Chat's pilot list
stays but limits nobody. Tests: chat.test.js checks "everyone" on the shipping source and still runs the pilot/test locks
on a CHAT_LIVE=false copy (chatv2/chatgroups/chathide too). Verified. Sandbox synced (hc282). NEXT STAMP >= hc283.
hc283 (live): chat.html ribbon() showed "CHAT PILOT - only the pilot group" whenever the real chat ran on live (Cory: "I still
see this bar") - now only while CG.pilotLive(). hc285 (live, Cory "turn on guests"): CHAT_GUESTS=true in chatgraph.js AND
user.js; the people search keeps guests (#EXT#) too. GUEST CHECK 30/11 (read-only, Cory's Safari): 17 guest accounts in
the tenant - 9 on personal emails (gmail/outlook/hotmail/yahoo/me.com), lascrucessmiles.com 4, fortholascruces.com 2,
sunflowerorthomansfield.com 2; 7 of them on the team list. Not provable without a guest signing in: whether the
practice's Teams lets guests chat (IT setting) - a guest who can't just gets an error, nothing else. Sandbox hc286 =
production chat + the Monthly Report tile alignment (labels keep two lines so the numbers line up - Cory 30/11; NOT live
yet, waits for "deploy"). NEXT STAMP >= hc287.
hc288 (LIVE 30/11, Cory "you can leave off tour and feedback then deploy"): CHAT WIDER (Cory 30/11: "a lot of empty space
you could be using on desktop"). Chat --maxw 1680 (other pages 1180), list column clamp(300px,23vw,380px), messages max
min(78%,820px). The Tour & Feedback button tried in hc287 (bottom of the chat list) was taken back off - chat keeps NO
Tour & Feedback. Production copy = live hc285 + only this (scratchpad prodpatch8).
30/11 (later) - Cory: "you never finished the missing data on Monthly report!!! you always need to finish"; "We have the excels
that Heather sent"; "use her excels for the backfill as much as we can and orthofi and submissions for the future".
 * NEW STARTS BACKFILLED ON PRODUCTION (one guarded PH_STORE.update via Cory's Safari, read back): 66 empty boxes, Jan-Oct,
   8 offices (Mansfield Jul-Oct, both Cruces May-Oct), = Comprehensive + Phase 1 starts from her 8 sheets. "Med Starts"
   = her Medicaid bandings month for month (Carlsbad/Clovis/Hobbs) -> NOT added (bandings are their own line). by =
   "Heather's Excel (backfill)". 781 boxes before, 847 after - nothing else touched. Packed size checked first.
   Active patients, debonds, OECD, comfort %: in NONE of her sheets; OrthoFi only knows today's actives -> monthly.js
   SINCE (from Nov 2026), cards say "tracked from November 2026". Import (fromSheet) now reads the starts columns too.
 * Past months: ALL already "sent" on production (Jan-Oct). Months before an office's first report (Mansfield Jan-Jun,
   both Cruces Jan-Apr) said "Late" -> status 'before' = "Not reporting yet", not counted (M.status(..., first)).
 * hc289 LIVE (Cory: "push that into production please" + "the redesign is approved lets go"): Monthly review (Admin
   #review, review.js), Usage fix, did-work tracking (PH.did hooks, user.js did/access), the Monthly Report redesign
   (hc266-268 charts) + the fixes above. NOT live: Your day (sandbox; Heather tries it first) - Home tiles go when it does
   (Cory 30/11: the tiles are "totally useless as we have access to the apps in the side bar").
 * YOUR DAY PER TEAM (sandbox hc290; Heather: "customize it per tier of Leadership"): Admin -> Your day tab, a grid of
   Admin's own teams x 6 boxes (where, consults, pay, prod, monthly NEW, week), "suggested" until changed (by team name),
   each tick saves one team via PH_STORE.update (ph_yourday {v:1,teams:{team:[keys]}}), preview below. Two teams = both
   line-ups. Doctors' week = where they work each day. Monthly box: own office's last-month report or "N of M in".

 * ORTHOFI NEW STARTS CHECK (30/11, Cory "yes do the orthofi new starts check"; read-only via his Safari, totals only):
   start-counts (fields full/phasei/phaseii/limited/sameDay/other) = treatments by contract-signed date grouped by
   treatmentTypeName, exactly. Against Heather's Sep+Oct sheets: PHASE 1 = OrthoFi phasei in all 16 office-months.
   COMPREHENSIVE does NOT line up one way: full matches FFO, Hobbs Sep, Lubbock Sep, Mansfield, Clovis Oct; full+Phase 2
   matches San Angelo (25+2=27, 44+4=48), Lubbock Oct (11+3), Clovis Sep (9+1); Hobbs Oct and LCO Oct need re-treatments;
   LCO Sep 15 vs 17; Carlsbad 12 vs 22 (Sep), 14 vs 20 (Oct) - her Medicaid starts, which OrthoFi doesn't have, likely.
   appliance-date (braces on) is further off. NOT PROVEN -> starts stays typed (form: Comprehensive + Phase 1). To
   prove: ask Heather where her comprehensive count comes from (Ortho2?) and whether Phase 2 / re-treatments / Medicaid
   are in it.
   DECIDED 30/11 (Cory): (1) New starts from OrthoFi - yes, but HOLD until Heather answers his email (which types count:
   Comprehensive / Phase 1 / Phase 2 / Re-treatment / Limited). Her sheet's own "Limited/ReTX/50% off" column = OrthoFi
   limited + re-treatment in 13 of 16 office-months -> those are NOT starts. Proposed rule: Comprehensive + Phase 2 +
   Phase 1 (OrthoFi start-counts full + phaseii + phasei). (2) Carlsbad's backfilled starts STAY as her sheet's N+S
   ("her excel sheet is what they look at today") even though Carlsbad's N already holds every start - change only if
   Heather's answer changes the rule.
   HEATHER ANSWERED 30/11: comprehensive "should also include retreats and limited that are above $4500, all phase 2" (if
   too complicated: comprehensive + Phase 2). DONE, hc292 LIVE: server COUNT_FIELDS + treatmentFee; orthofi.js plan 'stt'
   (treatments by contract-signed date, by treatmentTypeName, count over4500 = treatmentFee >= 4500.01); ways.starts
   'stt.heather' = comp + Phase 2 + retx>4500 + limited>4500 + Phase 1; PROVEN/AUTO.starts with since [2026,11] (autoMonth
   never writes an earlier month - Jan-Oct keep her sheets, no mismatch flags). Check Sep/Oct: = her sheets 9 of 16 (the
   rest: offices that typed their own way), Phase 1 16/16, no fee exactly $4,500. ph_orthofi auto.starts ticked for all 8
   offices (one guarded update via Cory's Safari, read back; map + other boxes unchanged). November fills when someone who
   can type opens the Monthly Report (or "Fill in from OrthoFi now"). An OrthoFi page opened BEFORE hc292 would drop
   auto.starts on its Save (old cleanMap) - reload it first.
 * hc291 LIVE (Cory: "Your day put into production please, do generic settings until heather sets them"): Your day on
   Home (tiles + "Sees N sections" gone) + Admin -> Your day; teams get the suggested line-up until Heather ticks.
   Sandbox = production (hc291). NEXT STAMP >= hc293.
 * OPEN - CORY SAID YES 30/11 ("I need you to follow through on things and don't forget"), in this order, each = dry run ->
   one guarded save -> read back, report each in plain words:
   [x] 1. DONE 30/11 hc294: 690 boxes saved (847 -> 1,537, nothing else changed), auto.arage on for 8 offices. A/R AGES from OrthoFi (pa_/ia_ tot/cur/31/61/91), Nov on + past month-ends (history endpoints). Patient: current =
        currentBalance+pastDue10Day+pastDue30Day, 31-60 = pastDue60Day, 61-90 = pastDue90Day, 91+ = pastDueOver90Day (upper-
        bound names: Over90 = 120Day+Over120 etc.; buckets = outstanding to the cent, all 8 offices, Oct). Insurance: rep
        claims, dollarsAged_* - confirm on OrthoFi's Insurance A/R report (portal) if possible.
   [x] 2. DONE 30/11: 31 boxes (FFO May-Oct all three, LCO May-Jul + Aug gp/gc + Sep gp, Mansfield Jul old A/R $53,114.51);
        LCO Aug-Oct where her sheet < OrthoFi (Sep collections $3,845 vs $38,464) left out - ALREADY ASKED Heather (Cory 30/11:
        "We already asked her this") - don't raise it again; fill those months when she answers. FFO Oct now = her sheet.
        OLD-SOFTWARE split, Cruces FFO + Cruces LCO May-Oct: osp/osc/osar = Heather's sheet total - OrthoFi part; fixes
        October's totals (we kept OrthoFi's there). Mansfield's sheet = OrthoFi to the dollar -> nothing.
   [x] 3. CHECKED 30/11 - NOT POSSIBLE: OrthoFi has ZERO braces-off dates (applianceRemovalDate) in all 8 offices, so no
        debonds, and "active" only grows (= everyone ever started, Carlsbad 1,823). Stay typed from Ortho2; the empty cards
        say so ("isn't in the old monthly sheets or in OrthoFi"). Server keeps the two date fields (harmless).
        ACTIVE PATIENTS + DEBONDS: server COUNT_FIELDS + applianceDate/applianceRemovalDate, then check. OrthoFi "Patient
        Started" = everyone ever started (Carlsbad 1,825) - needs braces-off; Mansfield/Cruces older patients not in OrthoFi.
   [x] 4. DONE 30/11 hc295 (DEMO_V 9: no 2025, FFO/LCO from May, Mansfield from July, Mansfield no old system). SANDBOX made-up numbers only where production really has numbers (it showed A/R ages, actives, debonds, old
        system filled - Cory thought they were confirmed).
   Comfort % and OECD stay typed (Ortho2 only).
   (Monthly Report FINISHED 30/11: Nov New starts filled by Heather's rule - Carlsbad 17, Clovis 24, FFO 18, LCO 10, Hobbs 20,
    Lubbock 21, Mansfield 19, San Angelo 23; A/R ages in.)
   TC NUMBERS AS PICTURES (LIVE hc298 since 01/12/2026, prodpatch18; Cory 30/11: "do like we did on the Year sheet with graphs ... a lot
   of the sections look like excel sheets"; OrthoFi conversion per TC dropped - "stick with Selines because if we redo it with
   orthofi numbers it would be wrong"): Are we on target? (six tiles + last six months each), Consults (tiles = Selene's counts,
   outcome mix bar), Open work (tiles), Logged vs OrthoFi (pill per office, cards folded), By office + Every TC (rows of
   target bars with the green line, photo or initials per TC), the year (completed vs started by month + conversion under),
   tables under "Show ..."; How each number is counted at the bottom. A TC IS A PERSON: tcOf(r) = the name the TC email has on
   its other consults (role names never count) else the staff list -> "Carlsbad Treatment Coordinator" (jennifer@) = Jennifer
   Peters, "Melinda Angelo Treatment Coordinator" (melinda@) = Melinda Tavarez (checked live). Shared dropdown: <option
   data-photo|data-ini> draws a photo / initials.
   PAYROLL: WHO GETS A GOAL BOX AND A TC/OM BOX (LIVE hc299 since 01/12/2026, prodpatch19; Heather 30/11 feedback: TC/OM box only
   for TCs and OMs; no Goal box for Zihua Partners - "we will not ever be a part of that one"). Settings card (after Who sends):
   answer at a glance, TC/OM = Everyone | Only the people I choose (starts from the team list: sheet senders + office manager/TC
   by team or job; her own list is kept if she goes back to Everyone), offices down the side with Goal Yes/No + TC/OM chips;
   stacks on a phone. Her settings.json `boxes` {goalOff, tcom, tcomWas}; nothing saved = every box (no change on deploy).
   Only EMPTY boxes go (a dash that says why on hover); typed amounts and Add to payroll lines always show. test/payboxes.
   YOUR DAY - DOCTORS TODAY (LIVE hc300 since 01/12/2026, prodpatch20; Heather 30/11 21:59: "which offices have a doctor, not which
   offices are open. Most of them are always open Mon-Thurs." + Cory 01/12: "she means which doctor as well"): the all-offices
   (lead) 'where' box is now a strip across the card - "Doctors today · 5 of 8 offices", a chip per office with its doctor(s)
   from the Schedule, then "No doctor: ...". yourday.js doctorsToday(); a Yellow Dot day / closed office = no doctor.
   PAYROLL: OFFICES ENTER REIMBURSEMENTS (LIVE hc302 since 01/12/2026, prodpatch21; Heather 30/11 22:36: "sometimes they will need
   to be able to put in a reimbursement like if they bought something for the office with their own money"): the office
   sheet has a "Reimbursed" group - Reimburse $ (rmb) + What for (rmbWhy, required: checked before sending). calc() adds
   it to Reimburse (never Total); Heather's combined sheet shows "incl. $38.50 · what" under Reimburse; review group
   "Reimbursements"; download Reimburse + "[Reimbursed $..: what]" in Notes; two offices merge (amounts added, what-for
   with office names); rules box line. test/payrmb.
   ALSO IN hc302 (LIVE since 01/12/2026, prodpatch21): Home's old "How this works / Two-way with your Microsoft drive" box removed
   (Cory 01/12: "I think this can go away right?"). MONTHLY DUE ON A BUSINESS DAY (Cory 01/12: "can't be due on a Saturday.
   Its business days which are Mon-Fri"): monthly.js dueDate() moves a Saturday/Sunday to the Monday after (Nov 2026 report:
   Sat 5 Dec -> Mon 7 Dec); Settings says so; Your day's sample follows the same rule.
   hc303 (LIVE since 01/12/2026, prodpatch22): YOUR DAY FIXES - payroll box read Payroll's status by office KEY but Payroll writes
   it by NAME ({"Carlsbad": time}) -> lead saw "0 of 8 sent" with 4 in (live 01/12); payBox reads name or key. Month pace on
   day 1: no days worked = nothing behind ("Month just started"; was "$1.03M behind pace"); days unknown = no pill.
   HOME GLOW (Cory 01/12: "shadow in the left ... changes color depending on the animation"): .whoami::before/::after radial
   glows in the daypart's colours (morning peach/gold, afternoon gold/amber, evening lavender, late indigo - class
   'evening late'), cross-fading at twice the icon's beat; z-index -1 behind cards; still with reduced motion.
   MONTHLY STATUS (read live 01/12): Jan-Oct submitted for every office from its first month (FFO/LCO May, Mansfield Jul);
   gp/gc/ar/starts filled except Clovis Apr A/R - blank in Heather's own sheet (H8 empty); practice health Jan-Oct empty
   (asked Heather); Nov open, due Mon 7 Dec - OrthoFi filled gp/gc/starts/A/R ages, A/R auto only for Mansfield, Lubbock,
   San Angelo, LCO, FFO (Carlsbad/Clovis/Hobbs type it - OrthoFi 1-4% under, Medicaid).
   hc304 (LIVE with hc305): GLOW BLENDS IN (Cory 01/12 on the live glow: "squared off ... any way to blend it in
   more"): the gradient ran past its box's left edge -> a straight line; now closest-side gradients in a bigger box
   (left -260, 900x560 / 720x440) fade to nothing before every edge. Your day month box cache key p_ -> p2_ (a page kept
   the old "$1.03M behind pace" for 30 min after hc303; December's numbers: days 5-11, done 0 = "Month just started").
   CELEBRATION DATES LOADED IN PRODUCTION 01/12/2026 (Cory: "Why didn't you load them I gave you all of them!!!" - the 19/11
   "next: load the file" had never been done; ph_celebrate was EMPTY, so no celebration ever showed live). From "Hire Dates
   and Birthdays - Mansfield dates added.xlsx" (= her file + the six Mansfield dates from her email): two guarded saves,
   read back: 72 people (32 by email, 40 by team-list key), 70 birthdays, 70 start dates; Anette Olvera on the file twice
   (FFO Oct 2024, LCO Nov 2016) -> 2016-11-16. Spellings matched by hand: Cydal->Cyndal Gomez, Eicheleberger->Eichleberger,
   Coehlo->Coelho; Dr. Kurtis Lightheart not on the team list (saved as name:dr. kurtis lightheart). Blank in her file: 2
   birthdays (Jessica Lynch, Dr. Lightheart), 2 start dates (Dr. Coelho, Dr. Farnsworth).
   hc305 (LIVE 01/12/2026, prodpatch23; verified on the real record: 72 celebratable, 40 without email): STAFF WITH NO WORK EMAIL CAN BE CELEBRATED (39 of 72 have none): party.js keyOf /
   altKeys (= PH.personKey: email, else emp:<id>, else name:<name>), cleanRecord okKey, peopleFrom by every key, matchPerson
   returns the key; Admin celebKey(u) = email or u.ovrid (dates band + Excel import). Until deployed, live shows only the 32
   with email. + hc304's glow fix.
   hc306 (LIVE 01/12/2026, prodpatch24): FILES IN CHAT (Cory 01/12: "Chat won't let me add pdf or excel or anything into
   it" - the picker was accept="image/*,video/*"): PDF / Excel / Word / PowerPoint / CSV / txt / zip go the video road
   (chatgraph upload -> OneDrive "Microsoft Teams Chat Files", share read-only with the chat, reference attachment), 250 MB
   max; staged as a file card (ext, name, size); shown as the 📄 card that already opened Teams-sent files. test/chatfiles.
   hc307 (LIVE with hc308): CELEBRATIONS SAY FIRST + LAST NAME (Cory 01/12: "some have the same first name"):
   party.js fullName() - Home card, "Coming up", the big celebration; a nickname is the name they go by ('Alicyn "Haley"
   Gossett' -> Haley Gossett); your own celebration and the "Send X a message" buttons keep the first name.
   A/R FROM ORTHOFI FOR ALL 8 (01/12/2026, Cory on Carlsbad's empty November: "Shouldn't ortho fi pull what it has
   (accounts recievable) and they can update (but update for the practices who are still on other systems) but not change
   Ortho fi number its more there system plus OrthoFI"): ph_orthofi.auto.ar += Carlsbad, Clovis, Hobbs (dry run, one
   guarded save, read back: ar 8/8). Known: their OrthoFi month-end A/R runs 0-4% UNDER Heather's sheets (Carlsbad Oct
   1,582,070 vs 1,598,529; Hobbs Oct -3.1%; Clovis Sep exact) - past months keep her numbers (fill never overwrites typed).
   "$ 90+ days past due" stays typed: OrthoFi's 91+ bucket doesn't match what offices typed (Mansfield Oct 3,953 vs 29,594).
   hc308 (LIVE 01/12/2026, prodpatch25): NO 🎤 ON NUMBER BOXES (Cory: "turn off microphone for the fields on monthly
   report"): user.js micOK skips inputmode decimal/numeric/tel; Monthly's boxes also data-nomic. Notes box keeps it.
   01/12/2026 A/R FILLED for Carlsbad/Clovis/Hobbs November (Cory: "why not Carlsbad"): the device fill runs at most every
   3 h, so the fill was run once from the live OrthoFi tab (fresh monthly.js/orthofi.js, autoMonth for the 3 offices,
   dry run -> one PH_STORE.update via mergeOrthofi/putMonth -> read back): Carlsbad 1,589,147.18, Clovis 1,493,688.74,
   Hobbs 1,975,221.33 (src orthofi).
   hc309 (LIVE with hc310): $ 90+ DAYS PAST DUE + TOTAL DISCOUNTS FROM ORTHOFI (Cory: "90$ past due why don't we
   get this", "its not the total past due its the (Past Due Amount)", "Total Discounts as well should pull", "Total
   discounts is on the starts report"): AUTO.ar90 way 'age.91' = patient pastDueOver90Day + insurance dollarsAgedOver_90_Days
   (= A/R by age's 91+; the past-due AMOUNT, not the accounts' balance) + new typed part os90 "Old system $ 90+ days past
   due" (oldsys offices, PARTS ar90:['os90']); AUTO.disc way 'trm.discounts' (treatments by contract-signed date = the starts
   report, discounts summed). Both Cory's rule, not proven to a sheet. ON DEPLOY: tick ar90 + disc for all 8 in
   ph_orthofi.auto (dry run, one guarded save, read back) and run the November fill.
   hc310 (LIVE 01/12/2026, prodpatch26 - Cory "yes build RIP and deploy"): RIP SOLD FROM ORTHOFI. Heather got it from each
   contract's PDF (ledger -> view contract, a line item). It is NOT a product line (Nov: Braces/Invisalign/Interceptive
   only -> trm.rip 0); it is an "Additional Cost" miscellaneous charge with its name in miscellaneousChargeDescription.
   Server: GROUPS + miscellaneousChargeDescription, masked by PRICE_LIST (a row that isn't isConfigured groups as "(not a
   price-list item)" - hand-typed words never leave); COUNT_FIELDS + it (eq exact name -> a count). Client plan 'ripc'
   (misc charges created that month, grouped by description + count rip), way 'misc.rip' (max of name-regex groups and
   exact count), AUTO.rip since Nov 2026, PROVEN.rip.
   hc311 LIVE (prodpatch27): RIP sold excludes "RIP copay" (charged when a patient USES it). 01/12 live: ph_orthofi.auto
   ar90/disc/rip switched on for all 8 (one guarded save, read back: 11 switches x 8) and November filled (dry run, one
   save, 45 changes, read back): 90+ Carlsbad 19,032.42 Clovis 5,122.95 Hobbs 23,459.55 SA 11,518.75 Lubbock 2,922.10
   Mansfield 3,864.90 LCO 5,481.38; discounts 15,071 / 19,300 / 7,900 / 20,376 / 11,000 / 15,500 / 12,072; RIP 19 / 10 /
   12 / 10 / 6 / 3 / 6 / FFO 12 (OrthoFi). Cruces FFO had TYPED its own (90+ 1,416.45, discounts 14,800.01 vs OrthoFi
   15,350.01, RIP 14 vs 12) - kept. Price-list names seen in Nov: Retainer Insurance Program 77, RIP copay 8, Braces,
   Invisalign, Vivera/Essix, Tax, repairs... Summary for Heather to double-check sent via Cory.
   hc312 (LIVE 01/12/2026, prodpatch28): PAYROLL SHEET HEADER (Cory: "The ux is off here" - #25 "as sent"): the holiday
   column's heading had th.wr's 78px cap, so "THANKSGIVING" (one word) ran into "ON CALL" -> th.hol, nowrap, its own
   width; an empty read-only select ("To") is .ro.dim like every other empty cell.
   hc313 (LIVE 01/12/2026, prodpatch29): COLLECTION % = PRODUCTION ÷ COLLECTIONS, TARGET 110% OR OVER (01/12/2026, Heather via
   Cory: "This collections % calculation is backwards. It should be production over collections. The target should be 110%
   or over."). monthly.js colpct = gp/gc; DEF_GOALS.col [110,110] + OR_OVER.col (one number, "or over"; kept as [n,n] so
   n = On target, above = Better than target); cleanSettings drops a saved col target under 100 (the old 91-93% collected ÷
   produced one) for the default - no live data write needed. Words: "Production was X% of collections — about $Y of
   production short of the 110% target" (gap = 110% × collected − produced); overview headline = "more production needed";
   year tile / bars / sparks / glance / Settings (one box + "or over", band to the top) all follow. Streaks (onTarget) use
   colpct >= col[0], so they follow too. The sandbox's made-up numbers were built round 91-93% so they now read ~103-107%
   (red); real Carlsbad 85.1% collected ÷ produced = 117.5% (on target).
   hc314+hc315 (LIVE 01/12/2026, prodpatch30): CHANGE A NAME IN ADMIN -> PEOPLE (Heather 01/12: "Where can I change an employee's
   name? ... One of our girls got divorced and wants to update her last name"; Cory: "Its important they can change names
   and not rely on microsoft"). The editor's First/Last were read-only under a false "SYNCS FROM MICROSOFT" badge (names
   come from the staff list). Now First name / Last name / Goes by inputs; saved as ph_people[slot].name (full name in the
   staff list's format, 'Dr. Jane "JJ" Smith'), ONLY when it differs from the staff list (put it back = cleared); the
   staff list itself is never written. user.js rosterView: v.name = it, v._was = the list's name; personKey's name branch
   uses _was (a no-email/no-id person keeps their slot); staffName: Admin's name beats Microsoft's (found by email, or by
   Microsoft's name); rosterByName also finds the Admin name (Microsoft catching up). party.js keyOf/altKeys + _was;
   payroll tcomSuggest/newOnList/liveFill match _was too (never added twice). hc315 PAYROLL FOLLOWS ADMIN (Cory: "yes
   build it and deploy" - one place to change a name): payroll.html adminNames() (top of render(), and on ph-identity
   when Admin's names land late) shows the part Admin changed (first and/or last) on top of Payroll's own name, kept in
   _pf/_pl and NEVER rewritten in the payroll records (ownFirst/ownLast when a person is copied to another office's list);
   linked by email, else the staff list's old name with or without nickname; ambiguous = left alone; put back in Admin =
   Payroll's own again. Sheets read names live by id, so past sheets show the current name (numbers unchanged).
   test/rename (22).
   GUSTO (Cory 01/12/2026): the practice's payroll software is GUSTO. A name change must also be made in Gusto (Cory
   reminds Heather) - "for the future automation": a Home-Brace -> Gusto link is planned but NOT built; when it is, a name
   changed in Admin should be part of what it sends (and Gusto's name is the one Payroll's own list should match).
   hc316 (LIVE 01/12/2026, prodpatch31): NO ADMIN "CHAT" TAB WHILE CHAT IS FOR EVERYONE (Heather 01/12: "This is live for
   anyone right? I see this chat pilot tab still"). user.js exports PH.chatEveryone(); admin.html removes the Chat tab
   button and tabSet sends 'chat' to People while it's true. The pilot code/list stay (CHAT_EVERYONE off = tab back).
   hc317 (LIVE 01/12/2026, prodpatch32): "CHAT IS HERE" ONE-TIME POP-UP (Cory: "Can we bring users attention to it?" ...
   "Like a banner pop-up next time someone logs in (that hasn't used it)?"; 01/12 live: 5 of 14 signed-in had opened chat).
   user.js chatHint()/showChatHint(): on ph-identity / page load, page has .ph-chat, signed in and settled, not viewing as;
   reads their own ph_use_<email> - never opened (p.chat) or sent (w.chat) in chat and no hint.chat -> after 1.2 s (waits
   for #ph-party) a modal (phone: bottom sheet): "<First>, chat is here" + 2 ticks (one person or a group; photos, videos, PDFs, Excel - no Teams line, Cory: "thats useless") + Open chat / Not now. Shown = hint.chat
   saved in their record (only if it exists and isn't off) + localStorage ph_chathint_<email>. CHAT_HINT=false = off.
   test/chathint (7).
   hc318 (LIVE 01/12/2026, prodpatch32): RESULTS (was "Year sheet") - the practice's notes via Cory: "Gross Production % to
   goal (small below it)", "Year or Monthly, you should be able to select a month", "Monthly Quarterly Annually Filters as
   well", rename ("Results is fine"). monthly.html: RP month|quarter|year (localStorage ph_monthly_rp, default year), win()
   = months [A..B] from MO (shared with One office); tab key stays 'year' (#year and #results both open it); renderBar
   label "Q4 2026 / Oct – Dec · so far", ‹ › step by RP; yearHTML tot/avg/latest/ptot inside [A..B], charts keep the year
   with focusBand + faint bars outside; "Show the months" stays the whole year. goalLine(): PH_PROD.dashboardData(y).offices
   [o].goal (prodstore.js + workbook.js loaded on demand; Excel via PH_WB.load if ph_prod_mode is still excel; sandbox =
   PH_WB.demo, whose made-up goals don't match the made-up Monthly numbers -> ~230%), finished months, offices with goal AND
   gp: sum gp ÷ sum goal, "N% of production goal" (green >=100). Checked 01/12 live: goal and gross production on the same
   scale (most office-months 70-160%; Cruces FFO 194-324% since Sep - its goal looks low, Heather to check).
   hc319 (LIVE 01/12/2026, prodpatch33): JUMP TO A MONTH (Cory: "yes add the month.. not sure if its button or ... it
   shouldn't be different at all" than the rest of the app) = the Schedule's "Go to" (schedule.html pickMonth): the label
   between ‹ › is a button (.lab) on every Monthly tab -> modal: year row ‹ 2026 › + 4x3 month grid (.pmgrid/.pm, .on =
   shown, .now = this month, future disabled) + Last month / Cancel; Results-Quarter = Q1-Q4 (Jan – Mar ...), Results-Year
   = the last 4 years. Esc / × / outside close; unsaved typed numbers ask first (confirmLeave) like ‹ ›.
   hc320+hc321 (LIVE 01/12/2026, prodpatch34): DEVELOPMENT OBJECTIVES (Cory 01/12: "Heather should be able to assign Development
   Objectives, which when assigned the user has it on their home and can say what have they done ... Heather can add
   items (mini objectives within the objectives). Then people can see these things (like doctors ...)"; his picks: who
   sees = person + giver + anyone allowed; person ticks, giver can undo and marks Achieved). v1/objectives.js (rules,
   test/objectives 29): ph_objectives {v:1,o:{id:{title,why,aim,by,byName,at,to,toName,items[{t,d,dBy,gone}],log[{at,by,
   byName,t,item}],achieved,closed}}} - one per person, nothing deleted (items gone / closed). Access column
   'objectives' none/view/edit/manage = Their own / See all / Can give / Everything (user.js DEPT_CAN + canForTeams
   fallback: Admin manage; Doctors, Executive, Leadership view; admin.html same starting values). tasks.html: tab
   "🎯 Objectives" (everyone), ＋ New objective sheet (For: names, several = a copy each; Objective; Why; Mini objectives,
   Enter adds; Aim by 1/3/6 months or a date; says who can see it), cards = mini objectives (person ticks; giver Undo /
   Remove / Add), "What X did" (person adds, giver sends notes), Mark achieved / Change / Take back (asks). Bell: giver
   hears ticks + what they did; person hears new one (+alert), new mini objectives, notes, achieved. #objectives /
   #obj-<id>. home.html "🎯 Your development objectives": progress, next 2 to tick, "What did you do?" box. Sandbox
   personas + Dr. Ellis (See all); O.demo 3 made-up objectives (ph_obj_demo).
   hc321 (LIVE, prodpatch34): THE PERSON ADDS THEIR OWN STEPS (Cory: "Can the person who gets the objectives add what they have done
   ... Mini objectives are good, but also for other person to add right"). O.canAddItem = person or giver/Everything;
   O.canDropItem = giver any unticked, person only their own unticked. The person's box says "Add your own step"; their
   steps show "· added by you / by Maya"; the giver hears "Maya added a step to ...". (What they did = the existing box.)
   hc322 (sandbox, waits for "deploy"): RIP FROM ORTHOFI IS WRONG (01/12: Yessenia/Hobbs couldn't change RIP; Cory "several
   of them were wrong", Heather: the API "is calculating wrong"; Cory: "I told you to double check that" / Heather had said
   RIP "might be tricky" - it was switched on 01/12 WITHOUT matching her numbers: never again, see
   heathers-numbers-are-the-reference). What misc.rip counts: OrthoFi's "Retainer Insurance Program" misc charges CREATED in
   the month (Nov: Carlsbad 19 = $11,400 at $600, Clovis 10 = $6,000; "RIP copay" already left out). Fix 1 (code):
   monthly.html ofOn(k,o) - an OrthoFi box is locked only while its OrthoFi switch (ph_orthofi.auto[k]) is on for that
   office, so switching RIP off lets every office type it again (also over Nov's OrthoFi value). Fix 2 (live data, needs
   Cory's yes): ph_orthofi.auto.rip = [] (dry run -> one guarded save -> read back). Then: Heather's Nov RIP per office +
   how she counts -> find her rule, prove it, only then switch on again.
   hc323 (LIVE 01/12/2026, prodpatch35, with hc322): "LOOKS WRONG?" (Cory: "just add looks wrong even to RIP I don't think
   you need to turn it off" - so the RIP switch stays ON, nothing written to ph_orthofi). monthly.js cleanMonth keeps
   r.ask {k:{v,why,by,at}} (OrthoFi, non-auto fields, a real number); MONTH_KEYS + 'ask'. monthly.html askBit(): OM (typ,
   not manage) "Looks wrong?" under each OrthoFi tile -> modal (#modal, reused): what it should be + where they saw it ->
   write(): ask + a note "Looks wrong — X: OrthoFi says a, should be b (why)"; bell scope admins (kind monthly, 🔎);
   tile then "You said b — waiting for Heather · Take back". Everything (Heather): amber tile "Gabriela says 14 'why'"
   + Use 14 (typed from then on, note) / Keep OrthoFi's (note); Overview banner "🔎 N numbers an office says look
   wrong" with Open. HEATHER 01/12 on RIP: OrthoFi's RIP = ledger > view contract > RIP line item = what Home-Brace counts
   (correct); ONLY Hobbs also sells RIP to Medicaid patients outside OrthoFi. Cory 01/12: "I don't need you to add another
   box for hobbs they can just flag as wrong and tell heather so she can update!" -> NO extra box (a ripx box + Settings
   column was built and thrown away unsaved); Hobbs uses Looks wrong?, Heather uses the number.
   HEATHER 01/12 (later): "No, it was wrong for other also" -> OrthoFi's RIP (misc charges "Retainer Insurance Program"
   CREATED in the month) is NOT her number for several offices, not just Hobbs. Her way: ledger > view contract > RIP
   line item. NOT CONFIRMED - needs her Nov per-office numbers to find the difference (date basis? removed charges?).
   The RIP switch stays ON (Cory) - offices use Looks wrong? meanwhile.
   HEATHER'S NOV RIP (02/12): Carlsbad 19, San Angelo 13, Lubbock 11, Cruces LCO 7, Cruces FFO 14, Mansfield 3 (Clovis,
   Hobbs not given). OrthoFi misc charges 'Retainer Insurance Program' (read-only, created-on window Aug 1-Dec 2, count with
   on:): by createdOn in Nov 19/10/12/10/6/3/6/12 (Carl/Clov/Hobbs/SA/Lub/Mans/LCO/FFO); by contractSignedOn in Nov
   22/10/20/14/7/3/7/16; patients = charges (no doubles). Neither reproduces her: created matches Carlsbad+Mansfield,
   signed matches LCO+Mansfield; signed is >= hers except Lubbock (11 vs 7 - RIP there must be entered another way or sold
   outside OrthoFi). Guess (unproven): she counts RIP on contracts signed that month that are STARTS by her rule (a signed
   contract not counted as a start drops out). Misc-charge rows have contractId but no treatment type - no join possible
   server-side today. Asked Heather; RIP stays switched on per Cory, offices use Looks wrong?.
   hc331 (LIVE 02/12/2026, prodpatch40): COMING UP SAYS WHEN PLAINLY (Cory 02/12, a Wednesday: "Wednesday ... could be seen as
   today ... I think you mean next wednesday. It should be more clear" + "Same with Monday was it this monday or next Monday").
   party.js whenSoon(): "Tomorrow, Dec 3" / "Monday, Dec 7" / "Wednesday, Dec 9 (next week)" - the date on every chip, never
   "this/next Monday"; the card heading is "Coming up" (it looks 7 days ahead, not "this week"). test/party (+1).
   hc332 (LIVE 02/12/2026, prodpatch41): no "(next week)" either (Cory: "too much you now have the date").
   hc333 (LIVE 02/12/2026, prodpatch42 - api-push push+chatnote shipped too): CHAT ALERTS STOPPED "SOMETIMES" (Cory
   02/12: Heather's chat alerts sometimes don't come; "it should be the same for everyone not just hers"). Cause: a device
   with Microsoft's instant link (ci) was SKIPPED by Home-Brace's own chat alert, and Microsoft PAUSES a link it wants
   confirmed with a fresh sign-in (reauthorizationRequired - around when the sign-in it was made with runs out; docs:
   learn.microsoft.com/graph/change-notifications-lifecycle-events) - chatnote ignores lifecycle notices and the page only
   renewed every 12 h -> nothing either way. Heather's record (read-only, 02/12): Windows computer + Android phone, both ci
   to 05/12. FIX: (1) chat.html chatAlert -> every device, no skipInstant (removed from sendTo); each chat alert carries
   the message id (mid: chat.html got.id / forward sent.id, /api/push passes it, chatnote m.id); sw.js shows ONE alert per
   mid (in-memory Set + last 50 in the badge cache 'ph-seen-mids'; a repeat re-shows quietly: silent, renotify false, no
   badge - a push must always show something). (2) alerts.js: chatLink renews every 45 min (AWAKE) instead of 12 h;
   markInstant writes li (the link id) with ci, only when li changes or ci moves 6 h+; linksAwake() renews ALL the
   person's OTHER devices' links (li) every 45 min from any open page (localStorage ph_chat_awake), 404 -> li/ci taken off
   that entry; keepAwake() every 5 min (setInterval, on screen or not) + on visibilitychange, started by chatLink.
   Left: a Teams-app message while Home-Brace is closed on all their devices for 1h+ can still be missed (Home-Brace
   messages always alert). Tests: chatinstant 45, alerts 37.
   hc334 (LIVE 02/12/2026, prodpatch43): CHAT POP-UP (Heather 01/12 idea: "a little pop up that gave me the ability to see a preview of
   the message and reply from there ... save us from having to click off of the screen"; Cory 02/12: "deploy and build it").
   user.js chatPopPick/chatPopShow/chatPopReply: chatUnreadCheck (every minute on screen + 1.5 s after a chat alert) ->
   someone else's message, unread, under 10 min, newer than ph_chat_pop[chat] -> a card bottom right (#ph-pops): who, group
   name, the words (chatPopText, escaped), reply box (Enter sends, Shift+Enter line, Esc closes empty), Open chat, ✕. Max 3,
   newest full, others one line (click opens; a card being typed in never shrinks). Never takes focus; computers only
   (>760px); not on chat.html; waits for the chat welcome / party / feedback pop-ups. Reply: POST /chats/{id}/messages as
   them, markChatReadForUser (chat.tenantId), members -> PH_ALERTS.sendTo with mid. Sandbox: Maya Chen demo once a visit
   or #chatpop; nothing sent; window.__chatPopShow for screenshots (sandbox only). Tests: chatpop 18.
   hc335 (LIVE 02/12/2026, prodpatch44): CHAT FOR GUESTS (Cory: OMs' chats "not working ... the Las Cruces ladies" - they sign in
   as in-tenant B2B guests, #EXT# UPN). (1) chatgraph.js createChat/addPeople: Microsoft "In-tenant guest users must be
   assigned the guest role" - every member was 'owner', so a NEW chat with a guest (or started by one), or adding a guest
   to a group, was refused. guestIds(): me by my UPN, others GET /users/{id}?$select=id,userPrincipalName one at a time
   (a guest may look up by id) -> roles ['guest'] for #EXT#, else ['owner'] (lookup fails = owner, as before).
   (2) searchPeople: a 403 / Authorization_RequestDenied (guests can't list or filter the directory) -> searchTeamList():
   PH.rosterView() names/emails by word start, up to 8, each userByEmail (not found = left out). Existing chats were
   never affected. Tests: chat 134, chatgroups 28. The "emoji" report was NOT a bug: a ❤️ reaction made in Home-Brace reached
   Teams, Teams alerted her and its app said "couldn't open message" (nothing to open but the reaction). Home-Brace
   alerts on messages only, never on reactions (by design so far).
   hc336 (LIVE 02/12/2026, prodpatch45): PAYROLL PTO TOTALS (Heather: "can you have the PTO total at the bottom of each location
   like the hours do. It's a good checks and balances for me when I am submitting"). payroll.html combined(): sub/grand
   carry pto; each office's total line and All offices show hrs(pto) in the PTO column (id cpt-<gid>, cgpto), the blank
   cells after it colspan 9 (was 10) so Total and Reimburse stay put. Screen only - the download has no total lines.
   Tests: payreimb 34 (+3); payrates/paystripes source checks updated.
   hc337 (LIVE 02/12/2026, prodpatch46): HOLIDAY GARLANDS REDONE (Cory: "Its quite light and easily missed"; "I would redo all
   the garlands for each holiday"; mock-up approved: "build it in the sandbox"). holidays.js: the old per-holiday gar:
   drawings gone; GAR[k] = {ties (bracket elastic colours), g(i) (the ornament)} built from G2 parts; garlandSVG: wire
   #4A5F6E 2.4px + a light highlight, dips every 64px, a bracket (gBracket) at every dip wearing the tie colour, ornament
   at the dip's low point, 46px tall (was 24, CSS .hol-garland/.gl/.hol-admin .sgar). Ornaments full colour (no a-chase
   fade); lights glow (a-halo, resting opacity .26 so phones/reduced motion show a soft glow); a swaying part's class sits
   on its own group (a CSS animation replaces a transform on the same group). Phones still stand still (hol-lite).
   Tests: holidays 57 (+5).
   hc338 (LIVE 02/12/2026, prodpatch47): CHAT POP-UP SHOWS THE WHOLE MESSAGE (Cory: "I can't see the entire chat nor scroll in pop
   up"). user.js: .ph-pop-m no longer clamps at 4 lines; .ph-pop-msgs scrolls (max-height min(260px,42vh), overscroll
   contained) and opens at the newest message (chatPopLayout + the append path set scrollTop); chatPopText keeps 2000
   chars (was 400). The minimised card still shows one line. Tests: chatpop 19 (+1).
   hc340 (LIVE 04/12/2026, prodpatch48 - Cory "deploy"; api-push shipped too): DOUBLE CHAT ALERTS ON AN IPHONE
   (Cory's lock screen: the same "Heather Beal from Home-Brace" message twice, both "now"; "the last time we fixed this it
   made it so heather wasn't getting the notifications" -> who gets alerts is NOT changed: hc333's every-device rule stays).
   Cause: a chat message reaches a device twice (Home-Brace /api/push + Microsoft's instant link /api/chatnote, same mid);
   hc333's quiet re-show with the same tag REPLACES the first alert on Android/Windows but an iPhone ADDS it (WebKit bugs
   258922, 319860). FIX: (1) webpush.js send() = once per device (endpoint) + mid for 10 min (map ONCE, max 2000, in
   memory per server copy): a second send waits for the first and is skipped only if the first was delivered (<300);
   failed/threw -> sent after all; no mid (non-chat alerts) -> always sent; sendNow() is the old send. (2) sw.js
   closeSame(mid): a repeat first closes the open alert with that mid, then shows quietly - one alert on screen, and still
   one shown per push (iOS needs that). Tests: push 48 (+9), chatinstant 49 (+5).
   PRODUCTION hc340 = live hc338 (ce3705b, all 87 live files checked byte-for-byte first) + ONLY this fix; the SharePoint
   lock (hc339) is NOT live (seclock.js 404). Verified: stamp hc340, sw.js closeSame, 88 files match the copy, private
   files 404, roster has no phones, server UP. The sandbox is also hc340 but HAS the lock: NEXT STAMP MUST BE >= hc341.
   hc342 (LIVE 07/12/2026, prodpatch50 - Cory "deploy"; built in the sandbox first): FULL OR PART TIME FOR HOLIDAY PAY (Heather via Cory:
   "full time people become eligible for Holiday Bonus at 90 days and part time people become eligible at the one year
   mark"; the Employee Handbook 5.4 says the same - $100 for New Year's, Memorial, July 4, Labor Day, Thanksgiving,
   Christmas after 1 year, full time after 90 days; full time = more than 20 h/week). The "Holiday Bonus" IS the payroll
   sheet's Holiday pay column. payrules.js: HOL_WAIT, addYears, cleanEmp, ptOn(p, day), setEmp(list, from, pt);
   eligibleOn(start, pt) = start+90 days or start+1 year; calc uses ptOn(p, per.start). The person keeps emp:
   [{from, pt}] (people.json, every office file they're in - livePerson; mock-up S.emp): from = first day of the pay
   period the choice starts with ('' = from their first day); nothing = full time (as before). payroll.html: eligibleOn(p,
   day) / eligible(p, d, day) with pr.start on the sheet, holiday box, combined sheet, download; openN() = first pay
   period not entered (rateStarts, like a rate change) - a change made now starts there, entered pay periods keep what
   they were paid. Settings -> People: "Full or part time" column (select; words for read-only), toast "X: part time
   from #N - holiday pay from <date>. Pay periods already entered don't change."; Add a person asks it (part time = from
   their first day). Words: "90-day review" gone (90 days full time, 1 year part time). Tests: payfullpart 23 (new),
   codereview-pay + payholidays patterns updated. Checked on screen (mock-up, desktop + phone).
   PRODUCTION hc342 = live hc341 (27adb06, 88 live files checked first) + payroll.html/payrules.js only (api-push
   identical). Verified: stamp hc342, ptOn + the column live, 89 files match, private files 404, server UP. Nobody has
   emp yet = everyone full time = holiday pay exactly as before until Heather marks part-timers. NEXT STAMP >= hc343.
   hc343 (LIVE 07/12/2026, prodpatch51 - Cory "deploy"; built in the sandbox first): PRODUCTION FROM ORTHOFI EVERY MORNING. Heather via
   Cory: "make it where entering production happens at the close of each business day. We still give people the access
   to put in their own production because sometimes they like to see it in real time"; asked which counts: "Orthofi is
   what will count at the end of the day". v1/prodofi.js (PH_PRODOFI, built like proddays.js): Enter Production's TC
   Net Production for offices switched on in orthofi.js AUTO.tc ("Enter Production - TC Net Production"; way
   bh.production read from gp's ways (from:'gp'); page:'production' = never the Monthly Report's autoMonth or its
   Settings list; since [2026,12]; OrthoFi page step 3 row, its ✓ = gp's check) = OrthoFi business health production.
   refreshAt() = 6 AM New York (OrthoFi ready ~4 AM ET; a late night mustn't put an old number back). A box last
   changed in Enter Production (History how 'enter') after refreshAt stays till the next morning; otherwise OrthoFi's
   number (to the cent, also when lower). Months: this month + last month until the 5th, never before Dec 2026.
   ONCE A DAY for the practice: ph_prodofi {done: refreshAt ISO, at, by, wrote} - first visit (Dashboard or Enter
   Production, live, admin or production edit) after 6 AM ET fills; others read "done"; device gate ph_prodofi_at 1 h;
   OrthoFi failing = nothing written, not marked done. Writes PH_PROD.setOrthofi (prodstore setBatch, shared with
   setDays; History "Production from OrthoFi"; compare-and-set: a box someone saved while OrthoFi was read is left).
   Her Excel is NOT written by the fill (mirror is on live; it's compared only, retires before 2027). Enter Production:
   tcField() help + note (OrthoFi time / "Typed today by X - OrthoFi's number replaces it tomorrow morning" / "goes in
   every morning"); sandbox shows the note on every office. LIVE READ-ONLY CHECK 07/12 (Cory's Safari, chat.html):
   mode homebrace + mirror; OrthoFi bh = last typed TC to the dollar 13/16 office-months (Nov + Dec, 8 offices);
   Mansfield Nov OrthoFi higher (typed 3 PM Nov 30), Cruces LCO Dec (typed today, includes today). business-health
   only answers whole months (a Dec 1-6 range = nothing). AUTO.tc ticks are EMPTY live: after a deploy, switch on the
   6 matched offices (Carlsbad, Clovis, Hobbs, San Angelo, Lubbock, Mansfield) on orthofi.html step 3 - with Cory's yes.
   Tests: prodofi 52 (new), proddays patterns updated. Checked on screen (sandbox, desktop + phone). NEXT STAMP >= hc344.
   PRODUCTION hc343 = live hc342 (fc93cd3, 88 live files checked byte-for-byte first) + this change only (api-push
   identical). Verified: stamp hc343, prodofi.js 200, 90 files match the copy, private files 404, roster no phones,
   server UP (403). AUTO.tc still EMPTY live = nothing fills yet - switching on the 6 offices waits for Cory's yes.
   (A deploy run piped through `| head` can cut its log short - don't; check the stamp + files after.)
   07/12 (Cory's yes): AUTO.tc switched on live for the 6 (guarded save, read back; other switches untouched). Heather
   asked: Mansfield NOVEMBER TC set to OrthoFi's number (PH_PROD.setOrthofi, one cell, compare-and-set, read back;
   History "Production from OrthoFi" on Cory's visit). Her Excel (mirror) still has the old November number.
   Heather 07/12 10:38 PM: "All offices should only have production from Orthofi now. They do not continue to get
   production in their PMS. On the production dashboard we should fill it in from Orthofi (other than Medicaid)" / "For
   the monthly balance sheet they will still have stuff come from their PMS but the only thing for the Production
   Dashboard should be medicaid." -> AUTO.tc = all 8 (Cruces LCO + FFO added, guarded save, read back). Proof first
   (read-only): TC = OrthoFi bh.production 24/24 office-months Sep-Nov, all 8. First fill ran 07/12 21:35 UTC on
   Heather's visit (1 change: Carlsbad Dec cents). WRITE-OFFS (Enter Production 'adj') NOT automated: Sept typed for all
   8 matches no OrthoFi way (bs.adj 1/8, bh write-off 0/8); Oct + Nov typed 0 everywhere - asked Heather which OrthoFi
   number (if any) belongs there. Monthly Report old-system boxes unchanged (her words).
   hc344 (LIVE 07/12/2026, prodpatch52 - Cory "good to go" after the deploy ask; built in the sandbox first): WRITE-OFFS FROM ORTHOFI TOO. Heather (Clovis July + Sept Monthly Balance
   Sheet screenshots, "Adjustments Total"): "They aren't really good about updating this so the Orthofi number is the
   law"; she was checking every location's year by hand. Checked live (read-only): Clovis Jul -11,210.18 and Sep
   -6,383.40 = her screenshots; the 3 she typed 07/12 (Carlsbad Aug/Sep, Clovis Mar) = OrthoFi bs.adj to the cent
   (Carlsbad Aug typed +, OrthoFi - : her missing minus). orthofi.js AUTO.padj {way bs.adj, from 'adj', field 'adj',
   page 'production', since [2026,12]}; AUTO.tc gets field 'tc'. prodofi.js generalised: boxes() = AUTO page
   'production' with a field; ask() asks only the lists of boxes switched on; changesFor/lastChange/note take a field;
   state().on = {field: offices}; one save per month for both boxes. setOrthofi allows tc + adj. Enter Production:
   ofiField(f, label, help) for both boxes (data-ofi). Tests: prodofi 58. NEXT STAMP >= hc345.
   Switched on 07/12 (Cory/Heather): ph_orthofi auto.padj = the same 8 offices as tc (guarded save, read back; map + tc
   unchanged). CATCH-UP 07/12 (Heather: "go by OrthoFi", override the old numbers): 2026 Jan-Nov write-offs set to OrthoFi
   bs.adj ONLY where that office-month's TC already = OrthoFi bh.production: 30 changed (one setOrthofi batch = one History
   entry 'orthofi' by Cory, compare-and-set on the dry-run values, 30/30 read back), 41 already equal (all of Clovis), 17 left
   as typed (Mansfield Jan-Mar, Cruces LCO Jan-Jun, Cruces FFO Jan-Aug: OrthoFi ~0 = not on OrthoFi yet). Carlsbad Aug sign
   fixed (Heather: "definitely entered wrong"). History grew 177 -> 178, nothing dropped.
   hc345 (LIVE 07/12/2026, prodpatch53 - Cory "deploy"; 1st deploy left the server part 503 for 3+ min, the script's redeploy
   (fresh package) brought it straight back - 403 = up): NEW STARTS = ORTHOFI'S STARTS REPORT. Heather (Carlsbad Nov Monthly Report showed
   "OrthoFi says 20 - 23 was typed"; her Starts report: STARTS 23): "It should be coming from the 'Starts' report". That report =
   every contract signed in the month, every type; the 30/11 rule (re-treatments/limited only over $4,500) left out Carlsbad's
   3 small re-treatments. Checked live Nov, all 8: contracts signed = OrthoFi start-counts total 8/8, = Heather's 3 typed Novembers
   (Carlsbad, Lubbock, Cruces LCO). orthofi.js ways starts: stt.all first (typeCount all groups); PROVEN/AUTO.starts = stt.all;
   stt.heather kept to compare. monthly.js help text. After deploy the Monthly fill (last month + this month, never typed/final)
   moves an OrthoFi-filled November up to the full count - but by deploy time Heather had typed San Angelo Nov herself (= full
   count) and Hobbs Nov was already FINAL (03/12) at the old rule's number, so the fill leaves it; Heather said yes -> set to the
   full count (guarded save on 20/orthofi, still final, a month note says why, read back). Live check after
   deploy: stt.all Nov = 23/24/22/29/22/22/11/18 for the 8 offices. NEXT STAMP >= hc346.
   hc346 (LIVE 07/12/2026, prodpatch54 - Cory "deploy"; built in the sandbox first): MONTHLY OVERVIEW ORDER. Heather (idea, Monthly Report Overview): "Could you put the
   'Worth a conversation' at the bottom of the page? I want to see the stats above that." overviewHTML builds that card into tk and
   adds it after the office table (status, headline, tiles, streaks, table, then Worth a conversation); the tour walks the table
   first. Checked on screen desktop + phone (no sideways scroll). NEXT STAMP >= hc347.
   hc347 (SANDBOX 08/12/2026 - live is hc346): A ROLE'S NAME, NOT A PERSON'S - IN CHAT, POP-UPS AND PHONE ALERTS. Cory (Heather's
   chat header "Clovis Treatment Coordinator"): "Thats not right, and I've said a few time I don't want that anywhere." The 12/11
   rule (user.js staffName) only named the signed-in person. Now: chatgraph.js nameOf(email, msName, id) for a chat's people,
   people search and lookups by email (staffName, remembered by id = FIXED); byId() for message senders, reactions, group
   notes, last-message 'from'. chat.html: waits for the staff list (max 4 s) before the first list; dress() takes the chat's
   person's name; ME = staffName. user.js ph_names {byId, byMs, at}: namesRefresh() once a day per device (Graph $batch over
   the staff list's emails, User.ReadBasic.All - checked live read-only 08/12: 34 emails, 200s) + namesNote() from Chat;
   pop-up cards: knownName(uid, who). sw.js personTitle(): a chat alert's title (tag hb-chat) swapped via cache store
   ph-badge/ph-names (byMs) - the server push still sends Microsoft's name. 6 change (4 TC mailboxes, Lubbock Marketing,
   Financial Coordinator Lubbock); CLINIC logins keep theirs (12/11 decision). test/chatpop +4.
   hc348 (SANDBOX 08/12/2026, with hc347 - live is hc346): CALL OPENS THE TEAMS APP. Cory: "when you launch a call it always
   opens teams ... yes open the Teams app directly with the message to who you want to call". chatgraph.js appLink(url):
   https://teams.microsoft.com/l/... -> msteams:/l/... ('' otherwise). chat.html Call: openApp() (hidden <a> click, same
   page, no new tab) + toastLink('Opening Teams to call <names>…', 'Teams didn’t open? Use Teams on the web' -> the old
   https link), 9 s, clickable (.toast.act). Teams still asks "Start call?" - its own, can't be skipped. Calling INSIDE
   Home-Brace would need Azure Communication Services + IT - not built. Teams showing an old surname (Haley: Microsoft
   says Haynes 08/12, Teams app showed Gossett) = Teams' own saved copy; sign out/in of Teams. test/chat +6.
   hc349 (08/12/2026, with hc347+hc348): CLINIC LOGINS SHOW THE PERSON. Cory: "Always the person name ... I've said this
   before". user.js staffName: the /clinic/ exception removed - Lubbock Clinic, CL Clinic, SA clinic -> the person on the
   staff list for that address (Shayna, Monika, Klorissa). RULE: never a role's, mailbox's or clinic's name anywhere - always
   the person. test/peoplekey updated.
   hc347+hc348+hc349 LIVE 08/12/2026 (prodpatch55; live == f176dfc checked first, 89 files; after: 90 files match, server UP).
   hc350 (SANDBOX 08/12/2026 - live is hc349): A PHOTO ON THE CHAT POP-UP CARD. Cory: "in window pop of chat to reply to
   message on same screen you don't see the avatar photo of that person it just has their initials". The card only had
   Microsoft's id. user.js: ph_names.mail {msId: email} for every staff-list person (namesRefresh; an old cache with no mail
   refreshes at once), knownMail(id); popFace(av, p): photoFor(email) like the chat page, else (live) popPhoto(uid): Graph
   /users/{id}?$select=mail (User.ReadBasic.All, remembered) then PH_STORE.getAll([ph_face_<em>, ph_me_<em>]) - getAll, NOT
   get (get keeps the whole row in localStorage); admin face wins; kept in ph_faces/ph_photos as loadPhotos does. Initials
   until then / without a photo. Also: a pop-up reply's phone alert title = staffName (was Microsoft's role name).
   test/chatpop +9. Checked on screen (sandbox, made-up photo). hc350 LIVE 08/12/2026 (prodpatch56; live == e9965f2 checked
   first; after: 90 files match, server UP). NEXT STAMP >= hc355 (hc354 = Monthly tiles vs last year).
   IMPORT GOALS FROM A SPREADSHEET (hc351 LIVE 09/12/2026, prodpatch57; live == 1be3dd0 checked first; after: 91 files
   match, server UP; Cory: "build it" after the mock-up, then "deploy"). NO goals loaded yet - the screen only.
   Leadership built "2027 Production Goals v1" outside Home-Brace (6 tabs: Summary, Monthly Plan, Historical Data,
   Assumptions, Promo Planning, Minimum Prod; Cory's Mac only, real figures - never commit). Its 2026 rows = Heather's
   dashboard (Medicaid offices = TC + Medicaid). v1/goalsimport.js (PH_GIMPORT) in Admin -> Production data -> Plan the year,
   under Step 2: "Import them from the spreadsheet" opens the walk-through IN the card (prodadmin GIMP flag; after each
   render prodadmin calls PH_GIMPORT.paint([data-gimp])). Reads by WORDS: a month-header row (Jan..Dec) = a table; office
   column = the left column most like Admin's offices (the year's own list); metric = the other left column or the table's
   title; one-number tables (case fee) = a heading row over an office column. 1 File (year = latest year in a goal row;
   only set-up years) -> 2 Offices (same / close / total skipped / ASK with best guess; answers by normalised name) ->
   3 Rows (rowScore guesses + the file's numbers, Yes / Pick another row; production days NEVER from a file - Cory 09/12)
   -> 4 Check & save per office (planFor -> planSave preview; blue = changes; "Worth a look": Medicaid split, missing /
   #DIV/0! months kept, $0 goal or 0 days vs Home-Brace's days). Save = planSave(year, office, plan, {file}) -> History
   "Goals imported from “file”", Undo = formulaUndo. A file month equal to Home-Brace is left as is (re-import = 0 changes).
   MEDICAID: total kept exactly, Medicaid keeps its current share, TC = rest (split()) - STILL WAITING on Heather+Jessica
   (A as built / B: they send Medicaid goals). Other spellings of an answered name are found (sameWord: same letters any
   order, or 1 letter off): the real file has "Cruces - Legacy FOLC" (plan tab), "Legacy FLCO" (fee), "FOLC" (days) - all
   Cruces FFO once answered. Remembered in PH_STORE 'ph_prod_import' {offices, rows (year as yyyy)}. Read-only node run
   on the real file 09/12: guesses right (2027 committed goal / 2027 stretch goal / Assumptions 2027 Assumed Case Fee), 7
   offices same, Combined skipped, only Legacy FOLC asked (guess Cruces FFO), 12 months + fee for all 8. Also fixed:
   planModel's ✓ planned ignores a save that was undone. test/goalsimport (33). Mock-up page deleted. Live check 09/12
   (read-only): the Schedule has Cruces FFO 4 + LCO 7 days in Mar/Apr 2027 (their sheet: 0). Loading the REAL 2027 goals
   on the live site = a live data write: Cory's yes, office by office in the screen, after "deploy".
   HEATHER ANSWERED 09/12 (via Cory): "No medicaid goal" (everyone cares about the end result; the sheet's Medicaid
   column is history for anticipating) and "Legacy is Cruces FFO". hc352 LIVE 09/12 (prodpatch58; live == 48b1ff7 checked
   first; after: 91 files match, server UP; the live screen re-reading the 2027 file finds 0 changes in all 8): split() = whole goal in the TC goal,
   Medicaid goal $0 (total = the file's goal; the dashboard only ever shows the total). 2027 GOALS LOADED LIVE 09/12/2026
   (Cory: "Can you just put the 2027 data in automatically?"): Cory's live Admin in Safari, the file read by the page's
   own PH_GIMPORT + Heather's rule inline, dry run (8 offices, total = file every month, days untouched) -> per office a
   guarded planSave (re-preview == dry run) -> 8 History entries "Goals imported from 2027 Production Goals v1
   saved.xlsx" by Cory Lawing 15:16:50-15:17:08Z -> reload + read back: goal, stretch, case fee = file for all 8,
   Medicaid goal 0 x12 (Carlsbad, Clovis, Hobbs, Cruces LCO). Replaced Jessica Lynch's 03/11 Plan-the-year saves for
   Carlsbad + Clovis (Undo in History brings them back). Answers NOT saved to ph_prod_import (next file asks Legacy once).
   MONTHLY REPORT TILES vs THE SAME MONTH LAST YEAR (hc354 LIVE 09/12/2026, prodpatch60; live == 48847d1 checked first;
   after: 91 files match, server UP; live read: Nov "▲ 26% vs Nov 2025" / exams "▼ 1% · 5 of 8 offices", Oct ▲ 6% / ▼ 26%; Cory: "compare to the corresponding month of the
   previous year instead of the month prior ... Oct 2025 compared to Oct 2026", then "Once fixed push to deploy you don't
   have to ask"). ph_monthly_2025 does NOT exist (the Monthly Report starts 2026; Heather's monitor reports are 2026 only).
   Produced %: PH_PROD.dashboardData(y) act vs ly (Heather's production workbook both years, all 8 offices; loaded with the
   goals in loadGoals -> DLY). Live check 09/12: dashboard act == Produced (gp) to the dollar for the non-Medicaid offices;
   Medicaid offices differ a little (the dashboard's Medicaid row != mdp). New patient exams %: OrthoFi business-health
   keptNewPatientExam this month vs the same month last year (bh.kept both years, lyExams/examsFor, LIVE only); 2025 is in
   OrthoFi only for Carlsbad, Clovis, Hobbs, Lubbock, San Angelo -> "· 5 of 8 offices". Typed npe (Heather) != any OrthoFi
   count exactly (bh.kept 6 of 15 office-months), hence one source both years. A month still going: "vs Dec 2025 once Dec
   is over". The Year tab's last-year arrows still read ph_monthly_<y-1> (empty for 2025).
   hc355 (LIVE 09/12/2026 with hc356, prodpatch61): (1) VALUE SECTION PAYROLL = EACH OFFICE ONCE A MONTH (Cory: "13 Payroll
   sheets to 8 in the value section"; Nov had 2 payrolls: 8 sheets Nov 16-17 + 5 on Nov 30, 3 more Dec 1 -> review.js
   paySheets() counts the offices that sent payroll in the month, a Set; sandbox sample 16 -> 8). (2) DOCUMENTS RENAME
   (Heather: "Is there a way to rename the documents uploaded in Home Brace? ... OMs who uploaded documents and I would like
   to name them appropriately"; Cory: build it): docs.js rename(item, typed) + renameTo() - FILES ONLY (never a folder: see
   the Payroll "Heather" note), fenced to inside Home-Brace Documents, ending kept (.pdf stays .pdf, typed ending not
   doubled), one PATCH {name} ?conflictBehavior=fail (a taken name is refused - nothing replaced), same item id = same
   place, versions, link, "who can see it". documents.html: Rename button (managers; also in Sensitive Material) between
   Move and Replace; dialog = name box without the ending + ".pdf" beside it; Enter renames; unchanged name just closes.
   Nothing in the app finds a Documents FILE by name (Payroll/TC are other bases). Tests: docs.test.js 6d2 (13).
   Checked locally with a pretend SharePoint, desktop + phone (Word rows wrap Remove to a 2nd line on a phone - fine).
   NEXT STAMP >= hc358 (hc357 = the Monthly Report's Summary, below; hc356 = alerts made steady).
   hc356 (LIVE 09/12/2026, prodpatch61 - Cory "deploy"; live == 6555ede checked first, 91 files; after: 91 match, server UP,
   403, no phone, knock 202 in 0.23 s, recorder answers (copy 61f7ac from 20:22Z), fresh page alerts.js hc356 chatTag ==
   server chatTag): ALERTS MADE STEADY
   (Cory: "I keep receiving double notifications" + "Heathers notifications are hit or miss ... make it stable", then
   "What about heathers issue thats the main one"). EVIDENCE (read-only, 09/12): Cory = 1 device (iPhone) + 1 Microsoft
   link (…4fa349, matches); Heather = Android phone + Windows computer (Chrome, fcm), both with links; chat member emails
   == device-record keys for all pilot people (not the cause). /api/push same-mid pairs from one client: 201 then 200 x3
   (the server's send-once works on a warm copy). Microsoft docs (change-notifications-delivery-webhooks / -lifecycle):
   answer within 3 s or it retries (up to 4 h, backoff); >10% over 3 s in 10 min = "slow" (new notices held 10 min),
   >15% over 10 s = "drop" (lost); an expired link token = notices held, then sent once renewed (late backlog).
   CAUSES + FIXES: (1) every chat alert had ONE tag 'hb-chat' -> on Android/Windows each new chat alert REPLACED the
   last (3 people writing = 1 alert) -> per-conversation tag 'hb-chat-'+djb2(chatId) base36 (alerts.js chatTag ==
   chatkeys.js chatTag; sw.js/user.js accept /^hb-chat/). (2) a Home-Brace chat alert read each person's devices from
   SharePoint AFTER sending - a phone put away / page closed in that 1-2 s dropped it -> alerts.js warmDevices() (chat.html
   openChat) keeps the lists (5 min fresh, used up to 30 min); sendTo fires known devices at once (keepalive), then reads
   fresh and adds only new devices. (3) a sleeping sender answers Microsoft late (slow/drop/retry) -> every live page knocks
   (empty POST /api/chatnote, 202, nothing done) at most every 4 min via keepAwake (warmServer); chatnote waits 1.5 s for
   sends (was 2.5). (4) late Microsoft notices (backlog after a paused link, retries) re-alerted messages Home-Brace had
   already alerted (an iPhone can't merge) -> chatnote: no alert for a message older than 30 min (STALE_S, noted 'old');
   webpush send-once window 10 -> 30 min. (5) FLIGHT RECORDER api-push/diag.js: last 400 events per server copy (push /
   note / life / answer / hello: status, once, age, ms, 6-char hashes only, link-id tails) - read: POST /api/push
   {idt, diag:true} (signed in). (6) CORY'S iPHONE TEST 09/12 21:04/21:15 CET: same mid 10.5 min apart (server sent both,
   201/201) -> copy 2 REPLACED copy 1 (sw.js closeSame works on his iPhone, after the worker slept). So his doubles "both
   now" = two copies arriving TOGETHER: the second looked for the first before the phone had shown it -> sw.js handles
   pushes ONE AT A TIME (QUEUE; each waits for the one before, max 3 s). Test written first, failed, then passed. LEFT (can't be fixed with the person's own sign-in): a message typed in the TEAMS APP
   while none of that person's Home-Brace pages has been open for ~1 h (link paused) doesn't alert - only an app-level
   (application permission, Microsoft protected-API approval) link would. Cory 09/12: NO request to IT/Adam for it - don't offer again;
   watching for doubles/misses instead (when he reports one: read the recorder for that time). Tests: alerts 42, chatinstant 54, push 48.
   hc357 (LIVE 09/12/2026, prodpatch62 - Cory "Buiilt it and deploy"; live == e0c2b04 checked first, 90 files; after: 90
   match 558f4dd, stamp hc357, 403, no phone field, knock 202): MONTHLY REPORT SUMMARY = OVERVIEW + RESULTS IN ONE TAB
   (Jessica: "combine the overview and results pages ... Think of it as an exec summary of the previous month's
   performance" + "get rid of AR Ratio"; mock-ups A (whole practice) / B (office by office) sent; Heather: "make the stuff
   in B collapsible so it looks like A but if I press an arrow it drops down the B information"; Cory: "They will want the
   Quarter Month or Year Ability for sure"). Spec docs/superpowers/specs/2026-12-09-monthly-summary-design.md, plan
   .../plans/2026-12-09-monthly-summary.md. WHAT: tabs = Summary (first for whoever sees many offices; after My report for
   an office manager) / One office or My report / Settings; old links #overview, #results, a remembered 'overview' all open
   the Summary; coming to the tab = All offices together (if more than one). yearHTML IS the Summary: Month / Quarter / Year
   + office chips stay; four blocks (Production & collections, A/R, Practice health, Medicaid - Medicaid offices only) with
   the practice tiles, then arrows (<details class="yfold">, remembered per device in YOPEN): "Each office" (all offices
   only; offTable() rows via offWin(o,y,A,B): flows add up, balances = latest month, OECD averages, % from the totals; a
   total row = the tiles; press a row = open that office) and "Month by month" (the charts + the months sheet). Practice
   health now has tiles too (charts moved under its arrow). Month of all offices only: the asks + reports-in line on top
   (topHTML), Worth a conversation at the bottom (talkHTML). Gross production tile compares with the same month last year
   (Production Dashboard actual vs its "last year"; quarter/year: the finished months, "vs Oct–Nov 2025"); New patient
   exams with the same month last year. GONE: overviewHTML, the dollar banner ("$78k more production needed"), the six
   Overview tiles, "On a roll" strip + table flame (the office banner stays), A/R ratio everywhere (calc + goals.ratio
   kept). Phone: the office column of the office tables stays pinned while it scrolls sideways (.otab only - the months
   sheet keeps its shaded rows). FINAL REVIEW FIXES (fresh reviewer): (a) BALANCES for all offices over a quarter / year =
   balMonth(): the latest month EVERY office with the balance has it (OrthoFi fills 5 offices' A/R nightly, 3 type at month
   end - mid-December "end of Dec" counted 5); the office rows take the SAME month (offWin bm), so rows add up to the tile.
   (b) the Summary OPENS ON MONTH (last month): period key renamed ph_monthly_rp -> ph_monthly_per so the Year people left
   Results on isn't carried over; picks after are remembered. Tests: monthly 123, codereview-mkt 27.
   hc358 (SANDBOX 11/12/2026 - live is hc357; Cory "fix it in the sandbox"): TC CONSULT SLOTS ONLY ON DOCTOR DAYS. Selene: "on
   the TC tracker for Carlsbad ... 39 booked out of 160 slots but Carlsbad works 11 days 8 slots each day wouldn't that be 88
   slots not 160?" Checked live read-only (Cory's Safari): Carlsbad Dec = 23 weekdays, 11 doctor days, 9 Yellow Dot, 3 closed;
   the slots went to every day not marked Closed (tc.js openFrom), Yellow Dot days included -> 20 x 8 = 160. Same at every
   office using slots (Hobbs 160 vs 88, San Angelo 200 vs 100, Clovis 144 vs 64); our rule since hc76, not her mistake.
   tc.js slotDayFrom(office, hours, sched) = the production days' rule (proddays.js): open, not Yellow Dot, a doctor on the
   Schedule (an event-only day = none); a day the Schedule hasn't filled in keeps the usual number; Schedule didn't read =
   every open weekday as before; a day set by hand still wins. tc.html slotDayFn() for every slot count (Today, Numbers, By
   office, Slots tab, day dialog); isOpenFn stays "office open" (a Yellow Dot day isn't "closed" - consults logged then still
   show: 12 of Carlsbad's 39 December consults are on Yellow Dot days, mostly Medicaid, and still count as booked -> 39 of 88).
   Words: Slots tab "Usual slots on a doctor day", days read "No doctor" (+ how to give one slots), Today "no doctor on the
   Schedule, so no consult slots", How each number is counted. Phone: the Slots month is a little wider so "Closed" / "No
   doctor" fit (they were cut off). Past months change too (Carlsbad Nov 132 -> 68). Tests: tc 217. NEXT STAMP >= hc359.
   HEATHER 11/12 (asked if TCs see consults on Yellow Dot days): "Sometimes on yellows they do vurtual consults so that is
   correct" - the Schedule is right; Yellow Dot days start with no slots, their consults still count as booked, and a TC
   gives a virtual-consult Yellow Dot day slots by hand on the Slots tab.
   hc358 LIVE 11/12/2026 (prodpatch63, Cory "Deploy"; live == 558f4dd checked first, 90 files; after: 90 match 7072647, stamp
   hc358, orthofi 403, chatnote 202, no phone field, private files 404). Live read-only check with the deployed tc.js against
   the real Schedule: December slots Carlsbad 160 -> 88, Hobbs 160 -> 88, San Angelo 200 -> 100, Clovis 144 -> 64.
   hc359 (SANDBOX 11/12/2026 - live is hc358): DASHBOARD STARTS FROM ORTHOFI. Heather: "This starts number is an estimation
   from when we first started. Now that we have OrthoFi API, could we make it the real number? I had the OM in Hobbs asking
   why Home Brace said 7 starts but they had 9". The starts were her book's estimate (needed/day x days worked + "Current #
   of Starts Ahead or Behind" = production ahead/behind / average case fee). Medicaid: "let's do only starts from Orthofi. We
   do count the medicaid dollars toward the overall goal but not toward their bonus" -> OrthoFi only (it has no Medicaid
   types; the card's goal is already the private-pay one), goals unchanged. v1/startsofi.js (PH_STARTSOFI): from
   AUTO.starts.since (Nov 2026) a month's starts = the Monthly Report's rule (ways().starts 'stt.all', every contract signed),
   asked by the dashboard itself (live only; device cache ph_ofstarts_<ym>: this month 30 min, a finished month 12 h; OrthoFi
   down = older kept answer, else the estimate stays); offices = the OrthoFi location map. index.html: applyStarts() after
   load and at the end of takeHB (every repaint), startsWait() (first paint waits <= 6 s), group sOfi, the card footer says
   "Counted in OrthoFi" / "Estimated from production" / "Nov-Dec counted in OrthoFi · Jan-Oct estimated", the "Where these
   numbers come from" note; sandbox markDemo only. Read-only live check (Cory's Safari, the new code against real OrthoFi):
   Nov = the Monthly Report's New starts for all 8; Dec so far Carlsbad 7, Clovis 8, Hobbs 10, Lubbock 12, San Angelo 9,
   Mansfield 13, Cruces LCO 10, Cruces FFO 8 (the estimate had Clovis 3, San Angelo 4). Spec + plan
   docs/superpowers/{specs,plans}/2026-12-11-dashboard-starts-orthofi*. Tests: startsofi 34. NEXT STAMP >= hc360.
   HEATHER on the past months: "from now on" (no 2026 redo; OrthoFi covers Mansfield only from Apr, Cruces LCO from Jul,
   Cruces FFO from Aug anyway) - November kept (= the Monthly Report's November). Offices don't type starts in Enter
   Production; only Medicaid starts (x Medicaid case fee = Medicaid production toward the goal) - unchanged.
   hc359 LIVE 11/12/2026 (prodpatch64, Cory "Deploy"; live == 7072647 checked first, 90 files; after: 91 match 9afca43, stamp
   hc359, orthofi 403, chatnote 202, no phone field, private files 404; the deployed startsofi.js run read-only in Cory's
   Safari: Dec Carlsbad 7, Clovis 8, Hobbs 10, Lubbock 12, San Angelo 9, Mansfield 13, Cruces LCO 10, Cruces FFO 8).
   hc360 (SANDBOX 11/12/2026 - live is hc359): PAYROLL "DOWNLOAD FOR GUSTO". Cory: "give Heather the ability to download the
   Payroll in format for Gusto so she can automatically upload" / "Excel download like we have and also Gusto Format
   Download" (the practice's payroll software is Gusto). Combined sheet: "⬇ Download for Gusto" beside the Excel one ->
   dialog: one file per Gusto company = one section (offices entered together = one file), only sent sheets, a Download
   per company, "Left out: X (no Employee ID / not on the staff list / two people with that name)". Format = Gusto's own
   "Import payroll data" file (sample: a Clovis timesheet Cory downloaded from Gusto, on his Mac only - real names, never
   commit): 18 columns in its order, no BOM, CRLF. regular_hours = Regular + ER hours (Heather: "ER hours equal 1 per
   patient seen and are regular hours"); overtime = OT wk1 + wk2; holiday_hours (someone paid holiday in hours);
   vacation = PTO; sick; bonus = the row's Total (Gusto has one bonus column); reimbursement = Reimburse; personal_note
   and title empty; doctors left out (Heather: "leave doctors out"). WORKER CODE = the staff list's Employee ID (Cory:
   "are you sure we don't have employee id somewhere?" - checked: the list's IDs ARE Gusto's codes, 7 of the 10 in the
   Clovis file); Admin -> People's Employee ID wins (user.js rosterView now passes it as empAdmin - its own field, empId
   untouched because celebrations/usage key by it). Payroll person -> staff list by email, else name / _was / nickname
   (Payroll's own names carry nicknames: 'Alexandra (Lexi)'), one match only. payrules.js GUSTO_COLS, gustoRow, gustoCsv,
   gustoCode, gustoName, gustoNames; payroll.html gustoRoster (mock-up: made-up codes, the newest person per office has
   none), gustoFiles, gustoDlg, gustoSave. Live read-only check 11/12 (Cory's Safari): 72 people on Payroll sheets, 5
   would be left out today (4 on the staff list with no Employee ID, 1 not on the staff list) - list given to Cory.
   Checked in the mock-up: all 22 Gusto rows = the Excel download's Total, Reimburse, hours. Not yet tried in Gusto
   itself: the first real upload should be one office, checking Gusto's preview (title is left empty). Tests: paygusto 37.
   LIVE DATA 11/12/2026 (Cory: "Yes add them"): the two Clovis codes from Gusto's file. (1) Jamy Aguilar (added in Admin,
   slot name:jamy aguilar): Employee ID c97977 through Admin's own editor (AD.profile + setField('emp') + saveUser) in
   Cory's Safari Admin tab - read back: ph_people 30 -> 31 slots, only hers new (same teams/office/role as the list),
   ph_roster_extra unchanged; bell "Access changed" to admins only. Her list row was NOT changed (an empId there would
   move her personKey). (2) Trinity Moccabee (on Clovis Payroll, not on the staff list): added via PH.saveRosterExtra
   with Admin's own row shape {name, role 'Clinical Asst', email '', empId '9be296', offices Clovis, teams Staff,
   Active} - not Admin's Add button, which would have sent everyone "joined Clovis" - read back: staff list 72 -> 73,
   earlier rows + removed + ph_people unchanged. After: 3 on Payroll with no Employee ID (Carlsbad, Cruces LCO, Zihua) -
   list given to Cory for Heather.
   hc360 LIVE 11/12/2026 (prodpatch65, Cory "Deploy"; live == 9afca43 checked first, 91 files; after: 91 match db528f6, stamp
   hc360, orthofi 403, chatnote 202, no phone field, private files 404; the deployed payrules.js gustoCode run read-only in
   Cory's Safari Admin tab over all 72 Payroll people: 3 without an ID (Carlsbad, Cruces LCO, Zihua), Jamy c97977,
   Trinity 9be296). Still not tried in Gusto itself.
   hc361 (SANDBOX 14/12/2026 - live is hc360): "# OF A/R ACCOUNTS" (arn) FROM ORTHOFI. Cory (in the dm-cpq session): "Numbers
   of Account A/R Patients should update moving forward ... It has to go in and count line per line as well for total count";
   "Don't suggest something different than what we have"; "Don't we do a thing where it fills out but they can flag if its
   different?" (= "Looks wrong?", hc323). orthofi.js PROVEN.arn + AUTO.arn = 'par.rows' (every line on OrthoFi's Patient A/R
   list, as of the month's last day; lists ['par']; since [2026,12] = November and before keep what was typed). Ticked office by
   office on the OrthoFi page (map.auto.arn - NOTHING ticked live yet). No old-system box (Cory's Hobbs/RIP ruling, "they can
   just flag as wrong and tell heather so she can update!"): Mansfield / Cruces FFO / Cruces LCO press "Looks wrong?", Heather
   picks Use / Keep OrthoFi's. Delinquent % (deln / arn) then divides OrthoFi by OrthoFi. BEFORE TICKING ANY OFFICE: compare
   par.rows with November as typed (5 offices typed by Heather; Mansfield, Cruces LCO, Cruces FFO by their office managers)
   and Heather's Sep/Oct sheets (in the record as "Excel import"); tick only the offices that match
   (heathers-numbers-are-the-reference). Figures stay out of this public file. CHECKED 14/12 (read-only, Cory's Safari,
   par.rows vs the record, Sep-Nov): San Angelo exact all 3 months; Lubbock exact Sep + Nov, Oct 1 off; Clovis exact Oct +
   Nov, Sep 4 off; Mansfield exact Sep + Oct (Heather's), Nov 1 off (typed by its OM). NO MATCH: Carlsbad and Hobbs (typed
   ~190 more every month - likely Medicaid accounts outside OrthoFi, not proven), Cruces FFO (OrthoFi has a fraction - old
   software), Cruces LCO (exact in Oct only; Sep/Nov include old-software accounts). No other way in ways().arn matches
   those four either. Tests: orthofi 109, monthly 126.
   hc361 LIVE 14/12/2026 (prodpatch66, Cory "Deploy and tick all 8" in this session; live == db528f6 checked first, 91
   files; after: 91 match 0927923, stamp hc361, orthofi 403, chatnote 202, no phone field, private files 404). ALL 8 TICKED
   (Cory, after seeing the table incl. Carlsbad/Hobbs/Cruces: "Swithch on everyone!"): ph_orthofi.auto.arn = the 8 offices -
   dry run (13 switches x 8, map 9 ids, nothing lost by cleanMap), one guarded PH_STORE.update in Cory's Safari (aborts if
   any switch or the map changed), read back: arn 8, the 13 others unchanged, map 9, by Cory Lawing 11:21:56Z. The December
   fill happens on the next Monthly Report visit by someone who can type (at most every 3 h per device). Carlsbad, Hobbs and
   both Cruces offices will show ~80-200 fewer accounts than they type -> "Looks wrong?" each month (Cory's rule); their
   Delinquent % reads higher. An OrthoFi page opened BEFORE hc361 would drop auto.arn on its Save (old cleanMap) - reload first.
   hc362 (SANDBOX 14/12/2026 - live is hc361): "# OF INSURANCE A/R" (iarn). Cory: "And Number of Insurance A/R (can we get
   that)" -> asked separate box or one combined count -> "Separate box". monthly.js FIELDS iarn "Number of insurance A/R"
   (#, orthofi, month-end, right after arn) with since [2026,12]: fieldsFor(office, settings, y, m) leaves a box out of the
   months before its own since (no empty box on November or earlier reports, none in the send check); SINCE takes it too
   (sandbox sample, "tracked from"). No month given = every box, as before. Delinquent % stays patient accounts only (deln/arn).
   orthofi.js ways iarn: iar.rep (claims in OrthoFi's own Insurance A/R report statuses = the claims the proven A/R total
   par+iar.rep adds up), iar.bal, iar.rows (every line - paid claims too, 1,000+ per office, not used); PROVEN/AUTO iarn =
   iar.rep, lists ['iar'], since [2026,12] (December on). Nothing to prove it against: Heather's sheets never had an insurance
   count. No old-system part (offices flag "Looks wrong?", Cory's rule). Sandbox sample DEMO_V 10 (made-up count, no extra
   R() so the story numbers don't move). Checked on screen: December report shows it after the patient count, November none
   (desktop + phone, no sideways scroll); OrthoFi page step 3 lists its switch. Tests: monthly 132, orthofi 114, all green.
   ON DEPLOY: prodpatch67 (live == 0927923 checked first); switching it on = ph_orthofi.auto.iarn for the offices Cory names
   (dry run, one guarded save, read back) - his yes in this session. An OrthoFi page opened before hc362 would drop
   auto.iarn on its Save - reload first.
   hc362 LIVE 14/12/2026 (prodpatch67, Cory "Deploy, tick all 8"; live == 0927923 checked first, 91 files). The first run
   failed at Azure's upload ("Failure during content distribution") and changed nothing (still hc361, server up); the
   second run deployed. After: 91 match 5748ddf, stamp hc362, orthofi 403, chatnote 202, no phone field, private files 404.
   ALL 8 TICKED: ph_orthofi.auto.iarn = the 8 offices - dry run (14 switches x 8, map 9, nothing lost by cleanMap), one
   guarded PH_STORE.update in Cory's Safari, read back: iarn 8, the 14 others unchanged, map 9, by Cory Lawing 12:49:22Z.
   December fills on the next Monthly Report visit by someone who can type.
   RIP IS SETTLED - NEVER ASK HEATHER/CORY HOW THEY COUNT IT AGAIN (Cory 14/12: "We have told you many times how we do
   RIP!"). Their rule: RIP sold = the "Retainer Insurance Program" line item on the contract (ledger > view contract).
   Home-Brace fills it from OrthoFi; an office whose number differs (Hobbs sells RIP to Medicaid patients outside OrthoFi)
   presses "Looks wrong?" and Heather updates it (Cory 01/12: "they can just flag as wrong and tell heather so she can
   update!"). That process ran for November (checked read-only 14/12): Heather set her own numbers where OrthoFi differed.
   Only loose end: Cruces LCO November - its office manager wrote a note ("We had 7") instead of pressing "Looks wrong?", so
   it still shows OrthoFi's number (a final month - changed only on Cory's or Heather's word). NEXT STAMP >= hc363.
   hc363 (SANDBOX 15/12/2026 - live is hc362; Cory "Yes, fix it"): "$ 90+ DAYS PAST DUE" (ar90) = ORTHOFI'S DELINQUENT REPORT. Cory:
   OrthoFi's report for Carlsbad was about twice Home-Brace's number - "Tell me whats wrong". MY MISTAKE from 01/12: it used A/R by
   age's 91+ (only the slice of money that is itself over 90 days old, + insurance) although he had said "its the (Past Due
   Amount)"; it went on without being matched to a report. Now way 'del.d90' = the Delinquent list's whole pastDueAmount of every
   plan with daysPastDue >= 90 (its own "90+ Days" filter = 90..9999; first built as 91, corrected in hc365), patients only (no insurance: Cruces LCO's OrthoFi part becomes 0), snapshot:true like deln (the
   list is today's: this month, last month until the due day). Ticks (auto.ar90, 8 offices) stay as they are - NO live write
   needed; December corrects itself at the first fill after a deploy. November is FINAL and was filled the old way: the list has no
   past dates, so only Heather can correct it. A/R by age (pa_/ia_91) unchanged; the box says "Everything past due on accounts
   90 or more days late" (FIELDS say:true), the Summary's A/R note says how it differs from 91+. Sandbox sample DEMO_V 11. Live
   read-only check with the new code: all 8 fill, November nothing. PROVEN 15/12 against the report itself (portal Reports -> Delinquent,
   hash #14/Month/YYYYMM/<practice>/0/<location>/.../90,9999/..., Cory signed in, totals only): Hobbs and Lubbock to the cent;
   Carlsbad's report = his number to the cent, same accounts as the feed except one that left it since the overnight update;
   Clovis, San Angelo same accounts. Tests: orthofi 121, monthly 146.
   WHEN THE MONTHLY REPORT FILLS: only when someone who can type in it opens it (no clock) - on 14/12 the last December change seen
   was 09/12; filled again 15/12 16:10Z (arn + iarn in for all 8). Offered Cory a once-a-day fill from any page - not answered yet.
   hc364 (SANDBOX 15/12/2026 - live is hc362): THE 26% SAYS WHERE IT COMES FROM. Heather (Summary, November): "How ... does it know its
   up by 26%. Is it getting the info from Orthofi? I don't see that the numbers are filled in from last year when I scroll back."
   Answer (checked live, read-only: 26.4%, all 8 offices): the Production Dashboard, both years (its actual vs its "last year",
   Heather's own production numbers) - not OrthoFi; only New patient exams' % is OrthoFi's. The Monthly Report starts January
   2026, so 2025 is empty there. Screen: a small line under each arrow ("from the Production Dashboard" / "from OrthoFi": yoyTxt
   src) and, on a period before any of those offices' first report, "Nothing here for November 2025. The Monthly Report starts in
   ..." (notYet(), from the reports themselves; per office too) instead of "0 of N reports in". Tests: monthly 141.
   hc365 (SANDBOX 15/12/2026 - live is hc362): GROWTH vs LAST YEAR = AFTER WRITE-OFFS, BOTH YEARS. Cory on the 26%: "Are you sure the
   number is correct ... It needs to be correct" -> it was NOT (my mistake, hc354): the book's "2025 Net Production" is AFTER
   write-offs (= OrthoFi's net, bs.np, to the cent: 5 offices x 5 months checked; Medicaid offices + starts x fee), this year's
   "actual" is BEFORE them. Heather's own row "2026 Actual YOY Adjusted % of Growth" = (actual + write-offs) / last year -> November
   +21.1% (8 offices), not +26.4%. Now: lyProduced = act + adj vs last year; on the NET production tile, never Gross (no 2025
   gross for Cruces / Mansfield); a month counts only where the office has BOTH years (the Cruces offices have nothing typed
   Jan-Jun 2026 - the Year view counted that as a drop); once last year has its own book (2027), last year = that book's
   act + adj. FIXED in hc366 (below), was still mixed: the PRODUCTION DASHBOARD's "vs last year" (index.html stats yoy = act /
   ly, the leaderboard, the KPI) and prodstore createNextYear, which copies TC Net BEFORE write-offs into next year's "last
   year" row (the step-4 assumption above is wrong).
   hc363 + hc364 + hc365 LIVE 15/12/2026 (prodpatch68, Cory "Deploy both fixes to production"; live == 5748ddf checked first, 93 files;
   after: 93 match 8ce37f9, stamp hc365, orthofi 403, chatnote 202, no phone field, private files 404; the deployed growth code run
   read-only on the real data: November +21.1%). December's 90+ FILLED 15/12 19:08Z (Cory:
   "Please reload the month reports yourself"): dry run -> the page's own fill in Cory's Safari -> read back: only December's ar90
   in 7 offices changed, exactly the dry run (Cruces FFO was already 0). November stays as it was (final). Heather found this one.
   hc366 (LIVE 15/12/2026, prodpatch69 - Cory "Yes, deploy"; built in the sandbox first on his "Yes, fix it"; live == 8ce37f9 checked
   first, 93 files; after: 93 match 566921f, stamp hc366, orthofi 403, chatnote 202, no phone field, private files 404; the
   deployed code on the real numbers, read-only: November 121.1%, Jan-Nov 105.3%): THE PRODUCTION DASHBOARD'S "VS LAST YEAR" THE SAME WAY. index.html
   VS LAST YEAR block: lyPairs(o) = per month {a: act + adj (write-offs), b: last year}, only months with both; yoyOf(o) = finished
   months only once more than the month still going is picked (year to date = Jan-Nov, said on screen: "vs last year 105%
   (Jan-Nov)"); group() adds the pairs office by office (G.pair). Used by the Production gauge, the leaderboard and the month
   figures ("after write-offs $X, N% of last year"); the grey bars' legend says "after write-offs". Goals, % of goal, headline
   and bars unchanged. The month still going, on its own, stays "so far" against ALL of last year's month, as before. A past
   year no longer says "vs last year 0%". lastYearBook(): once Home-Brace keeps last year's book (2026 seen from 2027), last
   year = that book's act + adj (o.lyBook) - so prodstore createNextYear's before-write-offs copy doesn't matter here. The
   new code on the real figures (read-only): November 121.1%, Jan-Nov 105.3% = the Monthly Report. Tests: dashyoy 18 (new).
   hc367 (LIVE 15/12/2026, prodpatch70): THE SHARED HOME-BRACE CALENDAR ON THE SCHEDULE (hc200's Meetings view, built 18/11, was
   still off: MEET_LIVE=true now). Asked for again 15/12 ("I will want the shared home brace calendar visible in Home Brace");
   Cory, asked "viewing only, or with the New meeting button too?": "Viewing and scheduling I just don't know who." -> everyone
   who sees the Schedule sees it; SCHEDULING STARTS WITH ADMIN ONLY (Office Managers' starting value taken out of DEPT_CAN and
   admin.html; no live grid row had the column set) - Heather adds teams in Admin -> Teams & Access -> Meetings = "Can make",
   no deploy needed. A person whose account can't open the group calendar (a guest, e.g. some at Las Cruces, or not in the
   group) reads "Your account can't open the shared Home-Brace calendar. Please tell your administrator." Day/From/To boxes
   lined up. Checked on live read-only with Cory's sign-in: the real calendar reads (7 meetings Dec-Jan). NOT YET TRIED for
   real: making a meeting (it sends real invites - Cory makes the first one), and anyone else's sign-in. live == 566921f
   checked first; after: 93 match 3319433, stamp hc367, orthofi 403, chatnote 202, private files 404.
   SELENE 15/12: "once a follow up call is made and we were not able to get a hold of patient can we set another follow up" ->
   already there (Called -> Next follow-up) except NO-SHOWS (Called had no date for them) -> hc368.
   hc368 (LIVE 15/12/2026, prodpatch71 - Cory "Yes, deploy"; built in the sandbox first on his "Yes, build it"; live == 3319433 checked
   first; after: 93 match d7f2211, stamp hc368, orthofi 403, chatnote 202, private files 404): A NEXT FOLLOW-UP DATE FOR NO-SHOWS. Called on a no-show asks
   "Next follow-up" (the same quick dates); a later date = 'No-show - future follow-up' under Coming up later, back in Due now
   on the day; blank = stays in Due now, as before. The consult's own form shows and changes it. tc.js action() / ACTIONS, not in
   DUE; openWork.noShow still counts every open no-show; WHAT_CHANGED says it. A date set this way counts in "Follow-up
   completion" like any other patient's. Live check (read-only, counts): 23 no-shows, none has a later date = nobody moves on
   deploy. Tests: tc 228.
   hc369 (LIVE 16/12/2026, prodpatch72 - Cory "deploy"; live == d7f2211 checked first; after: 93 match 1dab128, stamp hc370, orthofi 403, chatnote 202, private files 404): MEETING INVITES WENT TO NON-MANAGERS + REPEATING MEETINGS.
   Heather 16/12: "I scheduled an OM meeting in Home Brace for January and I have had two non managers message me and say they
   received an invite" (one at Carlsbad, one at Cruces LCO); and "Can you make these meetings as an
   option to be reoccurring on here?". Cory: "yes fix it and build repeating". ROOT CAUSE (read-only Safari probes, counts +
   first names only): her Home-Brace meeting was POST /me/events with the 10 people + the Home-Brace GROUP as an optional
   attendee; Microsoft copies an invite sent to a group to every member who follows the group in Outlook. The Carlsbad one was NOT
   on it; a Cruces LCO Financial Coordinator was added as an OPTIONAL attendee (= got it through the group and answered). Heather cancelled it and remade it straight in Outlook's group calendar as a series
   (organizer = the group, 8 attendees, no group attendee, Teams link, relativeMonthly first Tuesday until 05/01/2028) - so
   were all her other meetings (Exec, Front Desk, TC: monthly 1st-4th Tuesday). FIX (meetings.js): a NEW meeting is POST
   /groups/{id}/events with ONLY the people picked (never the group), times = this device's clock time + Outlook's time zone
   name (tzName: America/Chicago -> Central Standard Time ...), + recurrence (repeatOf: every week / 2 weeks / month on the
   first-fourth/last weekday of the day picked, until a day or no end). mapEvent: group (organizer = the group), series
   (seriesMasterId). A meeting on the shared calendar: Change / Cancel for whoever may make meetings, "Just this one" (its
   id) or "Every one in the series" (seriesMasterId); a series change sends start/end ONLY when the time of day changed (on
   the series' own first day) - Microsoft drops one-off changes when a series' time changes; plainErr: Microsoft refusing
   -> "Use Open in Outlook" (never a DELETE). Older meetings made the old way still change through the organizer's copy.
   schedule.html: Repeats + Ends on (a year on) + No end date in New meeting (repOpts follows the day); scopeBox on Change /
   Cancel of a repeating one (Change -> the day is locked for every one); card shows 🔁 and "On the shared Home-Brace
   calendar". Sandbox: repeatDays() makes each one (no end = a year), series change/cancel. Tests: meetings 35 (5 time zones).
   TRIED FOR REAL 16/12 (Cory: "you need to" test; his Safari, his sign-in, device in Europe/Paris): a weekly test meeting
   (3 Saturdays, only Cory invited) -> seriesMaster with a Teams link, IANA time zone accepted, 3 on the shared calendar;
   change just one (moved) + rename the series (the moved one kept its time); cancel just one; "this one and every one after"
   (series ended the day before); cancel from the first (all gone). The group's mailbox (GET /groups/{id}/threads) got
   nothing new - group-invited meetings DO show up there ("OM's Meeting") = the fan-out check. The 10 real Dec-Jan meetings
   untouched.
   hc370 (LIVE 16/12/2026, prodpatch72 with hc369 - Cory "Yes it can go live"): Heather: "change the name of Farnsworth Orthodontics, P.C. (Clovis) to David Farnsworth Orthodontics,
   P.C. It's the legal name and will help me find the payroll spreadsheet easier." payrules.js BASE_OFFICES clovis co -> the legal
   name (shown on Clovis's payroll sheet; Gusto download = david-farnsworth-orthodontics-p-c-timesheet-<pay day>.csv). Key stays
   'clovis', so every saved week is untouched. Tests: payoffices 17.
   hc371 (LIVE 18/12/2026, prodpatch73 - Cory "push to production"; live == 1dab128 checked first; after: 93 match ce9763d, stamp hc371,
   orthofi 403, chatnote 202, private files 404, 0 phone fields): a doctor via Heather (IDEA, Monthly Report): "a line graph to compare write
   offs per month/ past due 90+ days per month". Cory picked "A" (two charts, months lined up, each its own scale - on one scale the
   write-offs lay flat) + "make it look good". monthly.html woChart(y, rows, focus) (between monthLine and the small cards; "end
   woChart" marker for the test) + a Summary block "Write-offs vs 90+ days past due" right after Accounts receivable (its own block,
   so nobody expects the patient / insurance switch to change it): tiles Written off (period total, -adj) + 90+ days past due
   (latest ar90, since last month); written off = -adj each month, 90+ = ar90 at each month's end (already OrthoFi + old system via
   PARTS). Gaps for missing months, the month still going dashed + light, picked month/quarter highlighted (no shading then - it split
   the band), the latest number above / under its dot so it never sits on the line, a tap/hover shows both. Tests: monthly 150.
   hc372 (LIVE 18/12/2026, prodpatch74 - Cory "deploy"; live == ce9763d checked first; after: 93 match 6359a68, stamp hc372, orthofi
   403, chatnote 202, private files 404, 0 phone fields): a payroll user after entering payroll in Gusto: "when the system
   generates an excel sheet it puts "0" if there is not other value. I erased all the zeros and left the box blank instead and it
   fixed the issue." payrules.js gustoRow: every hours / money column that is 0 (or rounds to 0) is now an empty cell, and double
   overtime + missed break are empty instead of 0. Only the Gusto download uses it. Tests: paygusto 38 (the new one failed first).
   hc373 (SANDBOX 21/12/2026 - live is hc372; built in Cory's other session's ask, his "Here is fine"): VENDORS & BILLS MOCK-UP.
   Heather: "each location to have a page where they put in their logins and passwords for vendors as well as the companies they
   use. This makes things easier if we were to lose an employee or OM." Jessica: "What about insurance payer portal logins as
   well?" Heather: "I like that idea too." Heather's monthly bills "for sure": Landlord/Rent, Electricity, Water, Trash, Internet,
   Security/Alarm, Phones (If applicable), Gas, Landscapers, Window washing service. Meeting 15/12, Cory's next step: the office's
   monthly bills with a custom category, a line saying it's for the office's own bills not clinical suppliers like Henry Schein or
   Midwest Dental, and the Microsoft back-up safety net; review with Heather before office managers get it.
   v1/vendors.html (NAV key 'vend' - 'vendors' is already a Documents section key; show env()!=='live', the live guard shuts the
   page). Made-up companies/people/passwords ("demo-..."), localStorage ph_vend_demo only, own "Try it as": office manager (Fill in,
   first office), COO (Everything), doctor (See), TC (no access). Offices = PH.officeNames() (a 9th office gets sample data too).
   Tabs: COMPANIES (one list per office, grouped Office bills / Suppliers & services / Insurance payer portals; a checklist of the
   usual office bills with "+ Add" / "Not at this office"; the LCO sheet's fields + Mansfield's "Service/Product"; detail card;
   add/change; "Something else - type it" category; Remove = kept in "Removed" with who/when, Put back). MONTHLY BILLS (companies
   ticked "This is a monthly bill" - only categories that can be bills; supplies/lab/equipment/payer portals never; ‹ Month ›;
   type what was paid or "Paid the usual $X"; flags >10% off usual; 12-month history). LOGINS (Fill in + Everything only; hidden
   until Show, hides again after 30 s; every Show/Copy recorded who+when; "who opened what"; banner + "Someone left?" = logins they
   opened not changed since, "I changed it" -> new password). SETTINGS (Everything: categories by group - can be a bill / on the
   checklist / rename / hide, never delete; "Typed by offices" -> Add to the list; extra boxes: Text/Number/Money/Date/Yes-no/
   Hidden, take off keeps typed values; who sees what = a future Teams & Access "Vendors" column None/See/Fill in/Everything).
   Categories = Heather's 10 bills + Mansfield's 11 sections (Dental/Orthodontic Supplies, Orthodontic Lab & Services, Equipment/
   Repair, Marketing, Continuing Education, Credit Card Merchants, Memberships, Facility & Maintenance, Insurance, Office,
   Professional Services) + Insurance payer portals. Their two sheets (~/Downloads, REAL passwords) were read for headings and
   section titles only. test/vendors 30; permissions +2.
   THE SAFETY NET, CHECKED 21/12 (read-only, Cory's Safari): Home-Brace never deletes (gone/removed stamps, Put back; wipe +
   failed-read guards in store.js; Documents remove = recycle bin). SharePoint VERSION HISTORY: rows of the shared list
   (HomeBraceData) keep only the LAST 50 SAVES (51 versions on ph_people, ph_monthly_2026, ph_sched2, ph_activity - ph_sched2
   created 04/09 but its oldest version is 10/11, ph_activity's 02/12) = a busy record goes back only weeks; files in the Documents
   library keep more (a TC Tracker file: 111). Recycle bin 93 days, then Microsoft keeps a backup 14 more days (support only) -
   Microsoft's docs; Graph v1.0 can't list the recycle bin. Raising the list's version limit = List settings -> Versioning (Cory).
   Limits told to Cory: someone with the folder can open the file in SharePoint and read every password unrecorded; the record
   can't be made tamper-proof with only the person's own sign-in; payer portals usually require one login per person.
   hc374 (LIVE 21/12/2026, prodpatch75, SWITCHED OFF - Cory "Deploy"; live == 6359a68 checked first, 93 files; after: 95 match b44c38c, stamp
   hc374, orthofi 403, chatnote 202, private files 404, 0 phone fields, vendstore.js 200, VEND_LIVE=false. Built on Cory: "It's ready", "Push to production please" -> chose "Build the real version"):
   VENDORS & BILLS, THE REAL VERSION. Same screens; the sandbox keeps its made-up data. LIVE DATA (v1/vendstore.js, VENDSTORE):
   two folder trees beside Home-Brace Documents, one folder per office (Admin -> Locations) in each: "Home-Brace Vendors/<office>/
   companies.json" {cos, paid, notHere} and "Home-Brace Vendor Logins/<office>/logins.json" {l:{companyId:[login]}} +
   opened_<year>.json {e:[{at,by,em,act,co,lg}]} (who opened which password - only ever added to). Read through the downloadUrl,
   written with If-Match (412/409 = read again, change again), never written over a file it couldn't read, never deletes, never
   makes a folder (404 = "not set up yet"). Categories + extra boxes = PH_STORE 'ph_vend_settings' (no passwords there); a
   category an office typed that admins later add matches by name (catFor) - no file rewritten. NO STEP BY HAND: Admin
   (admin.html runVendSync, from syncEdit, live admin with Vendors on) makes both roots + every office folder, takes off
   Members / Visitors / Everyone on each (docs.js vendLock - the 03/12 DELETE trick; Owners and named people stay), stops if
   Home-Brace Documents stopped being open (baseOpen alarm), then gives access from the new Teams & Access column "Vendors"
   (None / See / Fill in / Everything; starting values: Admin Everything, Executive Team See, Office Managers Fill in): See =
   read on Vendors/<office>; Fill in = write on both office folders; Everything + admins = both roots. Only what it gave is
   taken back (ph_vendgrants via docs.js vendSync); syncBlocked on ph_access/ph_people/ph_vendgrants; then ph_vend_lock
   {locked,at,by}. The page refuses every save until ph_vend_lock.locked. "See" never downloads logins. Show/Copy: the record
   is saved FIRST; if it can't be, the password isn't shown ("Not shown: it couldn't be recorded"). "Someone left" = people
   taken off the team list (PH.removedRows). Errors in plain words (plain()). Switch: user.js VEND_LIVE=false + admin preview
   vendors.html?vendpreview (ph_vend_preview, admins only). Also: Add a category shows only the choice that fits its group
   (office bill -> "on the usual checklist"; supplier -> "can be a monthly bill"). Known limits: syncs use TEAMS only (a
   per-person Admin -> People Vendors level isn't given the folders - same as Payroll); renaming an office in Locations would
   start an empty folder (the old one is kept). Checked: tests (vendstore 23, docs 171, vendors 52, all green) + a browser run
   against a pretend SharePoint (.handoff/fakesp-vend.js, made-up people): Admin made + locked 18 folders, gave the admin all,
   the Carlsbad office manager both Carlsbad folders, nobody else; the office manager added a company with a monthly bill and
   a login (password only in the logins file), Show refused when the record failed and worked after, paid the usual, "Lena
   Park is no longer on the team list" banner after a reload; a doctor: no tab, page shut, no folder read; an admin added
   "Pest control" (shared list, on every office's checklist).
   hc375 (LIVE 21/12/2026, prodpatch76 - Cory "Deploy the fix"; live == b44c38c checked first; after: 95 match 27f58e8, stamp hc375, orthofi
   403, chatnote 202, private files 404, 0 phone fields, VEND_LIVE=false): Cory opened vendors.html?vendpreview on live before Admin: "It just says reading ...
   companies? nothing happens". MY BUG: loadOffice re-read after a FAILED read on every redraw (render -> loadOffice -> fail ->
   render ...), so the not-set-up answer looped as "Reading" forever (harmless reads, nothing written). Now a failed read waits for
   "Try again" (state 'retry'); a missing folder (404) says "Vendors for <office> isn't set up yet" + for admins "Open Admin once ...
   then press Try again"; plain() lets the page's own messages through (it had turned NOT_SET_UP into "SharePoint didn't answer").
   Checked against the pretend SharePoint with no folders: 2 reads then stops; after Admin, Try again/reload shows the office.
   Cory then: "I also clicked on admin ... nothing happened" - read-only check in his Safari: no Vendors folders, no ph_vend_lock;
   his browser loads the new admin.html (hc374, has runVendSync), so most likely he left before it finished (~1 min on real
   SharePoint) and it showed nothing while working. Now Admin -> Teams & Access says "Setting up Vendors in SharePoint... Keep
   this page open" while it runs and "✓ Vendors is set up" after the first setup (first = ph_vend_lock wasn't there);
   admin.html#access opens Teams & Access, and the Vendors page's link goes there. docs.js vendLock runs inside fresh(): a folder
   deleted in SharePoint since its id was remembered is looked up and made again (it stopped on "itemNotFound").
   Tests: vendors 57, docs 172.
   hc376 (LIVE 21/12/2026, prodpatch77 - Cory "Switch it on"): VEND_LIVE=true. Before it: Cory opened Admin -> Teams & Access, it
   said "✓ Vendors is set up"; read-only check in his Safari: 8 office folders in each tree, no Members/Visitors/Everyone/org link on
   any of the 18, Home-Brace Documents still open to the practice, ph_vend_lock locked by Cory Lawing. permissions tests: admins and
   Office Managers (Fill in) get the tab live, staff and TCs don't. After: 95 match 833c7b3, stamp hc376, orthofi 403, chatnote 202,
   private files 404, 0 phone fields.
   hc377-hc380 (SANDBOX 21/12/2026 - live is hc376; Cory "Yes, start it", via the handoff session): SELENE'S NEW PATIENT FUNNEL. Selene: TC
   reporting shows, for each office and month, new patient leads, consults scheduled, consults completed, treatment starts, lead ->
   consult % and lead -> start %, filled in by themselves. Definitions Cory agreed: leads = Practice Beacon (calls + web forms from
   non-patients) - NOT CONNECTED (Selene asking them about an API/Zapier/export): an empty slot "Coming from Practice Beacon", NO typed
   box (Cory: no extra boxes); scheduled = OrthoFi business health scheduledNewPatientExam (orthofi.js ways npe 'bh.scheduled');
   completed = keptNewPatientExam ('bh.kept'); starts = the Monthly Report's New starts AS THAT PAGE SHOWS IT (ph_monthly_<y> v.starts),
   and where the Monthly Report has no number yet OrthoFi's count by the same rule (PROVEN starts 'stt.all') - "the two pages must
   always show the same number"; lead -> consult = completed / leads, lead -> start = starts / leads, blank (never 0%) while leads are
   blank. MEDICAID: Selene wanted it out; the TC Tracker's Medicaid consults are not added. WRONG BELIEF CORRECTED 21/12 (hc379, Selene: Clovis's
   unresulted November exams are Medicaid): MEDICAID PATIENTS SHOW UP IN ORTHOFI (their new patient paperwork is there) - only Medicaid
   MONEY and Medicaid STARTS are outside OrthoFi. See "MEDICAID IN ORTHOFI'S EXAMS" below. v1/funnel.js (PH_FUNNEL: since,
   covered, fromAnswers, monthlyStarts, row, total, demo, load - two OrthoFi asks a month, bh + stt, every mapped location at once;
   never writes). LAYOUT = "THE REAL FUNNEL" (Cory: "not convinced you did the best UX" -> picked option A of two mock-ups, "Go with the
   real funnel, move it up"): tc.html funnelCard() right under "Are we on target?" - the month as funnel bands, each as wide as its
   share (PH_FUNNEL.shape; leads band dashed "Coming from Practice Beacon"), the two rates beside it ("Waiting for leads"); then one
   line per office (nested bars on one scale + the three counts; rates columns only once leads exist); tap an office = its last 6
   months (PH_FUNNEL.history, from Nov 2026; loaded on first tap); one office picked = its months straight away. Phone: dots tie each
   number to the key. Table + "How each number is counted" folded. Same offices/access as By office (TCs and OMs see every office,
   theirs marked "yours"); 10-minute memory like its neighbour; OrthoFi 403 = card hidden; months before AUTO.starts.since (Nov 2026)
   say when it starts. (First layout - six tiles + three bars per office - replaced the same day.) Sandbox = made-up numbers (PH_FUNNEL.demo). LIVE READ-ONLY CHECK (Cory's Safari, the new code, counts only; figures stay
   out of this public file): November scheduled/completed = the handoff session's OrthoFi numbers for all 8 offices exactly, starts =
   the Monthly Report's for all 8; December answers too. Open (don't
   wait): Practice Beacon (how leads arrive, Medicaid leads). Tests: funnel 40.
   hc382 (SANDBOX 27/12/2026; Cory "yes, go with your version and make the mock-up"): TWO FUNNELS SIDE BY SIDE - this REPLACES the rates and the
   layout above. Why: most new patients come from a dentist, a friend or family and never were a lead, so OrthoFi's completed / leads went
   past 100%. LEADS (Practice Beacon): new leads -> booked a consult or got further -> started, with lead -> consult = booked / leads and
   lead -> start = won / leads (row fields leads, booked, won). ALL NEW PATIENTS (OrthoFi + Monthly Report, unchanged numbers): scheduled ->
   completed -> starts, no lead %. The office lines show one or the other (buttons "Leads / All new patients", FN_VIEW). An office that
   isn't in Practice Beacon says "Not in Practice Beacon", never 0. PH_FUNNEL.shape = each funnel measured from its own first band. In
   production leads stay "Coming from Practice Beacon" until load() returns leads + data.leadsOn=true, and the lines show all new patients. Sandbox: made-up leads; Cruces LCO has none on purpose. Practice Beacon = GoHighLevel, read with two keys (Keychain, never in the
   repo; in production they go in Azure settings): details in HANDOFF.md. Waiting on Selene's answers, then the server piece. Tests: funnel 48.
   MEDICAID IN ORTHOFI'S EXAMS (read-only check 21/12/2026, Cory's Safari, counts only; figures stay out of this file): OrthoFi
   business health scheduled/kept = the exam list's exam type "New" (all of them / those marked "Kept Exam") in 15 of 16 office-months,
   Nov + Dec (the other off by one) - so the funnel, Logged vs OrthoFi, the Monthly Report's exams vs last year and the Monthly review all count "New" exams
   only. NOBODY TYPES INTO ORTHOFI (Cory 21/12: "You don't enter things in Orthofi" - never write "enter it in OrthoFi"; offices work in
   Ortho2 and OrthoFi gets the exams from there). Medicaid exams show up three ways: Hobbs = exam type Observation, kept, Treatment Recommended (about the same
   number as its logged Medicaid consults) -> already OUT; Carlsbad = Observation, not kept, no result -> OUT; Clovis = New, not
   kept, no result -> IN Consults scheduled (not completed); Cruces LCO unclear (logs nothing to compare; few unresulted New
   exams). OrthoFi's exam rows have NO Medicaid/insurance/payer/financing field (field names read: exam type/result/treatment
   status/kept flag/doctor/TC/dates/form dates/schedule history only), so there is NO reliable marker and no server field would
   add one. Fallback (NOT built, for Selene): every office books Medicaid patients so they show up in OrthoFi as Observation exams
   (as Hobbs' and Carlsbad's already do) - then every OrthoFi exam count leaves them out with no Home-Brace change. Wording fixed in funnel.js + the card's
   "How each number is counted" (test/funnel guards it). NOT changed (Cory's call): Logged vs OrthoFi compares the TC Tracker's
   consults incl. Medicaid with OrthoFi's New exams, so offices whose Medicaid show as Observation read "more than OrthoFi".
   DECIDED 21/12/2026 (handoff session with Cory): LEADS (Selene): "A Call and form and people who are not patients count as leads";
   Selene is asking Practice Beacon about an API, Zapier or a monthly export; Practice Beacon CANNOT tell whether a lead is Medicaid
   (Cory). CLOVIS: Cory: "I'm sure they can I will talk to them" (booking Medicaid like Hobbs and Carlsbad) - Home-Brace changes
   nothing; November and December keep the 28 unless Clovis changes those too. OPEN, NO ANSWER (don't build without Cory's yes):
   (a) count every Practice Beacon lead and say in the two rates' ⓘ that leads include Medicaid callers while consults and starts
   don't (recommended); (b) leave Medicaid out of the TC Tracker side of Logged vs OrthoFi and of the Monthly review's "exams OrthoFi
   saw that weren't logged". GAP (not built): review.js WORK has no December 2026 lines, so the Monthly review's "This month's work"
   is empty for December - the file's rule is to add the month's lines when something ships. IN PROGRESS: the month-end email to the
   doctors (Jessica's monthly ask: the ask, why, what was built, usage, value add); last draft .handoff/december-email.md (15/12, not
   known if sent); details may be in Cory's other session.
   PAYROLL "📝 MY NOTES" (LIVE 02/12/2026, prodpatch36 with the no-names sweep hc324; a payroll user - not Heather: "future payroll notes ... a subsection to payroll with a
   'notes for self' ... that whole January paycheck date thing"): payroll.html tab 'notes' for every Payroll user;
   viewMyNotes() add (text + Show it on: any time / pay period CUR..CUR+26), groups Earlier / Coming up / Any time / Done
   (Undo); myNotesDue() puts a note at the top of its pay period's sheet (n===per) with Done. Kept in notes_<email>.json in
   a locked payroll folder (sender: their first office's; manager: PAYSTORE.PRIVATE '_h') via liveQueue; sandbox
   localStorage ph_pay_mynotes_<persona>. test/paynotes (5).
   NO PERSON'S NAME ON BUTTONS/MESSAGES (Cory 01/12: "It shouldn't always be send to heather what if the COO ever changes
   then we need to change each button etc. thats not scalable"): Monthly now says "Send for checking", "waiting to be
   checked", "whoever runs the report", "the admins are told". Microsoft itself not changed (Cory asked if it
   could be: needs User.ReadWrite.All granted AND the person saving to hold an Entra admin role - asked, not built).
   THE SWEEP, sandbox hc324 (02/12/2026, waits for "deploy"): every other page says a ROLE now. Payroll: "Send the sheet" /
   "Send the changes" / "Sent ✓", "Payroll rules, in short", "the payroll manager" / "whoever manages payroll" (OK for
   overtime, sets bonuses, sees it once sent); the reminder alert is "Reminder from <signed-in person>"; live "entered by"
   falls back to '' (was 'Heather') and the lock message to "The payroll manager"; payrules Zihua by:'whoever manages
   payroll'. Production (prodadmin.js, production.html, guide-production): "the production Excel" (was "Heather's Excel" /
   "her Excel" / "her save of" -> "saved <date> by <who>"). Monthly review: payroll/monthly "Used for", value calculator
   "Admins set the numbers", tasks "admins decide who can give tasks". OrthoFi page: "the monitor reports" / column
   "Monitor report"; orthofi.js "(the monitor reports' rule)". TC tour "Admins, executives and leadership", insights
   "(to be set with leadership)", connect.html "the production workbook". KEPT ON PURPOSE: sandbox mock-up personas and
   ribbons, made-up sample records (by:'Heather', user.js DRIVE, marketing owner), code comments, review.js WORK past facts
   (who asked, what she did before), "the bug Heather found/reported" (connect/workbook.js), AND the payroll folder named
   "Heather" (below). test/noname.test.js guards it. NEW TEXT = A ROLE, NEVER A NAME.
   THE PAYROLL FOLDER STAYS "HEATHER" (Cory 02/12/2026: "skip the rename, leave it as Heather"). Documents/Home-Brace
   Payroll/Heather (paystore.js PRIVATE, docs.js PAY_PRIVATE) holds the managers' own files (settings, adds, cols_*,
   managers' notes); no screen shows its name (only an unreadable-folder error says "the payroll manager's folder"). A
   rename was built and reviewed (sandbox e39ebbe/1ad44e1, then undone - hc326 = the hc324 files again): IF EVER WANTED,
   do it in TWO STEPS - (1) deploy code that reads either name and renames nothing; (2) hours later, when nobody is in
   Payroll, ONE Graph PATCH {name} by hand (same item id = same files, versions, access), read back. Never an auto-rename
   in the code: an old-code Payroll page OPENED AFTER a rename gets 404 for "Heather" and make()s a second, EMPTY one
   (proved with the hc324 code). An old page already open is fine (it keeps the id). NEXT STAMP >= hc327.
   WAITING ON HEATHER (30/11, Cory sent/sending): does she have Jan-Oct Active patients, comprehensive + Phase I debonds, OECD,
   kept clinical + comfort appointments for any office? If a spreadsheet comes: import like her monitor reports (empty boxes
   only, dry run -> one save -> read back). If not: office managers look them up in Ortho2 (past months are still editable).
   [x] 5. LIVE hc297 (Cory "deploy", verified): tc.js TARGETS/targetTone/targets(); Numbers tab "Are we on target?" six tiles
        (colour + word), Conversion card = Selene's way (started within 30 days of the exam), "How each number is counted" card, All TCs
        table coloured. Follow-up counted from 18/11 (call log start; CALLLOG_FROM); same-day eligible = private pay, not observation.
        AFTER 1-4 (Cory 30/11: "only when we have finished but don't forget"): TC Tracker green/yellow/red targets from
        Selene (via Heather): consult slot fill >=85 / 70-85 / <70; private-pay conversion >=75 / 60-75 / <60; same-day
        contracts >=40 / 25-40 / <25; no-show <=8 / 8-12 / >12; follow-up completion >=95 / 85-95 / <85; RIP sold per
        start >=50 / 35-50 / <35 - plus her formulas + examples (get the full email text from Cory; not pasted yet).
 * MONTHLY SETTINGS IN PLAIN WORDS (sandbox hc293, Cory 30/11: "I don't understand its kind of confusing your settings"):
   each card is a question with its answer showing - "Who sees the reports?" (two choices, the set one marked - the old
   switch read "Each office reads only its own" while OFF), "What does each office type?" (one table, Medicaid /
   old-software Yes/No per office), due date, targets, "What fills itself in from OrthoFi?" (a list: all N offices /
   N of M - typed at ...), Excel import last. Same saves (setEveryone/setMed/setOld). NOT live until "deploy".
   NEXT STAMP >= hc294.
HEATHER'S REPLY 30/11: Monthly review "much easier to read"; Monthly Report "feels a lot better"; likes Your day but wants
it "per tier" (doctors one line-up, leadership another) - building an Admin setting; TC Tracker "fully live in January"
(Selene told the offices - explains November's gap; Mansfield waits on its email switch); personal-email sign-in: she asked
about security (answered: guests + one-time code, remove on leaving; TC/Payroll possible but test one guest first - Jenny
at LCO, a guest, couldn't open Payroll on 16/11); doctors' morning question: she'll come back. NO BACKFILL of Jessica's
new lines (starts, active patients, debonds, OECD, comfort): not in Heather's sheets and the old-system offices weren't
on OrthoFi - they start with November (label them so). Personal-email sign-in = invite staff as Entra GUESTS with
the email one-time passcode (Cory to ask staff + IT); guests stay out of patient data (TC Tracker via Teams & Access). NEXT (Cory's plan): "Your day" card on Home for
doctors/OMs (and take the app tiles off Home - Cory: they repeat the menu), then a morning phone alert.

**The user is Cory Lawing.** He is building this for a friend's orthodontic practice. He is not a
developer. Keep answers **short** — he has told me repeatedly that I write too much. Give the
answer, not the reasoning behind every alternative.

### TO-DO - Cory's list (started 27/10/2026 - "save this for to do list so we don't forget")
Cross items off here when done; add new ones at the bottom.
**HEATHER'S ORDER (her reply, 01/11/2026):** "We can go live with the payroll sheet. After getting back from the summit,
I can confidently say that the chat feature should go next. The production thing can be second" (i.e. after chat),
"could you actually do the monthly monitor sheet 3rd? ... Then personnel can be last." So:
1. **Payroll -> LIVE.** She OKed the mock-up. Real build: the live data (pay is private - follow the TC Tracker's locked
   folder, access from Teams & Access; think per-office so one OM can't open another office's sheets), the real
   people and who sends each office's sheet, her Settings, reminders in the bell (phone reminders come with #2).
   **STATUS 04/11: ON FOR STAFF (hc122, `PAY_LIVE=true`)** - Heather 04/11: "I did all the instructions, I think we are
   good to go on this." First pay period on Home-Brace: #24 (Nov 1-14, due Tue Nov 17). Phone reminders still wait on
   ALERTS_LIVE (bell reminders work). Earlier: ON LIVE (hc116) with `PAY_LIVE=false`. Heather 03/11: Settings done ("I think I have everything done on my
   end"); her two fixes (Sun-Sat periods, Zihua Partners) + one person at two offices are LIVE since 04/11
   (hc120, Cory "go and deploy"; verified: stamp, PAY_LIVE=false, ALERTS_LIVE=false, data files 404). Go-live step 1 done; next Cory: steps 2-4
   (?paypreview, lock the folder, Teams & Access sync), Heather: step 5 (Settings, she opens ?paypreview too), then
   flip PAY_LIVE. Target: pay period #24 (Nov 2-15, sheets due Tue Nov 17). Steps: "PAYROLL LIVE (02/11)" below.
2. **Chat + phone alerts -> LIVE** (one thing to her). STATUS 03/11: alerts step 3 built on the sandbox (every device,
   signed-in only, payroll reminders on phones - "PHONE ALERTS, step 3"); Chat waits on Keanu (Chat.ReadWrite + Teams
   licences, asked 03/11). Needs IT (Adam) to approve the Teams chat permission; **12/11: Adam ADDED Chat.ReadWrite to the app but did NOT grant admin consent (API permissions Status column blank; the other 4 say Granted) - asked him to click Grant admin consent. Never request Chat.ReadWrite until it shows Granted: user consent is off here, so staff would hit 'Need admin approval'. Noemi: Adam says licensing; Sunflower is moving into the tenant.** **REAL CHAT BUILT 12/11 (hc146, sandbox only,
   live OFF) - see "REAL CHAT (12/11/2026)" below. Next: Adam grants consent -> Cory tests on the sandbox -> his OK ->
   CHAT_LIVE.** alerts:
   subscriptions in SharePoint, the live origin in api-push ORIGINS, the home-screen sign-in on live (Cory's iPhone
   test PASSED 03/11 on the sandbox, hc117: Home-Brace home-screen icon, Microsoft sign-in inside it, bell -> Turn on ->
   the "Alerts are on" alert arrived through the sign-in-checking sender).
3. **Production days from the Schedule.** Heather 23/10: "can the # of production days per office pull from the
   schedule in Home Brace and can the completed production days # on this screen pull from that calendar as well once
   that day has passed?" Her rules (01/11): a Friday (half day) counts as a whole day; a cancelled day - "the schedule
   will be updated"; "If it is a yellow day or a virtual promo or any day the doctor is not present we will not count
   it as a production day at this time" (may change "down the road"). Match her workbook's numbers first (scheduled +
   completed days are among the 44 series she verified, §9) - hers are the reference.
   **CHECKED ON LIVE 16/11/2026 (read-only, Cory's Safari; ph_sched2 + year records via schedrec.js, ph_docs,
   PH_PROD.dashboardData):** rule = a weekday with >=1 doctor, not Closed, not Yellow Dot (a Friday counts whole; a
   "Virtual Promo Day" has no doctor so it isn't counted by itself; an in-person "Promo Day" has a doctor and counts).
   SCHEDULED: Sep, Oct, Nov 2026 match the books EXACTLY for all 8 offices. COMPLETED (doctor days up to the 13th): Nov
   matches all 8 exactly (5/6/3/4/7/4/4/4). Aug 2026 doesn't (the Schedule was blank in early August) -> never pull
   months before Sep 2026. DECEMBER 2026 differs (books -> schedule): Carlsbad 9->11, Clovis 9->8, Hobbs 9->11,
   Mansfield 8->7, San Angelo 9->10 (Cruces FFO 5, LCO 6, Lubbock 8 same) - ask Heather which is right; the starts goal
   = starts per day x production days, so it moves with them. 2027: no production days in the books yet (all 0); the
   Schedule has Jan/Feb/Mar = Carlsbad 8/8/10, Clovis 10/7/11, Cruces FFO 4/3/4, Cruces LCO 8/7/7, Hobbs 8/8/9, Lubbock
   8/7/8, Mansfield 7/8/8, San Angelo 9/9/10.
   **HEATHER 16/11: "Schedules changed. ... when we enter production goals for next years and we enter the number of
   days the office will be open then a doctor changes their schedule, we will want that to automatically update on the
   goal production side."** -> BUILT hc160 (LIVE 16/11 - Cory "deploy"; verified): `v1/proddays.js` (PH_PRODDAYS: month,
   yearOf, changesFor, sync, covered, whenReady, soon). Rule above; months from 2026-09 that the Schedule has filled in
   for that office (fewer than half the weekdays empty - unfilled months keep what she typed); completed = before today
   (Central) for past months + this month, later months left alone. Writes via prodstore.setDays (sched + dys rows, one
   save + one History entry how:'schedule' per year, followOn -> next year's "last year"). Runs in the background on the
   Dashboard, Enter Production and Plan the year (before the plan opens) for admins / production edit / schedule edit,
   at most every 10 min per device (gate ph_daysync_at; a Schedule save clears it). NOTHING written when: not live,
   her Excel is the master, the Schedule (ph_sched2, any year record, or the list of them), ph_docs or the production
   index didn't read, or > 300 changes in a year. Enter Production: completed days read-only for those months ("From
   the Schedule"); Plan the year: those months' days read-only (📅), "Use last year's days" skips them.
   DRY RUN ON LIVE 16/11 (read-only, nothing written) = what the first sync will write: 2026 only December (Carlsbad
   9->11, Clovis 9->8, Hobbs 9->11, Mansfield 8->7, San Angelo 9->10); 2027 production days 0 -> the Schedule's count
   for every month already scheduled (most offices Jan-Aug, Clovis + Lubbock Jan-Dec, Cruces FFO/LCO Jan-May): 66
   boxes. test/proddays.test.js (32).
4. **The monthly monitor sheet.** FILES RECEIVED 03/11 (Cory's Mac, real figures - NEVER commit, never in tests):
   `~/Downloads/San Angelo Monitor Report 2026.xlsx` and `~/Downloads/Clovis Monitor Report 2026.xlsx`. Heather: "The
   offices who don't take Medicaid will mirror the San Angelo report and the offices who do will mirror the Clovis report.
   The ladies send me and the doctors these at the completion of the month." Medicaid: Clovis, Hobbs, Carlsbad, LCO; not:
   San Angelo, Lubbock, Mansfield, FOLC (= Cruces FFO). One sheet per office, a row per month + quarter averages, YTD
   totals, 2026 averages, a Goals row. Columns: Gross Production, Gross Collections, Collection % (goal 91-93%), Net
   Production Adjustments, Adjustment % (7-9%), Net Production, Accounts Receivable, Ratio (A/R / production, 5.5-6x), #
   of A/R, # Delinquent (30+), % Del. (5-7%), NP Exam, Comprehensive Case Starts, Case Acceptance % (>70%), Med Starts,
   100% Discount, Limited/ReTX/50% off, Phase 1 Starts, Avg. Case Fee (= Net Production / (Comprehensive + Phase 1)).
   The Clovis (Medicaid) one adds a "Production/Collection Breakdown" table: # Medicaid Submissions, Denials, Approvals,
   Medicaid Bandings, Medicaid Production, Medicaid Collections, # of RIP Sold. Not started - after Chat and production
   days (her order).
5. **Personnel files (last).** Heather 27/10: OMs upload documents, a folder for each employee on their team
   (themselves included): W-2s, driver's license copy, SS card, write-ups, employment verification forms - "personnel
   files for the entire company house on Home Brace", today on her OneDrive; "1. make them own this and 2. make it to
   where I don't hold all the power of information." Her rules (01/11): OMs may see their own file, but "the only
   thing they can update in it is their forms of ID and they can't take out any sheets I drop in there"; "Besides me,
   Dr. Jae, Dr. Farnworth and Jessica should see everything" (the executive team); when someone leaves, a former
   employees folder only the executive team can see; never needs deleting, and only the executive team can delete.
   Build notes: the most sensitive data in the app (SSNs, IDs) - a SharePoint library in THEIR tenant with locks set
   up with Adam, never this public repo, never cached in the browser; log who opened what.
   03/12/2026: Cory says he made an "employee files" CUSTOM section in production (a folder per office, OMs of that
   office + admins). It is NOT locked in SharePoint - every Home-Brace member can READ all of Home-Brace Documents
   there (and find it in Microsoft 365 search); only TC, Payroll and Sensitive Material are locked. Told him: nothing
   like SS cards, licenses or W-2s in it until it's built as a locked section (the Payroll pattern: lockedFolder per office).
   Cory: "we should do that automatically". PLAN (proposed, nothing built): any section not open to everyone is locked
   in SharePoint BY HOME-BRACE (no by-hand step), each office folder opened only to who Teams & Access lets in. First a
   test on one empty throwaway folder (needs his yes): can Graph lock it alone (breakAccessInheritance + remove the
   Members/Visitors grants)? If not, IT (Adam) approves one SharePoint permission once. Before turning it on, show who
   would lose SharePoint access on existing sections (e.g. HR).
   TEST DONE 03/12/2026 (Cory "yes run the test", live, signed in as Consult@ = Cory, a throwaway EMPTY folder
   "Home-Brace lock test (safe to delete)" inside Home-Brace Documents, then sent to the recycle bin): Graph CAN lock a
   folder with no by-hand step. `POST .../breakAccessInheritance` does not exist (404 v1.0 + beta). But
   `DELETE /drives/{d}/items/{folder}/permissions/SG9tZS1CcmFjZSBNZW1iZXJz` (Members; Visitors = SG9tZS1CcmFjZSBWaXNpdG9ycw,
   ids = base64 of the group names) -> 204, removes the group from THAT folder only (SharePoint breaks inheritance
   itself, copying the rest: Owners, the direct grants Cory/Heather/Jessica write). Home-Brace Documents read back
   unchanged (Members still read). Graph's list shows no inheritedFrom on these items, so "locked" = no Members/
   Visitors entry. Not yet known: whether a non-owner admin (e.g. Heather) may do the DELETE - handle 403 plainly.
   BUILT 03/12/2026 (hc339, SANDBOX ONLY - Cory "yes build it in the sandbox but make sure it works", and "she does share
   with just some OMs": Heather restricts ITEM BY ITEM with "Only certain people" (ph_docmeta)). seclock.js = the plan
   (pure, mirrors documents.html liveCap/roots/seesItem for every person); docs.js lockApply/itemInfo/baseOpen/inSection
   (fenced: inside a section only, never BASE (id checked too), never Sensitive Material; takes off only Members/
   Visitors/Everyone + what Home-Brace gave, plus on an item anyone Home-Brace gave a folder ABOVE that SharePoint
   copied down; never a link, never another named person - those are listed for a site owner); admin.html
   "Private sections" card on Document Sections (Lock it in SharePoint -> yes in a dialog; a NEW private section
   locks itself), a line on Teams & Access, runLockSync (live admin only: folders then items, shallowest first, 4 at
   a time, baseOpen check after each level -> alarm stop; syncBlocked on ph_access/ph_people/ph_seclocks/ph_lockgrants/
   ph_docgrants/ph_docmeta). Records ph_seclocks {secs, items:{id:path}}, ph_lockgrants {path:{email:role}}. The
   Documents edit sync skips folders the lock owns (lockManaged) and its ph_docgrants entries there move to
   ph_lockgrants. Tests: seclock 89 (+ docs.test delete guard now allows lockApply's two permission DELETEs).
   READ-ONLY DRY RUN on live data 03/12 (nothing written): 7 sections would show - W9 (14 of 72 see it), Roles and
   Responsibilities (14 of 72), Individual Employee Files (64 employee folders "Office Managers + 1 office", plus each
   office folder), and 4 open sections with "Only certain people" items (Policies 4, Patient forms 5, Employee
   Forms 7, Hiring Packets 1). 82 items found, 4 gone. FOUND BEFORE ANY LIVE USE: 39 of 72 on the team list have NO
   EMAIL (37 Staff, 2 Marketing, 1 Clinic Manager, and Dr. David Farnsworth - Executive Team, "All offices") - with no
   email Home-Brace can't give them SharePoint access, so a lock would shut Dr. Farnsworth out of locked sections
   (0 of 82 items). Executive team: not on the employee folders' teams, so Home-Brace doesn't show them those folders
   today either (Dr. Brimhall gets 10 of 82 items). NEXT: Cory decides (1) add emails (Dr. Farnsworth at least) and
   (2) whether the Executive Team should see employee folders (Teams & Access: Manage on Individual Employee Files);
   then a live test on ONE section with his yes; production only on his "deploy".
   04/12/2026 (Cory "yes to both", LIVE DATA): (1) Dr. Farnsworth's email = David@ffortho.com (found read-only in the
   practice's Microsoft directory, account on) saved through Admin's own Save (AD.profile(70) + setField + saveUser) into
   his slot 'name:dr. david farnsworth'; read back: 30 slots before/after, every other slot identical. The Documents edit
   sync then gave him Edit like Dr. Brimhall. (An old stale slot dfarnsworth@farnsworthorthodontics.com {Staff} is still
   in ph_people - untouched, not on the roster.) (2) LIVE LOCK TEST on "Hiring Packets TX and NM" (sec_qdtlw26, folder
   "New Hire Packet NM"): its one "Only certain people" item = the "Texas Hiring Documents" folder (Office Managers +
   Leadership, San Angelo/Lubbock/Mansfield). Run from Cory's Safari with the SANDBOX seclock.js + docs.js (loaded as
   __LOCKDOCS, PH_DOCS untouched) mirroring runLockSync for one section (scratchpad safari/hp-tail.js; dry run first).
   Result: locked, Members + Visitors off (removed 2), 9 people on it (write: Cory, Heather, Jessica, Dr. Farnsworth,
   Dr. Brimhall; read: the 3 Texas OMs + Selene), Owners kept, the existingAccess link kept, nothing failed, Home-Brace
   Documents still open to the practice; the section folder and "New Mexico Hiring Documents" (no audience set) still
   open. Records written: ph_seclocks {secs:{sec_qdtlw26: locked true, by Cory Lawing}, items:{015QHBSF...: path}},
   ph_lockgrants (1 path, 9). THE LOCK CODE IS STILL NOT IN PRODUCTION: until it is, a change to who sees that folder
   (or a new admin) won't follow in SharePoint for it. NEXT: Cory's "deploy" for the lock (needs a production patch from
   live hc340 + hc339's files, stamp >= hc341); Heather decides Executive Team on Individual Employee Files.
   LIVE = PRODUCTION hc341 (04/12/2026, prodpatch49, Cory "deploy lock"): the sandbox commit 27adb06 = live hc340 + the
   lock files only (diff checked: api-push identical, other pages stamps only; live == prodpatch48 checked first, 88
   files). Verified: stamp hc341, seclock.js 200, 89 files match, private files 404, roster no phones, server UP. Cory's
   Admin reloaded: the real lock sync ran once for Hiring Packets and changed nothing (same 9 + Owners on the Texas
   folder, records unchanged, Home-Brace Documents open); the panel shows Hiring Packets "Locked in SharePoint" and
   "Lock it in SharePoint" on Policies (4 items), Patient/Clinical/TC Forms (5), Employee Forms (7), W9 (14 of 72),
   Roles and Responsibilities (14 of 72 + 1 item), Individual Employee Files. Sandbox and production are both hc341
   now (the same files). NEXT STAMP >= hc343 (hc342 = full/part time, live). Heather locks the rest from Admin -> Document Sections; Executive Team
   on employee folders is her call first.
6. **Rotate the deployment token** when we're done (still the one pasted in chat).
7. **(Later, Cory 05/11: "leave it for now")** Home's updates list fills up with "Production numbers entered / Workbook
   updated" notes (sec production, per office). Idea when he wants it: fold them into one line per day ("Production
   updated: Carlsbad, Hobbs, Clovis") or show them to Leadership / Executive / Admin only.
8. **Meeting Calendar -> Schedule (Cory 12/11/2026, "before I forget").** "connecting their Meeting Calendar which they
   did in home-brace to schedule so they can see Team Meetings and Doctor Schedule (based on permissions and
   everything). They should also be able to create a meeting from Home-Brace." Not started. WHICH CALENDAR (Cory
   12/11): "the Teams Meetings calendar on the Home-Brace site" (/sites/Home-Brace). First check what kind it is: a
   SharePoint LIST named "Teams Meetings" with a calendar view (Site contents) -> read/add with Sites.ReadWrite.All,
   which we already have, no IT; or the site's Microsoft 365 GROUP (Outlook) calendar -> needs Group/Calendars
   permissions that Adam must approve. Then: its meetings beside the Doctor Schedule on schedule.html, same
   permissions; and "New meeting" from Home-Brace (a real Teams meeting link + invites needs Calendars.ReadWrite or
   OnlineMeetings.ReadWrite - IT approval, like Chat.ReadWrite).
   UPDATE 12/11: the calendar Cory meant is the Home-Brace M365 GROUP's Outlook calendar (Outlook -> Groups ->
   Home-Brace) -> needs delegated Group.ReadWrite.All (Adam: add + Grant admin consent; email drafted for Cory 12/11).
9. **Connect to OrthoFi and their practice-management system (Cory 16/11/2026: "connect to orthofi and orthoedge (or
   what ever their PMS is)"; 18/11 Cory: "It was Ortho2 not OrthoEdge" - their PMS is Ortho2).** Not started. First: confirm which PMS they actually use ("OrthoEdge" is probably Ortho2's
   Edge Cloud - ask Heather/Adam), what each offers to connect with (an API, reports/exports, or nothing), who holds the
   accounts, and what Home-Brace would take from each (e.g. production, starts, collections, A/R for the monitor sheet
   #4, payments from OrthoFi). Patient data = the most careful handling (like the TC Tracker's locked folder).
10. **Jenny can't open Payroll (16/11/2026, WAITING ON HEATHER).** Jenny Whitefield (Cruces LCO OM, lascrucessmiles
   guest, LCO's only sender) sees paystore NO_ACCESS ("... ask your administrator"). Checked live read-only (Safari):
   her LCO folder grant is right (write, bound to her guest account, same as Cindy who saved FFO today) and she's in
   ph_pay_senders. CAUSE: ph_people gives her a PER-PERSON override `access.admin:'manage'` (the only one in the
   practice) -> isAdmin -> payLevel 'manage' -> payroll.html opens EVERY office + Heather's folder -> SharePoint 403.
   The SharePoint syncs (PAYRULES.wanted/payRoleFor, tcRoleFor, Documents BASE, Sensitive) use TEAMS ONLY and ignore
   per-person overrides, so app and folders disagree for anyone given Admin (or Payroll) one person at a time.
   Heather 16/11: "I did not mean to make her one. It was an accident" -> she (or Cory) taps the reset arrow on
   Jenny's Admin line (Admin -> People -> Jenny) and saves; nothing to deploy for Jenny.
   Cory: "we should have a confirmation when giving someone admin access" -> hc157 (LIVE 16/11 - Cory "You can deploy"; verified): admin.html isAdm /
   adminWith / sureAdmin - a native confirm() (same as Remove person) before anyone becomes a full Admin: a person's
   own Admin line (pickUserLevel), adding them to a team that is Admin (togTeam; their own setting counted), a new
   person's teams (npTeam), a whole team's Admin column (pickLevel, says how many people). Cancel = nothing changes;
   taking Admin away never asks. test/adminsure.test.js (11). Browser-checked on the sandbox, all four.
   STILL OPEN (later, ask Cory): per-person Admin/Payroll/TC overrides aren't given the SharePoint folders (syncs are
   teams-only) - either make the syncs honour them or stop offering those lines per person.
11. **Entered, one office at a time (16/11/2026, hc158; LIVE 16/11 - Cory "deploy"; verified).** Heather's idea (feedback
   #19, 16/11 10:26 CST): "When I submit payroll for an office, can you have a check box or something so I can mark that
   office as completed." What existed: ONE "Mark as entered in payroll" for the whole pay period, locking all 9 sheets
   (16/11 11:44 CST she pressed it and reopened - Clovis, Mansfield, Lubbock, Cruces LCO hadn't sent; live #24 sheets
   all carry entered:null since). Now: an "Entered in payroll" tick (button role=checkbox, plum like the lock pill) on
   each office tile on her board AND each company header on the combined sheet, shown once that office's sheet is
   sent/done (or to untick); not on the running pay period, not for Payroll: See. Tick = that office's sheet gets
   `entered` (the field every sheet already had) -> its pill "Entered <time>", its sender's sheet locks, Heather's
   Goal/TC-OM/Extra lock for that office. payroll.html: S.entOff[n][k], entOff(n,k) (falls back to the old
   all-at-once S.entered / mock-up default), enteredOf(n) = every office this person has (senders: their own) = the
   whole period (latest time), enteredCount, entTick(n,k); act 'entoff'; 'enter' = "Mark the rest as entered" once
   some are ticked (keeps their times), Reopen = all. takeSheets reads per office (used to be the last sheet read for
   all). ph_pay_status entered (the bell) only changes when the whole period does. Add to payroll still locks only
   when the whole period is entered. test/payentered.test.js (16). Browser-checked: mock-up as Heather (1024 + 375 px),
   the San Angelo sender's sheet locking, Real version on the sandbox store (only that office's file written, reload,
   untick).
12. **Word files open as they print (16/11/2026, hc159; LIVE 16/11 with hc160 - Cory "deploy").** Heather (feedback #18
   thread, 16/11): "some word documents show up formatted weird in Home Brace but when I put them in as pdfs they are
   correct." Cory: "Word documents should show up good." Checked read-only (Safari): the Word files are forms built
   from text boxes/anchored shapes/100+ inline checkbox pictures (FFO MEDICAL HISTORY), Lucida Grande (a Mac font) in
   the Sunflower Oral Hygiene form; Microsoft's own PDF of each (Graph /content?format=pdf, 1-3 s, the .doc packet too)
   and its preview picture matched the page; Word for the web lays such forms out loosely. user.js: isWordName,
   wordAttrs(name,id,drive) -> data-word/data-drive/data-name on the link; a document click handler on a[data-word]
   opens a new tab at once ("Opening <name>...") and fills it with the PDF (blob); anything wrong -> that tab goes to
   the Word link (view). Not used on phones/tablets (UA or no fine pointer), the home-screen app (standalone), the
   sandbox, or a Cmd/Ctrl/Shift/middle click - those get the Word link as before. Documents: file name + Open carry it;
   "Edit" (Word itself, editing) next to Word files for people who can edit there; linked files untouched. Header
   search results carry it too. test/wordpdf.test.js (17). Headless Chrome: the click opens one new tab at a blob: PDF.
   (The built-in browser pane blocks window.open, so it can't show this.) The Invisalign/Retainer "locked" report
   (#18, 12/11) was already sorted: Heather deleted both .docx 12/11 21:45Z (recycle bin) and put PDFs in; she does NOT
   want the Retainer sheet back ("we are going to change some pricing").
13. **DIBS is a count x $10 (17/11/2026, hc161; LIVE 17/11 - Cory "deploy"; verified; live San Angelo #24 dibs were 1 and 3 = counts).** Heather (feedback, 16/11 4:56 PM CST,
   hc158): "the "DIBS" column is supposed to be whatever number she puts in x $10 but it is converting it to $1 ... Amanda
   did the Dibs and it should be worth $30 but it is worth $3". payrules.js + payroll.html: RATES/RATE.dibs = 10 (Settings
   rates can override), San Angelo own col {k:'dibs', each:'dibs'}; calc own = phone + dibs x rate + pog; ownEach/ownUsd;
   office sheet "DIBS #" + "= $30" under the box, its rules "type how many - each one is $10"; combined sheet + CSV in
   dollars ("3 x $10" under it); Settings tile "DIBS $10 each". Phone and POG stay dollars (POG not asked about).
   test/paydibs.test.js (10). hc160 (Word PDFs + production days from the Schedule) LIVE 16/11 - Cory "deploy"; verified.
   BEFORE DEPLOYING: check live San Angelo sheets' dibs values are counts (a dollar figure typed there would become x10);
   Safari sign-in had expired 17/11.
14. **Payroll rows striped in the office's color (17/11/2026, hc163; LIVE 17/11 - Cory "deploy"; verified).** Heather (feedback
   16/11 5:05 PM): "every other person's line could be a different color. I want to be able to follow a line easily when
   I am looking back and forth entering payroll." Cory: use the office colors from the Schedule - "Visually it tells you
   two things: separation between white line and colored line and the office you are currently looking at." (A one-color
   Excel version was tried and dropped - he wants the office's color.) payroll.html offTint(o) = --obg/--odot from
   PH.colorForOffice (Admin -> Locations palette bg/dot; neutral for Zihua). White, office color, white... (tr.pr.alt =
   color-mix(dot 14%, bg)) on the combined sheet AND the office's own sheet; row under the pointer stronger + a line of
   the office color above/below; each office heading on the combined sheet = a 5px strip of its color on the sticky
   .stick (stays in view scrolling across); the name column was already sticky (Cory asked "the name to stay as she
   scrolls over" - it does). test/paystripes.test.js (6). Browser-checked incl. scrolled to Total.
   Production days sync RAN ON LIVE 17/11 10:49Z (Cory's Dashboard visit): 2026 = Dec Carlsbad 9->11, Clovis 9->8, Hobbs
   9->11, Mansfield 8->7, San Angelo 9->10 + Nov completed Carlsbad 5->6, Lubbock 4->5 (the 16th passed); 2027 = 66 days
   boxes (null -> the Schedule), exactly the dry run.
15. **Fixed lists made to follow Admin (found 17/11/2026) - ALL DONE + LIVE 17/11 (hc166-hc173).** (a) Payroll offices,
   (b) holidays, (c) production book offices, (d) Chat lists - live. (e) tc.js DEFAULT_MEDICAID is only the default before
   TC Tracker -> Settings -> "Offices that take Medicaid" is saved; those checkboxes list Admin -> Locations, so a new
   office can be ticked there - nothing to build.
   POG = a dollar amount the office types (Heather 17/11) - already so.
   (a) DONE hc166 (SANDBOX; deploy on Cory's OK) - Payroll offices: ONE list (payrules.js; payroll.html's identical copy
   removed - verified identical first). BASE_OFFICES = the 9, unchanged keys/order. A new office in Admin -> Locations
   shows in Payroll -> Settings "New in Admin -> Locations" (managers only): company name (required) + who usually
   sends it -> "Add to Payroll" -> shared list 'ph_pay_offices' {add:[{k:'x'+name letters/digits, n, co, by}]}, never
   dropped on its own; its folder made at once (PAYSTORE.ensure). cleanOffices refuses one of the 9's names, a
   folder-unsafe name, a wrong key, a repeat. Loaded before any folder is read (payroll.html loadOffices -> liveLoadNow),
   by Admin's runPaySync and user.js reloadPayStatus. SAFETY (the 12/11 lesson): docs.js paySync takes access back on
   any recorded folder missing from `want`, so both syncs now pass PR.syncOffices(B, rec, 'Heather') = every office +
   every folder ever given access on, and syncBlocked includes 'ph_pay_offices'. Mock-up: S.offExtra.
   test/payoffices.test.js (16); payrules/paydibs/docs tests updated to the one list (docs "before" window 400 -> 800).
   Headless Chrome (file://, made-up "Newtown"): card, company name required, added -> Settings row, board tile,
   combined heading, survives reload, first 9 unchanged, no errors. (b) DONE hc165 (LIVE 17/11 - Cory "deploy"; verified) - Payroll holidays
   worked out by rule (payrules.js holidaysFor/holidaysThrough/holIn/holDates): New Year's, last Mon of May, July 4,
   first Mon of Sep, 4th Thu of Nov, Christmas; list = 2026..this year+2. ON THE ACTUAL DAY (hc167, Heather 17/11:
   "We pay the Holiday no matter what day it falls on. It would be ideal for Home Brace to pay it out on the actual
   day") - no Sat->Fri / Sun->Mon (the typed 2026-27 list had Jul 3 2026, Jul 5 2027, Dec 24 2027; periods run Sun-Sat
   so each is in the same pay period as its actual day - tested; due days for every period through 2027 identical). Two holidays in one pay period (Christmas + New Year's, Dec 2028) = one
   entry naming both, each paid ("Both paid" / "1 of 2 paid", holiday hours x2). Settings shows this + next year.
   Live Heather/settings.json has no holidays override (only bonus) - checked 17/11; the old st.holidays override is gone.
   CHANGEABLE (hc165, Cory: "its never very scalable to just do a few years and give nobody the ability to modify or
   change things"): Payroll -> Settings -> Paid holidays: "Not paid this year" / "Put back" / "+ Add a paid day" (date +
   what it is) / "Take off" - whoever manages payroll only (holCan), only from the first pay period not entered yet on
   (holFrom; paid ones stay as they were). Shared list 'ph_pay_holidays' {off:[date], add:[{d,n}], upd, updBy} (dates +
   names only) - payroll.html loadHolEdits() in liveLoad (senders too), user.js reloadPayStatus -> PAYRULES.
   setHolidayEdits (bell reminders' due-Monday weeks); mock-up: S.holEdits. payrules cleanEdits/withEdits/
   setHolidayEdits/HOL_KEY. test/payholidays.test.js (24). Browser-checked in the mock-up as Heather. (c) Production book
   offices: workbook.js TABS + MEDICAID (tied to her Excel tabs; a new office = a new tab in the year's book - Set up the
   year could add one). (d) DONE hc168 (SANDBOX) - Chat's New chat: offices = PH.officeNames() (Admin -> Locations),
   teams = PH.teamNames() (new in user.js: the access grid's teams, Admin -> Teams & Access); the typed lists only
   until Admin's have been read. test/chatlists.test.js (4); browser-checked incl. a made-up new team. (e) tc.js
   DEFAULT_MEDICAID (a default only). hc166+hc167 (offices, actual-day holidays) LIVE 17/11 - Cory "deploy"; verified.
   hc168 (Chat lists) LIVE 17/11 - Cory "Deploy"; verified.
   (c) hc172 (built as hc169 on its own branch; renumbered when merged after the cloud session's hc169-171). Cory 17/11:
   "if you are touching production stuff you cannot push until we are 100% certain its good" -> then "push production offices". A new office in the production numbers: Admin -> Production data card
   "A new office" (homebrace mode only, admins, confirm first) for each office in Locations that a kept year (this year
   on) doesn't have -> "Set it up like <office>" -> prodstore.addOffice(y, n, like): prodbook.copySheet copies that
   office's tab (layout/styles/formulas, no numbers; self-references renamed; title cell -> the new name as an inline
   string; drawings/tables/links left off) to a new tab at the end - EVERY other part of the file byte-identical; the
   old layout kept beside it ("<y> production template - before <office> <stamp>.xlsx"); 'ph_prod_offices'
   {add:[{n, tab, med, like}]} (if that save fails the layout is put back); History how:'office'. removeOffice while no
   number is typed (never one of the 8). workbook.js BASE/isBase/addOffices (the 8 never change; her Excel only ever
   read for the 8); dashboardData skips an added office in a year without its tab; index.html takeHB (an added office
   after the 8, brand from Locations); production.html HB_OFFS (only offices the year's numbers have); prodadmin goals
   list filtered; proddays follows via TABS. test/prodoffices.test.js (29). VERIFIED: the real live 2027 layout (copied
   read-only to scratchpad/realtpl, never committed): + "Newtown" like Carlsbad -> every other part byte-identical, 259
   formulas identical, none still pointing at Carlsbad, title NEWTOWN, reads as an office; opened in real Microsoft
   Excel on Cory's Mac: 10 tabs, no repair, Excel's own comparison 0 differing cells besides the title; the download with
   a made-up 4500 -> Excel reads it and works the formulas. Sandbox UI: card -> confirm -> added -> History "Newtown
   added - set up like Carlsbad" -> dashboard data has it -> Take it out -> layout back to the original tabs; sandbox
   restored after. Deployed with #16 + #17 as hc172 (Cory: "push production offices").
   hc172 LIVE 17/11 (with #16 + #17; verified: stamps, PAY_LIVE/NEWHIRES_LIVE true, CHAT_LIVE false, changed files
   byte-identical). Cory: "make sure it was done correctly because the other session didn't have our context" -> found:
   Admin -> People and Team colour each initials circle by PLACE in the list (c:i%PAL), so grouping new hires with their
   office (#17) moved the colour of everyone after that office (38 of 72 on the real list). hc173: the colour goes by the
   order before grouping (starting list first, then added people) - browser-checked on the real list: all 72 colours as
   before, the 2 added right after Clovis. test/newhires.test.js +2. hc173 LIVE 17/11 (Cory: "deploy color fix"; verified). Also took the new hires' real names out of code
   comments and the test (made-up names only - public repo).
   Heather wording fix (Cory): Home-Brace doesn't PAY - Settings now says "each one on its actual day". DONE:
   payroll stripes read Admin -> Locations colors live; proddays.js reads its offices from workbook.js TABS (hc163).
16. **Add a person never saved - "Pick who it's for" (Heather, 17/11/2026 9:50 CST; FIXED hc169, pushed from a cloud
   session - it can't deploy: no token, no media/, _people.json, _promos.json or deploy/.vapid.json there. DEPLOY FROM THE MAC).**
   Since hc150 (Add to payroll, 12/11) its dialog's button and Add a person's both used data-act="addok", and Add to
   payroll's handler (`act==='addok' && !R().ro`) came first - so Add a person (Heather's, and an office's "Add someone
   new") always said "Pick who it's for" and never saved. Add to payroll's button + handler are now `addpayok`.
   test/payadds.test.js +1 (fails on the old file). Browser-checked in the mock-up: a made-up person saves; Add to
   payroll still works. ALSO REPORTED (two new hires at Clovis): -> #17.
17. **New hires: with their office + "New on the team list" on Payroll (17/11/2026, hc170; SWITCH ON hc171 - Cory: "push heathers pick who it is. also [the two Clovis new hires]"; pushed from a cloud session, DEPLOY FROM THE MAC with #16).** Cory: "yes
   build both on the sandbox" / "Be very careful". ONE switch: user.js `NEWHIRES_LIVE=false` (PH.newHiresOn() = it ||
   env()!=='live'); off = the live site exactly as before. NOW true (hc171); setting it false again restores the old order + no card.
   (1) user.js applyExtra: someone added in Admin -> People goes in after the last roster row whose FIRST office is
   theirs (else the last row that has it, else the end, as before - officeSpot); order added kept; Admin, Team, search
   all read rosterRows(), so they all show it. Nothing stored changes - only the order things are listed in.
   (2) payroll.html: "New on the team list (N)" card at the TOP of Heather's board (LIVEPAY, manage/edit, not See,
   never senders): roster rows with `_added` (not the starting list - filled at go-live, gaps there on purpose), not
   doctors (like Fill), at each office in OFFICES (a new office from Locations included; not Zihua) and not on that
   office's payroll by email or "first last" (taken-off people count as on it). "Add to <office>'s sheet" = Add a
   person filled in (name, office; start date EMPTY so she types it; email carried as #nem -> people.json email +
   from:'team list'; same email at another office -> linked like Fill, elsewhere/addToOffice). "Skip" = Heather's own
   settings.json `notPaid {officeKey:[PH.personKey]}` (cleanNotPaid on read); Settings -> People lists them with Put back.
   test/newhires.test.js (36, in all.sh). Browser-checked on the local sandbox, Real version, made-up people (the
   public sandbox has no staff file, so Admin there shows the built-in list and Real version has no added people - check
   on the Mac's local preview, which has the real file): Admin order, card, Add (start date required; holiday pay from
   +90 days), Skip / Put back, reload, 390 px no sideways scroll, mock-up mode unchanged, no page errors.
18. **Special bonus (Haley's idea; Cory 17/11/2026 "build it"; hc174 SANDBOX ONLY - payroll.html SPECIAL_LIVE=false).**
   The office types it on its own sheet: "Special bonus" group = Special bonus $ (x.spb) + What it's for (x.spbWhy, 200
   max, REQUIRED - issues() blocks Send) + Category (x.spbType, picker only once Heather has categories, then required).
   Counts at once: calc extra += spb (payrules.js calc mirrors it), so Heather's Extra + Total; combined sheet "+ $75
   special" under Extra (category/why on hover); Worth a second look "🎁 Special bonuses"; download Notes "[Special bonus
   $75 - Category: why]"; the office's "Heather's rules" line. Categories: Settings -> "Special bonus categories" (Cory:
   "Add a kind is strange language" ... "yah Categories"), whoever manages payroll (holCan); shared list 'ph_pay_spbtypes'
   {list, upd, updBy}, names only, read with the holidays (senders too); empty to start; taking one off leaves it on rows
   that used it. Switch off on live = exactly as before (columns only show there if an amount was ever typed). Nothing
   added to blank(). test/payspecial.test.js (19); payholidays regex for the extra read. Browser-checked (mock-up, local
   preview): TC types $75 -> "say what it's for" -> reason -> sent; Heather: 🎁 line, Extra "+ $75 special", Total
   $125+$75=$200; category added (repeat in other case refused) -> TC sees the picker and must pick; no page errors.
   ON FOR LIVE hc175 (Cory 17/11: "special bonus live"): SPECIAL_LIVE=true. false = off again.
19. **Rates that change (Heather 16/11: mileage "says 'change it here' but it does not have the ability"; Cory 17/11 "build
   rates"; hc176 SANDBOX ONLY - payroll.html RATES_LIVE=false).** payrules.js cleanRates/ratesOn/RATE_LIMITS/RATE_KEY:
   shared list 'ph_pay_rates' {changes:[{id, from (a pay period's first day), r:{mile|onCall|holiday|holidayHrs|dibs},
   at, by}]} - amounts only, read by senders too (loadRates, live only when RATESON). rt(start) = RATE (starting rates,
   + Heather's old settings.json st.rates if any) + every change whose start <= that day, in start order. EVERY sum and
   "$x each" uses its own pay period's: calc (RT), sheetTable/combined/csv/flags/holHTML (local RATE=rt(pr.start)),
   combHead/ownTip/ownUsd take it, office rules rtN(n). Settings: tiles = the rates for the pay period running now, "Change"
   (holCan) -> dialog: amount + "Starting with pay period" = rateStarts() (from the last pay period with ANY office
   entered, on - never an entered one) -> "Rate changes" list with Undo while its pay period isn't entered. Off on live:
   no editor, the list isn't read (sums exactly as before); the mileage tile no longer says "Change it here". Bug caught in
   the browser before it shipped: a trailing comment swallowed combined()'s "let grand" (board stopped drawing) - fixed +
   test. test/payrates.test.js (14); paydibs/payholidays/payspecial regexes moved to the period rates. Browser (mock-up):
   mileage $0.70 from #22 -> #22 88 mi = $61.60, #21 35 mi = $26.60 (0.76); Undo; no page errors on every tab.
   ON FOR LIVE hc177 (Cory 17/11: "rates live"): RATES_LIVE=true; a list that didn't read -> "Couldn't read: the rates".
20. **Cory has admin rights in the practice's tenant (Adam, 17/11/2026). DONE 17/11: Cory added User.Invite.All,
   GroupMember.ReadWrite.All, Group.ReadWrite.All (all Delegated) and granted admin consent - all 8 rows Granted, incl.
   Chat.ReadWrite (screenshot). Next: Cory's sandbox chat test; build Invite button + Meeting Calendar (sandbox first).** So Cory can now do what waited on Adam - HE
   clicks, never Claude (tenant security settings). In Entra -> App registrations -> Home-Brace (2122a06f-...) -> API
   permissions: DELEGATED Microsoft Graph only (never Application; never a client secret): Chat.ReadWrite (already
   added 12/11, not granted), + User.Invite.All, GroupMember.ReadWrite.All (Invite button, not built), + Group.ReadWrite.All
   (Meeting Calendar, not built) -> "Grant admin consent" -> all Status = Granted. Granting changes nothing for staff by
   itself: sign-in still asks only User.Read/Sites.ReadWrite.All/User.ReadBasic.All; the rest are asked for only by the
   features that use them, and CHAT_LIVE stays false until Cory's sandbox test + OK. He can also read Noemi's sign-in
   failure himself (Entra -> Users -> her -> Sign-in logs). If "Grant admin consent" is greyed, his role isn't enough
   (needs Cloud Application Administrator or Global Administrator).
21. **Entered together + ONE pay-period bonus (Heather 17/11/2026 1:51 pm; hc178 SANDBOX ONLY - payroll.html
   TOGETHER_LIVE=false).** Heather: the 2 Las Cruces offices send separate sheets but are entered as ONE location (same
   tax ID) - "listed ... under one in alphabetical order"; "the hours do not add together when they work in 2 offices
   (Yvonne)"; "they should not qualify for a pay period bonus for each location just one bonus (Erica)". FOUND: a person
   on two offices' sheets (one id, p.offices>1) got the PP bonus on EVERY office's row, and hours/OT stayed per office.
   Built: (1) Settings -> "Entered together" (holCan): her settings.json `together` [[officeKey,...]]; never set ->
   TOG_DEFAULT [['crucesffo','cruceslco']] (her ask; NB their company names differ in BASE_OFFICES so it can't be by
   company). sections(): the combined sheet, its live totals (combTotals) and the download (csv) go section by section -
   a group is ONE list (combEntries, A-Z), one row per person: mergeX adds every number (w1/w2 too -> OT on the combined
   week), notes "Office: ...", strictest bonus mark; each office keeps its own Entered tick + Not sent yet; Heather's
   Goal/TC/OM/Extra go into the first office's row (others' typed values shown under it, counted). (2) oneBonus(n,p): on
   2+ offices' SENT sheets -> ONE bonus = min of their rows' ppb (None > Partial > Full), on the first office's row
   (OFFICES order); other rows 0 + "on X's row" - in combined, combTotals, csv, histList, lookHTML (calc(p,x,pr,ppbOver)).
   (3) twins(): also the same name at DIFFERENT offices with no two different emails -> "Listed twice?" -> Make them one
   person (key = the entries' ids, twinKey) - she confirms. test/paytogether.test.js (18, runs the page's own calc/mergeX);
   payadds/payentered/payrates regexes moved to sections. Browser (mock-up): Cruces one list A-Z, made-up Elena Vega 39.58 +
   29.14 = 68.72 h, one $100 bonus; Separate -> bonus only on FFO's row ("on Cruces FFO's row"); Enter together back;
   no page errors. NOT CHECKED: whether live Yvonne/Erica are one person (linked) or two entries - if two, Settings ->
   Listed twice? -> Make them one person. ON FOR LIVE hc179 (Cory 17/11: "together live"): TOGETHER_LIVE=true.
22. **Modern picklists + several people in Add to payroll (17/11/2026; hc180 SANDBOX ONLY - user.js PICK_LIVE=false).**
   Cory: "Can we make more modern picklists please? Also ability to type to narrow down list?" (screenshot: Payroll ->
   Settings -> Add who sends). Heather (feedback 17/11 0:30): "select multiple people from an office but not everyone".
   (1) user.js picker (one place, every page): any <select> with PICK_MIN (8)+ options, `multiple`, or data-pick ->
   a button + pop-up list: type to narrow (pickHit: every word, any order, accents ignored, the optgroup label counts),
   "Name · Office" second part in grey, arrows/Enter/Esc, ticks + "N chosen"/Clear/Done for multiple, data-solo choices
   stand alone. The page's own select stays (hidden, .phpk-hid) and keeps the value; picking fires its input+change, so
   every page's handlers are untouched. data-native opts out; short lists stay native. MutationObserver calls scan
   directly (requestAnimationFrame doesn't run in a background tab - found in the browser check: nothing was picked up);
   no open animation (it stalled half-faded in a hidden tab). Phone (<=560px): a bottom sheet. Text only, never HTML.
   (2) payroll Add to payroll: with the picker on, Who is `multiple`; 2+ people -> {k:'some', ps:[{o,pid}]} (addRead;
   addsOn/landedOf/addWho/addsCard/preview know it); "Everyone at X"/"Everyone, every office" are data-solo. test/
   picker.test.js (13). Browser (mock-up): 45 of 47 Payroll lists became pickers; "cru" -> the two Cruces; 3 Carlsbad
   people ticked -> $40 each = $120, on exactly those 3 rows once Carlsbad sent; 13 other pages load with no errors.
   ON FOR LIVE hc181 (Cory 17/11: "pickers live"): PICK_LIVE=true; labels refresh on any page change (paint only when changed).
23. **CHAT PILOT ON LIVE (17-18/11/2026; hc182).** Cory: "start with chat but its important only people in this tenant can
   use it, and only me heather, jessica can use it first until we verify its good"; "Be perfect on the chat"; on guests:
   "If there is no problem using chat with the guest users and they can chat then we go live with the rest". Consent is
   granted (#20). CHAT_LIVE stays false. NEW: CHAT_PILOT=true - on live the real Teams chat ONLY for someone on Admin ->
   Chat's list (SharePoint 'ph_chat_pilot' {list:[{email,name}], upd, updBy}; names/emails never in code) and never a
   guest (UPN #EXT#) - CHAT_GUESTS=false in chatgraph.js AND user.js (flip both after a guest has tried it in the pilot).
   While a pilot the testers = that list (send only into chats where everyone else is on it; checked in every send).
   user.js: chatPilotMe/chatGuest/reloadChatPilot (one more LATE source on live, a failed read = nobody), NAV chat show
   `env()!=='live' || chatPilotMe()`, unsnapBar re-checks the chat button on every identity change (BUG FOUND: a pilot
   member had no chat button on Home - the list lands after the header). chat.html: live never shows the made-up chats
   (WANT_REAL on live), waits for sign-in then the list, a closed message otherwise, a green .pilotbar (the amber
   .ribbon is hidden on live), "Who's in it" read-only, no "Add testers". Admin -> Chat tab: the list, add (searchable
   picker of the roster) / Take out, each asks first; a list that didn't read can't be changed; shows whether YOU match.
   test/chat.test.js 113 (pilot: on list -> real; not on list / guest / read failed / refused / before /me -> off;
   outsider send stops before any call). LIVE-MODE BROWSER CHECK (headless Chrome, ?env=live on localhost, scratchpad
   fakelive.js = pretend MSAL + Graph + pilot list, made-up people): member -> chat button on Home + chat page, pilot bar,
   chats, send to a pilot member reached Graph, chat with an outsider = 🔒 note and nothing sent; not listed / guest on
   the list / list failed -> no button, page locked, 0 Teams calls; no page errors. Admin -> Chat checked on the local
   sandbox (add + take out, confirms, stored). NEXT (Cory): deploy -> Admin -> Chat -> add Cory, Heather, Jessica ->
   test (text, photo, video, from Teams back) -> then guests (one guest test) -> CHAT_LIVE for everyone.
   hc182 LIVE 18/11 (Cory "deploy chat pilot"; verified). Cory added himself (pilot bar showed "Who's in it (1)").
   hc183 (18/11): (1) THE FLOATING 🎤 (Cory: "Why is microphone sign just sitting there"): .ph-mic{display:grid} beat the
   browser's [hidden], so on a page with no [hidden] rule (Admin) a 🎤 told to hide stayed painted -> .ph-mic[hidden]
   {display:none!important}; and the picker's search box has no 🎤 (data-nomic on .phpk-pop). (2) The picker: the Enter
   that picks no longer re-opens it (closedAt, 350 ms). (3) Chat colours: Cory asked if chat follows the scheme - it does
   (his is the default; Heather's is Peony, checked: pink buttons, plum chips); the pilot bar, .ribbon.real, .note,
   .bellb.on and group avatars had fixed teal -> theme variables. Browser-checked (local, hc183).
   hc183 LIVE 18/11 (Cory "deploy"; verified). hc184 (18/11, SANDBOX until Cory's deploy) - from Cory's pilot test:
   (1) PHOTO + TEXT AS ONE MESSAGE ("like in slack you can add the photo and put text under it before you send"): a
   picked / pasted / recorded photo or video WAITS in the message box (STAGED per chat, × removes, "Use this video"),
   one Send = CG.sendPhoto/sendVideo(..., text) - one Teams message. (2) SPEED ("as quick as possible"): open chat every
   2 s while looking (6 s visible-in-background), list every 10 s, at once on window focus (was 5 s / 20 s). (3) BUG
   ("I have to refresh the page to see the next message"): Teams doesn't list a chat with no message yet, so a NEW chat
   was dropped at the next list refresh - the open chat went quiet AND THE NEXT MESSAGE DIDN'T SEND (proved on the hc183
   code in the live-mode harness: firstSend 0, reply never shown; fixed: sent + reply shown). Fix: a chat made here
   (local) or the open one is never dropped; pollOpen reloads an unloaded chat; a hung look doesn't block. (4) BOTTOM
   ("go to the bottom of the chat right away"): every picture/video load in the chat (capture listener) keeps the newest
   message in view unless they scrolled up (couldn't reproduce a difference in the harness; kept as hardening).
   Harness: scratchpad fakelive.js (+ fake_nochats, fake_long, POST /chats, /users, hostedContents images, __incoming),
   chatstage-run.js, chatnew-run2.js, chatbottom-run.js. QUEUED: emoji reactions on a message (Cory 18/11, "like slack
   ... WhatsApp does the same") - Graph setReaction/unsetReaction (Chat.ReadWrite), message.reactions.
24. **BUILT hc187 (SANDBOX ONLY - payroll.html DOCPAY_LIVE=false) - Heather's two doctor/contractor ideas (feedback 17/11 4:26 + 4:30 pm CST). Cory: "Add after chat pilot
   deploy and first test".** (a) "Can you make the doctor that needs to get paid more visible somehow. Right now Dr.
   Lightheart kind of blends in with the sheet and I almost forgot to pay him. Any doctor or contractor I add could be
   highlighted or bold" -> the "Paid by the day" rows (docRows / tr.docr on the combined sheet + the office sheet + the
   download). (b) "Can I have a box so I can enter in the dollar amount they will get paid. I only want it to be visible
   to me. Or ... an amount per doctor per day worked so when Jenny says Dr. Lightheart works 2 days I can set a dollar
   amount per day and it will do the math for me." -> a per-day rate per doctor kept in HER folder (settings.json - the
   offices never read it), days x rate on the combined sheet/download (and an override box), effective from a pay period
   like the rates (never changes an entered one). Senders keep typing only the days. Sandbox first behind a switch.
   DONE (18/11): combined sheet tr.docr.pay (amber, orange bar, 🩺, "Pay separately"), days x rate on the row + a box
   "Pay this pay period" (data-df -> onDocPay -> S.dpay + liveCols(office, docId, 'dpay')) while that office isn't
   entered; "Worth a second look" first group "🩺 Doctors to pay" (every doctor with days: pay, "(typed in)" or "no day
   rate yet"); Settings -> Doctors paid by the day: "Day rate · only you see it" + Set it / Change (docRateDlg: amount +
   starting pay period = rateStarts) -> settings.json docRate; download: Rate per day + Pay. takeCols: dpay never makes
   a staff row. Not in Total. test/paydoctors.test.js (13, runs cleanDocRate/docRateAt/docPay). Browser (mock-up, as
   Heather): rows highlighted; $500 from #22 -> "4 days x $500 a day = $2,000"; typed 1800 -> "pay $1,800 (typed in)",
   kept; bad amount refused; no page errors. NOTE: anyone with Payroll "See" also sees her side (like Goal/TC/OM).
   ON FOR LIVE hc188 (Cory 18/11: "doctors live"): DOCPAY_LIVE=true.
27. **CHAT v2 (18/11/2026; hc190; SANDBOX ONLY until chat.html CHAT_V2_LIVE is true).** Cory: "it should be like slack
   where microphone is below (don't add the code stuff, but basic bold and links and everything they have is well layed
   out", "add an emoji to their message ... the message they sent and its under it", "Clicking on photo in chat that
   brings up bigger view exactly like slack does". V2() = CHAT_V2_LIVE || not live || localStorage ph_chat_v2='1' (one
   live device can try it first; live without it = v1 exactly, checked). MESSAGE BOX (composerHTML2): staged photo/video
   on top; formatting bar B I U S | link, numbered, bullets | quote (no code) - Aa shows/hides it (ph_chat_fmt; default
   on for wide screens, off on phones); a contenteditable box (#txt.ed, class "blank" when empty - NOT "empty", that's
   the page's centred-message class); bottom row ＋ Aa emoji @ | record video, 🎤 talk to type (in the row, data-nomic on
   the box) ... Send. Enter sends, Shift+Enter new line, Enter in a list = next point (Ctrl/Cmd+Enter sends); paste =
   plain words (a pasted picture waits as before); a dropped file goes through the file picker; links must pass
   CG._t.safeHref (https/http/mailto). @: the chat's people only (typing @ + letters narrows; Enter picks) -> <at id="n">
   + Graph mentions[] (teamsBody renumbers; a mention without a real id becomes words). 16px on touch screens (rule
   placed AFTER the 14.5px one). SHOWING: Teams HTML -> CG.cleanRich (b/i/u/s/a/ol/ul/li/blockquote/p/br, <at> -> <span
   class="at">@; links https/http/mailto only, new tab) and cleaned AGAIN in realBody; span only class="at" survives.
   REACTIONS: chips under the message (count, mine highlighted, names in the tooltip); tap = add/take back; ☺+ on hover
   (desktop) or HOLD a message (phones, 450 ms: 👍 ❤️ 😆 😮 😢 🙏 + more + Copy text); only where CG.canSend (pilot lock,
   inside CG.react too); 👍 etc. go as Teams' own names (like/heart/laugh/surprised/sad/angry), taking one back uses the
   saved name (raw); optimistic, undone + toast on refusal; pollOpen compares reactions/words of shown messages (6 s
   quiet after my own tap). PHOTO VIEWER (lbOpen): tap a photo -> full screen, sender + time + "n of N", ‹ › / arrows /
   swipe, Esc / ✕ / tap outside, Open full size. test/chatv2.test.js (36). Browser: mock-up desktop + phone (bold, link,
   emoji, @, lists, Aa, reactions, hold, viewer, no sideways scroll); live-mode harness with pretend Microsoft
   (scratchpad chatv2-run.js + fakelive setReaction/unsetReaction/__react): formatted + mention sent right, script text
   stays words, like/unset, Quinn's reactions appear and go, non-pilot chat locked. Bugs caught on the way: @ list
   re-opened while the picked name went in (left "@G"); a blank reaction entry crashed reactionsOf; the second clean
   dropped the @ highlight; the hint was centred (class clash); the phone 16px rule lost to the later 14.5px.
   ON FOR LIVE hc191 (Cory 18/11: "chat v2 live"): CHAT_V2_LIVE=true (chat itself is still pilot-only).
   EMOJI PICKER like Slack (Cory 18/11 + screenshot: "All emojis categories and they can search ... Plus skin tone
   selector"; no GIFs; hc192): v1/emoji.js = 1,849 emoji up to Emoji 14.0 (newer = empty boxes on many PCs/phones), built
   from Unicode emoji-test.txt 15.1 + CLDR English annotations (downloaded with Cory's OK 18/11; Unicode License v3, notice
   in the file; build script was in the session scratchpad - rebuild = parse "fully-qualified" lines, groups -> Slack's
   8 categories, skip "skin tone" names, keywords = CLDR default minus words already in the name, skin 1 = tone after the
   first code point (FE0F there dropped) else the 5 sequences listed). Loaded by chat.html only (2.5 s after it opens,
   or on first use; emoLoad). Picker (emojiPicker/empHTML): tabs Frequently used + 8 categories (scroll-spy), "Search all
   emoji" (every word starts a word of the name or keywords; everyday ones first; Enter picks the first), hover preview
   with the name, Skin tone (6 hands; localStorage ph_chat_skin; quick 👍 🙏 reactions follow it), Frequently used =
   localStorage ph_chat_emoji_recent (18 defaults). Used by the message box (emoji button) and "More emoji" on a
   reaction. All 1,425 toned sequences checked against Unicode's list. test/chatv2.test.js (42).
   STILL QUEUED: a "chat alerts: Home-Brace / Teams" choice.
38. **CELEBRATIONS - birthdays + WORKIVERSARIES on Home (18/11/2026; hc210). LIVE 19/11/2026 (hc222, PARTY_LIVE=true) -
   Cory: "heather said to go to production with birthday and workiversery".** Next: an admin loads Heather's hire-dates
   file in Admin -> People -> "Birthdays & hire dates from Excel" on the live site. Use the copy on Cory's Mac
   "Hire Dates and Birthdays - Mansfield dates added.xlsx" (Downloads; never commit): Heather sent the six Mansfield
   anniversary days 19/11, so no one is "year only" any more. Still missing from her file: 2 birthdays, 2 hire dates.
   Cory: "Birthdays and work anniversaries on Home ... awesome animated motion art celebration put in sandbox to show
   Heather"; "something the admin can do in profile set up for birthday and start date (it should be hidden to other
   users)"; "The persons birthday or workaversary ... should be extra special animated on their home-brace, others should
   have a nice animated which catches their eye"; "The banner for others should have a reach out ... message that
   automatically opens a chat"; "more modern wow motion art"; "a cake with multiple candles to blow out"; "I don't think
   you need to say everyone at the practice can see"; "In American English they now call it Workiversary" (so every word
   people read says Workiversary). DATES: Admin -> People, a band marked ONLY ADMINS SEE THESE: birthday month + day (the
   YEAR is never asked or kept) and the start date; saved at once into the shared record ph_celebrate {v:1,p:{email:{bday,
   started,name,first,office,role,no:{bday,anniv}}}} (PH_STORE.update merge). Shown nowhere else - not profiles, not Team.
   My profile: two switches, "Celebrate my birthday" / "Celebrate my Workiversary" (off = no). v1/party.js (PH_PARTY):
   rules (cleanBday/cleanStart/dayIn - 29 Feb on the 28th; celebrations(): today, Monday also the weekend, coming up =
   next 7 days; cleanRecord/peopleFrom - the team list wins for name/office; demo() = made-up @example.com people with
   something today) + the art: dark aurora (4 drifting blobs, 'lighter'), bokeh at depths, light-trail ribbons, fireworks
   with streaks, comets, a shockwave, glossy 3D balloons; frosted-glass card, gradient name rising letter by letter;
   Workiversary: a huge gold number with a light sweep and rays, a ring of light orbiting the card. YOUR DAY (it.mine):
   opens by itself once a day per device, bigger show; birthday = a glossy two-tier cake, FIVE candles each blown out on
   its own (smoke puff), the last one = burst + "Wish made!"; Workiversary = the gold count-up + "Thank you for N years".
   EVERYONE ELSE: the Home card only (live aurora, glass tiles, pulsing Celebrate) - never takes over the screen; "💬 Send
   X a message" = chat.html#to=<email>&name=&say= (Home-Brace Chat for anyone who has it - chat.html openFromLink() finds
   or starts the one-to-one chat and puts the text in the box, nothing sent by itself; Teams' deep link otherwise).
   Sandbox: "see what Avery / Dana sees today" links. Still for "less motion". test/party (24).
   BELATED (Cory 18/11: "Lots of people take the Birthday off so it should come next time they log in but the message
   should be a bit different"; "It shouldn't run for more than a week after"): YOUR OWN celebration from the last 7 days
   you haven't had plays the next time you open Home: "We missed you on your day" / "Happy belated birthday" / "Your
   birthday was on Monday - we saved your cake" (the cake still works). Had it = seen {bday|anniv: 'YYYY-MM-DD'} in your
   own entry of ph_celebrate (home.html onSeen, PH_STORE.update) - so once, on any device. Nobody else sees it after the
   day. Sandbox: "or a belated one: Rory" (made-up, 3 days ago).
   HEATHER'S "Hire Dates and Birthdays" EXCEL (18/11; NEVER in the repo - real people): Admin -> People -> "🎂 Birthdays &
   hire dates from Excel": read in the admin's browser (PH_BOOK + PH_PARTY.fromHireSheet: one tab, a section per office
   - label row, header row Employee Name | Date of Hire | Birthday | Actual Hire Date - found by labels; "March 14th" ->
   03-14, the birth year never read; the ACTUAL/original hire date wins (Heather: "if it says original hire date you can
   use those instead of the hire date that was when the practice was purchased"); an original hire that is only a year
   (6 rows) is not made into a date - listed to type in Admin -> People; 2 rows have no hire date). Each name matched to a
   person (matchPerson: first + last, the (nickname) too; two people with one name = no match) or picked from a list;
   Save fills EMPTY dates only. Checked 18/11 on the real file locally (counts only, test profile deleted): 73 people,
   71 birthdays, 71 start dates (21 original). Missing (told Heather 19/11): 2 birthdays, 2 hire dates, 6 Mansfield
   original hire dates that are only a year.
   ANY PAGE (Cory 19/11: "make it play on whatever page they open first"): user.js partyMine() - on every page but Home
   (which has its own card) and the sign-in/system pages, once we know who this is, if their own ph_celebrate entry has a
   date, party.js is loaded (same ?v stamp) and PH_PARTY.autoMine() plays THEIR celebration (today's, a weekend one on
   Monday, or a missed one from the last week) - once (seenToday on the device, seen in the record via PH.partySeen).
   PACE (Cory 19/11: "Probably just 15% faster than original"): motion is time-based (K = frame time x PACE 1.15) so a
   slow screen no longer slows it; text and card timings ~15% quicker than the first version. Aurora is CSS (GPU).
   COMFORT % (Heather 18/11): "The X is number of total appts and the Y is number of comfort appts" -> Monthly Report
   types Total appointments + Comfort appointments; Comfort % = comfort / total (monthly.js CALC cmfpct). LCO: "LCO does
   do Medicaid ... they do need it" - stays on the Medicaid list.
   CHAT PHOTOS (Cory 18/11, like Slack): hovering a photo shows a round magnifier with a + and darkens it a little (mouse
   only; phones tap). test/party checks it.
41. **TC TRACKER - SELENE'S TWO (19/11/2026; hc218; LIVE - Cory: "You can do selene cancelled and call-list notes and put in
   production").** (1) CANCELLED as its own outcome (tc.js OUTCOMES); the old "Rescheduled / Cancelled" (shown as
   "Rescheduled", offers the new date) stays EXACTLY as it is so no saved consult changes. Cancelled: not completed, not on
   the call list, its own line in the month's numbers (monthStats cancelled / cancelledRate of everyone booked; the
   table now says "Rescheduled" and "Cancelled"); its own grey colour; a line in the form ("Cancelled, with no new date...").
   (2) THE CALL LOG (Selene: "a notes field on the call list so the team can log each outreach attempt"): every
   call-list action's dialog has "Note about this call" (optional) and a new "📝 Add a note" button on every card logs a
   note alone (needs words, changes nothing else). Each saves one line on the consult's own r.calls [{at, day (the
   practice's own day), by, what, note, next}] (tc.js addCall/cleanCalls/callLine; never overwritten; 200 kept). The card
   shows the newest two, "▸ All N notes" for the rest; the consult form shows the whole log under Notes; the download adds
   "Call log" as the LAST column (Selene's 28 columns + Medicaid / Private pay never move). THE RECORDER (Cory: "Notes
   should have our recorder (well placed)"): the TC Tracker's own 🎤 Talk, beside the note box's label, exactly like
   Notes (noteField(f) - Talk types into whichever box has data-talkbox; Save while talking waits for the last words).
   Cory: no privacy reminder under the box ("I don't need that reminder please don't put it"). Saving adds fields only
   (persist/strip keep every field; consultsFrom reads every field). test/tc (185).
61. **ORTHOFI INSIGHTS - SANDBOX DEMO (21/11/2026; hc244; menu entry sandbox-only, env()!=='live').** Cory picked from my
    list: "#1 the TC scorecards ... Also number 2. I also like 3 (but we have to double check). Lets just build it in
    sandbox for now"; "I like how patients pay too, we should build it in demo version"; "where patients come from ...
    good for marketing page too.. Are you sure there is data?". Proposed to Heather (Cory sent it) before going further.
    CHECKS ON LIVE (read-only, Cory's Safari): (a) Enter Production's "TC net production" = OrthoFi BH production TO THE
    DOLLAR, 6 offices x Sept+Oct (12/12) - so #3 (fill production daily) is real; waits for Heather (changes how offices
    enter). (b) TC: /patient-exams carries treatmentCoordinatorName on EVERY exam (Oct: 374 kept, 12 TCs, none blank);
    keptExamFlag 'Kept Exam'/'Not Kept'; examTypeName New/Recall Ready/Phase 2/Observation; patientExamResultName
    Treatment Recommended/Patient Canceled/Patient Did Not Show Up/Observation/No Treatment/Specialist;
    patientExamTreatmentStatusName Patient Started/Pending Financing Selection/Start / Records/Decline Tx. The TC Tracker
    had 11 consults logged for all of October (Carlsbad 10, Hobbs 1; Sept none) - TCs work in the PMS ("They seem to
    think that data is in the PMS"). (c) Referrals: Oct all offices exams/started - My Dentist 127/53, Friend / Family
    75/39, Other 58/24, Internet Search 51/20, Social Media 20/6, Advertisement 6/2. Server: counts inside groups,
    GROUPS + treatmentCoordinatorName/doctorName (staff) /patientExamTreatmentStatusName/referralSource, ALLOWED
    /referrals - NEVER referralSourceOption (can name a referring patient). orthofi.js KEPT now matches 'Kept Exam'.
    v1/insights.html: tabs TC scorecards (per TC: new-patient exams kept, recommended, started, conversion = started /
    recommended, pending, declined, no-shows+cancels), Late payments (/delinquent today: 1-30/31-60/61-90/91-180/180+
    via min rules; OrthoFi stages flag 45-53, letter 91-98, maintenance 121-129, dismissal 180+; daily snapshot
    ph_orthofi_late, keeps 60 days; "climbing" when 90+ $ up >10% and >$500 vs ~7 days ago), How patients pay (BH:
    pay in full %, same-day starts %, down payment % of financed, same-day cash %, average plan months, extensions %),
    Where patients come from (referral source exams/started/conversion/production). Sandbox = seeded made-up numbers;
    live code path written (admins only) but the page isn't in the live menu yet.
    Cory: "Try to make it less like an excel sheet the most you can" -> TC cards (conversion ring, exams/recommended/
    started funnel, chips, "Top conversion"), late payments as one bar per office in dollars by age (light->dark red,
    legend) + OrthoFi steps as tiles, pay mix as office cards (bars with the practice-average tick, green/red), referral
    sources as rows with icons. "We should be able to break down where they come from by office" -> "Each office's mix"
    (a bar per office split by source, legend; the office picker shows one office's detail).
    PERIOD PICKER (hc247): Cory on <input type=month>: "Way to old school, we already built a date picker. Also what if
    they want to do this quarter, year to date, last year etc?" -> v1/periodpick.js PH_PERIOD.attach(btn, {value,
    months, onChange}) - same look as datepick.js (scheme colours): quick picks This month / Last month / This quarter /
    Last quarter / Year to date / Last year, a year-stepped month grid, Q1-Q4, "All of <year>"; nothing past this month;
    PH_PERIOD.range(v) -> {first, last (today if still going), months[], open, label}. insights.html uses it (live asks
    take first..last; business health up to the last month's LAST day; the sandbox adds its made-up months up);
    orthofi.html uses months:true (it checks single months). Reuse it for the Monthly Report etc. later.
    "What is recommended" (Cory: "They probably understand but I don't") -> a "How to read a card" box: Exams = new-patient
    exams kept; Recommended = the doctor said ready to start now (not wait-and-watch, not no treatment); Started; ring =
    started / recommended.
    QUICK TOOLTIP + % IN THE BARS (hc249; Cory: "Hover over the numbers would be nicer if it was more modern and quicker to
    pop up. Also percentage on"): seg() writes a piece's share inside it when >=7% (dark text on the light colours); one
    app tooltip (.tip, data-tip / data-tip-b / data-tip-c) follows the mouse or a tap, hides on scroll - never title=.
    COMPARED WITH THE PERIOD BEFORE (hc249; Cory: "if they are comparing a quarter or month there is a vs last month or vs
    last quarter ... good to show if ones increasing or decreasing" and "same with conversion for TC. Its always useful if
    you see a compared to"): PH_PERIOD.prev(v) / handle.prev() = the month / quarter before, the same dates last year for
    year to date, the year before; while the period is still going the one before is cut to the SAME days (Nov 1-21 vs
    Oct 1-21) and says so. dlt(cur, was, {unit:'%'|'rate'|'mo', down}) draws the chip: counts as % change, a rate as
    how far it moved shown with % (55% -> 75% = "↑ 20%" - Cory: "not pts percentages"; never "pts"), green better / red
    worse / grey "about the same" (<3% / <1 / <0.5 mo), tooltip "Now x · then y". On: the
    KPI tiles (incl. a new Conversion tile), every TC card's conversion ("new since ..." when the TC had none before),
    each pay card's starts + each rate, each referral source's and each office's exams. Business health is filed by
    MONTH, so while a month is open its STARTS aren't compared (rates still are). BEFORE GOING LIVE: conversion keeps
    climbing as patients start, so last month vs the month before isn't fair on real data (the older month had longer) -
    compare "started by the same number of days after the period" (needs a start date per exam - check /patient-exams
    rows for one, read-only) or say so on the page.
62. **ONE ALERT PER PHONE (21/11/2026; hc249; Cory: "Sometimes homebrace on my phone will send notifications 2 or 3
    times").** Cause, from his own device record: two iPhone entries (18 and 19 Nov - the same phone under an old push
    address Apple still accepted) -> every alert twice; a chat sent FROM Home-Brace a third time, because his phone also
    has the instant chat link (Microsoft tells /api/chatnote about every Teams chat, Home-Brace's included). alerts.js:
    each install keeps an id (localStorage ph_alert_did); its save replaces any entry with the same id, drops entries
    nobody has opened Home-Brace on for 21 days (seen/at), and drops old no-id entries of its own kind (>2 days); seen is
    refreshed once a day. A device with the instant chat link records ci (until when); chat.html's alert uses
    sendTo(..., {skipInstant:true}) so those devices get the chat once, from Microsoft. Nothing else is deleted: the
    other people's records are only touched when they open Home-Brace themselves. test/alerts (37).
63. **FULL CODE REVIEW (21/11/2026; Cory: "I want a full review of the code. Make sure its optimized and not slop. Nothing
    can break thats important").** Six read-only reviewers (data layer, sign-in, server+alerts+chat, production+schedule,
    payroll+admin, everything else), every finding checked before fixing. Fixed in the core (sandbox first):
    - store.js update() sends If-Match (the eTag readNow keeps): a write that landed between our read and ours -> 412 ->
      read again, change again (as 409). Replayed loss before: A read the year, B saved Lubbock, A saved Hobbs -> Lubbock
      gone, both "saved". If SharePoint ever refuses the tag itself (400, or 412 after every retry) the page sets ETAG_OFF
      and writes the old blind way - the check can never stop saving. test/sync 16.
    - recover(): ph_prod_data_YYYY merges to the CELL (3 levels; a held Enter Production save had replaced a whole office
      tab); ph_prod_log_YYYY (no ids) merges as a set, newest first (another device's history entry vanished). test/sync 17.
    - prodstore: mode() REFUSES when ph_prod_mode didn't read and there's no copy here (the 'excel' default sent a new
      phone's saves to her Excel / copied Excel over Home-Brace); removeOffice + createNextYear refuse on unread data and
      never write over a year that has numbers; saveGoals writes only its goal cells via update() (was set() of the year).
    - schedrec.load() reports stale (a record unread, this device's older copy shown) -> proddays skips.
    - history.html + restore.html: PH.nav('admin') + admin check (they wrote with force past both guards and had no gate);
      a failed write is PH_STORE.discard()ed (never sent later on its own); restore checks the read-back IS what it sent.
      connect.html no longer deployed (no gate; its step 11 writes a test value into a live workbook cell).
    - user.js: safePhoto() - only an inline jpeg/png/webp/gif is ever drawn as a photo (a "photo" could inject script into
      Admin -> People); names/titles escaped in the header, menu, profile card and View-as bar. Roster seed skipped when
      ph_roster didn't read. partyMine waits for the profile.
    - gate.js: a "Sign in again" screen is put back on the page if open() had removed it (blank page); it stays up
      (needsSignIn) instead of open() taking it down; a network drop (offline / network error codes) is thrown back to the
      caller, never "Sign in again" + reload; /me tried 3x; after Sign out a still-remembered other account is NOT signed in
      without asking (the button shows); the "Sign in again" popup makes its account the active one.
    - api-push/orthofi: COUNT_FIELDS - a count rule (any/min/is/eq/on) may only use the fields the pages count by (a rule on
      patientLastName returned ONE patient's balance). A new count field = add it there. idtoken.js keeps its keys when a
      refresh fails (a Microsoft blip signed everyone out); webpush aborts after 10 s.
    - alerts.js: sendTo sends to everyone at once (8 senders took 10-25 s - a payroll reminder could be cut off), keepalive,
      a device list that didn't READ is a failure not "no devices"; who() = '' for "nobody" (was undefined@...); the instant
      chat link is checked with Microsoft every 12 h (chk). chat.html: a forward alerts like a message. Sign out (PH.signOut)
      turns this device's alerts off first (a shared computer got the last person's chat alerts).
    - deploy-production.sh: the staging folder (alert key + chat certificate copies) is removed on exit.
    PAGES (four fixers, each reviewed + merged; tests codereview / codereview-pay / codereview-mkt / tcsave):
    - Payroll: holiday pay/hours only on a two-office person's HOME row (oneBonus home, like the bonus) - it was paid on
      both; an ENTERED sheet is locked in its file (saves refused except the tick, "Reload" note); a person with no row is
      flagged "no hours"; an addition never lands on an office entered before it; taken-off people with anything typed
      stay; due/late by PH.centralNow(); pending saves flushed on pagehide; CSV text starting = + - @ gets '.
      Admin: a team with people can't be renamed/deleted; Locations: duplicate names refused, renames sent to the Schedule,
      delete asks; removing a sender takes them off ph_pay_senders (payrules dropSender). Photos: okPhoto() as user.js.
    - Production: a month after this one (Central) can't be saved in Home-Brace mode (December typed in January); the save
      keeps the office/month/year it started with and locks the pickers; unreadable boxes (validity.badInput) refused,
      paste strips $ , spaces; audit stamp once per landed save; late notice once per office+month; form not rebuilt
      while typing (quietRender). mode() rejection = "Couldn't tell where the production numbers live" + stop (both pages).
      Dashboard: no red "behind pace" before production is typed; the chosen office stays. Schedule: Delete office refused
      while it has days (or the schedule part-loaded), asks otherwise; duplicate office names refused; doctor list saved
      BEFORE renumbered cells. Admin goals editor: "save or discard first".
    - TC Tracker: a save lays only the changed fields on the STORED consult (TC.mergeConsult; call logs joined by at+by);
      a move writes the new month first, the "moved" marker after; can't close while saving; Settings locked when
      ph_tclists didn't read; Year row sums schedStart/cancelled. Tasks: the sheet closes only once saved ("saved on this
      device" when held); change() returns undefined when nothing changed (chained callers: `rec=f(rec||cur,..)||rec`).
    - Marketing: card title/owner/result escaped (was script injection); new card ids time+random (two people's new cards
      overwrote each other); "Where I'll be" is SHARED now (ph_mktgwhere via update(); this browser's old entries added
      once). Monthly: write() keeps the office/month/edits it started with, refusals say "Not saved", typing during a save
      kept, settings never saved over a failed read, streaks read back up to 36 months, putMonth() changes only that
      office-month. Insights/periodpick: Central "today"; year to date vs last year by month and day.
    REIMBURSEMENTS IN ADD TO PAYROLL (23/11/2026, hc251; Heather: "Will you make it to where I can also add reimbursements
    for employees on this 'add to payroll' part, not just bonuses"): ADD_COLS gets ['radd','Reimbursement']; withAdds puts it
    in row field radd; calc() reimb = mileage + radd - NEVER in Total; "+ $45 · Scrubs" under Reimburse on the combined
    sheet; CSV Reimburse + Notes. History / Look up have no Reimburse column (Total unchanged). test/payreimb (31).
    NOT CHANGED (needs a look first): rosterByName also matches staff-list rows that HAVE an email - a guest whose display
    name copies a staff member's would get their access; restricting it could lock out someone whose list email differs
    from their Microsoft one (check the live list read-only first). copyFromBytes still uploads the layout before the
    numbers (Excel copy / layout upload only - rare since the switch). ORTHOFI: any signed-in practice account can call
    /api/orthofi (totals only now) - an ORTHOFI_ALLOW setting would limit it to admins.
67. **A/R BY AGE PROVEN vs ORTHOFI'S OWN REPORT (24/11/2026, read-only, Cory's Safari, portal.orthofi.com Reports ->
    "PATIENT AR" = hash #12, PracticeId/PracticeLocationId/monthsFilterList, its "Tier" summary table - TOTALS ROW ONLY
    read, never patient rows).** Oct 31 2026, ALL 8 offices, to the dollar: the feed's patient-accounts-receivable (as-of
    month end, sum) = the report: outstandingBalance = Total; currentBalance = "Current Balance" (not past due);
    pastDue10Day = "0-10 Days"; pastDue30Day = "11-30 Days"; pastDue60Day = "31-60 Days"; pastDue90Day = "61-90 Days";
    pastDueOver90Day = ">90 Days" (NOT the names' face value - pastDueNNDay is the bucket ENDING near NN). OrthoFi's own
    "Past Due Total" counts from day 0-10 (Hobbs $64,607) - Jessica's "past due" (asked: 31+?) changes which buckets add.
    Insurance: the portal's INSURANCE A/R is a Tableau dashboard (NextGen redirect, drawn - unreadable from the page);
    the feed's insurance ages (rep statuses: dollarsFuture, dollarsAged_1_30/31_60/61_90/Over_90) add up exactly to
    rep.outstandingBalance, the insurance part of the A/R total already proven against Heather. San Angelo's 2nd location
    (1657) adds 0. NEXT: fill pa_*/ia_* from these (keep 1-30 as its own box so Jessica's answer only changes the view).
66. **MONTHLY YEAR SHEET IN THREE PARTS + ADMINS SEE IT LIVE (24/11/2026; hc260-262 LIVE).** Jessica Lynch (CSO, Admin)
    with Heather: "break this up into 3 separate chunks ... You can make these table or you can get creative with a
    dashboard" + "then determine how to view the other tabs". yearHTML(): .ychunk cards, each = tiles (year so far / latest
    month-end) + its own month table (sheet() now takes column groups: c.grp -> a band header + a gs divider line):
    1 Production & collections (gp, gc, Collections % | Adjustments $ and %, Net production, Contract discounts $ and %
    = CALC discpct disc/gp); 2 Accounts receivable with .seg Patient + insurance / Patient / Insurance (ARV, localStorage
    ph_monthly_arv; arView(): both = proven ar total + pa_+ia_ ages; past due = 31-60 + 61-90 + 91+; "Current" = not yet
    31 days past due) + A/R ratio and Delinquent % with targets (both only); 3 Practice health (act, starts, rip, dbc,
    dbp, oecd, cmfpct only - appts relabelled "Kept clinical appointments") + npe under "Also tracked". Medicaid + Old
    system below as before. monthly.js FIELDS +13: starts (orthofi, typed until proven), dbc/dbp (pms), pa_/ia_ tot/cur/
    31/61/91 (orthofi, auto:true = never typed, never in fieldsFor, never in the send "empty boxes" check; mergeOrthofi only
    writes AUTO boxes so nothing fills them until a way is PROVEN against the practice's aging report). Sandbox sample
    DEMO_V 8. Tests monthly (75) updated to Jessica's list; permissions: an admin's live menu has the Monthly Report, an
    office manager's doesn't. ACCESS: monthlyOn() on live = isAdmin(realMe()) (no ?monthlypreview needed) - Heather Beal
    (COO) and Jessica Lynch (CSO) are both Admin team on live; staff still wait for MONTHLY_LIVE.
    OPEN: Jessica's "Production Adjustments (count and %)" - only $ and % exist (OrthoFi's adjustment report has counts);
    A/R ages + New starts need proving against Heather's own reports before they fill; the other tabs (proposed).
    DASHBOARD VERSION (hc263-265 SANDBOX; Cory: "Is this the best layout we can provide?" -> no, "go"): yearHTML() = per
    part tiles (↑/↓ vs the same FINISHED months last year via loadYear(y-1) / YPREV; balances "since <last month>"), ONE
    picture (monthBars(): grouped production vs collections with each month's collections % dot under it; A/R = the
    PAST-DUE money stacked 31-60/61-90/91+ - current left out, it was a sliver; Practice health = .hcard small multiples,
    counts as miniBars, levels (active patients, OECD, comfort %) as spark() lines), the full months under "Show the
    months" (details, open state ph_monthly_yopen). Hover / focus / tap a month = #ytip. Phones (NARROW <=560px): charts
    redraw at 360 wide, one-letter months, the % row moves into the tap. niceMax steps 1/1.5/2/2.5/3/4/5/6/8/10. LIVE is
    still the three-part TABLE version (hc262, admins only) until Cory says deploy.
65. **TC NUMBERS: LOGGED vs ORTHOFI (24/11/2026; hc257-258 SANDBOX) + PAYROLL MOVES ON (hc259 SANDBOX).** Heather after
    meeting Selene: "She is good with all of those things pulling from OrthoFi" (TC scorecards, item 1: "a check that
    catches anything missed, not a replacement"); Cory: "go, put it in the Numbers tab.. but make sure its user
    friendly. Don't do you quick thing just to do it". READ LIVE FIRST (read-only, counts only): OrthoFi TC names vs the
    Tracker's don't line up ("Becca Fluhman"/"Rebecca Fluhman", San Angelo logged as "Melinda Angelo Treatment
    Coordinator", "Noemi Sanchez"/"Noemi Sanchez Torres", "Carlsbad Treatment Coordinator", "Cory  Lawing" in OrthoFi
    Hobbs) - so OFFICES FIRST (no names needed; Nov 1-23: Hobbs 27=27, San Angelo 32=32, Lubbock 28 vs 5, Carlsbad
    starts 15 vs 9). tc.html ofCheck(): card "Logged vs OrthoFi" under the KPIs; per office: Exams kept / Recommended /
    Started / Conversion, OrthoFi vs Logged, −n/+n/✓, pill "N not logged" / "N more than OrthoFi" / "✓ All logged";
    "By TC" (details, open state kept in OF_OPEN) with matchNames (full name, else last name, else first name, each only
    when ONE OrthoFi TC fits; unmatched Tracker names = own row "only in the TC Tracker"); "Up to N started in OrthoFi but
    not marked Started here" only for starts missing BEYOND unlogged exams. BOTH SIDES = kept NEW-patient exams by exam
    date, 1st..today (OrthoFi counts ex / rec / st all with keptExamFlag 'kept exam' + examTypeName 'new'; Tracker:
    consults not No Show/Cancelled/Rescheduled, rec = outcome not Observation, st = Started). Conversion here = started ÷
    recommended incl. Medicaid (said on the card - not the private-pay KPI). 3 offices at a time, cached 10 min, an
    answer redraws only the card (ofRedraw), 403 hides it, unmapped office says so, sandbox = demoOf (seeded). orthofi.js
    now loaded on tc.html. test tcofcheck (45).
    PAYROLL (Heather: "Once I have clicked on submitted all payroll can it automatically scroll to the next one?"):
    HOME() = NEXT once enteredOf(CUR) (an OM: their own sheet); finishing the entering (tick or "Mark all/the rest") moves
    per=NEXT after 900 ms, scrolled up; allEnteredNote() "✓ #24 is all entered in payroll. Here's #25, in progress. Back
    to #24"; the board's dropdown lists NEXT while there. Unsent offices keep it on CUR (enteredOf = every office).
    test paynext (16). Both wait for Cory's "deploy".
64. **hc251 LIVE (23/11/2026) + TC "TODAY EMPTY" ROOT CAUSE (hc252 sandbox).** Cory said deploy for Heather's reimbursements:
    hc251 live = code review + holiday once + reimbursements (verified: stamp, 404 list incl. connect.html, switches, POST
    /api/orthofi 403). A Hobbs TC logged Monday's consults on Thursday; Monday "they are not coming up", she re-entered them.
    Found READ-ONLY (Safari + SharePoint version history of ph_tclog_hobbs_2026-11): the file only ever grew, Thursday's
    consults were saved with Monday's date and in the file all weekend - nothing lost, nothing overwritten. CAUSE: load()
    filtered EVERY by myOffices() ONCE at the read; a TC whose offices come from the roster is "no offices" for the first
    moment after sign-in, so a read landing then kept nothing, and TCPAGE.identity (ph-identity) only re-rendered. Saves
    push into ALL, so only what she added that sitting showed. FIX: rescope() after the read AND on identity
    (test/tcscope). Result: 8 duplicate pairs dated 23/11 (Monday copies have the outcomes/notes; Thursday copies hold 2
    referral sources Monday's lack). Cleanup = mark the 8 Thursday copies deleted (kept in file) + copy those 2 leads where
    blank, guarded by each copy's upd - ONLY with Cory's yes (Safari is read-only by default).
    DONE 23/11 (Cory: "deploy tc fix and clean up"): hc252 LIVE (verified). Cleanup = ONE TCSTORE.update, dry-run first,
    read back: 39 consults in, 39 out, 10 changed, nothing else (SharePoint v56; v55 = just before). UNDO if ever asked =
    put those 10 consults back from version 55's content (guard: their upd still = the cleanup time).
    NEVER AGAIN (hc253-254, LIVE 23/11, Cory: "make sure it never happens again" / "push to production"): render() says
    "One moment… finding your offices" (or who can fix it) instead of an empty day when myOffices() is empty; a NEW consult
    first reads its office-month fresh (findTwin: same name, or same DOB + phone/chart, same office + day) -> footer
    "Already logged … Same patient?" Open that one / Save anyway; a tab back after 5+ min or on a new day re-reads (never
    under an open form; a failed re-read keeps the screen; MINE overlays this page's saves). Phones: .dm forms (TC,
    Payroll, Chat, Academy) hide the bottom bar - their Save buttons were under it. tests tcscope (39).
    SELENE (hc256 LIVE 23/11; Cory: "make sure you are doing it the most user friendly way"): Today tab = a WEEK STRIP
    (dayBar: Mon-Fri chips with each day's consult count / Closed; Sat-Sun only with consults or picked), ‹ › a week,
    the week name opens a month calendar (calPop, counts on every day, ‹ › months), "Today" when away, ← → step a day
    (not while typing / in a form), Esc or a click outside closes the calendar. NO native date box (datepick.js is
    PARKED for the TC Tracker - Cory "No its ok"). Logging on a day starts on that day; outcome buttons only today or
    earlier; "no outcome" warnings only on today. test tcday (20).
    HEATHER MONTHLY (23/11): her two asks already exist - a month is sent from the 1st and OrthoFi re-fills last month
    on/after the 1st; old-system boxes (osp/osc/osar) default to Mansfield + both Cruces and add onto OrthoFi. Live
    ph_orthofi.auto had NO Cruces offices for gp/gc/adj/np (mapped 2613/2630, never ticked: OrthoFi alone was ~94-96%).
    Cory "yes switch on las cruces" (23/11): ONE guarded PH_STORE.update added Cruces LCO + Cruces FFO to gp/gc/adj/np
    (dry run + read back; ar and the map untouched - A/R stays typed like Carlsbad/Clovis/Hobbs, unproven for Cruces).
    24/11 Cory "yes": A/R switched on for both Cruces too (one guarded save, read back: ar = Mansfield, Lubbock, San
    Angelo, Cruces LCO, Cruces FFO) - the old-system offices all work alike: OrthoFi's part + their typed old-system part.
    Live check same day: Oct + Nov already filled from OrthoFi for Mansfield + both Cruces; old-system / Medicaid boxes
    still empty - office managers can't see the Monthly Report until MONTHLY_LIVE (admins could type them meanwhile).
    PAST MONTHS IMPORTED (24/11, Cory: "can you just do it if I have homebrace open?"): Heather's 8 "<Office> Monitor
    Report 2026.xlsx" (Downloads/remonthlyreportinhomebraceafewquickquestions, sent 18/11; FOLC = Cruces FFO) handed to
    the live page as File objects (base64 via Safari do JavaScript) -> the page's OWN impRead preview -> impSet FOLC ->
    impGo (mergeImport: EMPTY boxes only, months come in "sent", nothing final). Read back: Jan-Sep (5 offices), Jul-Sep
    Mansfield, May-Sep both Cruces; October = only boxes OrthoFi hadn't filled (Medicaid, NPE, OECD...). October check:
    Carlsbad, Clovis, Hobbs, Mansfield, San Angelo = her sheet to the dollar (OrthoFi + her Medicaid); kept OrthoFi where
    they differ: Cruces FFO/LCO (her sheet includes the old system's money - osp/osc not typed yet) and Lubbock (her
    October looks part-month: gp 49,746 vs OrthoFi 90,895).
60. **ADJUSTMENTS + NET PRODUCTION PROVEN FROM ORTHOFI (21/11/2026; hc242).** Cory: "Now that you have access to orthofi
    via safari do what you need to do to make this perfect" (his Safari, OrthoFi portal; read-only - only reports run).
    The Monthly Balance Sheet = OrthoFi portal Reports -> Accounting -> Monthly Balance Sheet (business-intelligence
    .orthofi.com/acc1, framed from portal.orthofi.com/ReportingNew/Index#19/Month/YYYYMM/...; filters PracticeId 483
    Farnsworth [Lubbock 1001, Clovis 1002, Hobbs 1003, Carlsbad 1004, San Angelo 1607, Las Cruces 2630], 1181 Sunflower
    [Mansfield 2540], 1206 Las Cruces Orthodontics). Lines: Production; Production Adjustments (Insurance, Insurance
    Non-OrthoFi, Add/(Remove) Discount, Transfer Out, Dismissal, Bad Debt x2, Additional Cost) Subtotal; Additional
    Charges (Misc, Late, NSF, Interest Earned, Additional) Subtotal; Adjustments Total; Adjusted Production; Collections
    Summary ... Collections Total; Ending Balance (= beginning + adjusted production + collections). REBUILT TO THE CENT
    from the API for Lubbock/Clovis/Hobbs/Carlsbad/San Angelo/Mansfield x Sept+Oct (12/12): Adjustments Total =
    /adjustments netAdjustment (every type, createdOn) + /miscellaneous-charges type "Miscellaneous Charge As AdHoc
    Contract" (createdOn) - /discounts discountName "Courtesy added for Miscellaneous Charge." + /fees contractFeeTypeName
    Late Fee + NSF Fee (createdOn) + /interest interestAccrued (accrualDate); Adjusted Production = BH production + that.
    Heather's sheet: adjustments = Adjustments Total (12/12); net production = Adjusted Production + Medicaid production
    (12/12). -> PROVEN adj 'bs.adj', np 'bs.np' (check 'bs.np+mdp'), PARTS np [mdp, osp]. Server gained: misc charges,
    interest, fees, charges (charges list times out), non-contract charges; count rules eq (ALL fields) and on (row date
    in span). A/R is NOT the balance sheet's Ending Balance (0.96-1.02); Carlsbad/Clovis/Hobbs A/R gap likely insurance
    A/R drifting after the date (San Angelo's Sept 30 insurance balance moved 0.6%) - left typed there for now.
    Glass bar (Cory: "scroll up on mobile pulls out the bottom bar but sometimes it doesn't"): a finger drawn down 30px
    now always brings the whole bar back (touchstart/touchmove), on top of the scroll rule.
    LIVE STATE 21/11: Cory saved step 3 - gp/gc/adj/np: Carlsbad, Clovis, Hobbs, San Angelo, Lubbock, Mansfield; ar: San
    Angelo, Lubbock, Mansfield; deln: all 8. The fill ran on live (monthly.html?monthlypreview in his Safari, "Fill in from
    OrthoFi now"): October's stored gp/gc/np parts + adj = the Monthly Balance Sheet to the cent for all 6. hc243: an
    office with nobody on the delinquent list gets 0, not empty (Cruces FFO).
59. **HEATHER'S REPORT SOURCES (21/11/2026; hc241; LIVE)** September confirmed: gross production AND gross
    collections (collection details + Medicaid) to the dollar at Carlsbad, Clovis, Hobbs, San Angelo, Lubbock, Mansfield;
    A/R at San Angelo, Lubbock, Mansfield (Clovis Sept only; Carlsbad/Hobbs 1-4% UNDER Heather - all Medicaid offices).
    Heather (screenshots via Cory): adjustments = "Adjustments Total" and net production = "Adjusted Production" on
    OrthoFi's Monthly Balance Sheet (Reports; columns patient / insurance / total; an "Additional Charges" section - NSF
    fees, interest earned, additional charges - sits above; a "Collections Summary" below). Her screenshot's figures
    matched no month in her Excel (likely November so far). NEXT: the whole balance sheet's line names, to map each to an
    OrthoFi list. Delinquent: "Reports- Delinquent account ... count everyone that is 30 and above days past due" = the
    API /delinquent list (same columns) -> AUTO deln 'del.d30', snapshot:true (today's list: fills this month, and last
    month only until SET.due - snapshotOk). New patient exams: "pulled from the PMS" -> npe from:'pms' (typed).
58. **ORTHOFI: COLLECTIONS FOUND (20/11/2026; hc239-hc240; LIVE)** October re-run (15 lists): gross collections =
    collection details, successful payments (OrthoFi's collections-details report, payment date) + Medicaid collections
    matches TO THE DOLLAR at Carlsbad, Clovis, Hobbs, San Angelo, Lubbock, Mansfield; LCO +7%, FOLC -30% (old system).
    Deposits (day sheet) and practice collections: far off. Adjustment report: off everywhere (1.05-37x). Kept NPE report
    'kept' = 0 everywhere (the keptExamFlag values aren't Y/yes/true/1/kept - unknown); every exam 1.2-2.5x. So: PROVEN
    gc 'cd.collection' (AUTO check 'cd.collection+mdc'), PARTS gc = [mdc, osc], new box osc "Old system collections"
    (oldsys). Waiting: a September re-run to confirm collections in a second month, then Cory's "deploy" + step 3 ticks.
    Cory: "Are you sure: adjustments, net production, past-due accounts and new patient exams. Should we be sure before we
    assume?" -> hc240 adds readings: business health totalWriteOff (+ signedNotStartedWriteOff) as adjustments; net
    production = BH production + Medicaid − write-offs; BH scheduledNewPatientExam; OrthoFi's /delinquent list (TODAY's
    only - no date - so it can't prove a past month; useful only for filling the current month). If these miss too:
    ask Heather which report and line she reads each of those 4 boxes from (Cory: she showed him reports, maybe OrthoFi).
57. **ORTHOFI FILLS THE MONTHLY REPORT + OLD-SYSTEM BOXES + COLLECTIONS CANDIDATES (20/11/2026; hc237-hc238; LIVE - Cory: "deploy")**
    Cory: "go, but I think she wants to see in production to really know" (Heather can: admins' live preview
    monthly.html?monthlypreview while MONTHLY_LIVE stays false). monthly.js: FIELDS osp "Old system production" /
    osar "Old system A/R" (pms, oldsys:true; settings.oldsys, default DEF_OLDSYS Mansfield/Cruces FFO/Cruces LCO,
    Settings card "Offices still on an old system"); PARTS {gp:[mdp,osp], ar:[osar]} - mergeOrthofi keeps OrthoFi's PART
    in ofp and cleanMonth works the box out (ofp + typed parts) every read/save, so typing Medicaid/old system later
    updates the total; typed gp still wins; final months untouched. orthofi.js: PROVEN {gp:'bh.production',
    ar:'par+iar.rep'}, AUTO, autoParts, autoOffices, autoMonth (only the 3 lists needed); ph_orthofi.auto {box:[offices]}
    - ticked on orthofi.html step 3 "Fill these in by themselves" (each office chip says ✓ matched / ✗ off in the month
    just checked; nothing hard-coded). monthly.html autoFill(): live, someone who can type, at most every 3 h per device,
    last month + this month; "Fill in from OrthoFi now" in Settings -> OrthoFi; tiles say "OrthoFi $x + typed $y".
    COLLECTIONS: Cory: "Why would you just ignore her number 4. We are trying to automate as much as possible" - Heather's
    "monthly balance sheet" = money deposited: server ALLOWED + plan 'dep' (/deposits, OrthoFi's day sheet, created-on)
    and 'cd' (/collection-details, payment date, isCollectionSuccessful=true); 3 new gc ways (each + Medicaid
    collections). Needs the API deployed, then a re-run of Sept/Oct to see which matches. Heather (via Cory): the Monthly
    Balance Sheet IS an OrthoFi report ("where you get all the reports is where it is") - OrthoFi's API notes map lists
    to reports but name no balance sheet, so it is built from lists we read; deposits / collection details are the bet.
    Same pass (hc238): adjustments from OrthoFi's adjustment report ('adjr', netAdjustment / patient+insurance) and new
    patient exams from its kept NPE report ('pex', /patient-exams by exam date, split by keptExamFlag - GROUPS gained
    keptExamFlag/examTypeName/patientExamResultName; counts only, test guards no names and exam-date-only params).
    TASKS (hc238): Cory: "the most used use case will be assigning to someone so it should start with that" - blank()
    adding:true (the people list + Everyone/office/team buttons open from the start), "＋ Add people" before "＋ Me".
56. **ORTHOFI: SEPTEMBER CHECK + HEATHER'S ANSWERS (20/11/2026).** September (same 8 files): gross production =
    business health production + Medicaid production matches TO THE DOLLAR in Sept AND Oct for Carlsbad, Clovis, Hobbs,
    San Angelo, Lubbock, Mansfield. Both Las Cruces offices off in Sept (LCO ~0.94, FOLC ~0.96; their A/R/collections far
    off - mid-move to OrthoFi); LCO matched in Oct. A/R (OrthoFi report statuses) exact both months: San Angelo, Lubbock,
    Mansfield; Carlsbad/Hobbs 1-4% under. Collections (net + Medicaid) exact both months: Clovis, San Angelo.
    Heather (paste): "1. FOLC does also include money from their PMS 2. The OMs should type that in, I can't see it
    because I dont have proper access to their PMS 3. Medicaid is paid in full ... so there is no outstanding A/R for
    them. 4. I get it [collections] from the monthly balance sheet." => collections are NOT an OrthoFi number (stay typed);
    the Carlsbad/Hobbs A/R gap is NOT Medicaid (unexplained); old-PMS amounts are typed by each OM (production + A/R),
    Home-Brace adds them to OrthoFi's part. Proposed to Cory (not built, waiting on "go"): gross production fills itself
    for every office = OrthoFi + Medicaid (typed) + old system (OM-typed; a per-office setting, empty = 0); A/R fills
    itself only where proven (SA, Lubbock, Mansfield) + old system; everything else typed as today.
55. **REMEMBERED SIGN-IN, IPHONE APP BADGE, GLASS BAR (20/11/2026; hc236; LIVE - Cory: "deploy").**
    SIGN-IN (Cory: "every time it asks you to sign in even if you close ... With Salesforce ... it remembers"): gate.js
    MSAL cacheLocation was 'sessionStorage' - gone when the tab/browser/phone app closed, and every new tab signed out.
    Now 'localStorage'. Microsoft caps a web app's silent renewal at 24 h; after that one tap on Sign in (Microsoft
    usually remembers them - no password). NEW "↪ Sign out" in the menu under your name (live): PH_AUTH.signOut() =
    logoutRedirect with onRedirectNavigate:false (this device's copy only), sets ph_signed_out -> the next sign-in uses
    prompt:'select_account' (shared front-desk computers). Not testable headless - check on a real phone + desktop.
    APP BADGE (Cory: Android shows a red number on the app for a chat message, iPhone doesn't): Android counts alerts
    itself; iOS (home-screen app, alerts on) only shows navigator.setAppBadge. sw.js badgeAdd(): +1 per alert, the one
    number kept in Cache Storage 'ph-badge'/'ph-badge-count'; user.js appBadge(n): while open (and on coming back) it is
    the unread chats, 0 clears. test/chatbadge runs sw.js for real (1, 2).
    GLASS BAR (Cory + Slack/Reddit screenshots; phone only): floating see-through navy pill (color-mix of the person's
    --navy, blur), active tab a light bubble; a person's own scroll down (touch/wheel/keys in the last 0.9 s - a page
    scrolling itself doesn't count) shrinks it to a 58px circle at the bottom left with this page's icon IN ITS COLOUR
    (Cory: "Keep the same color in the shrinked left circle"); scroll up / near the top / tap the circle -> whole bar.
    Any scrolling box counts (chat messages, lists), not the More sheet / bell / dialogs.
54. **TASKS: WHO CAN ASSIGN + REMINDERS FOR EVERYONE (20/11/2026; LIVE hc236).** Cory: "anyone who is not regular staff,
    financial coordinators or TCs should be able to assign tasks" -> DEPT_CAN defaults: Office Managers, Clinic Managers,
    Doctors, Marketing get tasks:'edit' (with Executive, Leadership; Admin 'manage'). Staff / FC team / TCs stay "Gets
    tasks". Defaults only apply where Heather hasn't set the team in Admin -> Teams & Access (c.tasks===undefined) - if a
    team still can't, she flips it there. "Can you give the ability to assign a task to yourself as a reminder" -> people
    who can't assign get "＋ Reminder for me": same box, FORM.self - only Me (typed names ignored, no ＋ Add/groups/ideas),
    "Add to my tasks", due-day + late alerts to themselves (alertDue/alertLate drop "from <me>" on a self-made one).
    TO DO (queued, not built): REPEATING TASKS - Cory: "might help although I can't think of what they would be right now".
    DEPLOY OUTAGE (same night): a deploy whose server package was identical left /api stopped ("Function host is not
    running", ~45 min - alerts, chat alerts, OrthoFi). Fixed by a changed package; deploy-production.sh now stamps a
    fresh version on the staged api/package.json every deploy and checks /api/orthofi answers 403 afterwards.
53. **TASKS WORDING + TASK FOR YOURSELF; THE 🎤 ONLY ON ITS BOX; EMOJI SEARCH ON A PHONE (20/11/2026; hc233-hc234; LIVE).**
    Cory: "the new task text on the button doesn't look the same as throughout the app" - tasks.html (and orthofi.html)
    had `font:700 14px/1 inherit` - INVALID (inherit can't sit in the font shorthand), the browser drops the whole rule ->
    thin 13.3px button text. Now font-weight/size/line-height written out; .btn = the app's (700, 14.5px, 11px 18px, r10).
    The same typo in small spots on home/history/payroll/production/user.js (bell "Mark all read", etc.) fixed too on
    Cory's OK ("yes fix the other buttons too"; hc234) - none left anywhere (test/tasks checks the Tasks page). "Give a task could be better naming" -> "＋ New task", sheet "New task",
    "Assign to Maya / 3 people", "Tasks I assigned", "↻ Assign again". Heather: "assign a task to yourself" -> a one-tap
    "＋ Me" chip in For (shown once the task is typed), shown as "Me"; on the task even if the team list lacks you;
    no bell/alert to yourself; "Add to my tasks" -> opens My tasks; tasks.js given() leaves self-only tasks out of
    "Tasks I assigned" and Home's "You gave" (still in Everyone's). 🎤 (user.js): "floating ... multiple times" - a
    page's rule for EVERY button (History: button{margin-top:13px}) reached it -> its layout CSS is !important now; and
    micOnBox(): each placement asks elementsFromPoint what is really under it - its box (or a thing inside the box) or
    it hides. Headless sweep, every page x desktop + phone, opening each page's add/new/search/feedback forms: 193
    boxes, 0 problems. Chat: "on mobile when you click to search emojis it automatically closes" - the REACTION picker
    closed on any page scroll and the phone keyboard scrolls the page; now it stays while its search box has the cursor
    (old page reproduced the close in a headless phone test, new one doesn't). test/tasks (115), test/mic (5, new),
    test/chatv2 (47).
52. **ORTHOFI: HEATHER = ORTHOFI + MEDICAID (20/11/2026; hc232).** Second October check (16 of 66): gross production =
    business health `production` (exact for San Angelo, Mansfield, Cruces LCO); A/R = patient + insurance with OrthoFi's
    report statuses (exact for 3, within ~3% for 4); kept NP exams = business health keptNewPatientExam (exact for 3).
    Carlsbad/Clovis/Hobbs: OrthoFi's share of Heather's gross production and collections equals her NON-Medicaid share to
    the third decimal (checked locally from her files, ratios only) -> gross production = bh.production + Medicaid
    production, gross collections = collections net + Medicaid collections (OrthoFi never sees Medicaid money). ways() takes
    `typed` ({mdp, mdc}; missing = 0, so one rule for every office); the check page passes Heather's month. Still open,
    asked Heather: Lubbock (OrthoFi production/collections far above her sheet) and Cruces FFO (her A/R and account
    count far above OrthoFi). PROVEN still empty until the check page shows ✓ to the dollar. Tests: orthofi 57.
    HEATHER'S ANSWER (20/11): "The Lubbock sheet I sent you is incorrect, your numbers are correct" (sent late, not yet
    checked); "Carlsbad, Clovis and Hobbs combine the Medicaid number and the Orthofi number in the top portion of the
    sheet" - confirms the rule. Next: her corrected Lubbock file -> re-run October -> PROVEN + nightly fill.
    HEATHER 20/11 (FFO): "Mansfield, FOLC and LCO have patient AR accounts in their PMS since they only recently started
    using Orthofi." -> their A/R (and FOLC's collections/accounts) = OrthoFi + the old system. Proposed to Cory: the same
    pattern as Medicaid - OrthoFi fills its part, Heather types the old-system part, Home-Brace adds them (scalable: a
    per-office setting, empty = 0, so it fades out as those accounts pay off). Not built yet - waiting on his OK.
51. **PHONE ALERTS KEPT TURNING OFF (20/11/2026; hc231).** Heather: "my phone keeps not giving me notifications and when I
    open the app it shows the button to turn on notifications, which I have multiple times." alerts.js refresh() (runs on
    every page open + after sign-in) gave up when getRegistration()/getSubscription() came back empty - e.g. the phone's
    alert service not found yet on a cold start - and then DELETED the phone from ph_alertdev_<email> and cleared
    ph_alert_sub (bell: "Turn on"). Now: no registration -> register sw.js again (harmless); no subscription while
    alerts are still allowed -> quietly subscribe again (new endpoint saved, old dropped); only if that fails is it
    dropped. Allowed + live subscription + this browser forgot -> back on, unless turned off here (ph_alert_off, set by
    disable, cleared by enable). One refresh at a time (a second call runs again after). sw.js always shows the alert
    (iOS cancels push for silent pushes - we never send one). Tests: alerts 30.
50. **TASKS ARE LIVE (20/11/2026; hc230).** Cory: "heather wants tasks pushed to production" -> `TASKS_LIVE=true`. Who can
    give: Teams & Access "Tasks" column (until Heather sets it: Admin = Everything, Executive + Leadership = Can give,
    everyone else = Gets tasks). Live never seeds the made-up demo (sandbox only); the ribbon and "Try it as" hide on live
    (dechrome). Before going live: dropArchived (the 30-day tidy) now moves the oldest first and never takes ph_tasks below
    40% of its weight in one save - store.js refuses a save under 25% (wipe guard) and would have shown "not saved"; the
    rest move on later days. Tests: tasks 106, permissions 73.
49. **ORTHOFI: FIRST OCTOBER CHECK (20/11/2026; hc229).** 5 of 51 boxes matched. Read-only check in Cory's Safari (ratios
    only, no figures): location matches are right; A/R is close everywhere; San Angelo + Mansfield net production and
    collections match OrthoFi almost exactly; Carlsbad/Clovis/Hobbs/Lubbock production + collections are far off in both
    directions (pooled they still don't add up) -> asked Heather where those numbers come from. Fixed from OrthoFi's own
    docs: business health asked first..LAST day of the month (was the 1st only -> nothing); insurance A/R also read with
    OrthoFi's report statuses (balance >= 0, Accepted/Open/Paper Claim/Pending/Pending Primary/Practice Verified/Rejected
    by Carrier - server count condition `is`, sums per condition `csum`); PATIENTS not contracts (server `pat`/`patc` =
    distinct patientId counts, never ids) for account counts and delinquent; gross production also read as production
    net. orthofi.html: Excel files placed by Monthly's rule (LCO works) and a "which office?" picker for the rest (FOLC).
    Tests: orthofi 55.
48. **ORTHOFI: LISTS TOO BIG (20/11/2026; hc228).** Cory's first October check on live: "Some lists didn't read: iar
    (OrthoFi answered 507) · exam (401) · trs (507)". 507 = OrthoFi won't send that much at once (insurance A/R and ALL
    treatments, 9 locations). api-push/orthofi: on 507/413 the same question goes one location at a time (3 at once) and
    the rows are put back together; one location still too big = the list is an error (never a total missing a
    location). New ask 'statuses' (/v1/reference-data -> patientTreatmentStatuses, ids+names only); month() asks trs only
    for the ACTIVE statuses (ACTIVE now has \b - "Inactive" matched before). exam-counts 401 = our OrthoFi key isn't
    allowed that list (a fresh pass is tried once): the new-patient-exam box has 2 other ways (npc, business health);
    ask OrthoFi to open exam-counts only if neither matches Heather. Tests: orthofi 46.
47. **CHAT REACTIONS + BELL LINKS (20/11/2026; hc227).** (1) Cory reacting 👍 on his phone: "Not saved: Unicode 'like' in
    the payload is not supported" - Microsoft now refuses the classic names (like/heart/...) on setReaction and wants the
    emoji itself. chatgraph.js react(): adding sends the emoji, then the old name only if Microsoft answers 400; taking back
    sends the type it was saved under (old ones may be "like"), then the other form; nothing but a 400 is retried
    (chatv2 tests 46). (2) The bell's "N new feedback messages" did nothing while Admin was already open (same page, same
    #feedback = the browser doesn't move). user.js: a reminder link to the page you're on closes the panel and fires
    hashchange; admin.html follows hashchange (#feedback / #usage) and tabSet keeps the address in step (replaceState).
    Also 20/11: Yessenia (Hobbs OM) "not able to see the logged consults" - checked read-only in Cory's Safari: her access
    is right (write, on the locked folder, folder locked); Hobbs simply had nothing logged yet that day (Today only shows
    today's consults; the rest are under Consults).
46. **BELL: NO MORE "PRODUCTION NUMBERS ENTERED" (20/11/2026; hc226; sandbox first).** Heather: "take away the Production
    numbers entered reminder. I do want to keep it if an office hit goal or stretch ... so they don't get in the habit of
    just clicking them all as read." production.html no longer logs kind 'production' (entered / updated / workbook
    updated - the first fired on every keystroke); canSeeActivity hides any old kind 'production' entry (hidden, not
    deleted; the feed drops them after 3 days anyway). tellLeadership now also says "X has reached its <Mon> stretch
    goal" (🚀; both at once says only the stretch), once per office+month: this browser's marker AND the shared feed, so
    a second person saving the same month does not repeat it. Goal/stretch still go to Leadership/Executive/Admin only.
    The "entered N days after month end" (late) notice is unchanged - ask Heather if she wants it gone too.
45. **ORTHOFI CONNECTION (20/11/2026; hc225; server piece needs a deploy, nothing fills itself in yet).** Cory put OrthoFi's
   ORTHOFI_CLIENT_ID + ORTHOFI_CLIENT_SECRET into Azure (Static Web App -> Environment variables -> Production) himself -
   never chat, never git. OrthoFi auth = OAuth2 client credentials: form POST {grant_type:client_credentials, client_id,
   client_secret} to https://auth.data.orthofi.com/oauth2/token (their email also names dev.auth... - we use the real one;
   ORTHOFI_AUTH_URL / ORTHOFI_SCOPE settings exist if ever needed). Spec https://api.data.orthofi.com/v1/openapi.
   SERVER: api-push/orthofi (POST /api/orthofi, ships with the site's API like /api/push). Practice sign-in required
   (idtoken.js), Home-Brace origins only (sandbox included - it asks the live site). {ask:'locations'} -> id/name/practice/
   city/state; {ask:'sum', path, locs, params, group, count} -> TOTALS per location only (sums + non-zero counts of number
   fields, ids dropped; count rules {any:[fields]} / {min:{field:n}}; split only by GROUPS = fields that never hold a
   person). NEVER a row, a patient/guardian name or id. Only ALLOWED paths + their date params. Pass cached till expiry,
   answers 10 min. OrthoFi's error text never passed on (could echo the secret). test/orthofi (39, incl. the page side).
   PAGE: v1/orthofi.html (admins; linked from Monthly Report -> Settings) + v1/orthofi.js (PH_ORTHOFI): 1) Connect -> list
   OrthoFi's locations, guess each one's office by name/city (scalable: Admin -> Locations names), fix, Save -> ph_orthofi
   {map:{locationId: office}} (an office can have 2 locations). 2) Check a month: 11 lists read (plan()), every box shows
   EVERY WAY OrthoFi could fill it (ways(): e.g. A/R = patient+insurance outstanding / patient current+insurance / patient
   only / A/R summary; delinquent = past due 30+ / 60+ / any; RIP = "Retainer Insurance Program" product line on contracts
   signed that month; active = treatments in treatment), next to Heather's own number from her monitor-report Excel dropped
   on the page (read on screen only, never saved; same reader as the import). A "Which way matches Heather" summary (NO
   numbers - safe to screenshot) counts offices matched per way. PROVEN (orthofi.js) is EMPTY: no box fills itself in until
   a way matches Heather to the dollar for every office (then: PROVEN + the nightly pull via monthly importOrthofi/
   mergeOrthofi - never over typed, never a final month). Next: Cory OKs the deploy -> opens live v1/orthofi.html ->
   Connect -> matches -> October + Heather's 8 files -> screenshot of the summary.
44. **TASKS - give a task, they tick it off, you see who has (19/11/2026; hc223; SANDBOX ONLY until user.js TASKS_LIVE).**
   Cory: "leadership can assign a task to certain users who would get a notification and it would be in there today.
   Then leadership who assigned task can track which of their tasks are still open and which ones have be completed?";
   "I wouldn't call it leadership tasks. Maybe just tasks and Heather can decide who can assign tasks and who cannot".
   v1/tasks.js (PH_TASKS rules + finish/tell/buzz + the sandbox demo), v1/tasks.html, the "Your tasks" card on Home.
   EVERYONE GETS tasks (the tab shows for everyone while the switch is on); the Tasks column of Teams & Access is who can
   GIVE them: Gets tasks (none) / Can give (edit) / Everything (manage = every task in the practice). Starts: Admin =
   Everything, Executive + Leadership = Can give (DEPT_CAN + canForTeams fallback, like meetings/monthly) - Heather changes it.
   Record ph_tasks {v:1,t:{id:task}} in the shared list; one line per person (email, or 'name:<name>'), so "Everyone at
   Hobbs" = each person there (people listed at EVERY office are practice-wide and left out of an office pick; a group
   pick never includes the giver). Due dates: quick chips (Today/Tomorrow/Friday/Next Monday/In 2 weeks) or a date.
   Giving: bell entry ONLY to them (logActivity `to` - canSeeActivity shows an entry with `to` to those people and nobody
   else, admins included) + a phone/computer alert (PH_ALERTS.sendTo, live, people with alerts on). Ticking: bell to the
   giver ("Maya finished X (2 of 3 done)"); the LAST one also alerts the giver "All done". Nudge: alert + bell to the ones
   who haven't, once an hour per task. Close (asks first) / Reopen; Change = words, details, due, add people (they're told),
   take off someone who hasn't done it. NOTHING DELETED: taken off = gone stamp; closed = closed stamp; finished 30+ days ->
   ph_tasks_old_<year given> (archive written first, then dropped from ph_tasks only if the archive holds it; run by a giver
   once a day per device), "Finished -> Show older" reads them. Every write = PH_STORE.update (merged). No patient details
   (the page says so). Sandbox: "Try it as" Jordan (gives) / Maya (gets) / Priya (everything) / Luis; Home maps admin ->
   Priya, OM -> Maya, TC -> Luis; demo seeded once (ph_tasks_demo '2'). test/tasks (104) + notifications (3) + permissions.
   V2 SAME DAY (hc224) - Cory: "A little bit cleaner, and easier to use with good use cases.. It should be intelligent but
   not a stupid task system"; "Also easier task management for the people who assigned":
   - ONE BOX, TYPED (or said - the app-wide 🎤) THE WAY YOU'D SAY IT: tasks.js understand(). WHO only from the front
     ("Office managers: ...", "Everyone at Hobbs - ...", "Ask Maya and Dana to ...", "OMs + leadership", "TCs", "Drs",
     "me") and only if every name is real (person / office / team / everyone) - "Reminder: ..." or an office named mid-
     sentence stay as typed; a first name two people share is ASKED ("2 people called Maya"), never guessed. WHEN only from
     the end (by Friday / next Friday / tomorrow / eod / end of week / end of month = last working day / by the 5th /
     12/3 / Nov 30 / in 2 weeks; "next week" needs "by"). The page shows Task / For / Due as understood; chips to fix it.
   - IDEAS (only for teams the practice has): trays, fire extinguisher + eyewash, promo posters, TCs' top 3 wins, uniform
     policy, emergency contact; GIVE AGAIN = your last 3 different tasks to the same people.
   - LISTS grouped Late / Today / Coming up / Later / No date; tap a row to open it.
   - GIVER: a red "N tasks are late - Nudge them all" line; one row per task "2 of 4 done · Waiting on Maya and Sam ·
     1 day late" + a thin bar; Nudge only when worth it (late; due today with reminders off; no date and quiet 3 days);
     open it to MARK SOMEONE DONE (they told you - "marked by Jordan"), MOVE THE DATE in one tap (they're told; new date =
     new reminders), turn reminders off/on, Change, Give again, Close. "Just finished" shows 3 days.
   - HOME-BRACE REMINDS FOR YOU (on by default, per task): remindPlan/remindTick - from 8 AM PRACTICE TIME (centralNow) on
     weekdays, the morning it's due and once the first working day it's late, phone alert to those not done. No server
     timer: whoever opens Home or Tasks on the live site runs it (every 20 min per device, stamped in the task so it goes
     once - the payroll-reminder way). Given on the day it's due = no extra morning alert; nudged by hand in the last 12 h
     = stamped, not sent. Not built yet (ask Cory): repeating tasks.
43. **DATE & TIME PICKER - one for all of Home-Brace (19/11/2026; hc220; SANDBOX PREVIEW ONLY so far:
   v1/datepick-demo.html, not used by any page yet).** Cory: "I don't like the date picker either it looks so old"; "Can
   they still type it though?"; the month/year dropdowns inside "look very old school"; the native time columns are good
   but the highlight "nothing to do with home-brace brand"; "not always home-brace teal it depends on the color scheme";
   the inline mockups "look like shit" (the chat preview's own button styles broke them) -> built the real thing.
   v1/datepick.js (PH_PICK): enhance(root)/start(root) put a readable box in front of every input[type=date|time] (not
   [data-nopick]); the original stays hidden and holds the value (yyyy-mm-dd / hh:mm) and fires input + change, so page
   code is untouched; a MutationObserver catches boxes drawn later. Typing always works (mm/dd/yyyy with the slashes
   filled in; "11/24" = this year; 2-digit years; nonsense refused with a line under the box); the calendar: quick picks
   (Today/Tomorrow/In 3 days/Next week), the month and the year chosen from GRIDS (no selects), arrows + Enter + Esc,
   min/max respected (past days greyed), Clear/Today. Date of birth (data-pick="dob" or a name/id with dob/birth) opens on
   the year grid and shows "Apr 3, 2014". Time: scrolling columns hour 7-6 · minute every 5 · AM/PM; typing "930", "2"
   (= 2 PM), "9:30 pm". Shown the American way ("Thu, Nov 19, 2026", "2:05 PM"). Every colour = the person's scheme
   (--teal, --teal-600, --teal-wash, --teal-line, --teal-soft). test/datepick (11). PARKED 19/11 - Cory, offered the
   tidied consult form + the picker in the TC Tracker: "No its ok." Not used by any page; don't propose it again unless he
   brings it back. The consult form stays as it is.
42. **TC CALL LIST - CLEANER CARD (19/11/2026; hc219; LIVE).** Cory: "Love the call list but anyway to make it cleaner?" ->
   a mockup hiding actions under ⋯; Cory: "its extra clicks ... What do you think" -> kept EVERY action one click; Cory:
   "Perfect". fuCard: what's due as a coloured dot + words (no pill), days waiting top right; the name; every fact on ONE
   line (phone · consult · the step's date · reason · office · TC; "Last contact" only when there's no call log); the
   repeated outcome badge removed from the card (still on the consult); the patient note one line, tap for all
   (data-act clamp); the latest call note small, "▸ All N notes"; ALL actions on one row along the bottom - the likely next
   step filled teal (.main), the rest light, "📝 Note" on every card, "✖ Not starting / Declined" pushed right (.push).
40. **DROPPED 19/11 - don't propose again unless Cory brings them back:** a PRACTICE MAP (the 8 offices on a map of TX/NM,
   tap for today's doctor / month pace / report status - a "The practice today" card on Home for leadership) and a MONTH
   REPLAY (offices racing day by day to their monthly goal on the Production Dashboard). Both mocked up 19/11; Cory: "For
   the mockup I don't see the use case for this" - they repeat what the Dashboard and Monthly Report already show.
   STREAKS STRIP RECOLOURED (hc217; Cory: "A tad off brand I think like the animated flame though"): navy -> navy2 with a
   soft teal glow, white numbers, the flame kept as the one warm accent; the office banner teal-soft.
39. **MONTHLY REPORT STREAKS (19/11/2026; hc216; sandbox with the report).** Cory: "Streaks on the Monthly Report ... Ok
   as long as its animation motion art"; "build the monthly report streaks now". monthly.js onTarget(v) = Collection % >=
   the bottom of its target AND Adjustment % and Delinquent % <= the top of theirs (A/R ratio is a range - not part of
   it; no numbers = null); streak(valsAt, y, m) counts back month by month (across years) until a miss or an empty month;
   MILESTONES 3/6/12/24. monthly.html: Overview "On a roll" strip (ember-glow background, an animated SVG flame that
   flickers and throws embers, gold numbers counting up, longest run first; "X's N-month run ended in <month>" for a run
   of 3+ that ended that month); a small flame + number by the office in the table; on One office a banner ("N months in
   a row on every target", a burst of sparks the first time a milestone is seen on a device - ph_monthly_ms); a month still
   going counts the run through the month before (runAt). Sandbox story remade (DEMO_V '3'): Clovis/San Angelo/Mansfield
   runs, Lubbock's run ends in the month just finished. Still for "less motion". test/monthly.
37. **MONTHLY REPORT (Heather's monitor report, item 34c; 18/11/2026; hc205; SANDBOX ONLY until user.js MONTHLY_LIVE is
   true - an admin can preview live with monthly.html?monthlypreview).** Cory: "build it"; "It has to be more than just her
   excel. You have to think of a practice and why this is important"; "It needs to be smart where its saving time for
   leadership and heather"; "Remember the second email where they narrowed down what the monthly report should show" ->
   the fields are EXACTLY email 2's 20 (case starts / case acceptance from the old sheet are NOT on it, so not here).
   v1/monthly.js (PH_MONTHLY, the rules, test/monthly 40): FIELDS (from 'orthofi' | 'pms'; Medicaid 6 only for the
   settings' Medicaid offices), CALC = the old sheet's own D=C/B, F=E/B, I=H/B (Collection %, Adjustment %, A/R ratio),
   goals = the old sheet's goals row; insights() = plain-English "worth a conversation" with the gap in DOLLARS (e.g. 91% of
   production minus collections), late families, 90+ share, 3-months-falling (only below the goal's top and down 2+
   points), NPE swings, Medicaid line; practiceTotals() (late % weighted by # accounts); mergeOrthofi() = the nightly
   import's rule: OrthoFi's own fields only, never a FINAL month, never over a number a PERSON typed (OrthoFi's kept beside
   it in ofv -> mismatches() -> "OrthoFi says $X - Use OrthoFi's"); status final/sent/open(month so far)/late(after the due
   day)/started. Storage: PH_STORE ph_monthly_<year> {v:1,o:{office:{mm:{v,src,at,by,ofv,of,sent,final,notes}}}} and
   ph_monthly_settings {medicaid, goals, due}; saves are PH_STORE.update merges of only what changed.
   v1/monthly.html: Overview (who has sent / late, the collection gap in dollars across offices, practice tiles, "Worth a
   conversation" sorted by tone then dollars, every office side by side with goal colours + 6-month sparkline, "Copy the
   summary" for Teams/email), One office / My report (boxes to TYPE first, OrthoFi's as a compact grid below, "OrthoFi
   filled N of M", At a glance goal bars that move as you type, notes thread, Send the report (asks about empty boxes),
   Mark final / Reopen for manage, last 12 months small multiples), Year sheet (her sheet's layout: months, quarter
   averages, YTD of activity only, year average, goals; one office or all together; Medicaid table; Download for Excel
   CSV), Settings (manage: Medicaid offices from Admin's own office list, goals, due day). Permission 'monthly' (none/See/
   Fill in/Everything): Admin manage, Executive + Leadership view, Office Managers edit (DEPT_CAN + Admin grid; canForTeams
   counts it until the grid sets it). Sandbox: its own "Try it as" (Heather / Leadership / Carlsbad OM with Medicaid / San
   Angelo OM) and a made-up 2025-2026 made in the browser (never on live). ORTHOFI_LIVE=false in the page: the live site
   says "credentials on the way" until the nightly pull is wired.
   THE TWO EXCEL FILES COMPARED 18/11 (Cory: "spot any differences"; no figures here): same 19-column main table, same
   formulas and goals in both; Clovis (Medicaid) adds a Medicaid block (submissions, denials, approvals, bandings, Medicaid
   production, Medicaid collections AND # of RIP sold - RIP lives only in the Medicaid file today, email 2 asks it of every
   office) and has patient names typed beside it (never in Home-Brace); the old sheet's case starts, case acceptance
   (>70%), Med starts, 100% discount, Limited/ReTX/50% off, Phase 1 starts, avg case fee (= net production / (comprehensive
   + phase 1 starts)) are dropped by email 2; delinquent was a COUNT with the % worked out (email 2 asks the %); the "100%
   Discount" column has no quarter/YTD/average formulas in either file (a gap in the old sheet).
   ORTHOFI API (18/11, OrthoFi to Heather): credentials being generated, "full access to all our API endpoints and for all
   your practices and locations"; docs https://api.data.orthofi.com/v1/openapi. So NO Safari bot (throwaway). Plan: the
   secret goes into Azure app settings typed by Cory (never chat, never the repo, never the Entra app); a small server
   piece pulls OrthoFi (nightly data ready 4 AM ET = 10 AM France) and the page/importOrthofi() writes it with the merge
   rule above. RIP: email 2 does not put it on the PMS side, but no OrthoFi RIP field is known - typed until confirmed.
   HEATHER'S ANSWERS (18/11, hc206): (1) RIP sold = a COUNT, "comes from Orthofi but you can't run a report for it" - it
   is the "Retainer Insurance Program" line in a contract's itemization (her screenshot: Braces + Retainer Insurance
   Program = Treatment Cost). OrthoFi's API (spec read 18/11) has /v1/practice-locations/treatments with productLine (=
   the add-on's name) and a product-lines filter, contracts with totalAdditionalExpenses -> the nightly pull can COUNT it
   (confirm the add-on's exact name once credentials are in). RIP is now from:'orthofi'. (2) Offices shouldn't do
   percentages: "Maybe Home Brace could calculate it based off some numbers we ask them to enter" -> the delinquent COUNT
   (deln) is kept and Delinquent % = deln / # A/R is calculated (old sheet K and L=K/J); over-estimated completion date %
   shows in Ortho2 already (typed as %); COMFORT % does NOT - Heather 18/11: total appointments and comfort appointments ->
   two typed counts (appts, cmfa) and Comfort % = comfort / total (CALC cmfpct). Due
   the 5th - fine. Office managers type (Heather can teach them). (3) "All office managers can see all offices. I currently
   send this as an email to all OMs and TCs" -> settings.everyone (default on): everyone with the report reads every office,
   typing stays with each office's own people; TCs get monthly:'view' (DEPT_CAN + Admin grid). (4) Case acceptance: leave
   off - Selene's TC Tracker reports it. (5) A/R = patient A/R + insurance A/R (OrthoFi: patient-accounts-receivable +
   insurance-accounts-receivable). (6) Targets the same for every office. (7) Past months wanted; some offices only from
   this year. Their PMS is Ortho2 (Cory 18/11, not "OrthoEdge").
   WORDING (Heather 18/11 IDEA: "change the wording to target instead of goal ... I was not the original creator of
   that"): everything people read says TARGET (On target / Off target / Better than target / Targets row / Settings
   Targets); the code keeps its names (goals, DEF_GOALS). test/monthly guards it.
   ADJUSTMENTS ARE SIGNED: Adjustment % = -adj / gross (write-offs positive); a month whose adjustments ADD to production
   is below zero, never "a write-off" (was abs()).
   PAST MONTHS FROM EXCEL (Settings -> "Bring in past months from Excel", manage): files read IN THE BROWSER with PH_BOOK
   (prodbook.js, now loaded on monthly.html); M.fromSheet(cells) finds headers in row 1 and months in column A BY LABEL,
   the Medicaid block by its own header row; reads only the mapped numeric columns (never the names typed beside the
   Medicaid block); works out each sheet's adjustment SIGN from net vs gross +/- adjustments and stores minus = written
   off; lists checks (net not gross +/- adjustments; collections <30% or >150% of production). Preview per file: office
   (guessed from file/sheet name by office-name tokens; otherwise "Which office?"), year, months found, Medicaid section vs
   the Medicaid list, "Worth a look". M.mergeImport fills EMPTY boxes only (differences listed, kept), never touches a
   FINAL month, marks imported months sent. Verified 18/11 on the 8 real files LOCALLY (headless, profile deleted
   after; nothing committed): every office's months, and Gross Production / Collections / Adjustments / Net Production /
   NP exams / all 7 Medicaid columns add up EXACTLY to each sheet's own YTD / TOTALS row (Mansfield's YTD row is broken,
   see below); 7 of 8 offices guessed by name (FOLC = sheet "Legacy" -> Cruces FFO needs one pick); running it twice
   changes nothing.
   THE 8 SHEETS (18/11; no figures): same layout. Medicaid blocks: Carlsbad, Clovis, Hobbs - Cruces LCO is in the Medicaid
   list but its sheet has NO Medicaid block (ask). Adjustment sign: six sheets net = gross + adj (write-off typed minus);
   FOLC (Cruces FFO) types write-offs as plus and subtracts; Lubbock January the other way from its other months; Cruces
   LCO net production is neither gross + nor - adjustments in 5 of 6 months. Collections >150% of production: Clovis Sep,
   LCO Sep; Mansfield Jul (first month). Formula errors in her sheets: MANSFIELD - Sep Collection % =#REF!/#REF!, Q3
   Collection % = Sep only, Q4 averages use rows Sep..Dec incl. the Q3 row, YTD totals contain #REF! and leave October
   out, 2026 averages wrong; Lubbock Feb delinquent % blank (no formula); FOLC Q3 averages of # A/R and # delinquent
   missing (and no Q2 row formulas); Carlsbad Sep avg case fee / Phase 1 YTD #REF! (dropped columns).
   SETTINGS LIKE THE REST OF THE APP (Cory 18/11: "very ux friendly like the rest of the app"; hc207): cards in plain
   words; every change saves the moment it's made (saveSet = PH_STORE.update merging the patch into the saved copy) and a
   toast says what changed - no Save button; switches (the Schedule's .tchip) for "Everyone reads every office" and each
   Medicaid office (office colour dots); Targets as four cards ("from __ to __", what it divides, a band bar, what counts
   as off target; the lower number must come first); due day as a picker (1st..28th); the Excel import is a drag-and-drop
   zone (or choose files), office/year as styled pickers (an office it couldn't guess is orange), "Bring in" spins.
   WHY EXCEL WHEN ORTHOFI HAS HISTORY (Cory 18/11): OrthoFi's API can backfill its own numbers, but (1) Medicaid history
   (and RIP in the Medicaid sheets) is only in the Excel - it comes from Ortho2; (2) month-end balances AS REPORTED (A/R,
   # accounts, # late) - OrthoFi is current-state and can change history; (3) the import works today. When OrthoFi
   connects its numbers sit beside the Excel ones (ofv) and differences are flagged.
36. **CHAT MESSAGE TOOLBAR like Slack + FORWARD (18/11; hc204).** Cory: "Its hard to scroll over to emoji now and it flashes
   off. Look at what slack does" (the ☺+ / 🗑 floated beside the bubble with a gap -> hover lost) + "The delete can be there
   as well also forward is a good option" + "Delete should have a confirmation screen" (it already had: "Delete this
   message?" Keep it / Delete). msgBar(m): .mbar inside .col, absolute top:-27px over the bubble's top corner (right on
   theirs, left on mine) -> overlaps the bubble so moving onto it keeps :hover; shown on (hover:hover) only; React (quick
   bar), Forward, Copy text, Delete (mine + canSend). Reactions row = chips + an always-there ☺+ (no row without chips).
   Phones: hold menu adds Forward. FORWARD (fwdDlg/fwdNow): pick a chat you can send to (search), optional note; sends
   rich '<p>note</p><blockquote><p><i>Forwarded from X</i></p>…</blockquote>' (cleanRich'd / escaped), the photo re-sent
   via CG.photo(blob of the shown <img>) + sendPhoto, files as https links; mock-up appends to the demo chat.
   test/chathide (11). Harness (scratchpad fwd-run.js): text + photo forward (hostedContents 1). NOTE: fakelive's
   hostedContents answer was shadowed by the /chats/.../messages route (returned JSON) - fixed 18/11.
35. **FEEDBACK NAME (Cory 18/11: "melinda stills says treatment coordinator in feedback"; hc203).** The inbox showed the
   SharePoint row's createdBy = her Microsoft account's display name "San Angelo Treatment Coordinator"; the email's "From:"
   already used Home-Brace's own name (roster). fbreply.js threads(): by.name = the Details "From:" name (minus <email>),
   the account name kept as by.account and shown small in brackets; sameAs still matches by account id/email.
   test/fbreply +2. (Her Entra display name could also be fixed by an admin - only if the account is hers, not shared.)
34. **QUEUED 18/11 (Cory: "we have other projects first").** (a) SELENE (email 18/11 8:23 pm): add "Cancelled" as a
   consultation outcome in the TC Tracker; a NOTES field on the call list so the team can log each outreach attempt
   (conversation, outcome, follow-up needed) - i.e. a dated log per call, not one overwritten box. (b) Cory: "Put in notes
   to do to add an admin way to add things like this, this should be part of scalability that they can adjust the
   platform to their needs" -> admin-editable option lists (consult outcomes and similar fixed lists) in Admin / the
   tool's own settings, the way TC "manage" already edits consult types, pending reasons, lead sources.
   (c) MONTHLY MONITOR REPORT (Heather): each office sends last month's monitor report at the start of the month (Excel;
   Medicaid offices have an extra section); she wants it in Home-Brace with every month and past/present/future years.
   After a meeting, email 2 = the list: Gross Production, Gross Collections, Net Production Adjustments, Net Production,
   A/R $, # of A/R accounts, % delinquent accounts past 30 days, # New Patient Exams, Over Estimated Completion Date %, RIP
   sold, Comfort %, $ 90+ days past due, # Active Patients, total $ of discounts; Medicaid: # submissions, # denials,
   # approvals, bandings, Medicaid production, Medicaid collections. "All Medicaid, overestimated completion date and
   comfort percentage reporting will come from the PMS manually entered"; the rest from OrthoFi, automated if possible
   (Cory has an OrthoFi login). Excel seen 18/11 (Downloads: San Angelo = no Medicaid, Clovis = Medicaid): one row per
   month + quarter averages, YTD, year averages, goals row (Collection 91-93%, Adjustments 7-9%, A/R 5.5-6x, delinquent
   5-7%, case acceptance >70%); the Medicaid block also has PATIENT NAMES (PHI) - Home-Brace stores numbers only.
   ORTHOFI LOOKED AT 18/11 (Cory's Safari, read-only, his OK; no patient rows read; NO FIGURES WRITTEN HERE - public repo):
   portal.orthofi.com (menus: Dashboard, Patients, Team Management, Insurance, Reports, Document Center, My Account - no
   API/integrations page seen); Reports -> business-intelligence.orthofi.com: Dashboard (Business Health Summary /
   Dashboard, Insurance A/R Summary/Details - Tableau via posh.orthofi.com), Accounting (Monthly Balance Sheet, Patient A/R
   [LOCKED for Cory's login], Production Adjustments, Discounts, Misc Charges, Patient Account Summary, Interest Accrual),
   Practice Performance (Starts [LOCKED], Kept NPE, Outcomes, Conversions, Conversions by Month, Referral Sources),
   Collections (Summary, Details, Collections & Charges, Day Sheet), Admin (Delinquent, Insurance Reconciliation, Goals).
   Classic report page = portal.orthofi.com/ReportingNew/Index#<id>/Month/<yyyymm>/... (Monthly Balance Sheet id 19);
   filters PracticeId (483 Farnsworth Orthodontics = Lubbock 1001, Clovis 1002, Hobbs 1003, Carlsbad 1004, San Angelo 1607,
   Las Cruces 2630; 1181 Sunflower Orthodontics PLLC; 1206 Las Cruces Orthodontics), PracticeLocationId, month/year;
   buttons Run Report / EXPORT / EXPORT PDF. MATCH: San Angelo Sep 2026 Monthly Balance Sheet = Heather's Excel EXACTLY
   for Gross Production (= "Production"), Gross Collections (= "Collections Total"), Net Production Adjustments (=
   "Adjustments Total", not the production-adjustments subtotal) and Net Production (= "Adjusted Production"). A/R does
   NOT match the balance sheet's Ending Balance (Excel lower) - probably Patient A/R + Insurance A/R from other reports;
   to check. # A/R accounts, # delinquent, NP exams, active patients, discounts, 90+ = Patient A/R / Delinquent / Kept
   NPE / Discounts / Business Health (to map).
   OrthoFi (web 18/11): no public API (partner-only; Gaidge integration; some connectors need "API access" from OrthoFi);
   reports export as CSV/PDF (Collections & Charges, Patient A/R delinquency, Insurance A/R summary, Business Health
   dashboard). Plan put to Cory: ask OrthoFi for API access; meanwhile a monthly "upload the OrthoFi exports" that fills
   the OrthoFi numbers automatically; manual boxes for the PMS ones; questions for Jess/Heather.
33. **THE CHAT COUNT ON EVERY PAGE (Heather 18/11 QUESTION: "Since I have Home Brace open, I do not see a number next to
   my messages when you send me one. If I don't have it open I think it does put the number next to the chat icon";
   hc202, sandbox).** The header chat button's number was only sessionStorage ph_chat_unread written by chat.html - stale
   on every other page, and a fresh tab showed the MOCK-UP's default 3 on live. Now user.js chatUnreadCheck (live, a chat
   pilot member, not on chat.html, page visible): GET /me/chats?$top=50&$expand=lastMessagePreview with Chat.ReadWrite;
   unread chat = newest message not mine, not deleted, newer than viewpoint.lastMessageReadDateTime, not hidden, not a
   meeting chat -> {chatId:1} into ph_chat_unread -> chatBadge (counts CHATS with something new). Runs when the pilot list
   lands (chatUnreadStart), every 60 s, on visibility/focus, and 1.5 s after the service worker's 'ph-alert' message with
   tag hb-chat. Live default 0, never 3. test/chatbadge (4); chatinstant pattern updated. Harness: Home shows "2".
   MELINDA 18/11 QUESTION (Enter Production: "Am I able to change the number of completed production days?"): by design
   (hc160) - read-only for months the Schedule fills in; the screen already says "From the Schedule ... To change it,
   change the Schedule." Reply drafted for Cory.
32. **CHAT: Hide a chat + Delete my message (18/11/2026; hc201, sandbox).** Cory (from pilot feedback "we don't have the
   ability to delete a chat"): Teams doesn't let staff delete a whole chat (IT only; history kept) -> "yes build hide chat
   and delete message". chatgraph.js hideChat(chat, me, back) = POST /chats/{id}/hideForUser|unhideForUser {user:{id,
   tenantId}} (comes back by itself when someone writes); deleteMessage(chat, me, msg, back) = POST /users/{me}/chats/{id}/
   messages/{mid}/softDelete|undoSoftDelete - own messages only, pilot lock checked inside. Both Chat.ReadWrite only.
   chat.html: ⋯ in the conversation bar -> "Hide this chat"; 🗑 on hover on MY messages (+ "Delete message" in the phone
   hold menu) -> "Delete this message?" -> "This message was deleted."; Undo toast for both (#utoast). test/chathide (6).
   Browser (mock-up) + live-mode harness (scratchpad hidedel-run.js; fakelive handles hide/unhide/softDelete/undo).
   Also noted for Cory: no feedback button on chat because he had it removed (it covered Send) - offered a small link.
31. **MEETINGS on the Schedule (18/11/2026; hc200; SANDBOX ONLY until meetings.js MEET_LIVE is true; one live device:
   localStorage ph_meet_try=1).** Item 8 below (Meeting Calendar -> Schedule). Cory: "it should be a permission to give to
   make meetings but I believe its office managers. Build it please and I'll show it to jessica"; "It needs to be really
   easy to switch from doctor schedule to meeting schedule ... They cannot live on each other". CALENDAR = the Home-Brace
   M365 group's calendar (Cory's tab, read-only 18/11: group "Home-Brace" Unified with mail; his token already had
   Calendars.ReadWrite + Group.ReadWrite.All; 7 Teams meetings this + next month). v1/meetings.js (PH_MEET, delegated):
   group by displayName (cached ph_meet_group); list = /groups/{id}/calendarView (UTC); NEW = POST /me/events (organizer's
   calendar) with the invited people + the group as an optional attendee (-> on the shared calendar; Microsoft sends the
   invites) + isOnlineMeeting teamsForBusiness, times sent as UTC; CHANGE (subject/time/where) / CANCEL (with a message)
   via the organizer's own copy found by iCalUId (others: "Only the person who made this meeting..."); byName finds a
   roster person with no email. Mock-up: made-up meetings in localStorage ph_meet_demo. schedule.html: a big switch under
   the title "🩺 Doctor schedule | 🗓 Meetings" (ph_sched_mode; #meetings opens it; hidden where meetings are off); Meetings
   mode hides the doctor filters/status/key/counters/add-office and shows its own 7-day Month / Week calendar (＋ Meeting on
   a day; phone = only days with meetings), "＋ New meeting" (who: Everyone / Everyone at an office / a team / people, one
   searchable multi-pick), a meeting card (when, where, made by, who's going, Join the Teams meeting, Open in Outlook,
   Change / Cancel for the maker). PERMISSION: Teams & Access "Meetings: Can make" (admin.html TOOLS meetings
   ['none','edit']); DEPT_CAN office managers + admin meetings:'edit'; canForTeams fills meetings from DEPT_CAN when the saved
   grid predates it. test/meetings.test.js (16). Browser: mock-up desktop + phone (switch, month, week, make 14 invites,
   change, cancel, someone else's has no buttons); live-mode harness (scratchpad meet-run.js; fakelive: groups filter,
   calendarView, POST/PATCH/cancel /me/events, /users byName): live off by default; OM: make/change/cancel; Staff: sees,
   can't make; nothing on the doctor board. NOT YET against real Microsoft (the real calendar is only on the live site).
30. **PAYROLL "Worth a second look" redone + the phone app icon (18/11; hc197, sandbox).** Cory: "I don't like the layout
   its not userfriendly" -> mock-up (show_widget) -> "build it". flags() items now also carry w (what happened), g (the
   pay-effect tag), k (bad/cut/ok/info -> p-late/p-go/p-done/p-info), nt (note), on (two offices), btn (doc: Set rate);
   t kept unchanged. Board: chips (All + each kind with a count; FLT kept while working; the list stays put on a switch),
   rows = 210px who+office | what + grey one-line note (full on hover) | 250px tag + button; one column under 640px.
   test/payflags (8). Browser (mock-up as Heather): columns aligned, chips filter, Set rate on doctors.
   PHONE ICON (Cory: "on mobile app it doesn't fit the entire shape of an app ... Its circular"): apple-touch-icon was
   assets/logo-mark.png (the CIRCLE, transparent corners -> iOS fills them black). Now every v1 page + start.html use
   assets/icons/apple-touch-icon.png?v=3 = icon-512.png (the existing square full-bleed artwork, not redrawn) resized to
   180, RGB; manifest also lists icon-512 as "maskable". iOS keeps the old icon until the home-screen app is removed and
   added again (then alerts must be turned on again on that phone).
29. **SCHEDULE: month arrows on the counts (Heather 18/11 IDEA: "I find that I have to go back up to the top to scroll through
   the months then go down the page halfway to look at this chart"; hc195, sandbox).** A "Doctor days and coverage" bar
   with ‹ November 2026 › right above the counts (renderCounters); PS.countStep(n) moves the whole page a month (also in
   Week view: that month's first week), then scrollBy keeps the counts at the same spot on the screen. test/schedcounts.
   Browser (mock-up): Nov -> Dec -> Oct, counts stayed at the same place, top label followed.
28. **CHAT GROUPS (18/11/2026; hc193; SANDBOX ONLY until chat.html GROUPS_LIVE is true; one live device: ph_chat_groups=1).**
   Cory: "Flexibility to create their own group" - like Slack channels; named "Groups" (in Teams they're invite-only group
   chats; a Teams "channel" is something else). ＋ New group first in every New chat (mock-up / pilot / everyone): a name
   + at least 2 people (pilot: the pilot list only; everyone: search) -> Teams group chat (topic = name, all owners).
   Tap the group's name or 👥 N: Rename (PATCH topic), ＋ Add people (POST members, whole history visible), × take out
   and Leave group (DELETE membership) - each asks first. chatgraph.js createGroup/renameGroup/addPeople/removePerson/
   leaveGroup/canManageMembers/userById; testersOnly() = the pilot lock inside. Take out / Leave need ChatMember.ReadWrite:
   offered only when the Graph token's scp has it (canManageMembers decodes the token), else a note says so. Teams' own
   notes (systemEventMessage: membersAdded / membersDeleted / chatRenamed -> mapEvent) show as grey lines ("You added
   Quinn Quill", "… took … out", "… left the group", "You named the group “…”"); names Teams leaves blank come from
   KNOWN (every chat's people this visit) or one /users/{id} look-up. Chat initials skip nicknames ("Avery (Ave) Alder" =
   AA). test/chatgroups.test.js (18). Browser: mock-up (make, rename, add, take out, leave, notes); live-mode harness
   with pretend Microsoft (scratchpad chatgroups-run.js; fakelive: group POST /chats, PATCH topic, members POST/DELETE,
   events, a JWT with fake_scp): live without the switch = no New group; pool = pilot only; errors for no name / 1
   person; body right; rename; no × / Leave without the permission (+ note); outsider refused; with it: take out + leave
   (gone after refresh); names right.
   ON FOR LIVE hc194 (Cory 18/11: "groups live"); chat itself still pilot-only.
   GROUP OWNERS (Cory 18/11: "The person who starts the group can be the owner of the group or assign ownership to someone
   else. Same as slack" -> "build owners and deploy"; hc196 LIVE): the maker owns it; owners: Rename, × take out, Make
   owner, Remove owner / Step down (never the last owner); everyone: ＋ Add people, Leave. No owner left / group made in
   Teams or before hc196 = anyone in it can manage it and make someone owner. Owners that couldn't be read = owner buttons
   OFF + a note (never treated as "no owner"). Every owner-only action re-checks (ownerOnly) before sending. Kept in
   HomeBraceData (staff can write it - profiles/photos/seen already do): ph_chatgrp_<FNV hash of chat id> {chat, owners:
   [user ids], upd, updBy} via PH_STORE.update. LIMIT (told Cory): Teams has no owners in a group chat - in the Teams app
   anyone in it can still rename / take out; and anyone with list access could edit the record (same trust as Teams).
   Browser: mock-up + live-mode harness (scratchpad chatowners-run.js; fakelive keeps ph_chatgrp_ in W.__own, __ownFail).
   test/chatgroups (27).
   18/11 Cory couldn't find it ("I still don't see in production how to add groups") - he looked on the Groups tab; it was
   only inside ＋ New chat. hc198 added a "＋ New group" row on the Groups tab - REMOVED again in hc199 (Cory: "Don't need the
   group button I figured it out"). hc199 (Cory: "Like Slack there should be a seperation between DMs and Channels (or
   groups)"): on All / Unread the list is two sections, "Groups" (mock-up: "Offices, teams and groups") then "Direct
   messages", each newest first; a heading click folds it (localStorage ph_chat_sections); folded = still shows its unread
   chats + the open one; the count shows "N unread" when folded. Groups / People chips unchanged.
   MICROSOFT PERMISSIONS (18/11, Cory has admin for ~1 week only): asked him to add + grant (Delegated) ChatMember.ReadWrite,
   Presence.Read.All, Calendars.ReadWrite, Calendars.ReadWrite.Shared, OnlineMeetings.ReadWrite, Mail.Send, User.Read.All,
   User.ReadWrite.All, Sites.Manage.All, Files.ReadWrite.All, ChannelMessage.Send, ChannelMessage.Read.All, Tasks.ReadWrite,
   AuditLog.Read.All; + while admin: Department/Office location for everyone, Teams licences, the SharePoint B2B setting,
   optionally himself as Owner of the app registration (check with Adam). 18/11 Cory: "I have granted all access" (no
   screenshot seen). New scopes reach a person's token only when MSAL gets a fresh one (~1 h, or sign out and in).
26. **Add to payroll after "entered" (Heather 18/11: "Once I click on all payroll entered ... it takes away the ability for
   me to add a bonus to another payroll. I just had a team hit goal this afternoon"; hc189).** addsCard hid ＋ Add on an
   entered pay period although the dialog only ever offers pay periods still open (addPeriods). Now ＋ Add shows while
   addPeriods() has any; the entered note adds "＋ Add puts something on a later pay period"; the dialog starts at the
   first open one; items on the entered pay period stay locked (no Take off). test/payadds.test.js +1. Browser (mock-up).
25. **INSTANT CHAT ALERTS (18/11/2026; hc185, needs the live site - nothing changes on the sandbox).** Cory: "Anyway to
   have them turn off microsoft alerts and only get alerts through Home-Brace?" -> "build instant chat alerts". Before:
   Home-Brace only alerted for messages sent FROM Home-Brace; one typed in the Teams app alerted only in Teams. Now
   Microsoft tells Home-Brace's alert sender about EVERY new message in a pilot member's chats (avg < 10 s, max 1 min).
   ALL DELEGATED, no secret, no app permission, nothing stored on the server (Microsoft docs checked 18/11:
   /users/{id}/chats/getAllMessages supports delegated Chat.Read/Chat.ReadWrite with resource data; chatMessage
   subscriptions up to 4,320 min (3 days) if lifecycleNotificationUrl is given; 10 per user; Graph's own Web Push
   delivery (vapidPublicKey...) is BETA - not used). HOW: v1/alerts.js chatLink() (live, PH.chatPilotMe, alerts on on
   this device) -> POST /api/chatseal {idt, sub} -> api-push/chatseal: checks the ID token, returns url=/api/chatnote?d=
   <this device's alert address + their oid, SEALED AES-256-GCM with a key derived (HKDF) from the alert key>, clientState
   (HMAC), our PUBLIC cert -> the page POSTs /subscriptions with the person's own token (changeType created,
   includeResourceData, encryptionCertificate, lifecycleNotificationUrl=url&l=1, expiry 3 days - 15 min) -> kept in
   localStorage ph_chat_link {id, exp, ep}; a visit with < 2 days left PATCHes; 404 -> new; address changed -> DELETE +
   new; alerts off (disable) or not in the pilot (known) -> DELETE. api-push/chatnote: echoes validationToken; opens the
   sealed d (tampered = nothing), checks clientState + tenant, decrypts (RSA-OAEP SHA-1 key, AES-256-CBC, HMAC check),
   created messageType 'message' only, SKIPS the person's own (from.user.id === sealed oid), sends one push (title =
   sender, body = words / "📷 Sent a photo"..., url /v1/chat.html#chat=, tag 'hb-chat' = same as the alerts sent from a
   Home-Brace send, so they never stack); always 202 within ~2.5 s. CERT: deploy/.chatcert.json (made on Cory's Mac
   18/11 with openssl, certId hb-chat-2026-11, 10 years; NEVER in git - .gitignore) copied to api/chatcert.json by
   deploy-production.sh, which now refuses without it. user.js: PH.chatPilotKnown; after the pilot list lands, a member's
   page loads alerts.js and calls chatLink (any page). test/chatinstant.test.js (30: real crypto both ways, own/other/
   wrong clientState/bad signature/other tenant/edit/system note/lifecycle/tampered; page make/fine/renew/run-out/
   address-changed/left-pilot). NOT YET PROVEN END TO END: needs the live site + Cory's phone (alerts on) + Heather
   typing in the Teams app. hc185 LIVE 18/11 (Cory "deploy"). Checked on live: /api/chatnote echoes validationToken (200
   text/plain), a made-up notification -> 202 nothing; /api/chatseal: other origin 403, live origin + no sign-in 401 (=
   the certificate loaded); /api/push OPTIONS 204; chatcert.json 404 everywhere; files byte-identical.
   18/11: Cory's own alerts didn't come - checked read-only (his Safari tab): his alert devices = his Mac only (Nov 10);
   his iPhone had never been turned on ("ah right I didn't have notifications turned on"). hc186 (phone): "once you
   click to type, it zooms in ... once you are done it zooms out and then you can move side to side" - iOS zooms into
   boxes under 16px: chat's message box + searches 16px on touch screens (pointer:coarse or <=760px), the picker search
   too; + no sideways pan on phones (html,body overflow-x hidden), long links wrap (overflow-wrap:anywhere), the toast
   never wider than the screen. NOTE: other pages' boxes are 13.5-14px too (Payroll etc.) - the same zoom on iPhones;
   not changed yet (layout of the office sheets on phones) - ask Cory.
   hc186 LIVE 18/11 (Cory "deploy"; verified). QUEUED CHAT v2 (after Heather's doctor ideas): (1) a SLACK-STYLE MESSAGE
   BOX (Cory 18/11 + screenshot): a formatting bar - bold, italic, underline, strikethrough, link, numbered + bullet
   list, quote ("don't add the code stuff") - and a bottom row: + (attach), Aa (show/hide the bar), emoji, @mention,
   record video, the talk-to-type 🎤 ("microphone is below", not floating at the box end), Send on the right; Teams
   HTML both ways (b/i/u/s/a/ol/ul/blockquote; @mentions = Graph mentions[]). (2) emoji REACTIONS on a message
   (setReaction/unsetReaction). (3) tap a photo -> big view "exactly like slack does". (4) a "chat alerts: Home-Brace /
   Teams" choice. QUEUED after Heather's ideas: emoji reactions; a "chat alerts: Home-Brace / Teams" choice;
   click a photo -> big view "exactly like slack does" (Cory 18/11).
**LIVE 01/11/2026 (hc115, 36 files byte-checked, alerts-test 404 on live):** Selene (01/11) "Could we add “Pending – Scheduled to Start” as an additional TC
outcome? This would apply to patients who have completed their exam and scheduled a future start appointment but
have not yet signed their contract." -> tc.js SCHED_START: a completed consult (counts for conversion), not a start
until treatment begins; asks for the start appointment (nextFU, required); call list "Start appointment due /
- future / Set start appointment date" with Started / New start date / Called / Not starting; its own line in
Monthly results, Open work and the Monthly totals. test/tc.test.js +10.

### PAYROLL LIVE (02/11/2026) - ON THE LIVE SITE SINCE 03/11 (hc116) WITH PAY_LIVE=false: staff see nothing; go-live step 1 done
Files: `v1/payrules.js` (PAYRULES: offices in her sheet's order, rates, holidays 2026-27, pay periods, sums, who gets
which folder), `v1/paystore.js` (PAYSTORE: JSON files in the payroll folders, read-modify-write with If-Match; sandbox
= localStorage `ph_pay__<sub>__<key>`), `v1/docs.js` (payFolder/payLocked/paySync/payRecord - fenced to the payroll
root and the eight office folders, NEVER `Heather`), `v1/payroll.html` (LIVEPAY mode), `v1/admin.html` (Payroll
column in Teams & Access + "Payroll folders" sync box), `v1/user.js` (PAY_LIVE, payPreview, payOn, payRoleFor,
paySenders/reloadPaySenders/paySenderOffices, payLevel).
- **Storage**: SharePoint folder `Home-Brace Payroll` beside `Home-Brace Documents`; one folder per office (Carlsbad,
  Hobbs, Lubbock, Clovis, San Angelo, Mansfield, Cruces FFO, Cruces LCO) + `Heather` (managers only - never granted to
  anyone directly; it inherits the payroll folder's managers). `<Office>/people.json` (people + office docs; removing a
  person only marks them `gone` / `mistake`, nothing is deleted), `<Office>/sheet_YYYY-NN.json` (status
  none/draft/sent, rows, docs, log), `Heather/settings.json` (bonuses), `Heather/cols_YYYY-NN.json` (her Goal / TC-OM
  / Extra per person - NEVER in the office files, so a sender never sees them). Who sends each office's sheet: shared
  list `ph_pay_senders`; grants record: `ph_paygrants`.
- **Pay periods**: anchored on her sheet (#20 paid 2026-09-25), numbered per pay-date year, key `YYYY-NN`; current =
  the one that ended most recently; due Tue 2 pm Central (Mon when a holiday falls later that week).
- **03/11 (hc118-119, sandbox; NOT live yet), Heather's two feedback items:** (1) periods run **SUNDAY to SATURDAY** ("the
  next pay period is Nov 1st - Nov 14th"): end = pay - 6, due = end + 3; pay days, due days and keys unchanged (#24 = Nov
  1-14, due Tue Nov 17, paid Fri Nov 20). (2) **Zihua Partners** ("where me, Selene and Jessica get paid out of";
  "I fill it in for Zihua"): a 9th entry `{k:'zihua', self:true}` in payroll.html AND payrules.js, between San Angelo and
  Mansfield (her main sheet's order). self = nobody sends it: no sender select, no Fill-from-team-list (Add a person),
  wanted() never grants it to a sender (managers only); whoever manages payroll uses the board's "Fill it in" (R() mgr
  mode: the office sheet + "← All offices"; "Mark as done" = status sent; tile/pill "Done"). The manager's 2 pm bell
  counts it once any sender is chosen ("still waiting on ..., Zihua Partners"). Browser-checked (mock-up as Heather,
  Real version as an admin, 1280 + 390 px).
- **ONE PERSON, TWO OFFICES (04/11, hc120).** Cory: "Office managers puts hours in one and other. And that heather could
  see both for the same employee." The SAME id goes into each office's people.json: each office's sheet lists them
  ("also <office>"), each sender types only their office's hours, Heather's side adds them up ("2 offices" pill, "Working
  two offices - hours combined", overtime on the total). How a person gets there: Fill from the team list links someone
  already at another office by EMAIL (`elsewhere()` -> `addToOffice()`); Settings -> People: "+ Also works at..." per
  row; people already listed twice (two ids, one email - made by filling each office before this) get a "Listed twice?"
  note -> "Make them one person" (`makeOne`: keeps the entry with a start date/bonus, copies start/bonus over if missing,
  the other office's old entry is only MARKED `linked:<id>` (load skips it like `mistake`) and the kept id is added
  there - nothing deleted; refused if the other entry already has hours on an un-entered sheet). Mock-up: S.also.
  Browser-checked (mock-up + Real version: twins found, made one, reload = one row "Carlsbad + Hobbs", files right).
- **NOTES DURING THE PAY PERIOD (04/11, hc121, LIVE 04/11 - verified stamp, PAY_LIVE=false, ALERTS_LIVE=false).** Heather (OM meeting 03/11): "Some of them like to make
  payroll notes throughout the pay period prior to the submission date. Are they able to make the notes and save them
  without submitting right away?" Saving was always as-you-type; but only CUR (ended most recently) was open. Now NEXT
  (= CUR+1, the one running) is open on the office's side too: picker "(in progress)", hours + notes save as they type,
  NO Send until it ends ("you can send it once it ends, Saturday ..."); a note on CUR's sheet points to it; a new hire
  added there goes on that sheet. Heather's board can show it (pill "In progress", no Mark as entered).
- **FIRST PAY PERIOD = #24 (PAYRULES.FIRST='2026-24').** Found while testing: turning payroll on before Nov 14 would
  have shown #23 (done the old way) as "Late" to every sender, in the bell and on phones. Before FIRST has ended
  (BEFORE = CUR < FIRST_N, live only) everyone lands on the one in progress (HOME()), pickers/past sheets/history list
  nothing earlier ("Nothing yet - the first pay period on Home-Brace is #24"), and payReminders/payAlertPlan skip any
  period before FIRST. test/payremind.test.js runs its #23 mechanics with FIRST moved earlier + 5 tests on the real one.
- **# OF ERs TAKEN + EXTRA COLUMNS (04/11, hc123; LIVE 04/11 with hc124 - Cory "deply"; verified stamp, PAY_LIVE=true, ALERTS_LIVE=false, data files 404).** Cory (from
  Haley's office): next to On call, "# of ERs taken" - "the on call means they get the pay the number of ERs taken is so
  we can pay them 1 hour of pay per pateint seen". Row field `ers` (a count = hours of pay; never in Total $, not in the
  week hours/overtime); office sheet column after On call, rule line, combined sheet "ER hrs", CSV "ER Hours", Worth a
  second look "ERs taken" (says "not marked on call" if On call is 0). And Cory: "the ability to add columns for special
  circumstances if needed and take them away as needed": Settings -> **Extra columns** (manage only): name, what it
  means (the offices see it), type (usd = added to Total, usdx = kept out, hrs, num), every office or one. Saved in each
  office's people.json `cols:[{id,n,tip,kind,from,to?}]` (senders read their own office's only); row value
  `x['sc_'+id]`. from/to = period keys from openFrom() (CUR if not entered and not BEFORE, else NEXT). Shown on period n
  when from<=n<to OR the sheet has a value typed in it - "Take off" never hides typed data; "Bring back" clears `to`.
  Combined sheet gets one "Extra columns" column (name: value lines) when any sent office has one. Browser-checked
  (mock-up + Real version, 1280 + 390: add, dup refused, office sees it, typed + saved sc_ and ers, reload, take off).
- **"PROFILE ISN'T FINISHED" BAR, STALE (04/11, hc124, LIVE 04/11).** Haley (San Angelo OM, feedback 04/11) had the bar
  though her team + office come from the roster. dechrome() decided it once at page load, before the roster landed,
  and never took it down. Now `setupBar()` (user.js): only after sign-in, never while stillLearning(), and re-decided
  in identityChanged() (removes it when the late sources land). Reproduced on the old code with a stand-in whose
  Entra is blank and roster arrives 3 s late (bar stayed); gone with the fix; a truly blank profile still gets it.
- **HOME GREETING (04/11, hc126, LIVE 04/11 - Cory "Deploy greetings"; verified).** Cory: "Good Morning, Good Afternoon, and Working Late like we did in
  General KPI Dashboard with animated icon based of hours of user". home.html greet(): device clock, morning 5-12 (rising
  sun), afternoon 12-18 (glowing sun), evening 18-22 / "Working late, <first>?" 22-5 (moon + stars) - the KPI dashboard's
  exact rules and CSS (dp-rise/pulse/glow/float/twinkle, reduced-motion off). Live: first name; sandbox personas keep the
  role label. Re-checked every 5 min. Browser-checked at 8/14/19/23 h, 1280 + 390.
- **FEEDBACK REPLIES (04/11, hc127; LIVE 04/11 - Cory "Deploy greetings then the feedback").** Cory: "Would be nice as
  me as an admin can respond to these that they submit from Home-Brace directly"; replies signed **"Home-Brace team"**
  (his choice - the form never names him). `v1/fbreply.js` (PH_FBR, loaded on demand by user.js `PH.fbReady`): Admin ->
  **Feedback** tab (New / All / Done, the conversation, Reply, Mark done / Reopen; `admin.html#feedback` opens it) and
  the person's **My messages** (Tour & Feedback menu; the bell row "Home-Brace team replied to your feedback"; phone
  alert "Open Home-Brace to read it." - never the words - to `home.html#myfeedback`). Admin bell: "N new feedback
  messages". user.js `fbTick` after sign-in / tab back, 10 min apart; seen = localStorage ph_fb_seen.
  Storage (store.js): the SAME HomeBraceFeedback list + two columns CORY ADDS BY HAND: **Replies** (multiple lines,
  plain - JSON {v:1, doneAt, r:[{at,t,by}]} on the message) and **ReplyTo** (single line - an answer back is a NEW row
  pointing at the first, so the existing email flow sends it). Found by name or display name (Reply_x0020_To ok); a
  rich-text Replies is unwrapped. Without them: messages read, replies wait (setup note), answers back go without
  ReplyTo. ITEM-LEVEL PERMISSIONS MUST STAY "Read all items" / "Create and edit all items" (04/11: Cory set "read own"
  and Home-Brace - reading through Graph - got ONLY his own rows although he is in Home-Brace Owners and SharePoint's own
  view showed them all; back to "all" and Haley's appeared). Privacy is the app's: My messages shows only the person's
  own (sameAs), the Feedback tab is Admin-only - the same exposure as before replies existed. Cory + Heather are Owners.
  Sandbox: ph_fb_sandbox in this browser. test/fbreply.test.js (28). Browser-checked sandbox (two people) + live mode
  against a SharePoint stand-in (no columns / columns / "Reply To" with a space; Gabriela never sees Morgan's).
- **TALK TO TYPE (04/11, hc129, LIVE 04/11 - Cory expected to see it live: "I still don't see the spacing").** Cory: "All text boxes should have text to speech" -> (speech-to-text, his
  "build the mic"). user.js: a 🎤 at the right of the focused textarea / text / search box (fixed-position, follows
  scroll; a one-line border-box input gets +26px right padding while focused), tap = the browser's SpeechRecognition
  (continuous, interim) types at the cursor and fires input (so pages save it), tap again / click away = stop + change.
  NOT on tc.html (patients - Chrome sends voice to Google; Cory may ask for it), not number/date/email/password,
  [data-nomic] opts out; no API (Firefox) = no 🎤. Capitalises a new sentence. Errors: blocked mic / offline / no mic.
  Browser-checked with a stand-in recogniser (headless needs Emulation.setFocusEmulationEnabled): payroll notes saved,
  appended to typed text, feedback form, none on hours or TC, 1280 + 390. Feedback cards: 18px apart (.fbr-list).
  hc132 (LIVE 04/11): Feedback filters New / OPEN (= not done; Cory "All would be working") / Done + type chips (Something's
  wrong / Ideas / Questions / Other); drawn ONCE then quiet refresh (Cory: "flashes three times" - admin redraws the tab
  as sign-in/team list/access land), typed replies survive a repaint, its own .fbr-admin box (prodadmin.js uses data-k
  too); admin.html opens straight on Feedback for #feedback; View As shows the person's replies in the bell + My messages
  (no answer back while viewing); gate.js /me now asks for id; the admin's bell updates right after a reply.
  hc130: Feedback Done shows the 5 most recent, All the 20 most recent, + "Show all N" (Cory: "probably better to just
  show the last 5 done or something like that").
- **TC: MEDICAID APPROVED / MEDICAID DENIED (04/11, hc133, LIVE 04/11 - Cory "just build it").** Selene: "could we include
  a “Medicaid Denied” outcome? If a patient is denied but decides to move forward with private pay, would we then update
  their payment type and outcome accordingly? For patients who are approved, should we keep them under “Medicaid
  Approved” or “Medicaid Start”?" tc.js MED_OK / MED_NO (OUTCOMES, COMPLETED, NEEDS_FU; MED_OUTCOMES only for Medicaid
  patients). 👍 Approved -> outcome Medicaid Approved + Scheduled to start; Started = a MEDICAID start (payer Medicaid) - no
  "Medicaid Start". 👎 Denied -> outcome Medicaid Denied, payer stays Medicaid, call list "Private pay decision due"
  (+2 days): 💵 Going private pay (DO.privatePay = the OLD denied: payer Private pay, Pending, reason Medicaid denied - the
  exam moves to private pay), ✅ Started (private-pay start), ✖ Not going ahead (stays a Medicaid denial, no start).
  Form-picked Approved/Denied are dated (setOutcome). monthStats medApproved / medDenied / wentPrivate (dates kept for
  the monitor sheet's approvals / denials); openWork approvedWaiting / deniedDeciding; Monthly totals columns. Old
  approved consults (Submitted to Medicaid + medicaidApproved) are SHOWN as Medicaid Approved (consultsFrom), stored
  record unchanged until someone saves it. test/tc.test.js 167. Browser-checked on the sandbox's sample patients.
- **ADMIN -> USAGE, the adoption dashboard (10/11, hc134, LIVE 10/11).** The practice via Cory: "put in ADMIN so
  dashboard to see usage of Home-Brace (non admins). Who is logging in per different period"; "Make it a real adoption
  dashboard. Not too much but very clear with a few tiles"; NO line in the staff guide (his call). user.js `useTick`:
  each person's own record `ph_use_<email>` {v, email, name, rk (personKey of the team-list row sign-in matched - the 38
  without an email), admin, first, last, d:{day:{n, p:{section:n}}}} - who / section / day, never content; once per
  section per 30 min per device (localStorage ph_usegate_<email>_<section>), never while viewing as; 400 days kept;
  'ph_use_' in store.js HOUSEKEEPING. `v1/usage.js` (PH_USAGE, PH.usageReady): periods Today / 7 / 30 days / This month
  / Last month; tiles Adoption (active of team list) · Using it today · Days used (avg, active people) · Never signed in
  (-> filters the table); people per day (bars, hover/focus values; Today shows the last 7 days); By office; What they
  use (people per section); Everyone table (Using it / Quiet / Never; "Not on the team list" extras). Admins left out
  unless "Include admins". `admin.html#usage` opens it. Counting STARTS 10/11 (nothing before). test/usage.test.js (30).
  Browser-checked with a rebuilt sign-in stand-in (scratchpad fakesign.js + harness.js - macOS purged the old ones).
  **NOT TRACKED (10/11, hc135)** - Cory: "Please don't include me in the include Admin. I am not to be tracked". Admin
  -> Usage, bottom line: "Stop recording me" (any admin, for themselves). `PH.useTrackMe(false)` rewrites their record
  to {v, email, off:true, d:{}} (visits so far cleared); useTick returns undefined for an `off` record (nothing
  written); usage.js `people()` drops `off` records AND the team-list row matched to them, so they are in no number,
  even with Include admins. Kept in the shared record, so every device. NEVER put Cory's name/email in code (public
  repo) - this is why it is a switch he flips, not a hard-coded exclusion. Cory clicked it on live 10/11. Since
  hc137 the line shows ONLY to someone already switched off ("Record me again") - Cory: "I don't want anyone else
  to see that". Nobody else is offered "Stop recording me" any more (to switch someone else off: PH.useTrackMe(false)
  run in their own signed-in browser console).
- **LOADING SCREEN (10/11, hc136).** Cory: "When loading production dashboard (or anything that needs to grab our
  data) ... shows numbers as zeros first. Would be better if we had a great animated home-brace loading screen even if
  quickly". user.js (right after `isLive`): `#phload` on <html> (outside body, so gate.js `body.phgated` can't hide it),
  z 99990 (under #phgate 99999); logo + spinning teal ring + the logo's four brackets on a wire lighting up in a wave;
  a line saying what it waits for. Holds: 'who' (live: until SIGNED_IN && !learning(); sandbox / no gate.js: none) +
  pages' `PH.loadHold('page', label)` / `PH.loadDone('page')`: Dashboard + Enter production (live only - on the
  sandbox their boot waits for a sign-in that may never come), Payroll (LIVEPAY), Schedule, TC Tracker, Marketing -
  each releases on success AND failure. Min 500 ms, max 12 s (then the page shows with its own message). Uses the
  person's colour scheme tokens (--canvas/--navy/--teal). test/loading.test.js. Timing checked headless with a slow
  stand-in (scratchpad fake-slow.js + load-try.js): live ~2-3 s, sandbox ~0.6 s.
  **Only the content area (10/11, hc139).** Cory: "I'd prefer that there isn't a complete other screen with the loading
  animation just the part of Home-Brace that will show the screen loads so you still see the apps". `loadFit()` sets
  #phload's top/left/bottom: right of `.ph-sidenav` (Sidebar layout), under `.hdr`/`.v1nav` (tabs on top), above
  `.ph-tabbar` (phone) - the menu stays visible and clickable. While `body.phgated` (gate.js checking sign-in - it
  hides the whole page, menu too) it's the whole window, then slides (0.32 s) to the content area. Refit by a
  MutationObserver on body's class, ph-signed-in, ph-identity, resize. Checked headless (scratchpad geo.js): sidebar,
  tabs on top, phone; a point in the menu hits the menu, not the loader.
  **Sidebar stays still (10/11, hc140).** Cory: "screen loads then side bar pops from the left. Would be good that side
  bar stays still" (asked "Won't that increase load time?" - no: a navy box + the already-cached logo, nothing fetched;
  timed the same). With the Sidebar menu (html.ph-lay-side, >=960px, page has .v1nav) the loader sits at left 248 from
  its first paint and draws `#phload-side` (the sidebar's empty panel: navy, Home-Brace brand, nothing about anyone)
  OVER the real sidebar (z 47) while body.phgated, then removes it a tick after the gate lifts (menu filled in by then):
  the apps appear, nothing moves. FOUND: gate.js's hiding CSS (`body.phgated>*{display:none}`) is only injected by
  paint(), i.e. when the sign-in SCREEN is needed - during a normal silent check the page is drawn underneath (a
  sidebar with only "Home" and the name "UNDEFINED"); the loader covers it. Not a data leak (nothing is read before
  sign-in) - left as it is. Tabs-on-top layout and phones: unchanged (full window during the check, then fits).
  **Menu stays put between pages (10/11, hc141).** Cory: "The app names still flash for a second once you click ... It
  should work like a real app where nothing moves besides the content page with the loading screen" / "the different
  tabs flash away for a second". user.js NAVSNAP (right before NAV): once a page has settled (live, !stillLearning) it
  keeps {who (PROFILE mail/UPN), all (NAV keys shown), av (the name button's HTML; dropped if a blob: photo), fit (where
  the loader sat)} in **sessionStorage** `ph_navsnap` (this tab only). While the next page is still learning
  (`snapping()` = NAVSNAP && live && stillLearning), `navShown()` - used by the top tabs, sidebar, phone bar and chat
  button - and mount()'s name button draw from it; guard() and every page check still use the real show(). When
  learning ends identityChanged -> `unsnapBar()` (real name button; bell() only if chat changed) + saveNavSnap.
  setProfile: a different `who` -> forgotten at once + nav() redrawn (never another person's apps/name). Loader:
  `menuOk` = signed in, or gated with a NAVSNAP -> measured fit (tabs on top/phone too), before body -> the saved
  `fit`; #phload-side goes UNDER (z 44) when NAVSNAP exists. No sliding any more (the .fit transition is gone).
  Checked headless (scratchpad navflash.js/navswap.js, every 50 ms on the 2nd page): sidebar 10 apps + name from 0.1 s
  to the end, tabs on top and phone bar too; another person on the tab -> theirs at 1.0 s (when /me answers).
  **TC TRACKER - SELENE'S THREE (11/11, hc145).** (1) "Sibling" lead source: added to DEFAULT_LISTS.leads, but a list a
  manager already SAVED replaces the defaults (LISTS = defaults + saved), so on live she may have to add it herself in
  TC Tracker -> Consults -> ⚙ Settings -> Lead sources. (2) "exclude Medicaid Conversion while still tracking their
  status": tc.html shows ONE conversion (private pay) everywhere - KPI, Conversion card, TC accountability, By office,
  All TCs, Monthly totals; the Consults/Starts columns beside it are private pay too so they add up. Medicaid exams and
  starts stay as counts ("tracked, not in conversion", no rate); every Medicaid status stays in Monthly results / Open
  work / Monthly totals / call list. tc.js conversion() unchanged (still splits payers - the monitor sheet needs it).
  tc tests 171. (3) Past RIP sales from before Home-Brace: NOT built - proposed a "Log a past RIP sale" entry (patient,
  office, TC, sale date; counts in RIP sold for that month and TC, never a consult or start). Waiting on Cory/Selene.
  **STUCK AFTER THE AUTHENTICATOR (11/11, hc144).** Heather: Dr. Farnsworth "is getting stuck after the authenticator"
  (his roster row had no email; his address is on ffortho.com). Checked: ffortho.com and farnsworthorthodontics.com
  are BOTH tenant edb81e45 (public openid-configuration lookup), so anyone IT adds on either domain can sign in with no
  Home-Brace step. Three fixes: (1) gate.js `PHONE` (iPhone/iPad/Android, or MacIntel + touch = iPadOS) -> USE_REDIRECT:
  on a phone the popup is a 2nd tab; after the Authenticator app it lands on blank auth.html while the opener tab is
  paused in the background, so nothing closes it. Same-tab redirect = the home-screen app's flow (live since 04/11).
  Computers keep the popup. (2) auth.html is never a dead end: still there after 3 s -> "You're signed in. Go back to
  the Home-Brace tab" (popup) or "Sign-in didn't finish. Open Home-Brace" (no opener/no BACK); text only, the hash is
  untouched. (3) user.js `rosterMe(mail,name)` = roster email, then an email an ADMIN TYPED in Admin > People
  (`rosterByAdminMail`, via overrideForRow) - before this, typing a missing address in Admin changed the Team page but
  not who the person was at sign-in - then the name, now ignoring a leading "Dr." (no roster clash). Used by
  overrideFor, fromProfile and usage. Tests: signin 18, peoplekey 19 (made-up doctor "Dr. Daniel Fairbanks").
  Checked in the preview: phone UA -> same-tab to login.microsoftonline.com; desktop -> window.open (popup).
  **MIC NO LONGER FLOATS (10/11, hc143).** Cory: "The microphone seems to be floating around on some pages" (over Admin
  -> Usage). The talk-to-type 🎤 is position:fixed beside the focused box and hid on focusout - but a page redraw that
  removes the focused box fires no focusout, so it stayed over the new content. `micWatch()`: a requestAnimationFrame
  loop only while it shows - box gone (!isConnected) or not focused (and not listening) -> micHide; else micPlace
  (follows a box that moved). Checked headless (scratchpad mictest.js): follows a shift, hides on AD.tab('use').
  **TEST ALERT FROM ADMIN (10/11, hc142).** Cory: "Can you send a test notification on production to heather" - I
  can't (the sender needs someone signed in on live). Admin -> People -> tap a person -> "Phone & computer alerts:
  Send a test alert" (admin.html `testAlert()`): PH.alertsReady() -> PH_ALERTS.sendTo([their email], {title:'Test
  alert from Home-Brace', ...}) to every device they turned on; says "Sent ✓ to N devices" / "hasn't turned alerts on
  yet ... bell -> Turn on" / "alerts turned off now" / sign-in needs refreshing. Sandbox: never sends. Also the way to
  check the office managers turned alerts on before Tue Nov 17. test/alerts.test.js "Admin:".
  **SIDEBAR IS THE DEFAULT (10/11, hc141).** Cory: "I want everyone by default to have the sidebar on the left".
  applyLayout: anything but 'top' = side; syncTheme: a row without layout:'top' = side. Someone who picked "Tabs
  across the top" (row layout:'top', written only by setLayout) keeps them. Picker: Sidebar first ("the default").
  Phones keep the bottom bar (<960px). All 12 pages fit 1280px with the sidebar (no sideways scroll).
- **PAYROLL OPENS FASTER (10/11, hc137).** Cory: Payroll's loading screen "takes at least 5-8 seconds". Cause: liveLoad
  read the offices ONE AFTER ANOTHER (8 x ~3-4 SharePoint round trips) after PAYSTORE.ensure checked 9 folders one
  after another - ~40 trips in a row. Now: ensure checks the folders together; every office and Heather's folder
  are read together (put together in office order, same as before); paystore `files()` shares a folder listing
  already on its way (get('people') + getAll('sheet_') used to list the same folder twice). Reads only - no change
  to what is saved. The loading screen itself adds nothing (min 0.5 s; it covers the time the page needed anyway).
  Cory 10/11: "much faster now, about 2 seconds. Anyway to speed it up without break anything" -> hc138: (1)
  `PAYSTORE.warm()` + `PH_DOCS.warm()` look up the library (site + drive, 2 trips each) at ph-signed-in, while
  identity is still settling - no payroll file touched; (2) the lock check runs alongside ensure, and is asked again
  after ensure only if it didn't say locked (same deciding answer); (3) paystore `get()` reads through the listing's
  own downloadUrl (as getAll always has), falling back to GET item if absent/failing. Bench (150 ms/trip, made-up
  data): 7.1 s (hc136) -> 1.7 s (hc137) -> 1.2 s. test/paystore.test.js "speed:" checks. NOT done (would change
  behaviour): caching payroll on the device (pay data on shared office PCs - no), starting before the person's
  Payroll level is known. **RECENT FIRST (10/11, hc139)** - Cory: "maybe we should do that now to make this stable for
  the future". Opening Payroll reads only pay periods >= `RECENT` (=CUR-9: the board's picker and Past sheets go back
  8, Look up a person 9) - `getAll('sheet_'|'cols_', {partial, only:isRecent})` (paystore `only` = which keys to open;
  the rest aren't downloaded). The older ones (FIRST_N..RECENT-1) are read once, when Heather's History tab is shown
  (`loadOlder()`, manage/view only - senders have no History): every office's sheets, then her cols onto them (same
  order as on open); only #histlist is redrawn (the Look-up box keeps focus); until in, those rows say "Loading…" with
  no Open button; a failure says so with Try again. Changes nothing until ~Apr 2027 (RECENT <= FIRST_N before then).
  Checked headless with a June-2027 clock + made-up sheets (scratchpad fake-2027.js/pay2027.js): 10 read on open, 6
  older + Heather's Goal for History, all 16 rows right, the oldest opens. test/paystore.test.js "recent first:".
- **"IT SAYS IT IS LOCKED" (12/11/2026, hc148-149; LIVE 12/11 with hc149).** Heather (feedback 10:55 CST): removing the DDS Referral form
  from Patient Forms -> FFO "says it is locked". The file: DDS Referral-Farnsworth.docx (Cory's 06/10 upload), NOT
  checked out (publication: published) - SharePoint's 423 lock because it was open in Word. docs.js api(): 423 /
  resourceLocked -> "It's open in Word, Excel or PowerPoint right now ... Close it ..., wait a few minutes, then try
  again. Nothing was changed." (e.locked). test/docs.test.js +2.
  Cory: "Well it shouldn't do that should it?" -> "go" (12/11, hc149): the lock came from Home-Brace itself - SharePoint's
  webUrl for Word/Excel/PowerPoint is Doc.aspx?...&action=default = EDITING mode for anyone who can edit. user.js
  `PH.viewLink(u)`: only https *.sharepoint.com .../_layouts/15/Doc.aspx|WopiFrame(2).aspx links, only action= -> view
  (added if missing, before any #); PDFs/pictures/anything else untouched. Used by Documents (files + linked files:
  documents.html openUrl) and the header search results. Edit = Word's own Edit button. test/docsearch.test.js +8.
- **8 OFFICE SENDERS LOST THEIR PAYROLL FOLDERS (12/11/2026, hc147; LIVE 12/11 with hc149 - Cory "deply"; verified).** Haley (San Angelo
  OM, feedback 8:18 AM): "My payroll won't open". Checked through Cory's live Admin in Safari (osascript `do JavaScript`,
  needs Safari Settings -> Developer -> Allow JavaScript from Apple Events; the script targets ONLY the tab whose URL is
  the live site - Cory switched the front tab to Gmail mid-way). Found: ph_pay_senders right (Haley = San Angelo),
  ph_paygrants said "given", but SharePoint had NO grant on her office folder - same for Latricia, Yessenia, Lily, Becca,
  Suzy, Jenny, Noemi; only the FIRST sender chosen at three offices (Jennifer, the Lubbock clinic account, Cindy) still had theirs.
  Haley's sheet_2026-24.json was intact (made 04/11, last saved by her 09/11) - lost between 09/11 and 12/11; her
  account id unchanged. Likely cause: an Admin sync ran from an OLD copy of "who sends each sheet" (store.get hands
  back the browser's copy when a read fails - reloadPaySenders swallowed it) and took the others back; the record
  wasn't updated, so no later sync ever gave them again. FIXED BY HAND 12/11 (Cory "Ok"): each of the 8 given their own
  office folder only (PH_DOCS.payFolder(path).grant, the app's own call), verified every folder now matches the record.
  CODE (hc147): (1) docs.js lockedFolder sync() reads the folder's own people() first - someone the record says was given,
  still wanted, but not on the folder is given again (if that read fails: the record as before); used by TC, Payroll and
  Sensitive Material. (2) `PH_DOCS.syncBlocked(keys)` / `unreadForSync`: any of the lists the sync needs that didn't read
  (PH_STORE.readFailed) or an empty roster = change NO access, say which list (Admin's TC/Payroll/Sensitive syncs and
  payroll.html paySyncHere). test/docs.test.js +13. Zihua Partners inherits the managers (no own grants) - fine.

- **DASHBOARD CHART ON A PHONE (12/11/2026, hc152; LIVE 12/11 - Cory "Deploy"; verified).** Cory's iPhone screenshot: "Not looking so clean on
  mobile" - index.html "Month by month" (and Starts) was 660px min-width in a ~310px card: sideways scroll, $ labels
  over the goal lines and neighbours, last one cut off, hover-only figures. First fix (hc151: squeeze 11 months of
  paired bars into the width, tap readout) -> Cory: "Even your photos don't look super clean". Now (hc152) <=520px
  shows ONE ROW PER MONTH (.mlist/.mrow; the column chart is hidden): this year's bar (green/red; tinted + dotted while going, hc398),
  last year as a thin grey bar under it, navy tick = main goal, purple dotted tick = stretch, amount + "% of goal" at
  the row end; rows scaled to their own max (x1.03) so bars fill the row; tap a row -> readout line (latest month
  first). Phone wording in .tapnote, computer wording in .hovnote. Computers unchanged. Sharp checks: scratchpad
  harness3x.js (DPR 3) + dash-m3.js (card-only shots).
  2027 (Cory asked): prodstore liveYear() = the calendar year once it's in ph_prod_index (2027 set up 22/10) -> the
  dashboard turns to 2027 on Jan 1 by itself; rows start with January; grey = 2026; ticks/% from Plan the year (none
  until an office is planned - no tick, no %). ph_prod_mode in Cory's browser copy: source 'homebrace' since
  03/11/2026 16:20 (Jessica Lynch) - his Safari token had expired, so not re-read live; NOT yet checked whether
  Heather has planned 2027.
- **USAGE STARTS WHERE COUNTING BEGAN (12/11/2026, hc155; LIVE 12/11 with hc156).** Cory (iPhone, Admin -> Usage, 30 days = 27 empty
  days + 3 bars): "Probably don't need to show the months before this was live". usage.js countedFrom() = the local day
  of the earliest `first` in any record; summary() starts every period there (chart, Days used "of 3", offices,
  sections; Today's 7-day chart too); a period wholly before it is empty (before:true) and paint() doesn't offer it
  (Last month hidden until there is one); labels say "since 10 Nov" when cut. test/usage +5.
- **A ROLE'S NAME, NOT A PERSON'S (12/11/2026, hc154-156; LIVE 12/11 with hc156).** Cory, of the dashboard banner "Clovis Treatment
  Coordinator last saved": "Why isn't there a name?" Microsoft names some mailboxes after the role (Clovis / Lubbock /
  Carlsbad Treatment Coordinator = latricia@ / becca@ / jennifer@ on the staff list - Latricia Sanchez, Rebecca
  Fluhman, Jennifer Peters); likely deliberate (patients see it), so NOT asking Adam to rename. user.js staffName():
  the staff list has this address (rosterFor or an admin-typed email) AND Microsoft's name shares no word with the
  list's -> the list's name (nickname in quotes/brackets = first name, leading "Dr." dropped) is me()'s first/last,
  so it's shown AND saved. Shares a word (Haley Haynes / Alicyn "Haley" Gossett) -> Microsoft's kept. Identity,
  teams, offices unchanged. Names already saved (the banner, History) change at the next save. test/peoplekey +7.
  Checked on live 12/11 (Cory's Safari, read-only, Graph $batch over 33 staff-list emails): 10 would change; Cory "do
  what you feel" -> CLINIC logins keep their name (/\bclinic\b/: Lubbock Clinic, CL Clinic, SA clinic - likely shared
  at the front desk). The 7 that change: the Carlsbad / Lubbock / Clovis / San Angelo Treatment Coordinator, Financial
  Coordinator Lubbock, Lubbock Marketing and "marketing" mailboxes -> the person on the staff list.
- **LEADERBOARD ON A PHONE (12/11/2026, hc153; LIVE 12/11 with hc156).** Cory: "Fix 1 if you think but I don't see the issue" - the
  table (min-width 680px) showed 4 of 8 columns on a phone; vs last yr, Starts, starts % and Days left sat off to the
  right with no cue. <=520px: rank, office, production, "% goal" (header word "of" hidden), and a line under each
  office (tr.lb-sub, hidden on computers): "vs last yr 42% · Starts 12 (36% of goal) · 8 days left" (each piece kept
  whole). <=380px tighter padding; <=359px headers/names may wrap. Fits 353/360/390, computers unchanged.
- **ADD TO PAYROLL (12/11/2026, hc150; LIVE 12/11).** Heather (twice - Cory's first reply went to the wrong message): "a
  place to write it so I don't forget to add it to their payroll" - team-goal bonuses, a TC's pilot bonus, other
  special pay; "add things to all of the office payrolls as well". Cory: "i want it to be in production before I write
  her". Board card **Add to payroll** (after the pay period's card): + Add = who (one person at an office / everyone at
  an office incl. Zihua / everyone at the 8 offices - NOT Zihua), what for (80), amount PER PERSON, column Goal|TC/OM|Extra,
  pay period (first not entered .. NEXT+7). Saved in Heather's folder `adds.json` {v:1, items:[{id,key,to:{k,o?,pid?},
  col,amt,what,by,byEm,at,gone?,goneBy?}]} (mock-up: S.adds). NEVER written into rows: `withAdds(n,o,p,x)` adds them when
  Heather's side sums (combined sheet, combTotals, History totals, CSV - Notes gets "[Added to payroll: ...]"); a line
  "+ $100 · Team hit goal" under the column; office sheets never. "Everyone" for someone at two offices: once, on the
  first office's row (sheet order) whose sheet is in. Where it stands: On the sheet ✓ · N people · $ / Waits for X's
  sheet / Not on the sheet X sent - check. Take off = gone (Bring back); entered period = locked. Read-only (See) = no
  buttons. No bell reminder (it lands by itself). test/payadds.test.js (10). Browser-checked mock-up + Real version
  (made-up people): +$400 exactly, two-office once, reload kept, 390 px no sideways scroll, office view sees nothing.

- Asked 04/11, NOT built: a Settings screen where Heather picks per column "office types it / office sees it / only
  me" (~1 day). Today's split is fixed from her answers; her Goal/TC-OM/Extra live in her private folder. After go-live.
- **Who sees what**: Admin team (and Payroll level Edit) = manage everything incl. Heather's columns; Payroll level
  View = read every office; a chosen sender = their own office's sheet only (no pay amounts). Saves are field-level,
  queued 0.7 s, badge "Saving… / Saved ✓", leave-page guard. Nothing saves until the folder is locked.
- **Reminders (02/11, hc116)**: in the BELL, worked out from the date + shared-list `ph_pay_status`
  ({p:{'2026-23':{sent:{Carlsbad:at}, entered:at}}}, last 6 periods, times only - never pay). A sender: from the
  workday before the due day until sent ("Carlsbad's payroll sheet is due Tuesday by 2 pm", then "late"). Whoever
  manages payroll: from 2 pm on the due day, "still waiting on X, Y" (offices with a sender chosen), then "every
  sheet is in - ready to enter" until entered. "Carlsbad sent its payroll sheet" goes to the activity feed with
  sec 'payroll' - only payLevel manage/view sees it, never the senders. user.js payReminders/payMark/
  reloadPayStatus (loads payrules.js on demand); test/payremind.test.js (24). PHONE reminders come with Chat's
  alerts (#2) - they need a server timer.
- **Sandbox "Real version" (02/11)**: Cory: "Can I see it on Sandbox first". payroll.html switch "Mock-up | Real
  version" (or ?real=1 / ?real=0, kept in localStorage ph_pay_real): the live code, today's date, the sandbox team
  list, saved in the browser (paystore/store fall back to localStorage); no lock check, no SharePoint access sync.
  "Try it as" = View As (signed in) - "You - Heather's side" or anyone on the team list, senders first. "Start over"
  clears only the real version's keys. Mobile pass done at 390 px (headless, scratchpad pay-try.js): no sideways
  scroll, Send clear of the floating button.
- **Bug fixed 02/11**: the column "i" button's class `.info` (hc113) also matched `.note.info`, shrinking every blue
  note on Payroll to 15 px of Georgia italic (the Send dialog). Renamed to `.ibtn`. Sandbox only - never live.
- **Tested**: test/payrules (37), test/paystore (24), test/permissions (+4); full E2E in headless Chrome against a
  stand-in SharePoint (scratchpad fakesp-pay.js): lock guard, folders made, fill from team list, bonuses + start
  dates, senders -> only their folder granted (403 on another office), a sender types + sends, Heather's goal only in
  her folder, Mark as entered locks every office's sheet, a non-sender gets no tab, date rollover picks the next period.
- **GO-LIVE STEPS (only when Cory says so)**: 1) deploy with PAY_LIVE=false (staff see nothing); 2) Cory (an admin)
  opens `payroll.html?paypreview` on live once - the flag sticks for him; 3) Cory locks `Home-Brace Payroll` once in
  SharePoint (Manage access -> Stop inheriting; like the TC folder) - the page shows those steps and refuses to save
  until it's locked; 4) open Admin (the sync runs by itself when Admin opens - there is NO Sync button; a box shows on Teams & Access
  only when something is wrong; check: SharePoint -> Home-Brace Payroll -> Manage access lists Heather);
  5) Payroll -> Settings: fill each office from the team list, bonuses, start dates, who sends each sheet; 6) flip
  `PAY_LIVE=true`, deploy. Heather is the app's administrator ("COO (Admin)"), so she manages Payroll automatically;
  anyone else she adds herself in Teams & Access -> Payroll column. Don't ask Cory about this again (02/11).
- Heather's combined sheet, an office not sent yet (03/11, Cory's iPhone screenshot: "doesn't look very modern"): no
  column headings over an empty sheet; a pill ("Not sent yet", or "Late — not sent" after 2 pm on the due day) + "<name>
  sends it" (live: the chosen sender; none = "Nobody sends it yet — choose who in Settings"). Office names and that line
  sit in `.stick` (sticky left, max 100cqw of `.tblwrap.cq`) so they stay in view and wrap while the table scrolls.
  `html{-webkit-text-size-adjust:100%}` on payroll.html - iPhones were blowing up the wide table's long rows.
- NOT the portfolio demo (Cory 02/11: "You don't have to keep updating the interactive profolio demo when doing this.
  Just the sandbox and production when we agree to do so").

### What this is
A **live internal hub** for an 8-office orthodontic practice — no longer a mockup. Static
HTML/CSS/JS (no framework, no build step), but every page sits behind Microsoft sign-in, reads and
writes Heather's real workbook, and stores app data in SharePoint.

**Two environments, one codebase** (`PH.env()` decides by hostname):
| | |
|---|---|
| **Production** | Azure Static Web App in *their* tenant — `kind-hill-00da87410.3.azurestaticapps.net`. Prototype chrome (View As, the top banner) is stripped by `PH.dechrome()`. Custom domain still to come. |
| **Sandbox** | `corylawing.github.io/practice-hub-mockup/v1/home.html` — keeps the demo data and the prototype chrome. |

**Structural changes go to both.** Cory's rule: *"The structural changes (not data and everything)
like for instance adding view as always need to go to mockup as well."* Data does not.

### Who the people are
- **Cory** — building it. Works at DentalMonitoring; this is a side project for a friend.
- **Heather** — the practice's **COO**. The decision-maker. She reviews the dashboard against
  her Excel workbook and finds real bugs. Treat her feedback as authoritative; **the Excel is their
  bible**. She has been right and I have been wrong more than once.
- **An external IT company** manages their Microsoft tenant(s).
- **Snider IT (11/2026)** is moving the practice "to Entra" and asked what Home-Brace depends on. Answer sent via Cory:
  nothing on-prem (no server, database, file share or practice-management link); all in tenant edb81e45 (SWA, app
  registration, the Home-Brace site, Heather's OneDrive workbook, the feedback flow). Risks named: a different tenant,
  changed sign-in addresses (the app matches by email), accounts recreated instead of converted (group membership,
  by-name shares, Heather's OneDrive = the workbook), Conditional Access, guests getting new accounts. Asked them:
  same tenant? any address changes? cutover date (test Home-Brace that day).

### State of the build
Eight V1 pages, all working and audited on desktop + mobile: Home, Production Dashboard, Enter
Production, Schedule, Marketing, Documents, Team, Admin. Real staff roster, real office list, real
production figures reconciled to their workbook. Live at
`corylawing.github.io/practice-hub-mockup/v1/home.html`.

### State of the Microsoft side (2026-08-20)
| | |
|---|---|
| Entra app registration | **Done** — IDs in §3 "Entra app registration" |
| Four delegated Graph permissions | **Added** |
| **Admin consent** | ✅ **GRANTED 2026-08-28** by the IT company, in the **Farnsworth Family Orthodontics** tenant |
| Cory's role | SharePoint Administrator (can build SharePoint, cannot consent) |
| The live workbook | ✅ `2026 PRODUCTION DASHBOARD (New).xlsx` in Heather's OneDrive - **confirmed by Cory as the file she actually maintains**, and the same content as the `-5` file, just live. No patient names. |
| Cory's M365 licence | ✅ **Assigned 2026-08-28.** He is now a real licensed user in the tenant, so he can sign in to the app himself and Graph will return his own SharePoint/OneDrive data. |
| Integration code | ✅ **Proven 2026-08-28.** `v1/connect.html` signs in and calls Graph. MSAL 3.30.0 from jsDelivr, popup flow, delegated scopes only. |

Consented permissions, all **Delegated** (verified in Enterprise applications -> Permissions ->
Admin consent): `offline_access`, `Sites.ReadWrite.All`, `User.Read`, `User.ReadBasic.All`.
**Never add Application permissions** - delegated means SharePoint keeps enforcing each person's
own access, which is the whole security model here.

### ARCHITECTURE FULLY VERIFIED 2026-08-28
Every capability the real app needs is proven against the practice's own tenant, via
`v1/connect.html` steps 1-8. Nothing about the approach is unproven any more:

| | |
|---|---|
| Microsoft sign-in | works (MSAL 3.30.0, popup, blank `auth.html` redirect) |
| Read the live workbook | works - all 10 series, 8 offices, matches Heather's verified figures |
| Write/edit/read/delete app data | works - full cycle against a SharePoint list |
| Create lists | **denied, by design** - see the `Sites.Manage.All` note below |

**The site:** `https://omegaorthodontics.sharepoint.com/sites/Home-Brace` (Team site, Private,
created 2026-08-28, Cory is owner). A `HomeBrace Write Test` list with a `Payload`
multi-line-text column lives there for step 8; harmless to keep or delete.

**What is left before staff can use it:**
1. **Hosting** - Azure Static Web App with Entra auth (needs IT; free tier). SharePoint cannot host
   the app's code, only its data. Do not attempt SPFx - it is a rewrite.
2. **Move the app's storage off `localStorage`** onto lists on that site: `ph_sched2`, `ph_locations`,
   `ph_teams`, `ph_prod`, `ph_docsecs`.
3. ~~Restricted data.~~ **DECIDED 2026-08-28 by Cory: the APP controls visibility, not SharePoint.**
   Heather confirmed an Office Manager should not see other locations, and the app already enforces
   that on screen. Cory's judgement is that nobody at this practice will ever browse SharePoint
   directly, so per-office lists are not worth the complexity. **One list, app-side filtering.**
   Residual risk, stated once and accepted: anyone who does open SharePoint or Graph directly can
   read every office's figures. Not a one-way door - splitting into per-office lists later is a data
   move, not a redesign. **Do not re-litigate this.**
4. The practice sorting out named accounts - their call, not a blocker.

**IT handover doc:** https://claude.ai/code/artifact/32d9b945-2dfa-4aca-be3e-87db73d35a5f - the
Entra groups to create (7 team + 8 office), the permission matrix, the per-office restriction, and
the shared-account problem. Republish that same file to update it; do not create a second one.

**TC Tracker: Selene's rules (17/10, hc80) - still OFF for staff.** Selene (16/10) asked for:
outcomes **Pre-TX Hold** and **Submitted to Medicaid**; **Medicaid / Private pay** per consult at offices that take Medicaid
(a setting, `ph_tclists.medicaid`, default Carlsbad, Clovis, Hobbs, Cruces LCO - every NM office but FFO Las Cruces);
**conversion** = starts that month / consults that month per payer (consult = exam that happened, ONCE per patient -
chart # at that office, else name+DOB - in the month of the first exam, not Observation; start = once, in the month
treatment begins, so >100% is possible; Medicaid denied -> same exam moves to private pay, `TC.DO.denied`); all TCs see
an "All TCs" rates table (no patients). Patients by `TC.patients()` / `TC.conversion(consults, ym, keep)` - `keep`
attributes an exam to the record it happened on and a start to the record that started (two TCs never double count).
"Needs dental work"/"Needs records" moved from Pending reasons to Pre-TX hold reasons. "Scheduled to start" patients get
their own call-list group with a Started button (starts must be recorded for the rate). Selene OK'd: a Medicaid patient
switching to private pay updates their exam month. Storage and go-live: see the hc81 note just below.

**TC Tracker patient data: a locked FOLDER, access follows Teams & Access (17/10, hc81) - still OFF for staff.** Cory
first chose no lock, then: "lets do it like we did for documents then as long as its scalable" (no adding people by hand).
Consults (names, DOB, phone, chart #) are JSON files, one per office-month (`ph_tclog_<office>_<YYYY-MM>.json`), in the
folder **Home-Brace TC Tracker** at the root of the Home-Brace site's Documents library - BESIDE Home-Brace Documents,
never inside it (the Documents page and header search never reach it). A folder, not a list: Graph can share a folder
with a person, not a list. `v1/tcstore.js` touches only that folder: lists every page, reads each file through
`@microsoft.graph.downloadUrl` (no auth header - /content redirects are refused by CORS), saves read-modify-write with
If-Match (412/409 -> re-read, re-apply, up to 3x), a new month with conflictBehavior=fail, never writes over a file it
couldn't read, never deletes; a failed read is an error on the page, never an empty tracker; locked out (GET 403, or
404 then create 409/403 and still not visible) -> "doesn't have access ... ask your administrator". Slots + settings stay
in HomeBraceData (no patient data). Sandbox: browser only, unchanged. **The HomeBraceConsults list Cory made on 17/10 is
NOT used** (safe to delete). **Lock, one time, a site owner:** Documents -> ... next to Home-Brace TC Tracker -> Manage
access -> Advanced settings -> Stop Inheriting -> remove Home-Brace Members AND Visitors. `PH_DOCS.tcLocked()` = nothing
inherited, no Members/Visitors group in any role, no "Everyone", no organisation/anonymous link. **Automatic access**
(admin.html `runTcSync`, called from `syncEdit`, so it runs when Admin opens and when Teams & Access changes, in an
admin's browser, only when `PH.tcOn()`): `PH.tcRoleFor(teams)` -> write (admin, or TC edit/manage), read (TC view),
none; `PH_DOCS.tcSync` takes back FIRST, then gives - SharePoint keeps ONE permission per person per item, so deleting
an old role after giving the new one removes both (tested with a stand-in that behaves that way); `ph_tcgrants` =
{email: role} Home-Brace gave (`tcRecord`: a failed take-back stays on record so the next run retries). Only direct
named-person grants are ever removed - never a group, an inherited permission or a link. Status box on Teams & Access:
"not locked yet" + steps + "I've done it - check again", or failures / people with no email. **Known limits:** the
folder is one unit, so anyone with TC access could open OTHER offices' files directly in SharePoint (Home-Brace shows
only their own) - per-office folders possible later, but the All-TCs rates table reads every office; every page load
downloads every file (~100 a year) - fine for now, load by month if it gets slow. **Go-live, in order:** (1) Cory opens
`tc.html?tcpreview` on live (admins only, remembered per browser; `tcPreview()`); (2) Admin -> Teams & Access shows
"not locked yet" (the folder is made by then) -> do the lock -> "check again"; (3) Teams & Access TC Tracker column
(TCs Log + calls, OMs See, Exec/Leadership Everything - saved rows lack `tc`, so they must be set) - Admin then gives
folder access by itself; (4) `TC_LIVE=true` + deploy. Tests: tc 136, tcstore 21, docs 122.
hc81 also: Admin's TOOLS list is built before sign-in finishes, when `tcOn()` can't know the person is an admin, so in
live PREVIEW the TC column never showed - `tcPreviewFlag()` (the localStorage flag alone; Admin is admins-only) now
counts there. hc82: tcstore saves (both PUTs) go through `withRetry` too - safe to repeat because If-Match /
conflictBehavior=fail refuse a repeat of a save that landed, and the change (one consult by id) is re-applied; a 404
on reading resets the cached folder so "Try again" looks again. Don't rename or move the folder: Home-Brace finds it
by name, and would make a new empty one (Admin would then say "not locked yet").

**TC Notes: talk to type (17/10, hc83).** Cory: Notes "on both mobile and desktop" should have a button that uses the
computer or phone to record; he chose talk -> text (not saved audio), TC consult Notes only (not Marketing). A
🎤 Talk pill on the Notes label row (`notesField()` in tc.html): Web Speech API (`SpeechRecognition` /
`webkitSpeechRecognition`, en-US, continuous + interim), words written live into Notes after what was typed
(`TC.talkText` merges results - Chrome sends pieces, Safari can repeat the whole utterance, kept once;
`TC.joinTalk` adds one space and a capital after . ! ? or a new line); box read-only while listening; ■ Stop + red
"Listening...". Save while talking waits for the last words (`talkFinish`, 2.5 s max); closing the form aborts.
Errors in plain words (`TC.talkError`). No support (Firefox, some in-app browsers): no button; on touch devices a
tip about the keyboard's own mic. Only text is stored. The browser's maker (Google/Apple/Microsoft) does the
speech-to-text, like phone dictation - Cory chose it knowing that. Not done: Chrome's on-device mode
(`processLocally`) - untestable here, could fail silently; add only with a real-device test. Verified with a fake
engine in the browser pane (desktop + phone width); real voice needs a real device. tc tests 147.

**Menu on a computer: tabs on top or a sidebar (19/10, hc84).** Cory: a profile setting for desktop - tabs across the top
as today, "or like a more modern app the side bar is on the left". Profile -> "Menu on a computer" (two picture cards,
under Colors). Per person exactly like the colour scheme: `ph_layout` on the device, applied at parse (`applyLayout`,
class `ph-lay-side` on <html>, no flash), saved in the person's own row (`saveMine({layout})`), re-applied for whoever
signs in (`syncTheme`'s `use(row)` - a shared front-desk computer shows each person theirs). Default `top` = untouched.
`sidenav()` (called from `nav()`) builds `<aside class="ph-sidenav">` from the SAME `NAV.filter(show)` list, full names +
the phone bar's line icons, logo -> Home, active marked; only on pages with `.v1nav`. All the moving CSS is inside
`@media(min-width:960px)` and gated by `html.ph-lay-side body:has(.v1nav)`: 248px fixed sidebar (z 45 - every
dialog/pop-up is 50+), body padding-left, `.v1nav` hidden, header logo hidden and the brand shrunk to the page name
(`.hdr .brand{font-size:0}` + its `small` at 18px). Under 960px it's the tabs; phones keep the bottom bar. Checked all
9 pages at 1024px (no sideways scroll; Admin's grid scrolls in its own box as before), a theme, 900px, phone, and back
to top. Guide (start.html) points to the setting. Tests: test/layout.test.js (23) - in test/all.sh.
hc88 (20/10, Cory's screenshot: the blue top bar "stays and looks kind of funny"): in sidebar mode the `.hdr` is no
longer a top bar - CSS makes it `position:fixed` at the FOOT of the sidebar (248px, z 46, the aside has
padding-bottom:118px so the list never runs under it); logo/brand/V1 chip hidden there, search + bell on one row and
the name chip full width below; `.ph-np` (bell + search panels) opens upwards; `openMenu` puts the name menu above
the chip when there's no room below (generic). Search, bell and name now close each other's panels (one at a time).

**Academy - a MOCK-UP for Selene (20/10, hc89), SANDBOX ONLY.** Selene asked (via Cory) about role-based training:
short videos + resources by role, assigned to new hires, quizzes with a pass mark and retakes, completion managers can
follow, easy updates (Front Desk Academy first; then Marketing Liaison, TC). Cory: suggest building it into Home-Brace
(no new logins/fees; videos in SharePoint - storage is ~1 TB + 10 GB/license, a 5-min video ~50-150 MB). `v1/academy.html`:
its own "Try it as" (new hire Jordan Sample / an office manager / Selene), Front Desk Academy with 4 sample lessons
(video placeholder, handouts, key points, 5-question quiz, pass 80%, retake), Team progress (finished, average, overdue,
per-lesson best scores; the new hire's row updates from this browser's quiz results), Manage (edit-lesson dialog; nothing
saved). Made-up people only; progress in localStorage `ph_acad_demo`. NAV `academy` shows only when `env()!=='live'`, and
the guard shuts the page on live (permissions tests 62). Nothing decided: no data model, no real videos, no SharePoint.

**Sensitive Material - a locked folder in Documents (20/10, hc91).** Cory: "another Folder in Documents called Sensitive
Material. Which needs a double confirmation from any admin when adding a team or a specific user to that folder" - for
doctor-sensitive and company-sensitive INFORMATION (he corrected "email"). Decided with him: every admin sees it;
"double confirmation" = a warning, then the SAME admin types the team's/person's name back (`PH.sensConfirmOk`, checked
again in `sensGo`). ONE list, `ph_sensitive` {teams:{name:'view'|'edit'}, people:{email:{level,name}}, locked, log[]} - kept
only in Admin -> Document Sections (panel at the top), never in the Teams & Access grid. Widening a level (view->edit)
asks for the name again; narrowing and removing = one confirm. Every change goes in its history (who, when). Folder:
`Home-Brace Documents/Sensitive Material` (docs.js `SENS`), so it shows in Documents - but everyone can READ the rest of
Home-Brace Documents in SharePoint, so it must be LOCKED by hand once (stop inheriting, remove Members + Visitors - the
same steps as the TC folder). docs.js now has ONE `lockedFolder(PATH)` factory for both (TC + SENS; tc* names kept):
locked/grant/revoke/people/sync, take-backs first. Admin `runSensSync` (from `syncEdit`): makes the folder, checks the
lock, writes `locked` into ph_sensitive (Documents adds NOTHING until it's true), gives admins + edit people `write`,
view people `read`, takes back only what it gave (`ph_sensgrants`, in HOUSEKEEPING), and lists anyone else with their own
SharePoint access as "not on this list" - never removes them. Documents: the section is appended to liveSecs (k
'sensitive'), cap from `PH.sensitiveLevel()`; no links, no per-file "only certain people", no Move (and docs.js move()
refuses in/out of it), nothing announced in the bell. Search: shows its files only to people on the list (SharePoint hides
them too once locked). Section name "Sensitive Material" is reserved. Sandbox: sample files for whoever the list lets in.
Verified against a fake SharePoint: not locked -> nothing added; lock -> grants; upload lands, no bell; Doctor sees it,
Staff doesn't (folder or search); removing the team takes back only their grants, file untouched; an outsider is flagged.
Tests: docs 135, sensitive 23. Production deploy creates the (empty) folder the first time an admin opens Admin.

**Tabs: line icons, not emoji (20/10, hc94).** Cory: "icons instead of emojis for the different tabs ... more
professional". `nav()` now draws each top tab as `icon(k)` + the full label (the same ICON set as the phone bar and the
sidebar; NAV names keep their emoji for search). Shared CSS: `.v1nav .v1nav-in a` inline-flex, gap 6px, padding 9px a
side, 16px icons; active icon teal2. The spacing was trimmed so an admin's full row (9 tabs) fits the 1080px row - it
already overflowed by ~36px with emoji. Home tiles and Documents section icons are still emoji (offered as a follow-up).

**Tab icons in colour (20/10, hc95).** Cory found the plain icons "so basic" (the emoji "added a bit of life" but
looked "a bit amateur"); from three mock-ups he picked "2": the same icons, one colour per section (`TAB_IC` in
user.js, next to THEMES). Home-Brace's colours sit in the stylesheet (`--ic-<k>`); any other scheme re-fits them to its
bar at 3:1 in applyTheme (Sage lightens them) and removes them again on the way back, so the theme tests' "no
override on Home-Brace" still holds. `icon(k)` tags the svg with data-k; top tabs, sidebar and phone bar use
`--ic`, the white phone More sheet a darker `--ic-l`. Search results keep plain icons. Same 16px size, so an admin's
9-tab row still fits 1080/1080.

**Payroll mock-up for Heather (21/10/2026, hc96, sandbox only).** Heather: every other week each office manager sends her
a payroll sheet (an Excel form, one per office); she copies them into one main sheet, and wants Home-Brace to hold the
records "kind of like the production sheet does". `v1/payroll.html` (NAV `payroll`, show only off live, like Academy;
permissions test checks it never shows on live and the page stays shut there). Made-up people, amounts and rates;
localStorage `ph_pay_demo` / `ph_pay_as`. What it shows: the office form's columns (Wk 1/Wk 2 hours, PTO, sick as its own
column, on call, commutes + office, exception commuter $, marketing/other miles, missed green, bonus Full/Partial/None,
notes) with her written rules as checks before sending (week over 40 needs "OT approved", partial bonus needs % and a note,
other miles / exception pay need a note, missed green sets bonus to None); holiday pay automatic from start date + 90 days
and a holiday calendar; Heather's side: who has sent, "worth a second look" (overtime, two-office combined hours, missed
green, exception pay, mileage), a combined sheet grouped by company like her main sheet, CSV download in her column
order, mark as entered (locks), reopen, every pay period kept, person lookup, settings. Pay periods: biweekly Mon-Sun, paid
the Friday after, anchored on her sheet (#20 paid 2026-09-25, Labor Day in it); due day is a guess (end + 3).
Her two files were read from Downloads only (real names + hours; never in the repo). Open questions for her are in the
session notes: what Team B / TC-OM / the J column (Extra/Phone/Sick/DIBS) are, whether Reimburse belongs in Total (most
rows leave it out; Clovis and some Las Cruces rows include it), Las Cruces $0 bonuses, holiday $ vs hours, the due day,
Zihua (leadership) rows, salaried doctors. Real build = sensitive data, so a locked SharePoint folder like the TC Tracker.
-> Heather answered most of these on 22/10: see "Payroll mock-up: Heather's answers" further down.

**Production books: Home-Brace's own copy of the production workbook (21/10/2026, step 1 of the own-data plan).**
Cory: "don't disconnect production dashboard for now, lets build our own data base and make it scalable ... produce an
excel formatted exactly as they have" and "they may have to change calculations ... on different years that shouldn't
impact other years". Design: ONE BOOK PER YEAR = that year's TEMPLATE (her workbook with the typed numbers taken out:
tabs, labels, formatting, widths, merges, and that year's formulas) + that year's DATA (every typed number, by tab and
cell). Home-Brace evaluates the formulas itself (`v1/prodbook.js`, PH_BOOK: zip read via DecompressionStream, stored-zip
write, shared-formula expansion, evaluator for + - * / ( ) SUM AVERAGE ranges other-tab refs and #REF!/#DIV/0!; anything
else = #NAME?, never guessed). Changing a year's calculations = that year's template only; "last year" rows are copies
(as in her Excel), so correcting an old year never moves a newer year's goals. The Excel download = template + data
(exportXlsx: only <c> elements change; styles etc. are her bytes; calcChain dropped, fullCalcOnLoad=1). `grid()` turns a
book into rows for workbook.js office(), so the dashboard can later read a book exactly as it reads the Excel today.
VERIFIED on Cory's Mac against "2026 PRODUCTION DASHBOARD (New)-7.xlsx" (scratchpad script, real numbers never in
the repo): all 1,881 formulas reproduced bit-for-bit (largest gap 0), 937 typed numbers, template+data round trip exact,
exported file re-read: 0 cells differ in value/formula/style, other parts byte-identical, all 8 offices' dashboard series
identical, Quick Look renders it with their formatting. Tests: test/prodbook.test.js (27, made-up workbook). NEXT (not
built): store books (template file + data record per year), copy-only sync from her Excel when it changes, Admin
"Production data" (years kept, Download Excel, upload a changed layout for one year), "Start 2027" roll-forward, and only
when Cory says: dashboard + Enter Production read/write the books.

**Steps 1-3 built (21/10/2026, hc96): keep each year, copy her Excel, Admin -> Production data.** Cory: "I'm ok for
1-4, but for 5 we need to wait and run them parrell for a bit" and "I want Home-Brace to be the data base in the future".
`v1/prodstore.js` (PH_PROD): each year = template FILE "<year> production template.xlsx" in folder "Home-Brace
Production" at the top of the site's Documents (versions kept by SharePoint; NOT under Home-Brace Documents, so the
Documents page and header search never show it) + numbers in PH_STORE `ph_prod_data_<year>` + history `ph_prod_log_<year>`
(150 entries; each change in the workbook's own words: tab, row label, column heading, from -> to, whose save) + index
`ph_prod_index` (years, layout fingerprint per tab, formula check, last copy, `source` = her save last copied).
COPY-ONLY: her workbook is only ever READ (GET item + downloadUrl; test asserts no write). Copies run for ADMINS only,
in the background after the live dashboard has loaded (index.html hydrate) when her lastModifiedDateTime moved, and from
Admin -> Production data "Copy now". Layout saved again only when the fingerprint (labels, formulas, formats, styles,
tabs) changes - a plain re-save doesn't count. A layout uploaded for a year can KEEP Home-Brace's numbers: remap() moves
each to the cell with the same tab + row label + column heading (duplicates keep order); unplaced ones are listed.
Sandbox: her workbook never opened; "Choose a workbook" tries a file, kept in localStorage `ph_prod_tpl_<year>`.
`v1/prodadmin.js` (PH_PRODUI) = the Admin tab: copy status, formula check (green / list of differences), years table with
Download Excel (exportXlsxSmall: her layout + numbers, ~84 KB), History, Upload a changed layout (warns when the file is
for another year, and that her next Excel copy wins for the year being copied). Checked on Cory's Mac with -6 then -7:
first copy 937 numbers / 1,881 formulas / 0 differ; second copy found exactly the 8 October numbers that changed; layout
not flagged; the Excel rebuilt from the kept copy matched her file cell for cell. Tests: test/prodstore.test.js (29).
NOT YET: step 4 "Start <next year>" (roll-forward - needs Heather: is last year's "Net Production" the TC Net Production
typed each month, how/when she sets next year's goals and days, Carlsbad's two "2025 Average Case Fee" rows). Step 5
(dashboard + Enter Production on the books) waits for Cory after a parallel run.
Cory, 21/10: "the current excel will go away ... only run on Home-Brace" - "before 2027". So her Excel is NOT rebuilt
for 2027: Home-Brace starts 2027 itself (step 4) and the switch (step 5) lands before January, after the parallel run.
Step 4 answers taken from her own file, no need to ask her: last year's "Net Production" = the TC Net Production typed
monthly (her sheet calls the with-write-offs version "Adjusted Net Production"); last year's Medicaid = starts x fee
(every 2025 Medicaid month on all 4 Medicaid tabs is an exact multiple of the $4,200 fee); Carlsbad's SECOND "2025
Average Case Fee" (row 42) is 2026's fee mislabelled (same row, same monthly entries, same 12 formulas as Clovis/Hobbs's
"2026 Average Case Fee"). Timing of goal-setting doesn't matter: Start 2027 is there whenever she is ready.

**Schedule: today breathes (21/10/2026, hc97).** Cory: "suttle annimation glow on today". `.mday.today` (month cards, and
the phone list) glows on a 3 s ease-in-out loop (`todayglow`, peak 0 0 22px 5px at 48% of the scheme accent via
color-mix, so it follows the theme); week-grid `td.cell.today` gets an inset version (`todaycell`). The jump-to-today flash
(`.flash`, todaypulse) still wins while it runs. prefers-reduced-motion: no animation, the glow held still.

**Sensitive Material: search and tick, several at once (21/10/2026, hc98).** Cory: "Drop down ... it should be a search
and check especially if they want to add multiple". Admin's add dialog is a search box over a checkbox list (name or
email; team name), ticks kept while searching, "N people ticked · clear". The double confirmation stays: one ticked =
type their name; several = type "add 3 people" / "add 2 teams" (sensPhrase(), checked again in sensGo). One sensSave
writes them all and the history gets ONE LINE PER PERSON (sensSave now takes an array of log entries).
workbook.js: office(rows, med, year) and writeRows(year) follow the year (default 2026 = unchanged, verified identical on
all 8 offices) - groundwork for Home-Brace's own 2027 book; exports writeRows and row.

**Step 4, the switch, Goals & formulas (21/10/2026, hc99).** Cory: "go ahead and build step 4 and the switch", "I want
homebrace to be able to configure the formulas for future years", "the future would be for Home-Brace to manage the
numbers, calculations, etc with just the option to download in excel". All in Admin -> Production data (prodadmin.js);
logic in prodstore.js.
- START NEXT YEAR: previewNextYear(from) shows every row's plan before anything is saved; createNextYear(pv) refuses if
  the year exists. Template: years in labels +1, constant formulas (a sum typed as "=9*4200") cleared, blacked-out
  months un-blacked (same-row style, else same column) and given the row's formula only where the row has uniform or
  6+ clean formulas (never inside year tables), small year tables move on one. Data: "last year" rows = this year's
  actuals (TC Net -> Net Production, Medicaid starts x fee -> Medicaid Production; the year before moves down a row;
  older years kept), case fees kept, a one-figure average fee = average of the year's months (flagged), monthly inputs
  and totals start empty. Flags list what to check (e.g. a "last year" month that isn't this year's actual).
- THE SWITCH: PH_STORE 'ph_prod_mode' {source:'excel'|'homebrace', mirror, history}; admins only; reversible. Switching
  copies her Excel one last time first (refused if formulas differ). 'homebrace': index.html hydrate -> dashboardData()
  (her formulas through workbook.js office(); LIVE_YEAR = the kept year; footer + banner say Home-Brace); production.html
  saves via setValues() (same cells as writeRows; every field in History) and writes her Excel too only when mirror is on
  AND her Excel is the same year (a 2027 number never lands in her 2026 sheet); the page's "same file" text changes.
  After the switch her Excel is only COMPARED (compareFromBytes: Admin lists the differences; never copied over).
  Switching back: her Excel is copied again (a save that was only compared is re-copied - sync skips only a save handled
  the same way), and the dialog says numbers only Home-Brace has would then live on in History alone.
- GOALS & FORMULAS: goalModel/saveGoals per year + office. One box per month: a growth number (< 20 = x last year),
  a dollar amount (>= 20), or empty = back to the formula; "x all months"; live preview of every goal row; saving changes
  only that year's template (formulas) / data (amounts), refused if a rule gives an error. For a year still copied from
  her Excel it warns that her next save wins.
- EXPORT FIX: changed formulas are written in full and a whole shared-formula group is rewritten when any member changes;
  withData keeps si/f0, so a number typed over a shared master no longer breaks the cells that follow it.
Verified: test/prodswitch.test.js (45, made-up workbook in her layout); her -7 file on Cory's Mac (scratchpad, real
numbers never in the repo): 2027 preview + Excel, goals edits, 2026 untouched; browser: sandbox editor, Start 2027,
switch; the LIVE branches with a stand-in SharePoint (scratchpad fakesp-prod.js: copy -> switch -> dashboard from
Home-Brace -> Enter Production saves to the right cells -> compare finds exactly those -> switch back). That run found
and fixed: "Copy now" hung on "Copying..." after the switch (a compare has no .check), stale "same file" texts.
PRODUCTION: deployed with the switch OFF ('excel' = everything as before; the one new call is the 'ph_prod_mode' read).
Cory: switch only after a parallel run, before 2027. Questions for Heather (Cory asks her, 21/10): Cruces FFO/LCO
typed goals and odd multipliers, Mansfield stretch Jun-Sep typed and goal = stretch x 0.7, missing 2026 average case
fees (Cruces FFO/LCO, Mansfield), the five unlabelled Dashboard numbers (B26:B30), Cruces Jan-Jun as "last year" for
2027, #REF! YOY rows, San Angelo Feb x1.5. -> Cory, later 21/10: don't send them (they're happy with 2026); all 7 are
2027 goal-setting she does each January anyway, handled by Start 2027 + Goals & formulas. Only the fee needed a default (below).

**January-proof years + the case fee (21/10/2026, hc100).** Cory said "Yes" to both:
- Start next year: an office with no fee of this year's (Cruces FFO/LCO, Mansfield in 2026) KEEPS the one this year's
  formulas divide by (flagged), never blank - blank = #DIV/0! in its starts rows.
- Late numbers follow: createNextYear saves what it copied in 'ph_prod_links_<to>' {from, cells:{tab:{cell:value}}};
  setValues and copyFromBytes then run refreshNextYear(year) (followOn: never fails the save). It works the copies out
  again exactly as Start did and updates the next year's cells that still hold what was copied - a copy changed by
  hand there is left alone, a row whose label moved is skipped. Each update = a 'lastyear' History entry. The new
  year's formulas, goals and layout never move.
- Enter Production (after the switch): a Year choice when this year and the one before are kept (picking last year
  opens December); unsaved boxes are kept per year (yr() in key()); the heading shows the year; the banner warns when
  numbers go into an earlier year, including "2027 isn't started in Home-Brace yet, so numbers here go into 2026".
- Admin History says where each entry came from (Enter Production, Goals & formulas, Started from, carried into last
  year, Excel copy, upload).
Verified: prodswitch 54; her -7 file locally (fees kept $4,601 / $6,000 / $4,750; late December for 3 offices moved only
their 2027 last-year cells and one Dashboard table cell); browser with the stand-in SharePoint and a fake 5 Jan 2027
clock (the warning, the year choice, Dec 2026 saved into 2026 and into 2027's last year, History).
Cory asked "will they be able to enter objectives and change calculations?": goals = Goals & formulas (growth number,
amount or back to formula; stretch; days) and Enter Production's goal boxes; any OTHER formula only via Download Excel
-> change it -> Upload a changed layout for that year. Offered: a formula editor in Home-Brace for any row.

**Formulas screen: every calculation, in plain words (21/10/2026, hc101).** Cory: "Yes, build the formula screen
remember clear and easy ux so she can and others can manage this". Admin -> Production data -> Formulas (the goals card
is now just "Goals"). `v1/prodfx.js` (PH_FX) names every formula by her own row names and column headings:
[2025 Net Production] × 1.04 = that row, same month; [2025 Average Case Fee · Jan] = one fixed box ($B$29);
SUM([this row · Jan–Dec]); [Carlsbad (FFO) › Row] = another tab; "Row (row 41)" when a name is used twice; [row 22]
when unnamed; {B10:M11} = Excel as-is (the one block range she has). "Same month" only where the formula sits under a
month/Total heading and so does the box (the Dashboard's year tables say "[this row · 2026] - [this row · 2025]");
year headings come from the year's numbers (they're typed, so in data, not the layout). fromNamed turns it back per
column (same month = relative, a column = absolute); accepts × * x ÷ / %, a leading =, short office names, any case;
friendly errors (no such row/tab/column, bare word, unclosed [, a box using itself). VERIFIED on her -7 file
(scratchpad fxround.js, local only): all 1,881 formulas named and back - 0 errors, 0 results differ, stable.
prodstore: formulaModel(year, tab) (rows with formulas, months grouped, "Add a row" picks: a row her formulas use
as one box - the fee - goes in as that box), formulaChange(year, tab, row, cols, text, {preview}) (per box before/
after, one month worked through "91,000 × 1.06 = 96,460", what else moves across the book, the Excel; refuses
circles, #VALUE!/#NAME?/#REF! - #DIV/0! allowed, empty months; boxes holding text; admins only), saves that year's
layout only (+ data only where a typed number is replaced/restored), History 'formulas' entries in plain words with
Undo (formulaUndo: refused if those boxes changed since; hidden once undone); followOn so next year's copies follow.
Black-out boxes getting a formula take the row's normal look. Screen: Year / Tab / Find a row; each row's months
grouped ("Feb–Dec [..] × 1.04", "Jan typed in", "empty") with Change / Give a formula; editor = month buttons, the
formula box (grows), Add a row (type part of a name, pick; Enter works), + - × ÷ ( ), live preview, Save · Feb–Dec 2026.
Tests: test/prodfx.test.js (39); the made-up workbook moved to test/madeup-workbook.js (shared; {yoy} adds the year
table). Browser-checked on the sandbox incl. phone width.

**Plan the year: her yearly routine in one card (21/10/2026, hc102).** Cory: "Is this the most user friendly way?
I'm having a hard time following myself" -> mock-up -> "Yes build the Plan 2027 screen" ... "This all needs to come
together and make sense and be easy for her year after year to continue". Admin -> Production data now reads in order:
copy status, the switch, PLAN THE YEAR, Years kept, Advanced (closed: Goals box by box + Formulas), History.
- Plan the year: year pills (this year, next year - "not started" until it is; default next year from October or once
  started). Step 1 = Start <next> (the old Start card's preview, folded: "Things to look at", "Every row"); Create goes
  straight on to step 2. Step 2 = office pills (✓ once planned, from 'plan' History entries) + three tiles: "Grow over
  <last year> by 4 %" (Medicaid offices: a Medicaid % too), "The stretch is [the goal | last year] + 10 %", case fees
  (average; Medicaid) + a month table in her words (last year, Growth % / Medicaid % / Stretch % rows when "Different for some
  months" is open - auto-open if any month differs; the goal; the Stretch goal; Production days with last year's days in grey and
  "Use <last year>'s production days"). A month box takes a % (blank = the usual %), or a dollar goal ($40,000, or any
  number >= 1000) that sits OVER her formula. Live preview (planSave preview, 250 ms); Save <office>'s plan; Undo; Next.
- prodstore: planModel (rows via goalRowsOf + ruleOf; ly/lyMed/lyDays; fee boxes via cellFor 'afee'/'fee' month 0 =
  column B), planDraft/planLine (usual % = the % most months share (2+), else none -> nothing changes until typed;
  months: own % / amount / a note for other rules "70% of the stretch", "no goal yet"; `was` keeps untouched months
  exactly as she wrote them; (TC goal + Medicaid goal) x m counts as "the goal" - Clovis), planPayload, planSave
  (writes last year x m, goal x m, (lyNet+lyMed) x m; forces total = TC + Medicaid; days/fees as numbers) -> fxApply
  (now exact before/after per box: f and d; a typed number sits over the formula; template re-saved only when a formula
  changed). History 'plan' entries, Undo (formulaUndo takes 'formulas' and 'plan').
- Her -7 file, 2027 (local plan27.js): saving each office unchanged = 0 boxes, except Cruces LCO (fills 8 empty stretch
  months) and Mansfield (Jun-Sep goal was 70% of a stretch that is empty in 2027 -> the plan says so and uses last year
  + %). FOUND AND FIXED on the way: Start next year skipped a "last year" row that had no boxes in her sheet (Cruces FFO
  "Number of Production Days (2025)") - such rows now take this year's figures; stray non-box keys are ignored.
Tests: test/prodplan.test.js (23).
**Set up the year = one click (21/10/2026, hc104).** Cory: "very confusing to create a new year what will she do for
2028 ... She won't understand anything in the what to look at ... she can always go back and change right". Step 1 is
now one sentence + "Set up 2027" (previewNextYear + createNextYear in one go, straight on to step 2); the row-by-row
preview and its notes are behind a small "Technical details" link (for checking). Wording: "set up" (not "start"),
"next year · not set up". Next year she does the same: Set up 2028, plan each office.
**Holds up year after year (21/10/2026, hc105).** Cory: "how does she create other years.. Think scalable!!!", "What
happens when this goes for lets say 10 years will it run out of space", "you'll have 2026 you now have 2027 square
and it will go on and on", "make a straight forward guide for Heather".
- Year pills by the CALENDAR (plYears): this year (and last year while it's still the one offices use), and the next
  year to set up once it is this year or next - never more than 2-3. Old years live under Years kept (newest 3 shown,
  "Show older years"). A year that has begun without being set up opens first, with a warning. Checked with a fake
  clock: Oct 2026 = 2026 | *2027; Feb 2027 = *2027 | 2028 not set up; Jan 2028 (unset) = 2027 last year | 2028 this
  year not set up + warning.
- Space, measured on her -7 file in a busy year (every office planned + 192 Enter Production saves): numbers 10 KB,
  History 80 KB raw / 4 KB stored, links 5 KB, index 2 KB (+~1 KB a year), the year's Excel 81 KB. ~100 KB a year;
  each year is its own records. History now keeps up to 1,000 entries a year, trimmed from the oldest end before it
  could pass 600,000 raw characters (~31,000 stored; SharePoint's record limit is 63,000) - capLog() everywhere.
- `v1/guide-production.html`: the production guide for Heather, no sign-in (no data in it), plain steps in her words:
  every month (Enter Production; December in January = choose last year), once a year (Set up, Plan each office),
  change your mind (Undo, History), the Excel, good to know. Example years fill themselves in (this year/next year).
  Linked from Plan the year ("Read the guide").
**One home for each number (22/10/2026, hc106).** Cory asked if Enter Production's way to change Medicaid (the case
fee) is still needed; recommendation accepted ("Do what you reccommend"). After the switch, Enter Production keeps the
month's own boxes (TC Net Production, Medicaid starts, write-offs, completed production days); the Medicaid case fee,
average case fee and goals show read-only, "Set in Admin -> Production data -> Plan the year" (yearlyHere()/roHelp()).
Before the switch nothing changed: leadership still edits them there and they write into her Excel. Cory set up 2027
on live 22/10/2026 (Heather to plan the offices).

**Future-proofing, groups 1 and 2 (22/10/2026, hc107).** Cory: "This entire Home-Brace needs to be build to hold up in
the future" -> a read-only check of the whole app (24 findings, verified the worst by hand) -> "yes start with 1 and 2".
GROUP 1 (before January):
- Enter Production, still on her Excel after 31 Dec: XL_YEAR=2026 in one place; once the calendar passes it the page
  opens on December, says "This is the 2026 workbook - every month here is 2026", and every save asks first (a
  "January" save would land on January 2026's actuals). Late 2026 numbers still go in.
- Stale typed numbers: an edit now carries _at; a SAVED box is settled() (BASE takes the saved figure, the edit is
  dropped) so it is never re-sent over a later correction; on the live site dropStale() at load keeps only unsaved
  boxes typed in the last 12 hours (the sandbox keeps everything - it is its own store).
- Leadership alerts: the "reached its goal" marker is per YEAR (ph_goalhit_<year>_<office>_<month>); "entered late"
  measures from the end of that year's month (December typed in January = a few days, not -11 months).
- Dashboard legend "Last year (2025)" -> LIVE_YEAR-1.
GROUP 2 (data safety):
- Schedule: a doctor who ever worked a day is never removed - "Has left" marks people[i].left (off the chips and the
  day picker, still on every day, "Left: ... Bring back"); only a doctor with no days at all is removed (renumbering,
  as before). Removing used to delete every day where they were the only doctor, in every year.
- Notifications: logActivity merges into the shared feed with PH_STORE.update (it wrote this browser's stale copy over
  everyone's - the copy was only refreshed on Home).
- Office list: saveLocations merges with the shared list (keeps offices this page never knew - locsSeen - and drops only
  ones it knew and no longer has); a page on the built-in defaults never saves them over the practice's list (alert).
- Browser storage: store.js setLocal makes room when full - photo caches/other people's rows first, then __prev backups,
  never anything unsent - instead of refusing every save; loadPhotos keeps only the signed-in person's own ph_me_ row
  locally (everybody's photo was stored twice).
Checked in the browser: Has left/Bring back with 209 of a doctor's days untouched; Enter Production (stand-in SharePoint)
save -> typed entry cleared, saved figure shown after reload, goal alert keyed by year, notifications in the shared
feed; a stale page's office save kept "Roswell" added elsewhere. NEXT: made-up sandbox people (Cory: "use made-up
people"); then group 3 (load only what a page needs, split the schedule by year, TC Tracker recent months) and group 4
(offices/teams from Admin, not code).

**Made-up sandbox people (22/10/2026, hc108).** Cory: "use made-up people". Every real staff name, work email and
employee id is out of the code and tests: `_staff.js` (70 made-up people, same offices/roles/teams and the practice's
email domains, invented names - e.g. the COO persona is "Priya Tatum"), and it is now the ONE built-in list (Team's
own copy and Admin's ROSTER/DOCTOR_NAMES read it); personas in user.js and tc.html; the schedule's starting doctors
(Dr. Fairbanks, Bramwell, Coleman, Merrick); comments. Tests no longer read the real `_people.json` (they looked
people up by real name - and failed on any other machine): `test/fixtures/people.json` is a made-up roster with the
real one's shape (offices, roles, teams; invented names, emails, employee ids). The mapping real -> made-up was kept
in the scratchpad only. KEPT: "Farnsworth" (the business), Heather/Selene by first name where the product text
means them, start.html's signed welcome, Cory's own consultant entry (BOOTSTRAP_ADMINS). Git HISTORY still has the
old names (a rewrite or a fresh repo would remove them - Cory's call).
FOUND: the LIVE site serves `v1/_people.json` publicly (70 names, 32 work emails, offices, roles, employee ids - the
deploy's strip step removes only about/phone, despite its comment). The roster is in SharePoint (`ph_roster`), so
the file should stop being deployed once History shows a ph_roster record (the follow-up noted above). Asked Cory.
On localhost the real file is present (gitignored), so the local sandbox still shows real names; the public sandbox
(GitHub Pages) has no file and shows the made-up people.
Cory, 22/10/2026, on the live `_people.json` and the old names in git history: "Its fine for now we don't need to
do anythign about the staf." - leave both as they are; don't raise it again unless he does. Also added `.nojekyll`:
GitHub Pages had never served `_staff.js` (Jekyll hides files starting with "_"), so the public sandbox fell back
to page-local copies.

**Group 3, step 1: a page reads only the records it uses (22/10/2026, hc109; LIVE with steps 2-4 in hc110 - deployed
and verified byte for byte, 30 files + vendor/pako.min.js).** Cory: "Group 3 but be very very careful you don't delete or change any current data". store.js listing()
used to fetch EVERY row's contents (schedule, every year's production data and history, everyone's photo) on every
page just to map key -> item id. Now it asks for keys and ids only (`items?$select=id&$expand=fields($select=Title)`,
falling back to `$expand=fields($select=Title)` and then the old full request on a 400/501 or an answer without
fields/keys - `understood()`); readItem() always fetches the row itself by id (readFresh); getAll() fetches each
wanted row by id, 6 at a time, inside that key's queue. THE RULE: a row's contents never come from a listing (an
absent Payload there would read as an empty record - the 15 Sep path); a row the listing names but whose own read
fails is a FAILED read (writes refused). history.html finds its row through PH_STORE.idOf (all pages; it read only the
first 200 rows). Tests: sync.test.js section 13 (keys only, listed-but-unreadable = failed read, refused short form,
odd answer, history past 200 rows); the test stand-ins in guard/roster now answer "one row by id" as SharePoint does
(they answered it with a list, which the old code happened to tolerate). Browser: Team page on the live branch with
the stand-in SharePoint - one keys-only listing, 4 rows by id, photos and admin faces loaded, no errors. Also: real
doctor names that were still in tests (and the History page's pre-filled search) replaced by made-up ones.
**Group 3, steps 2-4 (22/10/2026, hc110).**
- TC Tracker: tcstore getAll reads files 8 at a time; with {partial:true} (tc.html) one unreadable office-month no
  longer blanks the tracker - the rest shows, a red note names the month ("Carlsbad September 2026"), Try again;
  that month is still never written over (update() reads first); if NOTHING reads it is still an error. "Recent
  months first" was NOT done: the numbers count each patient's FIRST exam, which can be in any older month, so a
  partial load would show wrong numbers. Next step if it ever gets slow (years of files): a yearly summary file.
- Older iPhones/iPads (Safari < 16.4, no CompressionStream): pako 2.1.0 vendored at v1/vendor/pako.min.js (+ licence;
  npm tarball checked against the registry's sha512) and fetched ONLY by such a browser (store.js zlib()). Packed
  records read and write through it (byte-compatible both ways - checked in a real browser, accents and emoji);
  prodbook.js unzips Excel with it. If it cannot load: a failed read, as before (never empty).
- Size watch: PH_STORE.sizes() reads every row ONCE (the old full request) and only reads; History has "How full is
  each record" (amber 70%, red 90%; history.html#sizes runs it); Admin checks at most once a day per admin browser
  (localStorage ph_sizewatch) and shows a notice only when a record passes 70%.
- FOUND, NOT CHANGED (needs Cory): the production history log is capped at 600,000 RAW characters (capLog). Packed,
  that is ~77,000-110,000 (simulated with made-up entries in the real shape) - over the 63,000 a record holds, so
  once a year's log grows big its saves would be refused. Lowering the cap would DELETE existing entries, so it was
  left; proposed fix: roll the oldest entries into an archive record (ph_prod_log_<y>_old...) instead of dropping
  them. The size watch flags it at 70% first.
CORRECTION, same day: the production history will NOT fill - the measurement on her real file (comment above
capLog: a busy year = 80 KB raw, 4 KB stored, ~6% of a record; each year its own record) stands; the simulation
above used random numbers, which pack ~3x worse than hers. Nothing changed there.

**Same day, hc112 + guide.** (1) ADMIN COULD BRICK ITSELF: admin.html assumed every built-in team existed (line
`access['Admin'][x.k]=...` and the `set('Executive Team',...)` starting values) - renaming or deleting ANY built-in
team from the grid stopped Admin loading for everyone at the next visit (found when a test team list lacked them).
Now `withAdmin()` keeps the Admin team in every list, the Admin team can't be renamed or deleted (its own little
dialog), and starting values apply only to teams that exist. (2) Size watch said "Getting full: Profile -
<a person>" at 70%: a profile row is just a person's photo, which never grows. user.js `avatar()` steps the JPEG
quality (0.82 -> 0.52) then the size (256 -> 160) until the picture is under 30,000 characters (Admin's photo upload
uses it too); the size watch skips ph_me_/ph_face_. The existing photo was left as it is. (3) The production guide
(v1/guide-production.html, public, no sign-in): "Moving off the Excel" (switch, then Stop updating her Excel to cut
the connection; every step undoable), the Formulas screen (why/when/how), and 12 pictures in v1/guide/ - taken on
the LIVE branch with the stand-in SharePoint and the MADE-UP workbook (scratchpad wb7/scripts/mkdemo.js ->
.demo2026.b64.tmp, fakesp-prod.js -> .fakesp.tmp.js; both deleted after), names "Sample Owner"/"Priya Tatum".
Retake them the same way if a screen changes.

**The schedule: one record per year from 2028 (22/10/2026, hc111).** Cory: "they will need me if it ever gets
full, its not self sustainable" -> "yes but only if it works otherwise screw it". 'ph_sched2' held every year:
~8% of a record per year, full ~2033 (warning ~2031). `v1/schedrec.js` (PH_SCHED): a day from 2028 on is saved in
'ph_sched_<year>' (made on its first save); 2026-2027 stay in 'ph_sched2' and go through the same steps as before
(nothing moved). load() = 'ph_sched2' + every year record (PH_STORE.keys - keys-only listing) as one schedule; a
day only an older page wrote into 'ph_sched2' still shows unless its year record has it. send() lays each changed
cell onto its own year's record (the page's merge, record by record); ok only when every record took its cells -
otherwise the cells stay changed for the next save, as before. adopt() = the page's copy with each saved record's
days replaced. A year that will not read: the page says which, and nothing is written over it (the store refuses);
'ph_sched2' failing is handled exactly as before. schedule.html (load, sendCells, adoptSaved) and tc.html (reads)
use it; the sandbox schedule is unchanged (one local record). History lists year records; the size watch names
them. Tests: test/schedsplit.test.js (28: today unchanged, 2028 to its own record and 2026-2027 untouched, across
years, a stale page, an unreadable year, an older page's 2028 day, the seatbelt per year, 8 years = biggest record
19%). Browser, live branch + stand-in: 350 days kept, a 2027 edit into 'ph_sched2', a 2028 day into a new
'ph_sched_2028', reload shows both, TC Tracker reads both, sandbox unchanged, no console errors.

**Payroll mock-up: Heather's answers (22/10/2026, hc109, sandbox only).** Her email, in short: Team B = the team
reaching its goal (now "Goal"); TC/OM a bonus, not a set amount; DIBS and POG San Angelo only, Phone Lubbock only,
all bonuses; Extra = a special bonus; Sick = ONE Clovis person's grandfathered sick hours (she also gets holiday HOURS
instead of holiday pay); reimbursements stay out of Total; the pay-period bonus is a set amount per person and the
sender can take off a % or a $ amount; holiday $100, on call $50 a weekend, mileage = the IRS rate ($0.76 now);
sheets due Tuesday by 2 pm Central, Monday when that week has a holiday; the TC sends Carlsbad's and "FOLC"'s sheet
(read as Cruces FFO), the clinic lead Lubbock's, office managers the rest. Her asks, all built: "Wk 1"/"Wk 2"
headings (dates in the period header); overtime in its own columns BY WEEK (Regular, OT Wk 1, OT Wk 2 - how the payroll
software takes it), approved per week; wrapped headings; the column headings repeated at the top of every office on
the combined sheet (with that office's own columns: Phone / Sick hrs / DIBS + POG); people listed "Last, First" by last
name; the sender can add a new hire (Heather sets the bonus - "New people" flag), Heather adds / takes off / brings
back people and sets bonuses in Settings (taking off never changes a sent sheet); doctors paid by the day: days worked
Wk 1/Wk 2 per doctor, added and taken off on the sheet or in Settings, shown on the combined sheet and in the CSV.
Goal, TC/OM, Phone, DIBS, POG and Extra are typed by Heather on the combined sheet (an assumption - the office form
has none of them). CSV: her main sheet's order, one heading row per office, UTF-8 BOM. Page width 1480 (a spreadsheet
page). Demo "today" is Tue 20 Oct 09:41 (due day). Old saved clicks (v1) still load. Doctors and people in the
mock-up are made up (her real per-day doctors are added by her in the real build). OPEN: when the holiday IS the
Monday (Labor Day), is the sheet still due that Monday?
Her answers, same day: (1) FOLC is Cruces FFO. (2) "I type in Goal, TC/OM and extra they type in Phone, DIBS, POG" -
so the office's own columns are on the OFFICE sheet now ("<office> bonuses" group: Lubbock Phone $, San Angelo DIBS $ and
POG $; Clovis's grandfathered Sick hrs were already there) and read-only on her combined sheet; Goal, TC/OM and Extra
stay hers. (3) "No, it is only when the Holiday falls later than Monday" - due Monday only when a holiday is Tue-Fri of
that week; a Monday holiday keeps Tuesday 2 pm (checked: #19 Labor Day -> Tue Sep 8; #14 July 3rd -> Mon Jun 29).

**Chat mock-up for Heather and Dr. Jae (22/10/2026, hc113, sandbox only).** Dr. Jae (via Heather) asked for
"communications in Home-Brace" with videos; Cory: they want "the whole thing in Home-Brace" - replying, sending and viewing
videos, alerts - $0 setup, proposed with no surprises. `v1/chat.html` + `v1/chat-demo/` (made-up people, videos, photo;
nothing is sent). The plan it shows: Microsoft Teams (their Microsoft 365) as the engine underneath, everything done inside
Home-Brace, phone alerts sent by Home-Brace itself (web push; iPhone = add to home screen, iOS 16.4+), live calls open
Teams (free). Not part of it: ACS calling (pay per minute), Azure Web PubSub (~$49/mo, only for instant updates).
ENTRY = a chat button beside the bell, NOT a tab (Cory: "a tab or a button next to profile ... the most user friendly
way"): NAV `chat` has `tab:false` (top nav, sidebar and phone bar skip it) and `show: env()!=='live'` (button and page
off on live - permissions test). Unread count: chat.html writes sessionStorage `ph_chat_unread` ({chat id: n}), user.js
`chatBadge()` reads it (3 when unset = the demo's 2+1), so a new tab starts the demo again. On a phone the "V1 preview"
pill hides when the chat button is in the header (it overflowed by 44px at 390). chat.html `fit()` ends the chat above
the phone tab bar and the Tour & Feedback button (they covered Send); a phone gives an open conversation the whole
screen. Then Cory: "take off tour and feedback and make the chat go to the bottom of what you see ... I don't think we
need a title and subtitle, and can't the turn on alerts be on the chat itself?" - so the chat page has NO page title, NO
tour.js (no Tour & Feedback button there), the alerts strip sits in the chat list under "Chats", and fit() runs the chat
to 16px above the bottom of the screen (a phone: 10px above the tab bar; body padding off there). Upright videos are
capped at min(320px, 45vh) tall (`.media.tall`) so one doesn't fill the conversation. Alerts (Cory: "This isn't very clear.. Plus they should
have the ability to close that out and its not always there"): the dialog shows only THIS device's steps (DEVICE from the
user agent; iPadOS counts as iPhone), in plain words, with a picture of the browser's / phone's own question and Allow
ringed; other devices are links under it. iPhone (not installed) = add to home screen first, button "Got it". The strip
("Get message alerts") shows only while alerts are off and has an x (localStorage `ph_chat_alerts_hide`); the bell beside
New chat turns alerts on/off any time (green dot when on). On a computer the sample alert comes in top right.
REAL BUILD: chat avatars = `PH.photoFor(mail)` (the Home-Brace profile photo - their own upload or one an admin set),
initials when there is none (Cory, 22/10: "Will it show users photos in the chat? ... for production it would").
**PHONE ALERTS, step 1: the pipeline (22/10/2026, sandbox + a test slot; LIVE UNTOUCHED).** Cory: "yes for phone
alerts we need that", "go", and asked "are you just doing this in sandbox and not production?" - yes. Web Push, $0:
- `api-push/` = the ALERT SENDER (Azure Functions, node 22, no dependencies): POST /api/push with
  {sub, title, body, url, tag, delay} as text/plain JSON (no CORS preflight) -> encrypts for that ONE device (RFC 8291,
  `webpush.js`, checked byte for byte against the RFC's example in test/push.test.js) and signs with its own alert key
  (VAPID, RFC 8292). Holds NO Microsoft keys and reads NO practice data. Refuses other origins (ORIGINS: the sandbox and
  localhost:8790 only - the live site joins when alerts go live), non-push-service endpoints, links off the site; cuts
  text to size; delay <= 10 s (so a phone can be put away before the test arrives).
- It runs in a TEST SLOT: the Static Web App's separate "alerts" environment,
  https://kind-hill-00da87410-alerts.centralus.3.azurestaticapps.net (placeholder page + /api/push, nothing else).
  `./deploy/deploy-alerts-test.sh <token>` (runs test/push.test.js first). New deployments take ~2 minutes to answer.
- The alert key: `deploy/.vapid.json` on this Mac ONLY (gitignored, never in the repo); the deploy copies it into the
  function folder as vapid.json and chmods it 644 (the function runs as another user - 600 made it unreadable).
  Its public half is in v1/alerts.js. Lose the file = make a new pair, and every device turns alerts on again.
- Client: `v1/sw.js` (service worker: shows the alert, a tap opens its page; no caching), `v1/alerts.js` (PH_ALERTS:
  state install|unsupported|blocked|off|on, enable() from a tap, disable, send, refresh). In the sandbox this device's
  alert address stays on this device; on the live site it will be kept with the person's profile in SharePoint.
- `v1/alerts-test.html` + `alerts-test.webmanifest` ("HB Alerts"): no sign-in, no data, proves it on a real phone
  (iPhone: add to home screen first - Apple's rule). deploy-production.sh EXCLUDES alerts-test.* from the live site.
- Verified: a real Chrome subscribed through Google's push service and received the alert ("Arrived ✓").
- Known for later: the live site's sign-in uses a POPUP (gate.js loginPopup); inside an iPhone home-screen app a popup
  may not work - test before alerts go live; a redirect sign-in would need a new redirect URI in Entra (Adam).
- Cory's iPhone got the HB Alerts test alert (22/10). He asked twice whether staff save "Home-Brace plus the alert
  urls": NO - ONE icon, Home-Brace; alerts are built in; HB Alerts was only the test.
**PHONE ALERTS, step 2 (22/10, sandbox, hc114): in Home-Brace itself.**
- user.js adds `<link rel="manifest" href="manifest.webmanifest">` on sandbox pages (name Home-Brace, opens home.html,
  standalone). Live: not yet.
- SIGN-IN IN THE HOME-SCREEN APP: gate.js uses the popup everywhere EXCEPT a home-screen app on the sandbox
  (USE_REDIRECT = STANDALONE && !LIVE): there the page goes to Microsoft (loginRedirect / acquireTokenRedirect,
  redirect_uri still auth.html - no Entra change), auth.html's ONE script hands the answer back to the page that
  started (sessionStorage ph_signin_redirect; only with no window.opener, same origin only), and gate.js calls
  handleRedirectPromise() - skipping its "clear interaction.status" on that load, or MSAL would ignore the answer.
  test/signin.test.js (10). Browser-checked: a normal tab still gets the popup; a stand-in home-screen app goes to
  Microsoft as a full page; the return is handled (a fake answer is refused cleanly); a popup landing on auth.html is
  left alone. PROVEN on Cory's real iPhone 03/11 (hc117): signed in inside the home-screen app, Turn on, alert arrived.
- Chat: alerts.js on the page; REAL = PH_ALERTS present; the bell/strip's "Turn on alerts" calls enable() (from the
  tap) and sends a real test (5 s); "Send me a test alert"; "Turn alerts off" unsubscribes; blocked / can't get alerts
  have their own words. Payroll: "See the phone reminder" and Heather's "Send a reminder" send a REAL alert to this
  device when alerts are on (else the pretend banner + "Chat -> the bell -> Turn on alerts").
- Verified in a real Chrome (localhost): Chat's turn-on delivered "Gabriela Garrison · Carlsbad office"; Payroll's
  phone reminder delivered "Payroll sheet due today by 2 pm".
- Then (Cory decides) live: subscriptions in SharePoint (per person, every device), ORIGINS + the live site, the
  manifest and the home-screen sign-in on live, reminders sent by the first visit after the time (no server clock).

**PHONE ALERTS, step 3 (03/11, hc117, sandbox + the test slot; LIVE OFF): every device, signed-in only, payroll on phones.**
Cory "start chat" (Heather's #2). Chat itself waits on IT: Cory asked Keanu (Snider IT) on 03/11 to add + admin-consent
delegated **Chat.ReadWrite** on the app registration and to confirm staff have Teams licences. Meanwhile, alerts:
- `alerts.js`: each device is kept with the PERSON - `ph_alertdev_<email>` = {v:1, d:[{s:subscription, k:'iPhone', at}]},
  newest first, max 6 (enable adds, disable/refresh/"gone" drop). `sendTo(emails, msg)` = one alert per device of each
  person. Live: `ALERTS_LIVE=false` -> `ON` false, sends nothing, and the live SENDER is the site's own `/api/push` (not
  deployed there yet); sandbox: the test slot, devices in this browser (View As someone + Turn on = on for them here).
- The sender (api-push) now REFUSES anything without a valid Microsoft ID token (`api-push/idtoken.js`: RS256 against
  the tenant's published keys, aud = client ID, tid/iss = the tenant, exp with 5 min skew, re-fetches keys at most every
  5 min for an unknown kid). `gate.js` PH_AUTH.idToken() (renewed under 5 min left, forceRefresh). ORIGINS now include
  the live host. alerts-test.html (no sign-in) can no longer send - it was only the first iPhone test.
- Bell: last row "Get reminders on this <iPhone/Mac/...> - Turn on" / "Alerts are on - Turn off" / iPhone in Safari:
  add to Home Screen first / blocked; a test alert on turning on. alerts.js is injected on demand (`PH.alertsReady`).
- PAYROLL ON PHONES: `PH.payAlertPlan(now)` - Central time (`centralNow`, Intl America/Chicago): the workday before at
  9:00, the due day at 9:00 and 13:00, to the senders of offices not sent yet; nothing from 14:00 or once entered.
  `payAlertsTick()` after sign-in and when a tab comes back (10 min apart): no server clock, so the first visit after a
  time sends it, claimed first in ph_pay_status.p[period].al[slot] = {at, by} via PH_STORE.update (two visits = one send).
- store.js HOUSEKEEPING += `ph_paygrants` (a real Payroll fix: taking back access shrinks it - the wipe guard would have
  refused it) and `ph_alertdev_`. test/alerts.test.js (22), payremind +15, push +9.
- Staff guide `start.html`: "Get reminders on your phone" section, hidden on the live host until its own ALERTS_LIVE.
- **ALERTS LIVE 04/11/2026 (hc125, Cory: "Phone alerts can be on by the way").** ALERTS_LIVE=true (alerts.js + start.html),
  the manifest on live pages, the home-screen redirect sign-in on live (USE_REDIRECT = STANDALONE), and
  deploy-production.sh now ALWAYS ships api-push/ as the site's API (+ deploy/.vapid.json; refuses without it;
  --with-api refused - api/ would need merging into api-push first). .webmanifest served as application/manifest+json.
  Still to do: Cory's iPhone retest on the LIVE host (add the live site to the home screen, sign in, bell -> Turn on).
- **(DONE 04/11, kept for the record) TO PUT ALERTS LIVE (Cory decides):** flip ALERTS_LIVE in v1/alerts.js AND start.html; deploy api-push with the
  production site (deploy-production.sh must copy api-push + deploy/.vapid.json like deploy-alerts-test.sh, as the API);
  the manifest on live pages (user.js `!isLive()` check) and the home-screen redirect sign-in on live (gate.js
  USE_REDIRECT `&& !LIVE`); after the live deploy, one iPhone retest on the live host (sandbox passed 03/11: home-screen
  sign-in + Turn on + alert arrived through the sign-in-checking sender; a payroll alert not yet seen on a phone).

**REAL CHAT (12/11/2026, hc146) - SANDBOX ONLY, LIVE OFF.** Cory: "Yes start. But very important that nobody sees it
until I've confirmed it works. For them what we did in sandbox is very important, but also the ability to send videos."
- `v1/chatgraph.js` (PH_CHATG) = Microsoft Teams through Graph, DELEGATED Chat.ReadWrite. `chat.html` = the same mock-up
  page; REALCHAT swaps the data underneath (list, messages, send, photos, videos, alerts, new chat, call -> Teams).
- THE LOCKS (all in test/chat.test.js): (1) live: `CHAT_LIVE=false` -> mode() 'off' (and NAV chat show stays
  `env()!=='live'`, so the page is locked there anyway). (2) sandbox: everyone gets the mock-up; REAL only for an Admin
  who pressed "Test the real chat" in the ribbon (localStorage `ph_chat_real`, this device) AND only once Graph /me has
  answered (`signedIn()` = profileOf().id) - before that the sandbox runs on a stand-in person who IS an Admin; the
  browser check caught a TC getting the real chat for a moment, fixed. (3) TEST (= !CHAT_LIVE): read any of your own
  Teams chats, but SEND only where every other member is a tester (`ph_chat_testers`, this device; no email = not a
  tester). Checked inside sendText/sendPhoto/sendVideo before any fetch, and the page shows no message box (a 🔒 note)
  in other chats; new chats = testers only; phone alerts = testers only.
- Sign-in unchanged: gate.js SCOPES never has Chat.ReadWrite. New `PH_AUTH.tokenFor(extra)` (silent, never puts the
  sign-in screen up - the page says what Microsoft said) and `askFor(extra)` (from a click: popup, or redirect on
  phones/home-screen; goSignIn now takes scopes). Not consented yet -> "Chat isn't approved by IT yet" + Try again.
- VIDEOS the Teams way: upload to the sender's OneDrive "Microsoft Teams Chat Files" (<=4 MB one PUT; bigger = upload
  session, 10 MiB pieces, NO auth header on the upload URL; 250 MB cap; conflictBehavior rename) -> /invite the other
  members (read, requireSignIn, no email) -> message with a `reference` attachment (id = GUID from the eTag, contentUrl
  = webUrl). Works with Sites.ReadWrite.All (no Files.* needed). Playing one: /shares/u!<b64url>/driveItem
  ?$expand=thumbnails -> @microsoft.graph.downloadUrl as the <video> src (cached 40 min). Recorded videos keep their
  blob (name "Home-Brace video <date>.mp4|webm").
- PHOTOS: resized to 1600 px JPEG (drops location data) and sent inside the message (hostedContents temporaryId 1).
  Pictures in others' messages (hostedContents URLs) are fetched with the token -> blob URL.
- READING: Teams HTML -> plain text (`parts()`: br/p -> new lines, <emoji alt>, <at> -> @Name, entities, scripts/styles
  dropped, only graph.microsoft.com hostedContents images kept) and always escaped; files only if https. Meeting and
  hidden chats left out. Unread = last preview from someone else after viewpoint.lastMessageReadDateTime; exact counts
  for up to 8 unread chats; markChatReadForUser on open / new incoming. Polls: open chat 5 s, list 20 s, only while
  the page is visible; new messages are APPENDED (a playing video isn't interrupted); skipped while one of mine sends.
  Header badge = the page's sessionStorage ph_chat_unread (other pages don't poll Graph yet).
- Phone alerts: after a send, PH_ALERTS.sendTo(the others, testers only) with url chat.html#chat=<id> (opens that
  chat). On the SANDBOX the device list is this browser's, so cross-device alerts need the live test (below).
  Messages typed in Teams itself don't send Home-Brace alerts (the Teams app alerts for those).
- Browser-checked (scratchpad fakechat.js = fakesign + a pretend Teams; chatreal.js / chatsend.js): list, names, 1:1 vs
  group, unread, locks (group with a non-tester, non-tester 1:1), escaping (a <script> in a Teams message stays text,
  "<b>" typed stays text), received video plays (8 s), picture loads, video send (PUT -> invite -> reference message),
  photo send (800x600 hostedContents), not-approved message, non-Admin = mock-up with no button and 0 Graph calls,
  ?env=live = locked, mode off, 0 chat calls. Phone 390: no sideways scroll.
- NOT DONE / NEXT: (a) Adam must Grant admin consent (12/11: added but not granted). (b) Cory's test on the sandbox:
  ribbon -> Test the real chat -> Testers -> add someone who knows -> New chat -> text, photo, record a video, and a
  video from Teams back. (c) Offices & Teams group shortcuts (the mock-up's) - build for go-live from the roster
  emails. (d) Going live: CHAT_LIVE=true (or a testers-only live pilot first, for cross-device phone alerts), and the
  NAV chat show rule. (e) Teams licences: Adam says staff "should have it".

**Portfolio demo got Team Chat too (22/10/2026).** The REPO ROOT pages (index.html, calendars.html ... + assets/app.js,
data.js, styles.css; ribbon "INTERACTIVE PORTFOLIO DEMO · Fictional data") are Cory's GitHub portfolio demo - NOT
Home-Brace v1, never deployed as pages (production ships deploy/index.html + v1/ + assets/ + start.html; the demo's
scripts in assets/ are unused there). Its world is fictional and anonymized (data.js: Cedar Grove, Lakeview...,
Jordan Avery) - never put the practice's real offices or people in it. Cory: "add the chat to the interactive portfolio
demo ... thats powerful": root `chat.html` (a port of v1/chat.html in that world, ME = Jordan Avery), media in
`demo-chat/` (root, so the production deploy never ships it; trays.jpg redrawn for Lakeview - v1's says Hobbs), a header
chat button with an unread count on every demo page (app.js chatBadge, sessionStorage `hb_chat_unread`; MODULES
`nav:false` keeps it out of the nav), a home tile, demo card 05 and guide step 05, and a search entry. Demo cache stamp hb10.
**Payroll: an "i" beside each pay column on Heather's combined sheet (22/10, hc113).** Cory: "for heathers columns there
should be a i they can hover over to know what it means". PP bonus, Goal, TC/OM, Holiday, On call, the office's own
columns (Phone, DIBS, POG, Sick hrs), Extra, Total, Reimburse: `info(label, text)` in combHead, worded from her rules and
calc() (no new facts - DIBS/POG are only "San Angelo's ... bonus"); shown on hover, keyboard focus or a tap (one fixed
`.tipbox`, so the table's scroll box can't clip it). Then "yes add the i to the office sheet too": every office-sheet
heading's old hover title is now the same "i" (same words), plus Bonus (Full / Partial / None, from issues()). No `<th
title=` is left in payroll.html. info() keeps the "i" with the label's last word (or after a &shy;) so headings still wrap.
**Payroll reminders (22/10, sandbox mock-up).** Heather: "How will they get reminders to send payroll? Is it through
Home-Brace?" Shown in the mock-up: from the WORKDAY BEFORE the due day (workdayBefore(): a Monday due date -> Friday), the
sender's sheet has a reminder strip (amber; red once late) with "See the phone reminder" (a sample alert, notifyPay); her
board says reminders go out on their own (workday before, the morning it's due, 1 pm if not sent) and "Send a reminder"
sends one now. REAL BUILD: the strip + the bell are plain Home-Brace (no server). Phone reminders ride on the chat's
alerts (web push via the small function, VAPID keys only - never Microsoft app permissions). A timed push needs a trigger:
SWA functions are HTTP only, and the function can't read SharePoint (no app permissions), so either the first Home-Brace
visit of the morning sends the day's reminders with that person's own access (a "sent today" flag in SharePoint), or a
free scheduled trigger; decide when alerts are built. Also 22/10: the chat's made-up reply comes back in 0.5 s (sandbox
and portfolio; Cory: "make the sandbox one instant too"). Also fixed: bellBadge() put its count on the first `.ph-bell` (the search button) - it only looked right because
both sit in `.ph-bw`; it now targets the bell (`.ph-nb`), same look.

**TCs see every office in "By office" (19/10, hc85).** Selene: "we do want the Treatment Coordinators to be able to see
one another's results. Please make sure they can all view the 'By Office' box so they can see conversion rates across
locations." viewNumbers(): for a TC (`iAmTC() && !canManage()`) the box lists `allOffices()` from EVERY (rates and
counts only, no tcFilter), own office shaded "(yours)", only own-office rows clickable (and only if they have 2+);
load() now reads every office's slots (no patient data) so Slots/Capacity show for all. Leaders: unchanged (offices in
view, all rows open). Office managers: same as TCs since hc86 (Cory: "Same").

**TC TRACKER IS LIVE FOR STAFF (19/10/2026, hc86).** Cory: "yes on production". `TC_LIVE=true` in user.js: on the live
site the tab, page and Home tile follow Teams & Access (TC Tracker column) like every other tab; admins always see it;
no TC level = no tab and the page stays shut (permissions tests 60). Admin's TC folder sync now runs for every admin
with Admin open. `tcPreview` is now moot (left in, harmless). "By office" with every office: everyone below
"Everything" (`!canManage()` - TCs, office managers). I could not check the folder lock myself (no access to the
practice's SharePoint from here): Admin -> Teams & Access shows a yellow "not locked yet" box if it isn't - the first
thing to look at if anything about TC access seems wrong.

**Document search finds Word/Excel files; faster (14/10, hc79).** Jessica: searching "hygiene", the oral hygiene form
(`Oral Hygiene Form[Editable].docx`) never came up, and search was slow. SharePoint gives Word/Excel/PowerPoint files an
Office Online webUrl (`/_layouts/15/Doc.aspx?sourcedoc=...`, no folders), and searchDocs placed results by webUrl, so
EVERY Office file (14 of the 36 uploaded) was dropped as "not in a section". Now `placeOf()`: webUrl if it has the path,
else the result's parentReference.id -> the folder's webUrl (folders always carry their path); one lookup per folder per
page (`FOLDER_AT`, shared with the "only certain people" folder lookups), item->parent asked once (`PARENT_OF`). Search
asks for parentReference; if SharePoint ever refuses that $select (400) it retries the old way. Speed: docContext() now
starts when the search box OPENS, not after typing. docsearch tests 23 (Office-address fixtures). TC Tracker column is
also hidden from Admin's grid on the live site until TC_LIVE.

**Sandbox is NOT connected to the workbook (13/10, hc78).** Cory: the sandbox (GitHub) must not show the real numbers
or be connected to the excel. It was: signed in, the sandbox dashboard read Heather's file and the sandbox's Enter
Production could WRITE to it. Now `workbook.js` refuses every read/write on the sandbox (`PH_WB.sandbox()`: PH.env(),
or the same host rule in connect.html, which loads no user.js; Node/API never sandbox) and both pages use
`PH_WB.demo()` - seeded made-up numbers in exactly load()'s shape. Production.html's BASE monthly series are all 0 now
(they were each office's real figures scaled - corr 1.00); fee/afee kept (live keeps BASE's when the workbook's is 0).
Live path verified unchanged with a stand-in Graph (`?env=live`): dashboard reads 8 tabs, Enter Production writes.
`test/sandboxwb.test.js` 27. Still exposed: old real figures in git HISTORY (v1/snapshot.json at ede7215, older
production.html) - only making the repo private hides them (GitHub Pro keeps Pages). A future custom domain must be
added to env() in user.js AND connect.html's SANDBOX line.

**TC Tracker - SANDBOX ONLY (12/10, hc76).** Heather (cc Selene, Marketing Director, Leadership Team - "more
her baby") asked to replace the TC Consult Tracker Excel Selene emails out monthly
(`FFO_TC_Consult_Tracker_Excel_Compatible.xlsx`, an empty template: Consult Log 28 cols, Follow-Up Queue, Daily
Capacity, Dashboard, Monthly Totals). Cory: sandbox first. New tab `v1/tc.html` + logic `v1/tc.js` (node-tested,
`test/tc.test.js` 109): Today (log a consult, one-tap outcome, only the questions that fit), Call list (the sheet's
"Action needed" formula; buttons fill status/last contact/follow-up complete), Consults (log, edit, move, soft
delete), Numbers (Dashboard + Monthly Totals formulas cell for cell, plus By office), Slots (usual number per office
with history + Schedule closed days + per-day overrides; since hc358 only days with a doctor on the Schedule get slots -
Yellow Dot and closed days get none). Cory's answers: **all the sheet's patient fields** (name,
DOB, phone, chart #); **TCs + office managers see their own office, Selene/Heather/leadership all** - new access
column `tc` (none/view/edit/manage; DEPT_CAN + demo personas + admin grid). Deliberate differences from the sheet are
in `TC.WHAT_CHANGED` (shown on Numbers) - Selene to confirm. Storage: `ph_tclog_<office>_<YYYY-MM>` (one record per
office-month), `ph_tcslots_<office>`, `ph_tclists`; nothing removed (deleted/moved markers). **Production is OFF:**
`TC_LIVE=false` in user.js (`tcOn()`) hides tab, page and Home tile on the live site whatever the grid says.
**Before going live (DONE differently in hc81 - a locked folder, see above):** the patient details are PHI - they must NOT go in HomeBraceData (every member can read it).
Create a separate list (e.g. HomeBraceConsults, same two columns) with broken inheritance for TCs/OMs/leadership only,
route `ph_tclog_`/`ph_tcslots_`/`ph_tclists` keys there in store.js, and make a failed `getAll` show as an error, not
an empty tracker. Sandbox demo: made-up patients seeded once per browser (`ph_tc_demo`), "Reset sample data" button.
On the sandbox the tab shows to everyone and the page has its own **"Try it as"** (TC Hobbs / OM Carlsbad view-only /
Selene all offices): everyone there is signed in as themselves, so the hub's "Viewing as" personas never apply.

**Documents tab column + lock check fixed (07/10, hc73).** Teams & Access has a **Documents** app-tool column
(None / Can open) = whether the team gets the Documents TAB. It was never a column, so teams with saved rows had it
off with no switch - nobody, Heather included, could open Documents. It ONLY shows/hides the tab; the section columns
alone decide what people see/do inside AND who gets SharePoint edit rights (Cory: "the sections should be controlled
and when we are ready we turn on that tab"). `isLocked` now checks the Members GROUP by its own name: every user's
sign-in name reads "i:0#.f|membership|...", so a JSON-wide /members/ match took Heather's own Edit for the group's
and said "not locked" after Cory locked it. docs 97.

**SharePoint editing follows Teams & Access (07/10, hc72).** One-time manual LOCK (an owner): Home-Brace Documents ->
Manage access -> Advanced -> Stop Inheriting -> Home-Brace Members = Read (+ Heather Edit). After that Admin makes
SharePoint match the grid on its own (runs in an admin's browser: on Admin open, grid cell change, person/team/
section changes): level Add files+ on a section -> Edit on that section's folder (their offices'/brands' folders for
per-office/brand sections); Admin level Manage -> Edit on Home-Brace Documents itself (to make sections); lowered ->
taken back. `PH_DOCS.isLocked/grantEdit/revokeEdit`: invite (roles write, sendInvitation false, requireSignIn) for ONE
person; revoke deletes only that person's direct write grant - never group, inherited or link permissions; only
inside Home-Brace Documents. What was given is in `ph_docgrants` (housekeeping in store.js - it shrinks by design);
only those are ever taken back. Before the lock it does nothing and Admin shows the steps. `PH.levelForTeams`/
`teamsSeeAll` mirror canForTeams/docLevel for any person. docs tests 96; browser rig 9/9.

**Search finds documents - only what you could open (07/10, hc71).** The header search (live) adds a Documents
group after Pages/People: SharePoint's own drive search under Home-Brace Documents (names AND contents) + linked
files by name. `searchDocs()` shows an item only if the person could open it on the Documents page: section level
(`docSecLevel` - grid, else overall Documents for built-ins, else the section's own audience), their own office/brand
folder of a per-office/brand section, and "Only certain people" on the item OR any folder above it (folders with an
audience are resolved once per page); managers see all; anything not inside a section is never shown. Section maps by
the first path segment of webUrl (search results carry no parentReference.path). test/docsearch.test.js: 16 checks.

**Documents: Move (07/10, hc70).** Managers get **Move** on files and folders: a "Where to?" list of every section
(each office/brand root) they can add to, plus the folders one level inside; "Here now" and (for a folder) itself and
its insides are greyed. `PH_DOCS.move()` = PATCH parentReference on the same item (same drive): history, link and
ph_docmeta audience follow. Fenced both ends (inside Home-Brace Documents; destination must be a section folder or
deeper, never the bare top folder); a taken name is refused in words (409) - nothing renamed/replaced. docs: 88.

**Documents: Access per item (07/10, hc69).** Cory: "can I go to each file and choose who gets access?" Managers get
**Access** on every file, folder and link: the same two choices as adding (Everyone who can open X / Only certain
people), pre-filled with what is set; Everyone takes the item's entry off ph_docmeta (`PH_DOCS.clearAudience`, only
that id). File rows wrap their buttons under the name when space runs out (phones). docs tests: 78.

**Documents: the five starting sections (07/10, hc68).** The six shipped sections were the mock-up's. Admin ->
Document Sections shows a one-click **Set up these sections** box (live, full admins, only while demo sections
remain and `policies` doesn't exist): creates Policies & Handbook / Patient Forms / Employee Forms / Medicaid /
Vendors (keys policies, patientforms, employeeforms, medicaid, vendors - Vendors reuses its old folder) with
folders; access cells everyone=view, Admin=manage merged onto the shared grid; removes demo sections (hr,
officedocs, forms, filing, eom) unless their folder holds files (kept), and sends their EMPTY folders to the recycle
bin. Sections people made themselves are untouched. **Danger found and fixed before shipping: a team's saved
access row is ALL it gets (`accessForTeam(d) || DEPT_CAN[d]` - no per-cell fallback), so never write a row holding
only a few cells - a missing row is seeded from `PH.DEPT_CAN` (Staff's for an unknown team), not from Admin's
grid, which shows None for teams the shared copy lacks.** Browser rig: 17 checks incl. nobody loses a tool.

**Documents: Replace (07/10, hc67).** Heather keeps master copies in Home-Brace and updates them. Managers get
**Replace** beside Remove on every file (never folders or links): pick or drop the new version, same type only
(.pdf for a .pdf), and `PH_DOCS.replace()` writes new CONTENT to the same item (PUT items/{id}/content, or an upload
session on the item for big files) - same name, place and link; SharePoint keeps the old version in version
history. Fenced like remove() (inside Home-Brace Documents only). Sends no conflictBehavior and never "replace";
uploads still never overwrite. Notifies "Updated in <section>: <file>" to the file's own audience. docs tests: 76.

**Enter Production: office first (06/10, hc66).** Heather: "they have to choose location first before they enter
production numbers" - after a reload the page fell back to the first office on the list, and numbers went to the
wrong office. Anyone with more than one office now gets "Which office are you entering numbers for?" (a button per
office) and no boxes or Save until they pick; nothing is remembered between visits. One office: chosen for them.
Save reads "Save <office> to workbook". `applyIdentity` no longer wipes the pick when identity lands in stages.

**Guests: SharePoint refuses them until they open the site once (06/10, hc65).** Noemi's box (hc64) said
`Graph 401: There has been an error authenticating the request` - Microsoft's known guest quirk: SharePoint does not
fully know a B2B guest until they have opened the site in a browser once; until then every Graph call for them is
401. Fix for her: open https://omegaorthodontics.sharepoint.com/sites/Home-Brace once. The hub now does this itself:
`store.js` fires `ph-access-refused` once on a 401/403 read; user.js shows a box with **Open SharePoint** (the site)
and **Try again** (reload) for 401, and "send a screenshot to your admin" for 403. Guard tests: 61. If a guest still
gets 401 after opening the site, ask Adam about `Set-SPOTenant -EnableAzureADB2BIntegration $true`.
**STILL OPEN (Cory 11/11/2026): "Noemi still can't sign in".** Never saw her screen. sunflowerorthomansfield.com is its
OWN tenant (18896404-...), so cross-tenant access settings and MFA (she may be asked to set up Authenticator again
for this tenant unless inbound MFA trust is on) are candidates, as are the 401 above and the phone popup (hc144).
Asked Cory for a screenshot of what she sees after the hc144 update.
Checked with Cory 11/11: her B2B invitation = Accepted; she is in Home-Brace Site members (with the other guests);
site External file sharing = New and existing guests (so the org level allows guests too); Jenny and Melissa
(lascrucessmiles.com guests) get in fine. So it is specific to Noemi or Sunflower's tenant: wrong address typed, or
Sunflower's outbound cross-tenant / Conditional Access (their IT). Waiting on her screenshot. Cory's own Entra
account has 1 role (SharePoint Administrator, can't consent / read sign-in logs).

**A refused save now says WHY (06/10, hc64).** Noemi (guest, sunflowerorthomansfield.com - in the Home-Brace group)
had every save refused with "could not read the saved copy"; nobody could tell why and she can't run diagnostics.
`store.js` keeps what Microsoft said when a read fails (`readError`) and the `ph-save-blocked` event carries it
(`said`, `denied`); the box shows "Microsoft said: ..." in small text, and a 401/403 reads "Your account can't open
the hub's SharePoint yet ... send a screenshot to your admin" instead of "reload". Sign-in authority is the practice
tenant only, so a signed-in guest IS their guest account. Guard tests: 57.

**Heather's two notes, 30/09 (hc63).** (1) **Calendar days no longer notify anyone** - "a ton of notifications
when I am entering calendars for the first time". `saveDay` sends nothing (`tellAboutDay` is gone); `canSeeActivity`
hides the ones already in the feed (kind `schedule` + the calendar icon) - hidden, never deleted. A new office, new
hours, a doctor added to / taken off the list still notify. (2) **The Team page and the header search show what Admin >
People changed** (role, offices, email, teams) via `PH.rosterView()`; Serenity's role edit never showed because both
read the bare file. `rosterRows()` stays BARE on purpose - Admin keys each person's settings off it and sign-in matches
against it; use `rosterView()` only for showing people.

**Documents are real (2026-09-30, hc62).** Live Documents reads and writes the Home-Brace site's own library,
folder **`Home-Brace Documents`**, one folder per section (per office / per brand inside for byLocation /
byBrand) - all through **`v1/docs.js`** (`PH_DOCS`), as the signed-in person. Heather is master in the hub:
Admin -> Document Sections **creates the folder** (and office/brand folders); a section keeps its `folder`
forever, so **renaming never moves files**; deleting a section asks, counts what is inside, and sends the
folder to the **SharePoint recycle bin (93 days)**. Documents: drag files/folders onto an open section or
`+ Add files` (one question: "Everyone who can open X" / "Only certain people" -> `ph_docmeta`, the
sentence sits beside the button), `+ New folder` (edit+); **every folder is its own drop target** with `+ Add files here` (a file dropped on
"New Hire" goes INTO New Hire - run3 rig); `Link a file` for files kept elsewhere (Heather's
workbook) -> `ph_doclinks`, warns when not shared with Home-Brace Members; managers get `Remove`.
**Rules docs.js never breaks** (test/docs.test.js, 68 checks): uploads use conflictBehavior=rename (never
replace); nothing is renamed or moved; the ONE `DELETE` is fenced to items inside Home-Brace Documents and
lands in the recycle bin; a linked file is only un-linked (hidden flag), never removed. Document updates
notify by SECTION (`docLevel` in canSeeActivity). Sandbox keeps the old demo. "Only certain people" is
hub-level: anyone in the group can still open the library in SharePoint, so truly private files (payroll)
need a locked folder made in SharePoint - not built yet.

**Feedback (2026-09-29, hc59):** the round button bottom-right is now "Tour & Feedback" (tour.js
menu). *Send Feedback* (user.js `openFeedback`, classes `phfb-*`) writes ONE row to the SharePoint list
**`HomeBraceFeedback`** (Title = email subject, `Details` = multi-line body) via
`PH_STORE.addFeedback`; a **Power Automate flow Cory owns** ("When an item is created" -> Outlook
"Send an email (V2)" to corylawing@gmail.com) emails it, usually within a few minutes. No Mail.Send:
Cory chose this over IT-approved instant mail, and guests could not have sent mail anyway. Missing
list -> the form says "not switched on yet" and keeps the text. Rows carry who (the REAL person, plus
"viewing as"), page, what was picked (`data-fb-view` + pressed chips/selects), device, version, recent
errors - never page content; the form asks for no patient details. Tests: `test/feedback.test.js`.
**Set up and proven 29/09/2026:** list made by Cory; flow "Home-Brace feedback" (owner Corey Lawing,
SharePoint + Outlook connections signed in as Consult@farnsworthorthodontics.com). Heather's test
reached Cory's Gmail. If that account's password changes, re-sign the flow's connections.
The form never names Cory (his rule, 29/09): "Tell us", "It comes straight to us", "We've got it".

**Staff sign-in guide + launch video (2026-09-28):** the link to hand out is
`https://kind-hill-00da87410.3.azurestaticapps.net/start.html` (ungated). It now carries Heather's
"why we built it" and the 2:32 launch video, served from `media/` on their site. `media/` is
**gitignored** (the video shows staff names; this repo is public) and exists only on Cory's Mac;
the deploy script copies it, and start.html hides the player when the file is missing (sandbox).
`deploy/staticwebapp.config.json` only sets `.mp4` -> `video/mp4` (SWA served octet-stream, which
iPhones may refuse). A claude.ai copy of the guide also exists (artifact KrFc2mkqjGE8e6vdHTdshp).
The master video + everything to re-render it: `~/Movies/Home-Brace/` (`source/README.txt`).

**Access model (simplified 2026-08-28):** because the app does the filtering, SharePoint needs only
**baseline site access** - one group, or "Everyone except external guests" so new hires work with no
admin step. The 15 team/office groups previously drafted are **not needed** and were dropped.

**Roles/teams/offices live in a SharePoint list, not Entra.** Entra's `jobTitle` is free text with no
picklist; a SharePoint list **Choice** column is a real picklist the practice can maintain themselves.
So: a `Staff` list with Name, Email, Title, Team, Office as Choice columns; the app matches the
signed-in person by email. Keeps typos out and keeps IT out of day-to-day role changes.

### Verified live 2026-08-28 via `v1/connect.html` (signed in as `Consult@farnsworthorthodontics.com`)
All four permissions returned real data. What the results told us:

- **The tenant question is largely answered.** Signed into the Farnsworth tenant
  (`edb81e45-...`), every SharePoint site returned is on **`omegaorthodontics.sharepoint.com`**.
  Farnsworth-the-tenant and Omega-the-SharePoint-host are the **same tenant**, displayed under
  different names. Still worth confirming with IT that this is the long-term master before building,
  but the "spans several tenants" worry did not show up in the data.
- **Sites visible (5):** `Omega Orthodontics Team Site` (root), `All Company`, `App Catalog Site`,
  plus `Community` and `PointPublishing Hub Site` under `/portals/` - those last two are
  auto-provisioned by Microsoft, not something the practice built. **There is no operations site
  yet**, so Home-Brace would get a new one.
- **`Sites.ReadWrite.All` reaches personal OneDrive.** Verified 2026-08-28 against Heather's actual
  workbook (`2026 PRODUCTION DASHBOARD (New).xlsx`, in her own OneDrive, resolved via
  `/shares/{id}/driveItem`). **`Files.Read.All` is NOT needed** and no further IT consent is required.
  **Nothing has to be moved.** The hub points at a file where it already lives - see "one file, two
  doors - never a copy". Do not propose a migration or a folder structure; Cory pushed back on that
  and was right.
- **The workbook itself opens via the Excel Graph API.** Verified 2026-08-28: 9 tabs read, plus real
  cell values. Tab names are **`Dashboard`, `Lubbock (FFO)`, `Clovis (FFO)`, `Hobbs (FFO)`,
  `Carlsbad (FFO)`, `San Angelo (FFO)`, `Cruces (FFO)`, `Mansfield (SUN)`, `Cruces (LCO)`**.
  Note these differ from the app's office names - `Cruces (FFO)` vs the app's `Cruces FFO` - so a
  name map is needed when wiring the dashboard. Read cells with
  `/drives/{driveId}/items/{itemId}/workbook/worksheets('NAME')/range(address='A1:C6')`; no download
  or xlsx parsing required.
- **⚠ The directory is mostly shared role accounts, not named people.** Returned entries include
  `Lubbock Treatment Coordinator` (`becca@`), `CA Clinic`, plus vendor/service accounts
  (`Simpatico Systems` = their IT company, `Barracuda NDR`). **Job titles are blank on everyone.**
  Two consequences: (a) role -> team mapping **cannot** be driven off Entra job titles as assumed;
  (b) if staff share a login, per-person permissions and audit trails do not work the way the
  mockup's permission model assumes.
  **Cory's call 2026-08-28: the practice will sort out named accounts, roles and titles themselves.
  Do NOT block on it.** Build against the mockup's own user list and permission model for now;
  wire Home-Brace to Entra identities only once the practice says their directory is ready.

### The data workflow right now
The dashboard's numbers are a **manual snapshot**. When the practice updates their workbook, Cory
sends the file, and the figures are re-extracted and committed. Current file:
`~/Documents/2026 PRODUCTION DASHBOARD (CURRENT).xlsx` (currently the **-5** file, imported 2026-08-28).
**Always re-reconcile after importing** — see §9 "Workbook reconciliation" for the method. Heather once reviewed weeks-old
numbers and reported them as bugs, so keep the snapshot fresh and tell her it is a snapshot.

### Today's state (2026-09-01) — readiness pass before IT does their setup
- **Adam (IT, at Simpatico Systems) is doing his part today**: Azure Static Web App (free tier,
  Entra auth), opening /sites/Home-Brace to staff + cross-tenant B2B guests (his suggestion; all
  under the same multi-practice group), and populating Job title / Department / Office location on
  each account per the email Cory sent (values must match the app's strings EXACTLY).
- **App-side readiness shipped today:** (1) Enter Production writes an audit stamp
  (`ph_prodaudit`: who/when/office) and the leaderboard shows "Last app entry: ..." in small text;
  (2) Enter Production month was hardcoded to July — now real current month; dashboard pill says
  "Latest · Aug" when the newest data month trails the calendar; (3) the stale footer accusation
  about their Dashboard tab is REMOVED — their per-office "Production Tracking" rows = actual −
  goal *paced to days worked* (blank until a month has a goal), and recomputing that reproduces the
  -5 file to the dollar on all 8 offices — my earlier formula was wrong, not their sheet;
  (4) Schedule doctor filter is multi-select (`fDocs` Set, `PS.allDocs()` clears).
- **connect.html step 9** ("Check their Dashboard tab") re-verifies their tracking rows against the
  office tabs on the LIVE file and lists Dashboard offices the app doesn't know. **Cory still needs
  to run steps 5→9 against live** — the local -5 file is stale. **Roswell** is on their Dashboard
  (empty in -5); if step 9 says it HAS NUMBERS, add it: TABS in workbook.js + OFFICES in index.html
  + user.js locations.
- Marketing (**changed 2026-09-14**): coloured by **OFFICE**, matching the Schedule — Cory reversed
  the earlier "keep marketing's own type colours" call. Type still shows on each card as words. A
  card now holds **several offices** (`locs[]`, empty = all), a **start and end date**, an `offer`,
  and a `flash` flag; the old single `loc`/`date` cards still read. Flash sales get a shelf under
  the month. The practice's real promo list is **`v1/_promos.json` — gitignored** (commercial
  information, this repo is public) and deployed only to their tenant; it seeds the board once,
  guarded by `ph_mktg_seeded`. Open with them: **2025 promos** (Jessica asked for last year AND
  this year — we only have 2026), the **Spring Black Friday** and **Black Friday** offers (both
  TBD), and whether **Mansfield** is in for Columbus Day. Jessica's later ask, not built: an
  admin-only view overlapping promos with doctor days.
- Marketing has **three views behind one switch** (`ph_mktgview`, Board is the default): Board,
  Calendar, **By office**. Cory asked whether the calendar should be a separate admin page; the
  answer was no — Executive and Leadership already have `edit` on marketing, so a second page
  unlocks nothing and only risks the two drifting apart. By office is a row per office x twelve
  months: **coloured = aimed at that office, grey = only reached by an all-offices campaign**, so
  an all-grey row means that office got nothing of its own all year (named in the line above the
  table). Rows carry the good/mixed/underperformed tally and expand to the item list. It is
  deliberately the same offices-down, dates-across shape that Jessica's promos-over-doctor-days
  overlay will need. Tour steps use tour.js's `pre()` hook to switch views, since only one view is
  in the DOM at a time.
- Marketing, previously: coloured by marketing TYPE (office colours were tried and reverted);
  "where I'll be" chips per day (`ph_mktgwhere`), hover-reveal; marketing stays OFF the Schedule.
  Office palette lives in user.js (`PH.palette/colorOf/colorForOffice`) — one source.

### Today's state (2026-09-07) — Heather's first round of real-use bugs, all fixed
She has been using Enter Production for real. Four issues, all shipped today:
1. **Wrong Excel row.** "Completed production days" was bound to the *scheduled* row
   (`Number of Production Days (2026)`) for read AND write, so editing it changed the wrong cell —
   exactly what she described. `dys` now maps to `completed number of production days`; the
   scheduled row got its own key (`sched`). Her diagnosis was right, as usual.
2. **Writes not sticking** ("wrote 1 to J21 but it reads back as 8"). There was no Excel session,
   so each Graph call could land on a different snapshot. `workbook.js` now opens a persistent
   session (`createSession {persistChanges:true}`), sends `workbook-session-id` on every call in a
   save, and `production.html` closes it afterwards. **Don't remove this.**
3. **`#DIV/0!` from 0 days.** Saving 0 completed days against non-zero production now asks first.
4. **No way to rename or remove a doctor** (she wants Dr. Brimhall → Dr. Jae). `editPerson()`
   existed and was exported as `PS.edit`, but *nothing ever called it* — added a pencil beside each
   doctor filter chip.

Found while testing (4): **the doctor list was never persisted at all.** A rename vanished on
reload, and a removal was worse — `delPerson()` re-indexed the days and saved them, but the old
list came back, so days pointed at the wrong doctor. `people` now saves to `ph_docs` in the same
`save()` call as the days, so the two can never be written apart. It is deliberately NOT stored
inside `sched` — three loops walk `Object.keys(sched)` and an array there would poison them.

### HOW TO DEPLOY TO PRODUCTION (2026-09-07 — read this before deploying)
`./deploy/deploy-production.sh <deployment-token>` — that's it. Token comes from Azure Portal ->
Static Web App `kind-hill-00da87410` -> **Manage deployment token**. **Never commit the token.**

**Production is NOT the repo root**, and this trips you up if you don't know it:
| Path in production | Comes from |
|---|---|
| `/` | `deploy/index.html` — a tiny redirect to `v1/home.html` |
| `/v1/*` | `v1/` minus `snapshot.json` and `_testgrids.json` |
| `/assets/*` | `assets/` |
| `/hr.html`, `/calendars.html`, the other V0 pages | **not deployed** — they fall back to `/` |

The repo root's own `index.html` is the **old V0 mockup home**, full of invented announcements from
"Jordan Avery (COO)" and "Dr. Chen out Thu/Fri". Deploying the repo root would put those fake posts
on the practice's real app. The script exists so that can't happen by accident.

Two gotchas: the SWA CLI **refuses to run from inside the folder it is deploying** (deploy from the
parent), and a deploy is only real once the **cache stamp changes** on the live URL — check it.

After every deploy, verify against the live host, not localhost:
`curl -s <host>/v1/workbook.js | grep -A2 "dys:"` and the `v=hc..` stamp on a page.

### Round-trip testing against the live workbook (added 2026-09-07)
`connect.html` **step 11** proves on the real file that a field lands where it should and puts the
original back. **Cory's rule: a test must never leave their workbook changed.** The logic is
`PH_WB.roundTrip`; it refuses to write if the two fields resolve to the same cell or if the target
holds a formula, restores on every exit path, verifies the restore by reading it back, and names
the tab/cell/number if it ever cannot. Steps paint as they happen so the original is on screen
before anything is written.

Verified on the live workbook 2026-09-07, **both tab layouts, both clean**:
| Office | Completed | Scheduled | Result |
|---|---|---|---|
| Carlsbad (Medicaid tab) | `L5` | `L26` | passed, blank restored |
| Lubbock (TC-only tab) | `L5` | `L21` | passed, blank restored |
| Carlsbad · December | `M5` | `M26` | passed; M5 confirmed blank again |

The differing scheduled rows (26 vs 21) are the point: the label matching handles both layouts.
**Row 21 is the row Heather named** in her report ("wrote 1 to J21"), so Lubbock was her office and
her bug is confirmed fixed against the real file.

The offline suite (`scratchpad/rt/test.js`, 22 checks over six scenarios) must keep failing against
the pre-fix build or it is not testing anything.

### The server side: BUILT, then not adopted (2026-09-16)
`api/` holds a finished, tested route that would have let the app hold the workbook's
access instead of every person needing the file shared with them. **Cory's decision: the
practice is not running a server.** Nothing is deployed, nothing calls it, and the client
hook in `production.html` was removed rather than left half-wired — it cost a wasted
request before every save and a guess about whether the endpoint was really answering.
See `api/README.md` for what switching it on would take and the three gaps that would
have to be closed first. **Do not re-add the client call without closing those.**

What follows from the decision: people who enter production **need the workbook shared
with them**, and the share is all-or-nothing — anyone who can save through the hub can
also open the file in Excel and change any office. The practice accepted that knowingly.
**How it is shared (checked 30/09, Manage access on the file):** the **Home-Brace Members** group
(the site's Microsoft 365 group) has **Can edit**, plus 20 people by name and 1 link. So being in
the Home-Brace group IS workbook access - adding someone to the group in Entra (Groups -> Home-Brace
-> Members) covers the Dashboard and Enter Production; nobody needs a separate share. Caution:
everyone in the group can open the whole file in Excel, including TCs whose hub hides the numbers.

### What to do next
1. **Rotate the deployment token.** It has been pasted into chat twice now. Azure -> Manage
   deployment token -> **Reset**. Deploys still work afterwards; you just pass the new one.
3. **Custom domain** `hub.farnsworthorthodontics.com` — Cory adds it in Azure, Adam adds the DNS
   record. Renaming does **not** require redoing the Entra work; it needs the new URL added as a
   redirect URI alongside the existing one.
4. **Adam still owes:** Job title / Department / Office location on each account (values must match
   the app's strings EXACTLY). Once one account has them, run `connect.html` **step 10** to confirm
   other people's Department/Office are readable.
5. **Run connect steps 5->9 against live.** The local -5 file is stale. **Roswell** is on their
   Dashboard tab (empty in -5); if step 9 says it HAS NUMBERS, add it in three places: `TABS` in
   workbook.js + `OFFICES` in index.html + locations in user.js.
6. **Cory's call, from the app-wide review — none chosen yet:**
   - Documents opens nothing (every `href="#"`).
   - Team shows fabricated phone numbers and ~50 of 70 invented emails. Real ones exist in
     `_staff.js` for the rest.
   - SharePoint storage has never been verified across two devices — the whole point of it.
   - Schedule has no bulk-fill: 8 offices x ~250 weekdays is not enterable by hand.
7. **Settle the PHI question before pointing the hub at any *different* tracker** — the production
   dashboard itself is confirmed clear (see Open questions).

### Open questions with the practice
- Row 13 on the Lubbock and San Angelo tabs is `=B12/B7` (2026 ÷ 2024). Heather confirmed it should
  be `=B8/B7` (2025 ÷ 2024). **A bug in her sheet, not ours** — no app change needed.
- Whether managers may overwrite goals (currently `manage` only).
- Which team each role maps to — the Team column is blank for most of the roster.
- ~~Whether any tracker file contains **patient names**.~~ **ANSWERED 2026-08-28: no.** Cory
  confirmed the production dashboard holds no patient names - it is the same content he has been
  sending, just the live copy. **No PHI, so no special auditing or device policy is triggered.**
  Re-ask if the hub is ever pointed at a *different* tracker.

### Office access: the signed-in account decides, never PERSONAS (fixed 2026-09-15)
`PERSONAS` in index.html / production.html is the **sandbox's "View as" list only**. `dechrome()`
hides the picker in the live app, but for weeks both pages still *used* it, defaulting to persona
#1 (**Administrator, offices:'all'**) — so **every signed-in person saw all eight offices'
production figures**, whatever their team or location. Found when Cory asked why one staff member
(Carlsbad) had all offices.

Both pages now take offices from `PH.me()` via `applyIdentity()`, re-run on `ph-signed-in`, and the
dashboard also enforces `PH.atLeast('dashboard','view')` — a location alone used to be enough.
**Any new page that scopes by office must do the same; never read PERSONAS in live.**

The policy on top of it: **everyone with the dashboard sees the "All Offices" roll-up** (one number
for all eight, never broken out), and **location decides only which offices can be opened
individually**. The **leaderboard names every office and its figures, so it stays restricted** to
people who may see them all.

Caveat worth remembering: this is presentation. The workbook is read client-side with the signed-in
person's own token, so anyone who can load the dashboard can reach all eight tabs in the browser —
and could open the file in Excel anyway. Real containment would need per-office files or a server.

### Hard-won rules — violating these has caused real bugs
- **A failed read is NOT an empty one, and code that can't tell the difference will eventually
  destroy somebody's work.** On 2026-09-15 `schedule.html` asked for the shared copy, the request
  failed, `PH_STORE.get()` swallowed the error and returned `null` (by design, so storage can't
  take a page down), the page read `null` as "nothing saved yet", built a blank year and saved it
  over a year of Heather's work — 974 writes in one minute. **I wrote that change.** The blank year
  was not small: every day present, every cell an empty `{}`, so nothing checking payload size
  would have caught it. Hence:
  - `PH_STORE.get()` records the failure; ask `PH_STORE.readFailed(key)`. Never infer it from a
    null, and never hang a `.catch` on `get()` — it does not reject.
  - `PH_STORE.set()` refuses to write a key this session could not read, and refuses a write that
    empties a key which held real content. `weigh()` counts non-empty leaves, **not bytes**.
  - `{force:true}` lifts both. Used by `restore.html`, `history.html` ("Put this back" - both admin-only since 21/11/2026) and the one-time roster seed in user.js.
  - The store keeps the copy it replaced at `<key>__prev`; `PH_STORE.backup(key)` reads it.
  - **`node test/guard.test.js` replays the whole incident.** Run it before touching `store.js` or
    any save path. It must pass.
- **Anything keyed per person must be tested on a person WITHOUT an email property.** Only three
  personas carry `.mail`; the rest derive it. A read-list keyed off `m.mail` worked for Heather and
  silently threw everyone else's clicks away, and the first test passed because the default test
  persona was one of the three. Key per-person data off `profileKey()`, and test the round trip
  after a reload, as somebody who is not Heather — `test/notifications.test.js` does both.
- **Notification read state is per person: `ph_seen_<same suffix as their profile row>`.** Each
  entry carries its own `id`, kept when a burst collapses, so something already checked off does
  not come back when the same thing is saved again. `PH.notifications()` is the ONE visibility
  rule — the header bell and Home's Updates both use it, so they cannot disagree.
- **Keys that are supposed to shrink are exempt from the wipe guard** (`HOUSEKEEPING` in
  store.js: `ph_activity`, `ph_seen_`, `ph_photos`). A three-day feed empties on a quiet weekend
  and a read-list is pruned to match; guarding those would only ever cry wolf. The failed-read
  rule still applies to them, quietly.
- **A guard is only ever as good as the read it measures against.** The wipe guard went live
  2026-09-16 13:36. At **21:45 the same day** it failed to stop a browser writing a blank year over
  Heather's 489 doctor days, 325 yellow dot days and 118 closures. The guard was not wrong — it was
  measuring the wrong baseline. `get()` preferred that browser's stale local copy (clock rule,
  below), reported the read as a **success**, and recorded *that* copy's weight as the baseline via
  `rememberWeight`. So the guard compared a blank year against a blank year and correctly concluded
  nothing was being lost. The clock rule silently disarmed it.
  My original test missed this because it seeded local *empty* and remote *full*; it never seeded
  local **stale but stamped newer**, which is the case that actually happened. Replay the whole
  round trip — read then write — never hand a guard its baseline directly in a test.
- **A local copy may only beat the shared copy when it holds a change SharePoint never took.**
  `get()` used to keep whichever copy looked newer by comparing this browser's clock to
  SharePoint's `lastModifiedDateTime` — two clocks on two machines. And `saveNow()` rewrote
  `ph_docs` on *every* schedule save, so merely using the page stamped the local copy as newer
  without changing anything; once a browser's push failed, it stayed ahead for good and never saw
  anyone else's changes again. Heather added a new doctor on 2026-09-16 and Jenny's calendar
  kept showing four doctors. Now: `<key>__unsent` is set when a push fails and cleared when one
  lands, and that flag — not a timestamp — is the only reason to prefer the local copy.
- **Only persist what actually changed.** `ph_docs` rode along on every schedule save; it now
  writes only when the doctor list differs from what was loaded (`docsSaved`, set at the end of
  `boot()` — starting it at `null` makes the first save push regardless and defeats the point).
- **Defaults must never be presented as the practice's data.** `schedule.html` starts with four
  hardcoded doctors as a seed. When the shared list failed to load it showed those four with
  nothing to say so, which is indistinguishable from "the practice has four doctors". It now
  warns, and blocks adding/removing a doctor entirely — renumbering days against a list you
  cannot see would move the days and not the list.
- **Never write a shared key straight to `localStorage`.** Go through `PH_STORE.set()`. A local
  write first makes the store see no change, so it keeps no backup and weighs the wrong thing —
  and it steps around both guards above.
- **Every shared key must be READ from the store, not just written to it.** `ph_locations` was
  written to SharePoint and only ever read from `localStorage`, so a second device showed the
  defaults and the next save pushed those defaults over the practice's real office setup. Fixed
  2026-09-16 with `PH.reloadLocations()`. If you add a key, add both halves.
- **On phones (≤640px) the nav is a bottom bar, drawn by `tabbar()` in user.js from the SAME
  `NAV.filter(show)` list as the top strip, every time `nav()` runs** — so it re-shapes as identity
  settles and Admin appears only for admins. First four items on the bar, the rest under "More".
  Bar labels use `TAB_SHORT` (one line at 375px with five across; the full names truncated to
  "Produc…"). Heather asked for it 2026-09-18. The `.tour-launch` FAB and the bell panel are lifted
  above the bar; `body` gets bottom padding with `env(safe-area-inset-bottom)`.
- **`font: 600 10.5px/1.15 inherit` is INVALID CSS** — `inherit` cannot sit inside a shorthand, so
  the browser drops the whole declaration and the element inherits the page's size. Use explicit
  `font-family/size/weight/line-height`. Five older bell-panel rules still use the shorthand and
  therefore render at inherited sizes; they were reviewed visually and left alone — do not "fix"
  them without re-checking the bell.
- **Sharing cards are uniform and say nothing about which page.** Every page carries the same
  og/twitter block: title "Home-Brace", one professional description, `og:image` on the production
  host (it pointed at the sandbox host before), `og:url` per page. `<title>` is "Home-Brace ·
  Page" — no "(V1)" anywhere. A shared WhatsApp preview read "Schedule (V1) · Home-Brace" before.
- **Color schemes, per person (25/09/2026).** Cory: "for the user in their profile to change the
  colors of the practice hub. It needs to be smart. We should provide color schemes." / "default is
  what we have already". My profile → **Colors for the hub**: `THEMES` in user.js — Home-Brace
  (default); then, because "most of the practice employees are female" (Cory, same day), the softer
  ones first: Blush, Peony, Rose, Lavender, Mauve, Plum, Coral, Rose Gold, Sage; then Harbor Blue,
  Evergreen, Terracotta, Graphite, High contrast — 15 in all. A scheme is
  TWO colors (bar `p`, accent `a`); `schemeTokens()` derives every other shade and enforces
  contrast floors (white on the bar 7:1, muted text on the bar 4.5:1, white on buttons 3:1, accent
  text on white 4.5:1, text on tints 7:1) by darkening until met. Applied as CSS variables set
  inline on `<html>` (`THEME_VARS`) — **Home-Brace sets nothing at all**, proven: every element's
  computed colors identical before/after on 14 views (8 pages, desktop + phone). Saved as `theme` in
  the person's own `ph_me_` row (follows them between devices), cached as `ph_theme` and applied as
  user.js loads (no flash); `syncTheme()` on `ph-signed-in` applies the signed-in person's own
  choice — a shared front-desk computer does not keep the previous person's colors. The
  `theme-color` meta follows, so the phone's address bar matches.
  - **Brand colors in styles are variables with the original as fallback**: `var(--navy,#0F2A4A)`,
    `--navy2`, `--navy-mute` (light text on the bar), `--teal`, `--teal2`, `--teal-600`,
    `--teal-soft`, `--teal-line` (tint borders), `--teal-ink` (text on tints), `--teal-wash` (hover
    tints), `--ink`. The last five exist only under a scheme — **always write them with the
    fallback**. **Never hard-code a navy/teal in new CSS.**
  - **Not theme, never convert**: office colors (`PALETTE`), initials colors (`COLORS`), Admin/Team
    avatar `PAL`, demo personas, semantic colors (good/bad/amber/blue/purple, the blue Microsoft
    badge), the logo and the sign-in gate. Test: `test/theme.test.js`.
  - **Anything user.js draws inside a page uses class names no page styles.** The picker first used
    `.sw`, `.nm`, `.ck` — the Schedule and Dashboard style `.sw` as their own switches, so live every
    swatch was an empty box (Cory's screenshot) while Home, where it was tried, looked right. Now
    `ph-th*`; theme.test.js fails if a page stylesheet targets any of the picker's classes.
    **Check a shared component on every page, not the one it was built on.**
  - Not built: dark mode (≈180 hard-coded light backgrounds across the pages) — offered as a follow-up.
- **SharePoint's column holds 63,999 characters per record — and nothing checked (25/09/2026).**
  Heather, entering 2027 doctor dates: "Your change was not saved for anyone else", repeatedly.
  The whole schedule is ONE row; most of 2026 is ~61,000 characters, so 2027 took it over and
  every save bounced (the storage proof in connect.html had only ever written 100 characters).
  Now `store.js` **packs** a payload over 48,000 characters (browser zlib, base64) — 2026 plus
  two months of 2027 go up as ~7,300 — and refuses to send anything still over `COL_MAX`
  (63,000), keeping it held with a `tooBig` banner. **Packed records are WRAPPED:
  `{"__packed":"~z1:..."}`.** A tab still running the previous store.js reads a bare `~z1:`
  string as not-JSON = EMPTY, and its next save writes back only the day it changed (replayed
  against the deployed file: 259 days became 1). Wrapped, old code merges its day onto the
  object and carries the packed year along; `unpack()` lays those extra keys back on top.
  **Before changing any storage format, replay the previous store.js against it**
  (`test/fixtures/store.hc46.js`, section 12 of sync.test.js). **Anything that reads raw
  payloads must go through `PH_STORE.unpack`** (history.html, restore.html do). Records under
  48,000 characters are never packed and stay plain JSON, readable by every version.
- **The store's write rules now (all in `store.js`, tested in `test/sync.test.js`):**
  - **One queue per key** (`inTurn`): reads wait behind writes; `update()` is read-change-write as
    ONE unit; queued `set()`s of a key send only the newest. A day edit used to fire three
    simultaneous writes at the notification row — the documented cause of 409 "Save Conflict".
  - **Busy is retried**: 409/423/429/5xx/network, waits 0.8 s, 2.5 s, 6 s (honours Retry-After);
    `update()` re-reads and re-merges on 409. `connect()` forgets a failed first connection.
  - **Reads**: the listing follows `@odata.nextLink` (the old `$top=200` would have missed rows
    past 200 and created duplicates); after that, single-item reads by id. The FIRST row wins
    for a duplicated Title. A payload that will not parse or unpack is a FAILED read, never empty.
  - **Held changes**: a key is marked `__unsent` BEFORE its send (a phone that locks mid-save
    used to lose the change silently), with `__base` = what SharePoint held underneath it and,
    after a failure, `__why` (`later`/`denied`/`tooBig`). `recover()` (on any read of a held key)
    combines instead of letting the local copy win: `merge3` walks two levels of objects (days →
    offices; teams → sections), treats deeper values (a cell) as one, merges top-level lists by
    value or id — and **never removes anything SharePoint has** (Cory: "Do not delete any data on
    the schedule"). With a base, the side that changed a value wins; without one, SharePoint's
    value stands. A browser left holding a change from before `__base` existed finds its base as
    **its own newest version in SharePoint's version history**. Positional lists (`ph_docs`) are
    never auto-combined, except doctors appended at the end. The pre-combine copy stays in
    `<key>__mine`. A held copy equal to SharePoint's is simply let go.
  - **Background resend**: 3 s after sign-in, every 60 s, and on `online`, every held key is read
    (which combines and sends). `denied`/`tooBig` wait for a real save.
  - **Banners**: `ph-save-failed` only for real work — the notification feed and read-lists fail
    quietly (they were raising false alarms on day edits whose schedule save had landed).
    `ph-save-landed` takes the red banner down; after a real failure it shows a green "Your
    earlier changes are saved now". The banner says it keeps trying and carries the error text.
- **Pages save the pieces they changed, one save at a time.** Schedule: changed **office cells**
  (`dirtyCells`), not days — a whole-day save overwrote another person's office on the same day;
  one save in flight, and `adoptSaved()` lays edits made while it travelled back on top (they used
  to vanish when the earlier save came back). A failed save stays changed. Marketing: same, per
  card. Admin's access grid and people settings capture the value **when tapped/saved**, adopt
  only what landed, and keep showing taps still on their way (two quick taps used to undo one).
- **Admin-set photos live in one row per person** (`ph_face_<slot>`, `PH.saveFace/faceOf`, cached
  in `ph_faces`), shrunk to 256 px like self-uploads. In `ph_people` (everyone's settings in one
  row) a single photo would have stopped every Admin save; old ones move out on the next save.
- **The leaderboard shows to everyone who can open All Offices** (Cory, 25/09: "if they have access
  to the all offices it should appear"), all eight offices; a row opens an office only for someone
  who holds it (`tr.go`). The earlier rule kept it to all-office people.
- **Browser-testing live saves locally**: open `…?env=live`, then inject a fake `PH_AUTH` + `fetch`
  that stand in for Graph (items, single item, versions; PATCH/POST with a 63,999 limit, a delay
  and a failure queue), seed rows, remove `#phgate`, `PH.setProfile(...)`, dispatch `ph-signed-in`.
  Drive the schedule with `PS.open(office, date)`, `PS.pickDoc(i)`, `PS.saveDay()`. Bump the `v=`
  stamp between runs or the browser keeps the old script.
- **Saves merge only what THIS page changed** — `PH_STORE.mergeInto()` (schedule: per day, found by
  diffing against a snapshot taken at load/after save) and `PH_STORE.mergeById()` (marketing: per
  card). Two people editing at once both keep their work. The **doctor list cannot be merged** (days
  point at doctors by index): if someone else changed it since this page loaded, keep theirs and
  tell the user to reload (`docsLoaded`). The production audit trail (`ph_prodaudit`) is shared,
  merged per office; the dashboard reads it after sign-in.
- **The roster lives in SharePoint (`ph_roster`).** `_people.json` was public — every name, work
  email and office with no sign-in. The file is still deployed as the seed/fallback; the first
  admin to open the hub copies it in (`rosterReady`). **Follow-up: once `history.html` shows a
  `ph_roster` record, stop deploying the file.** `empId` is now kept in the file — it is the stable
  key settings are filed under. **The seed waits for identity** (`seedRoster()`, asked again from `identityChanged()`):
  `PH_STORE.ready` fires as soon as `PH_AUTH` exists, before `/me` has said who this is, so
  the roster is usually read while `isAdmin()` still answers false. `rosterReady` must never run during user.js's own evaluation
  (`setTimeout(run,0)`): `isLive()` is declared below it.
- **A live page is HELD, never refused, until we know what the person may see** —
  `body.ph-pending` ("One moment…"), no "You don't have access" card. Two waits: before `/me` has
  answered (`!PROFILE && !SIGNED_IN` - the old check stopped at `PH_AUTH`, too early), and after
  sign-in until the roster, access grid and people settings have landed (`LATE`, 3 sources) or 8 s
  pass. Only REFUSALS wait; allowed pages open at once. 30/09: Melinda (San Angelo, new) saw "no
  access" on every tab - most people's team comes from the roster, which lands after sign-in.
  Pages with their own empty/no-access panel (Dashboard, Enter Production) ask `PH.learning()`
  first. A failed `/me` is still refused, once the late sources settle. Every page that stamps view-only (`schedule`, `marketing`) has a re-runnable
  `applyPerms()` that goes **both ways** and restores what view-only hid (buttons, subtitles).
- **Phone (≤640px):** dialogs are full-height sheets (`.ph-card`, `.ov > *`) with a scrolling body
  and pinned footer; footers wrap, notes hide, destructive buttons take their own row; the bell panel
  is a fixed sheet; the bar and the tour button hide while a dialog is open (`body:has(.ov.open)`).
  Bar icons are inline SVG (`ICON`), not emoji. Schedule: tap the month label for a picker
  (`pickMonth`), a Mon–Fri mini-calendar jumps to a date (`jumpTo`), and the month lands on today
  or the next working day once per load (`autoScrollToday`, looked up *inside* the timer because
  identity redraws detach nodes).
- **Bugs found by the phone dialog pass, not by users:** `documents.html` "Add document" threw
  `drivePath is not defined` (variable private to user.js) — declare page-local state in the page.
  `dict.pop` regex edit in the deploy strip left `row.pop(None)`. **Review the diff before deploy.**
- **Phone round 2 (Cory's own testing, 19/09):**
  - **Admin's tables become cards on a phone** (`isPhone()` in admin.html, re-rendered when the
    media query flips): People → `.pcard`, Locations → `.lcard`, Teams & Access → one team at a
    time (`renderAccessPhone`: team chips + an `.acccard` of section rows, same `pickLevel` /
    `openPk`). A 720px table in a 333px box showed a sliver and cut the State column off.
    `pickLevel` repaints the tapped button by toggling level classes, so it serves both layouts.
    The tour's People step selector includes `.pcard`.
  - **Search sits left of the bell on every page** (`.ph-srch`, `openSearch`/`searchHTML`):
    people from `rosterRows()` and the pages this person may open (`NAV.filter(show)`). A person
    opens `team.html?q=<name>` (Team pre-fills `#q` from the URL) only if `atLeast('team','view')`.
    Both header icons are line SVGs now, like the phone bar.
  - **Read notifications leave the list.** The bell panel and Home's Updates show the unread;
    a checked-off item disappears and sits behind "Show N read" (`showRead`, `showReadHome`).
    `notesHTML` and `searchHTML` are exported on `PH` for the tests.
  - **The More sheet closes three visible ways** — the ×, tapping More again, dragging it down.
    Tapping the dim background still works; nobody guesses it.
  - **Schedule "Today" is seen to do something** (`landOnToday()`): scroll to today or the next
    working day and flash it on a phone, flash on a desktop (`td.cell.flash` in week view).
    `autoScrollToday` is once per load; Today is every time.
  - Phone `body` padding-bottom is 136px so the last row can scroll clear of the tour button.
- **A live site reads NOTHING before sign-in — `PH_STORE.get()` waits for `PH_STORE.ready`.**
  Every page reads its data the instant it loads, before Microsoft has finished signing the person
  in. `store.live()` used to require `PH_AUTH`, which gate.js sets asynchronously, so at that
  instant a live site was treated as the **sandbox** and handed back the browser's local cache as
  the truth. On a desktop used for weeks the cache is warm and it looked fine; on a fresh phone it
  is empty — blank year, four default doctors, edit/view decided for nobody ("View only" for the
  COO), no warning, and never read again. Heather, 2026-09-19. It also recorded "nothing here" as
  the wipe guard's baseline, so a fresh device could still write a blank year over a full one.
  `live()` is now about the SITE; a live read waits for sign-in and every existing caller simply
  resolves later with real data; a live write before sign-in is refused (`notReady`). **Anything
  the page decides from identity — edit vs view, tiles, folders — must be re-decided on
  `ph-identity`** (`applyPerms()` is re-runnable and toggles both ways). `?env=live` forces
  production behaviour on any host so this flow can be driven in a local browser; it only ever
  makes a page more locked down.
- **Testing rule: every identity-dependent page gets a COLD-DEVICE run** — empty storage, page
  parsed, *then* sign-in completes. Warm-cache desktop testing hid this for weeks.
- **Home and Documents render `PH.asPersona()` in production — never `PERSONAS[0]`.** Both pages
  were written for the sandbox's persona shape (`{sec, doc, scope}`) and kept rendering the demo
  **Administrator** to every signed-in person: Jenny saw the Administrator's tiles, clicked
  Documents, and the real page (whose guard *did* use `PH.me()`) refused her (2026-09-18). That is
  the PERSONAS bug from the dashboards, a third time. `asPersona()` builds that shape from the
  signed-in person — tool tiles from `can()`, folders from the grid's per-folder rows (hr,
  officedocs, forms, vendors, filing, eom) falling back to the overall Documents level until the
  grid lands — and both pages redraw on `ph-identity`. **Any page that renders from a persona must
  branch on `PH.isLive()` and use `asPersona()`; grep for `PERSONAS[0]` before shipping.**
- **Notifications are routed by WHO IT IS FOR, decided once in `canSeeActivity()`.** An entry may
  carry `offices[]` (only people who can see one of them), `people[]` (the person it is *about* —
  a doctor whose day moved gets it even at an office she does not otherwise see), `teams[]` (the
  leadership-only items) and `kind` (schedule · production · document · promo · people · access ·
  blocked · goal · late). Two rules never bend: **nobody is told about an office they cannot see,**
  and **a doctor is told about her own days across offices** (moot for calendar days since hc63 - they no longer notify). Raise the notification *where the
  change is made*, naming the office and the doctor — a blanket "Schedule updated" to everyone told
  nobody anything. The old single `scope` still works; a comma-joined office scope used to match
  **no** office at all, so a two-office promo told nobody — use `offices[]`.
- **Change one part of a shared record with `PH_STORE.update(key, fn)`, never by sending the
  page's whole copy.** Every save used to send the entire record. A page open for an hour sent an
  hour-old copy over whatever anyone else had saved since — and the size barely moves, so the wipe
  guard had nothing to say. `update()` reads the shared copy first, hands it to `fn` to change, and
  writes the result; a read that fails leaves `set()` refusing. Admin's per-person settings merge
  only the slots touched (`savePeopleOverrides(changedKeys)`); the access grid merges one cell
  (`saveAccess(team, section)`); added/removed people merge through `saveRosterExtra()`.
- **There is ONE roster: `PH.rosterRows()`.** The deployed `_people.json` plus `ph_roster_extra`
  (`{added:[rows], removed:[personKeys]}`) laid over it. Admin, Team and the permissions in user.js
  all read it — admin.html and team.html used to fetch the file themselves, so a person added in
  one place would never have appeared in another. Removing **hides**, never deletes; the Removed
  list restores. Admin used to tell Heather "people come from Microsoft and appear on their own" —
  that was never true and sent her chasing IT.
- **A person's roster row is found by email, then by display name.** `fromProfile()` looked it up
  by email only, so the **38 staff with no email on file** signed in and got least-access regardless
  of their roster team — and the Admin overrides meant to fix that were looked up the same broken
  way. Names are unique across the 70; a miss finds nothing and falls back to the roster defaults.
- **`ph_teams` and `ph_docsecs` go through the store.** Both were `localStorage` only — a team or a
  document section Heather created existed on her machine and nowhere else. Admin pulls the shared
  copies on `ph-identity`; documents.html does the same.
- **A person's settings slot is `PH.personKey()`, and nothing else may compute one.** admin.html
  built its own as `email || 'emp:' + employeeId`. **38 of the 70 staff have no email on file** and
  four have no employee id either, so those collapsed to the literal string `"emp:"` — one shared
  slot. Heather set a location, it wrote to `emp:`; she set the next person, it overwrote the same
  slot; on load that one office was stamped onto all of them over the correct roster. The
  `ph_people` history showed it changing every few seconds: Lubbock, Clovis, Lubbock, All offices,
  Carlsbad. Reported 2026-09-17 as "locations wrong on Admin, right on Team, and my fixes don't
  stick" — Team was right because it never reads overrides.
  - Email first (the slots already saved are keyed that way and must not orphan), then employee id,
    then **name** — so there is no way left to land in a shared bucket.
  - The slot is stamped from the **roster row** (`u.ovrid`), never recomputed from fields an
    override can change — an override can blank someone's employee id, which used to move their
    own slot into the shared bucket.
  - `ovrKeysFor()` READS from any slot a person's settings might already be in and WRITES to one,
    clearing the others, so nothing orphans and each person converges on a single record.
  - `overrideFor()` looked up **by email only**, so for those same 38 people an admin's team and
    office never reached their actual permissions — the Admin screen was decorative for more than
    half the practice. It now falls back to the roster row, by email then by display name. A name
    that misses finds nothing and the person falls back to their roster values, so it fails closed.
- **"Doctors" must mean a doctor, and an office must match membership.** `team.html` filtered
  `p.office !== office` — one line with two bugs. The chip labelled "Doctors" is the value
  `'Rotates'`, meaning *no fixed office*, so a doctor **with** an office was not a doctor; and the
  comparison was against the whole string, so someone at two offices ("Hobbs, Carlsbad") matched
  neither chip. Dr. Carla was reachable only from "Everyone".
- **NEVER decide what someone can see before you know who they are.** Found 2026-09-17 from a
  screenshot of an external guest looking at the full nav including **Admin**.
  Nothing was wrong with how permissions were *calculated*; the problem was *when*. Every page
  calls `PH.nav()` as it parses, and gate.js does not set `PROFILE` until Graph answers `/me`. With
  no profile, `me()` and `realMe()` both fell through to the **sandbox `admin` persona** — Heather,
  manage on everything, `offices:'all'` — and `nav()` built the menu and ran `guard()` from that.
  No page ever called `nav()` again, so the menu and the guard stayed as decided at parse time.
  The avatar *was* re-rendered on sign-in, which is why the screenshot showed the right name over
  the wrong menu. gate.js's own comment claimed it would "proceed with least access"; it proceeded
  with the most.
  - `withoutProfile()` is the ONE place the no-profile answer is decided: in live it is `nobody()`
    (every section `none`, no offices); only the sandbox resolves a persona. `me()` and `realMe()`
    had separate copies and both were wrong — never reintroduce a second one.
  - `isAdmin()` reads `realMe()`, so the same hole made `isAdmin()` true for everyone pre-profile —
    which also honoured an impersonation planted in `localStorage` and let `viewAs()` through.
  - **`ph-identity` fires whenever the answer changes** — on sign-in and again once each late
    source lands (`rosterReady`, `reloadAccess`, `reloadPeople`). A guest's team and offices come
    from the roster, which arrives *after* sign-in. user.js re-runs `nav()`/`guard()` on it; pages
    that scope content by office (index, production) re-run their own `identity()`. Put this
    recomputation in **user.js, not in each page's inline script** — nine pages all remembered
    `mount()` and `dechrome()` and all forgot `nav()`.
  - `guard()` must remove its refusal card when access is granted, not just drop `ph-locked` —
    once it runs twice, a leftover card would sit on every allowed page.
  - The visible symptom people reported was **My Profile**, which prints `me().teams` and
    `me().loc`: a guest opening her own profile was shown *"Team(s): Admin, Executive Team ·
    Location(s): All offices"*. Jenny read that as her LCO staff being filed under Executive.
    The roster itself was correct and matched Heather's spreadsheet exactly — when someone
    reports wrong *data*, check whether they are being shown the wrong *person* first.
  - **`sh test/all.sh` before every deploy.** `test/permissions.test.js` fails 14 checks against
    the build that shipped this bug.
- **Anything Heather needs must be reachable from MONTH view.** She lives in Month; Week is the
  exception. The office editor — where the hours are set — existed only as a pencil in the Week
  view's row header, so changing an office's hours meant knowing to switch views first. It is now
  also on each office chip in the filter bar, which both views share, and that pencil is always
  visible rather than appearing on hover. Before adding an editing affordance, check it is reachable
  from Month.
- **A day stores its own start/end times; the office's hours are a separate record.** Changing an
  office's hours therefore changes only the label beside the office name — Heather set Carlsbad to
  8–2 on 2026-09-16 and every day under it still read 8a–5p. `saveLoc()` now offers to move the
  days that were merely following the office hours. It only touches a day whose times match the
  office's OLD hours exactly (a deliberate half day is left alone), only from today forward (a past
  day is a record of what happened), and it **asks first** — never mass-edit somebody's schedule
  silently.
- **Never scale a goal.** Show the workbook's goal. See §"GOALS ARE NEVER SCALED".
- **Match workbook rows by LABEL, never by row number** — the tabs have two different layouts.
- **Bump the `?v=` cache stamp** on every shared-file edit or browsers serve a stale app.
- **To blank a cell, use Graph's `range/clear` action, never a PATCH of `[[null]]`.** Graph reads
  `null` in a values array as *"leave this cell alone"*, so the write silently does nothing. This
  cost us a value left sitting in the practice's live workbook (Carlsbad `M5`, 2026-09-07). The
  verify must not accept `0` as proof of a cleared cell either, or it hides the same failure.
  *Resolved the same day: M5 confirmed back to blank by a later round-trip on that exact cell.*
- **Never test the mapping with a re-implementation of the mapping.** The wrong-row bug Heather
  found survived because nothing exercised `writeCell`'s own row matching. Tests go through
  `PH_WB.resolve/readCell/writeCell`, and a test is only trustworthy once it has been shown to
  **fail against the broken build** — `scratchpad/rt/test.js` does exactly that.
- **A local simulation of the Graph API is a guess until the live run agrees with it.** The
  `null`-clear bug passed every local check because the simulator applied the null write; Graph
  does not. When a simulator and the live file disagree, the simulator is wrong.
- **Do not invent people, offices, figures or features.** Cory has caught several inventions and it
  costs trust every time.
- **Office colours must differ by hue family, not just by a distance number.** Two colours at
  dE 45 in the SAME family (blue vs purple) still read as one colour when stacked in a day cell;
  the same 45 across families (orange vs yellow) reads fine. Check every pair against every
  other office, not just the alphabetically adjacent ones — any two offices can end up stacked.
  Retired palette names must be added to `COLOR_RENAME` in user.js so saved data still renders.

---

## 1. What this is

A **clickable mockup of a centralized hub** for a **growing 8-office orthodontic practice** (brands
**FFO** = Farnsworth, **Sunflower/SUN**, **LCO** = Las Cruces Ortho). Cory is building it for the
practice's leadership to validate before a real build. Purpose: **one place for documents,
dashboards and updates**, for everyone from the COO to a clinical assistant.

- **Repo:** `~/practice-hub-mockup` → `github.com/corylawing/practice-hub-mockup`
- **Live:** https://corylawing.github.io/practice-hub-mockup/v1/home.html (GitHub Pages, `main`)
- **Stack:** plain static HTML/CSS/JS. **No framework, no build step.** Preview via
  `.claude/launch.json` config **`practice-hub`** on **port 8790**.

### Hard constraints (repeat offenders — obey these)
1. **"User friendly is the most important."** Said many times. Fewer clicks, plainer words,
   sensible defaults over configuration.
2. The practice is **very** low-tech and is only just starting on Microsoft/OneDrive. Nothing may
   require training beyond the built-in walkthroughs.
3. **Mobile-first** — most staff are deskless and will use phones.
4. Leadership must be able to **run it themselves**: no developer, no consultant.
5. **Rollout = managers first (buy-in), then all staff.**

---

## 2. Two site trees in ONE repo

- **Root** (`/index.html`, `/calendars.html`, `/assets/…`) = the original first-draft concept.
  Kept for reference only. Its `calendars.html` is a stale copy of the schedule.
- **`/v1/`** = **THE REAL BUILD.** Every page is **self-contained** (inline CSS + JS + data, own
  `:root` tokens). Do NOT reference `../assets/*` from V1 — it broke styling in preview before.

**Always work in `/v1/`.** The only shared files are `v1/user.js` and `v1/tour.js`.

### Adding a file LINKS a live drive document — it never uploads a copy
`PH.drivePicker({ns,path,name,path2})` in `user.js` is the shared Microsoft-drive browser used by
**both** Documents ("+ Add file") and Admin → Document Sections. It shows the practice's SharePoint
tree, and the chosen file is stamped **"🔗 LINKED — always the live file"** with its drive path.
Device upload is offered second and explains it saves **onto the drive first**, then links.

Before 2026-08-17 both pages had a "Browse drive" button that just stubbed in a filename, so the
whole thing read like a device upload — which contradicts the app's core promise ("nothing here is
a copy"). The `DRIVE` sample tree lives in `user.js` only; do not copy it into a page.

### Keep colours consistent across browsers — no CSS filters
Cory saw the office colours look different in Safari on his Mac. Cause: **wide-gamut (Display P3)
screen**. CSS hex is sRGB, and Safari converts sRGB→P3 differently from Chrome/Edge/Firefox, so
highly saturated colours bloom. Two things done about it (2026-08-17):

1. **No `filter:` anywhere.** `filter:brightness()` / `grayscale()` are composited in a different
   colour space by Safari. Replaced with `box-shadow:inset 0 0 0 999px rgba(...)` overlays for the
   week-cell and chart-bar hover, and plain `opacity` for switched-off office chips.
   **Don't reintroduce CSS filters.**
2. **Pulled the two edge colours just inside sRGB** so no channel is pinned at 0 or 255 — those
   bloom worst on P3. Hot Pink `#FF2D95`→**`#F0378F`**, Highlighter Orange `#FF7A00`→**`#F27C1A`**.
   Hue shifts are ~1.5°, invisible in practice. The other six were already safe.

### Month view is Mon–Fri, offices A–Z, all 8 visible without scrolling
Their goal: *see at a glance that every office has a doctor on every day, without visual overwhelm
or scrolling inside a day.*

- **Weekend columns removed** — `DOW` is Mon–Fri, `openOn()` guards `i<5`, `weekDays()` returns 5,
  and the month grid is `repeat(5,1fr)`. Five columns ≈ 231px each, so all eight offices fit.
- **Build the grid from WEEKDAYS.** Pad from the first *weekday* of the month (August 2026 starts on
  a Saturday, so the grid begins at Monday the 3rd with no blanks) and `continue` past any day with
  `dowIdx > 4`. Getting either wrong shifts every day into the wrong column — it did, twice.
- **Offices sorted A–Z** via `byName` at load and re-sorted after an add/rename. One sort, so the
  filter chips, week rows, month rows and counters all agree.
- **Row layout:** doctor rows stay **stacked** (office over doctor). Only the **Yellow Dot Day** row
  reads across — office left, "● Yellow Dot Day" pushed right — and it **keeps the office colour**;
  only the dot is yellow (`#FDE047` with a `#a16207` ring so it pops on any office background).
- **Row layout, closed:** the **Closed** row reads across too (office left, "Closed" right), greyed,
  but it **keeps the office's colour bar** — Cory's point was "we need to know which ones are closed",
  so the office must stay identifiable. Month view lists every office every day in the same A-Z
  order, so an office holds the same row position across days.
- **Show toggles** (`fYdot`, `fClosed`, both default true, in the filter panel's third row): hide
  Yellow Dot Days and Closed rows. Both work in **both** views. Not persisted - they reset on load,
  the same as the office and doctor filters. The legend items follow them (`renderKey`), so the key
  never explains something that isn't on screen. A doctor filter hides Closed rows outright.

**The practice is Mon–Fri.** `hours[]` and `PATTERN[]` are now **5 slots (Mon–Fri)** everywhere —
the Saturday openings on Clovis and Cruces FFO were demo invention and were removed 2026-08-17.
Don't add a sixth slot back.

**All eight offices fit one day without scrolling** — measured 289px for a fully-covered day, cell
content 289px, no inner scroll. The `+ Add / set day` button hides itself once every visible office
has an entry, which is what keeps a full day from overflowing.

### A day can have SEVERAL doctors at one office
Cells store **`ps`** — an array of doctor indexes. Older saved cells hold a single `p`, so
**everything reads through `docsOf(cell)`** in `schedule.html`; never touch `cell.p` directly.
The day editor's doctor picker is multi-select ("tap as many as you need"); week grid stacks the
names, month view joins them with commas, and the counters credit **one doctor-day to the office
and one day to each doctor**.

**Being booked elsewhere is a warning, not a block.** It used to disable the button — but with
4 doctors across 8 offices every doctor is placed on a normal weekday, which made it impossible to
ever put two in one office. It also contradicted the **half day (8–2)** feature, which exists so
someone can split a day between two offices. The chip now shows "also at Lubbock" and an amber
line appears under the picker. (The seeded rota already double-books Coelho on one Wednesday, so
the hard block was inconsistent with the app's own data anyway.)

### Year to date is LIVE — it includes the month in progress
Until 2026-08-17 `months()` returned only `live(o)` (fully-worked months), so **YTD, the charts and
the leaderboard all stopped at July** while the rest of the dashboard showed August. Fixed:

- **YTD = finished months + the month in progress.** `plotMonths(o)` does the same for both charts.
- **Goals are pro-rated PER MONTH**, not by one global multiplier: `monthPace(o,i)` is 1 for a
  finished month and `done/days` for the one in progress, and `pacedSum()` applies it per month.
  A single ratio would have discounted the whole year by August's fraction.
  Verified: Carlsbad YTD goal $1.55M = Jan–Jul at full goal + August × 2/9 days.

### Year picker — built to survive years being added
`LIVE_YEAR = 2026` is the year the workbook actively tracks (actuals + goals + starts + days).
Past years live per office in **`hist`** (real workbook columns: 2024 and 2025 net production +
Medicaid, production days; 2025 also gets starts derived from that year's average case fee).

**The year list is DISCOVERED, not hardcoded** — `allYears()` unions `LIVE_YEAR` with every key in
every office's `hist`. When the practice adds 2027 columns, 2027 appears with no code change.

**Nothing assumes a year is complete.** `yearOf(o)` returns the same record shape whatever the year
holds, plus flags `noGoals`, `hasStarts`, `hasDays`. Everything downstream degrades instead of
breaking:
- `live()` / `months()` count a month on its **actual alone** when the year has no goals
- `partial()` returns −1 for a closed year, so pace = 1
- gauges render a flat "no goal on file" variant with an honest verdict; starts shows **—** rather
  than "0 starts" when starts aren't on file
- the ★ best-month marker ranks by **actual** when there's no goal ratio to rank by
- the leaderboard ranks by production **actual** instead of %
- the production-days card hides when the year has no days, and an office with no figures for the
  chosen year gets a plain "No 2024 figures for Mansfield" panel instead of `$0`

Verified: 2025 = $14.43M group (matches the workbook exactly), 2024 = $8.57M across the five offices
that have it, Mansfield/Cruces have no 2024 and say so, Cruces FFO 2025 has 0 production days and
hides the days card. No `NaN`/`undefined` in any combination.

### "Main goal" must say WHICH goal it is
Heather flagged (2026-08-17) that the label meant two different things: a **part-month** goal on
offices that had logged days, and the **whole month's** goal on offices that hadn't. She read $45K vs
$227K and reasonably concluded one of them was a daily figure.

- The footer label is now explicit: **"Goal for 2 of 9 days"** when pro-rated, **"Whole-month goal"**
  when days aren't logged, plain **"Goal"** for a finished period. Never just "Main goal".
- **A tile with no days logged is `pending`** — it shows **—** instead of a %, an empty track, an
  amber top border and *"⏳ Enter days worked to see whether this is on pace."* Comparing 2 days of
  production against a 9-day goal was rendering a red **9%** and *"$205,505 behind goal"* that was
  simply untrue.
- Currently only **Clovis and Hobbs** are in that state (August production entered, `done`=0).

### GOALS ARE NEVER SCALED. The goal shown is the workbook's goal.
Settled by Heather 2026-08-19 with screenshots. Earlier the app pro-rated a part-month's goal to the
days worked, so Carlsbad August showed a **$89K** goal and **108%** — reading as "goal hit" when they
were at $96K of a **$200,435** goal. She said plainly: *"it shows them to have already hit goal which
is not true"*, and that she prefers the finished-month presentation.

**Rules now:**
- `stats().g` / `sStats().g` are the **plain sum of the workbook's goals** for the selected months.
  `pct = actual ÷ that goal`. Carlsbad Aug = **48%**, matching her "Current Percentage to Goal" —
  and all 8 offices match hers exactly (23/36/36/57/67/79/46).
- Label is **"Monthly goal"** — never "Whole-month goal" or a days-scaled variant.
- Pace still shows, but **explicitly as pace** and only in the verdict line:
  *"$7,016 ahead of pace for 4 of 9 days"* — that figure is her Dashboard tab's "Production
  Tracking" and matches on all 8. `t.gPace` / `t.vpace` hold it. Never let pace touch `pct`.
- A finished month reads *"$111,903 over goal"* / *"… to go"* — no pace wording.

**Starts had a real bug:** `sAct` was built as *full-month* starts goal + "starts ahead/behind",
which double-counted a part month (Carlsbad Aug 29 instead of 14). Correct basis is
**(needed starts/day × days WORKED) + ahead**. Finished months are unaffected (worked = scheduled),
which is exactly why only August looked wrong to her.

### (superseded) The in-progress month's % vs their sheet
Heather queried August after every past month reconciled. It isn't a bug; the app shows her two
figures **divided**. Her tab has:

- **"Current Percentage to Goal"** = actual ÷ whole-month goal (Carlsbad Aug **48%**)
- **"Percentage of Goal if Tracking"** = how much of the month is done (**44%**, i.e. 4 of 9 days)

The app's headline is 48 ÷ 44 = **108%** — "ahead of pace". Finished months have "if tracking" = 100%,
so app % equals her % and they agree; only the live month diverges. Verified on all 8 offices
(Mansfield 79/44 = 178%, Cruces FFO 57/83 = 68%).

So the footer now prints **both** of her numbers next to the paced headline —
*"48% of the month's goal · 44% of the month's days done"* — so anyone can reconcile it to the sheet
without doing the arithmetic. Don't "fix" the paced % to match her sheet; it answers a different and
more useful question.

### Two case fees on Enter Production, both leadership-only
`BASE[office].fee` = **Medicaid case fee**; `BASE[office].afee` = **average case fee** (the workbook's
"2025 Average Case Fee"). Both are **per office, not per month** — `val()` returns them directly and
`edit()` writes them across all 12 months. Both are gated on `canGoals()` (`manage`), read-only for
an office manager, exactly like the goals.

Each has a live calc line under it: Medicaid shows *starts × fee = production*, average shows
*production ÷ fee ≈ starts*. The right-hand panel carries a matching "Starts (from average case fee)"
row. **Update both the initial render AND `refreshRight()`** — they build that panel separately, and
I missed the initial one first time.

### Leaderboard rules
- **Number first, percentage second** for both metrics: Office · **Production ($)** · % of goal ·
  vs last yr · **Starts (#)** · % of goal · Days left. The absolute figure is the bold one
  (`td.num.big`); the % supports it. Don't put a percentage before its number.
- **Ranked by % of production goal** — top of the table is the leader. A year with no goals falls
  back to ranking by production actual.
- **It uses the same live-through-today data as everything else** (it calls `stats()`), so August is
  included. Verified San Angelo YTD = $2,118,815, exactly Jan–Aug from the workbook.
- **"Days left" = scheduled production days − completed days**, and it follows the selected period:
  Year to date → rest of the year; a single month or combined set → only those months; a finished
  past month or a closed year → **—**. Verified against the workbook: San Angelo 117.5 − 74.5 = 43,
  Cruces LCO 107 − 13 = 94.
  ⚠️ Those two rows sit at **different line numbers per tab** (Carlsbad 26 & 5, San Angelo 19 & 5,
  Cruces LCO 23 & 5) because of the two tab layouts — always match on the label, never the row number.

### ONE month control — no separate "This month" button
The period bar is now just **[Year] [📅 month picker] [Year to date]**. The picker **defaults to
"This month · Aug"**; the current month sits in the grid marked with a teal dot (`.now` / `.nowdot`)
and clicking it means `'mtd'` — this month pro-rated to the days worked. Finished months set a single
month. There is deliberately no extra "This month" pill; one control does both.

Watch the `'mtd'` ↔ array conversions: entering Combine from "This month" must seed the set with the
current month index (it dropped August the first time), and leaving Combine with only the current
month selected must return to `'mtd'`.

### Combine months
`period` can be `'mtd'` | `'ytd'` | a month index | **an array of month indexes**. Use `isMonths()`
and `pickedMonths()`; never test `typeof period==='number'` alone. The month popover has a
**➕ Combine months** toggle mirroring Combine offices — tick several, they add together, the popover
stays open while ticking, and unticking the last one drops back to This month. Finished months keep
their full goal; only the in-progress month is pro-rated (Jul + Aug = $416K vs a $291K goal).

### Production leads, and starts has NO stretch goal
Reversed on 2026-08-17 after they saw it — earlier versions put starts first and carried a
*derived* starts stretch (starts goal × production stretch/goal ratio).

- **Production is the headline number.** Left gauge, first in the DOM (so it's top on mobile),
  first in the chart toggle, the chart's default view, and the leaderboard's rank + first columns.
- **Starts has no stretch anywhere** — no gauge marker, no footer figure, no dotted chart line, no
  legend entry. Their workbook has no starts stretch row and the derived one was dropped. Stretch
  stays on **production only**. Don't reintroduce it.

### A person has no region or brand
Both were editable fields on the Admin person record and both were **always blank and never read**.
They also duplicate the office: Carlsbad *is* FFO in New Mexico, so a person's brand and region
follow from the location(s) they're assigned to. Removed 2026-08-17 — if they're ever wanted back,
derive them from `PH.locations()`, don't store them per person.

### No abbreviations for state or time zone
The practice asked for full names ("New Mexico", "Mountain Time") — not NM/MT. `PH.locations()`
**normalises on read**, so stored records written by older versions get healed rather than showing
codes forever. The `TZSHORT` map is gone from both admin.html and schedule.html.

### Locations are ONE list — never hardcode offices again
`PH.locations()` / `PH.saveLocations()` / `PH.officeNames()` in `user.js` are the single source of
truth for the eight offices. **Admin owns brand/state/tz; Schedule owns colour/lunch/hours; both
write the whole record back** so neither wipes the other's fields. Every other page reads it.

Before 2026-08-17 **seven pages each had their own hardcoded office array** — adding a location in
Admin changed nothing anywhere else, and the copies had drifted (`documents.html` and `home.html`
listed a "Las Cruces FOLC" that has never existed). If a page needs offices, call `PH.officeNames()`.
Pages holding per-office DATA (dashboard, Enter Production) append any office they don't know about
with zeros so it shows up and can be filled in, rather than silently ignoring it.

### V1 pages
| File | Purpose |
|---|---|
| `v1/home.html` | **Home** — the daily landing page. Personalised section tiles, an **"Updates for you"** feed filtered by role/team/location. |
| `v1/index.html` | **Production Dashboard** — location-scoped. **Production LEFT, Starts RIGHT** (production is their headline number), MTD by default with a year toggle + month picker, production-days tiles, one toggled bar chart that **opens on Production**, and an all-office **leaderboard ranked by production %**. |
| `v1/production.html` | **Enter Production** — the few boxes a manager types each month. Writes back to the SharePoint workbook and **drives the dashboard**. Goals editable only with `manage`. |
| `v1/schedule.html` | **Schedule** — weekly board: which office is open each day and which doctor is where. Enforced read-only for view-only roles. |
| `v1/marketing.html` | **Marketing** — Kanban board (Ideas→Planned→In progress→Done, scored on arrival in Done) **plus a month calendar overview** at the bottom. |
| `v1/documents.html` | **Documents** — live: real SharePoint folders/files via `docs.js` (add, link, new folder, remove to recycle bin). Sandbox: the old demo (sample files, two-way sync viewer). **Collapsed by default.** |
| `v1/team.html` | **Team** — who's-who directory built from the practice's REAL roster: photo, preferred name, role, office, brand, tap-to-call, tap-to-email. |
| `v1/admin.html` | **Admin Console** — People · Teams & Access · Document Sections · Locations. |
| `v1/user.js` | **The signed-in person.** SINGLE source of truth for people, permissions and the nav. Avatar + My Profile. |
| `v1/tour.js` | Guided-walkthrough engine. Steps can switch tabs; tours **chain across pages**. |

---

## 3. Design system (V1 tokens)

```
--navy:#0F2A4A  --navy2:#25456e  --teal:#149B96  --teal2:#2BC0B8
--teal-soft:#E5F4F3  --teal-600:#0F827E
--ink:#1F2D3D  --soft:#56627A  --line:#E4E8EE  --canvas:#F4F6F8
--good:#2E9E6B  --good-soft:#E7F4EE  --bad:#D7503A  --bad-soft:#FBEAE7
--amber:#F2A03D  --blue:#1f6f9e  --blue-soft:#E3F0FA  --purple:#6b3fd0
Font: Inter. Radius ~14px. Soft shadows. maxw 1000–1180px.
```
Every page: amber **PROTOTYPE** ribbon · navy header with the **logo mark** + "V1 preview" pill + the
**avatar** (from `user.js`) · `.v1nav` tab bar (horizontal-scroll on mobile).

### Logo & name (renamed to Home-Brace 2026-08-08)

The app is **Home-Brace**. The mark is a **white house outline with a braces archwire across it**
(brackets on a wire) on a teal-gradient square — supplied by Cory as finished artwork.

- **Source of truth: `~/Documents/homebracelogoV2.png`** (1254², full-bleed square, no margin,
  no rounded corners). V1 of the artwork was rejected — always use **V2**.
- `assets/logo-mark.png` (512²) — the header mark, rendered at 34×34.
- `assets/favicon.png` (256²) + `assets/icons/{favicon-32,icon-512,apple-touch-icon}.png`,
  all re-exported from the V2 source with Pillow.
- The artwork is a hard square, so the header rounds it in CSS:
  `.mark img{border-radius:9px}`. Don't bake rounding into the PNG.
- **Do NOT redraw this mark as SVG.** A hand-traced SVG version was rejected outright.
- Wordmark: **"Home-"** then **"Brace"** in `--teal2`, markup `Home-<i>Brace</i>`
  (`.brand i{font-style:normal;color:var(--teal2)}`). On light backgrounds "Home-" is `--navy`.
- Tagline from the logo lockup: **Centralize. Connect. Grow.** (used on the social card).
- `assets/og-image.png` (1200×630) is the **link-preview card** and is a PNG, so a
  find-and-replace rename will NOT touch it. It still said "PH / Practice Hub / Summit
  Orthodontics" for a while after the rename. Rebuild it whenever the name or mark changes.
- **No practice name in the chrome.** The placeholder "Summit Orthodontics" was removed 2026-08-08.
  There is no umbrella name — the practice runs three brands (FFO/Farnsworth, Sunflower, LCO) — so
  `PRACTICE` in `assets/app.js` is `""` and the header shows only the wordmark. Don't invent one.
  The root site's eight fake "Summit …" offices were renamed to the real eight: Carlsbad, Clovis,
  Hobbs, Cruces LCO, Cruces FFO, Lubbock, San Angelo, Mansfield.
- **All** shared assets carry a `?v=…` query (currently `hb39`) — **bump it** when editing `assets/app.js`,
  `assets/data.js`, `assets/styles.css`, `v1/user.js`, `v1/tour.js` or `v1/celebrate.js` —
  browsers cache them hard and will silently serve the old copy otherwise. This bit us twice.

---

### Entra app registration (created 2026-08-19)
| | |
|---|---|
| Tenant | **Farnsworth Family Orthodontics** |
| Directory (tenant) ID | `edb81e45-7fa8-4147-982f-2f31c6298086` |
| Application (client) ID | `2122a06f-b6e9-4618-9106-3b6d6a84b5eb` |
| Account types | Single tenant |
| Redirect URI | `http://localhost:8790` (SPA) — add the live URL when hosted |
| Client secret | **none, and don't add one** — a SPA can't hold a secret |
| SharePoint host | **`omegaorthodontics.sharepoint.com`** (admin: `omegaorthodontics-admin…`) |
| Cory's role | **SharePoint Administrator** — enough to build sites/lists, **cannot** grant consent |

Both IDs are **public by design**: a browser app ships them in its JavaScript. They are not secrets.
Cory has an admin account (`Consult@farnsworthorthodontics.com`) with App Registration rights.

**Delegated Graph scopes needed:** `User.Read` (sign-in), `Sites.ReadWrite.All` (lists, documents,
the workbook), `User.ReadBasic.All` (so new hires appear before first login).

⚠️ **Admin consent is REQUIRED and Cory cannot grant it.** All four scopes show "Admin consent
required: No", but that's Microsoft's *default* — this tenant has **user consent switched off**, so
sign-in is blocked until a Global/Cloud Application Administrator clicks Grant admin consent. Proven
three ways: greyed button on App registrations, greyed on Enterprise applications, and the
`/adminconsent` URL returning "Need admin approval".

⚠️ The tenant's SharePoint host is **omegaorthodontics**, not farnsworth — the tenant predates the
Farnsworth branding. Relevant to the which-tenant-is-master decision.

⚠️ Still unresolved: the group is across **multiple tenants**. Single-tenant is correct anyway —
multi-tenant would give one disconnected hub per tenant, not one shared one. Consolidation is still
Phase 0.

---

## 4. `v1/user.js` — people, permissions, nav, profile

**This is the spine of the app. Read it before touching any page.**

### People
`PEOPLE[]` holds **five real staff** used as demo logins (the practice sent a real User Profile
sheet). Note **many staff hold dual roles** — `role` is often a combination:

| id | Person | Role | Access highlights |
|---|---|---|---|
| `admin` | **Priya Tatum** (made up) | **COO (Admin)** | everything `manage` |
| `om` | Gabriela Garrison (made up) | OM / Clinic Lead, Carlsbad | production `edit`, schedule `edit` |
| `doctor` | Dr. Clara Coleman (made up) | Associate Doctor, rotates | dashboard `view`, schedule **`view`** |
| `tc` | Quinn Quill (made up) | TC, Hobbs | schedule `view`, documents `add` |
| `staff` | Camila Calder (made up) | Clinical Assistant, Carlsbad | schedule `view`, documents `view` |

Heather's title is exactly **"COO (Admin)"** — she is the COO *and* the app's administrator.
Not "Practice Administrator". Don't relabel her.

### Permission levels
`none < view < add < edit < manage` (`RANK`). Sections: `dashboard`, `production`, `schedule`,
`marketing`, `documents`, `team`, `admin`.
- `PH.can(section)` → level · `PH.atLeast(section,'edit')` → bool · `PH.offices()` → `'all'` or list.

**Each section only offers the levels that DO something** (`SEC_LEVELS` in admin.html; anything
stored outside the allowed set is clamped by `clampAccess()`). The user asked for this after I
admitted the grid was showing five choices where two or three were dead:

| Section | Choices offered | What they mean |
|---|---|---|
| Dashboard | None · View | View = see the numbers **for their offices** |
| Enter Production | None · **Enter** · **Enter + goals** | `edit` = type the actuals; `manage` = also set main/stretch goals |
| Schedule | None · View · Edit | View = read-only rota; Edit = assign doctors, hours, offices |
| Marketing | None · View · Edit | View = read-only board; Edit = move cards + score results |
| Directory (Team) | None · View | contact cards |
| Admin | None · **Full control** | a read-only admin console isn't a thing |
| **Document sections** | the full ladder | View · **Add files** · Edit · Manage — this is where "Add" earns its place |

Per-section wording lives in `SEC_SHORT` (grid square) and `SEC_DESC` (picker description).
The grid corner reads **"Teams ↓"** and the Team section's column is **"Directory"** — they used to
both say "Team" and were indistinguishable.

### ONE nav (never build a per-page nav again)
`PH.nav(activeKey)` renders the tab bar on every page from one ordered list:
**Home · Dashboard · Enter Production · Schedule · Marketing · Documents · Team · Admin**.
The user complained the menu **reordered itself** between pages. A tab appears only if `atLeast()`
passes; **Enter Production requires `edit`**, so people who can't type numbers never see it.

⚠️ **`user.js` must be loaded in `<head>`** (before any page script) or `PH` is undefined.
⚠️ A `location.reload()` in a persona setter needs a `booted` guard or it **reload-loops**
(this actually happened on `production.html`).
⚠️ **`setMe()` redirects to `home.html` when the person you just became can't open the current
page** — otherwise switching from Admin to a Doctor left them sitting on the Admin console.

### My Profile (avatar → top right of every page)
The split the user specified, exactly:
- **Theirs to edit:** **photo** (real upload: file picker **+ drag-and-drop**, centre-cropped to
  256px, stored as a data URL in `localStorage.ph_me_<id>`), **preferred name**, **contact phone**
  (Microsoft does NOT hold this), **About me**.
- **From Microsoft 365, locked:** first name, last name, email, employee ID.
- **Set by your admin, locked:** role(s), team(s), location(s), region, brand, status.

`PH.faceStyle(p)` / `PH.face(p)` draw a person's picture (photo if set, else coloured initials) —
use them anywhere an avatar appears. `PH.name(p)` respects **preferred name**.

---

## 5. Page detail

### 5a. `v1/index.html` — Production Dashboard
**Rebuilt visually 2026-08-08 on the `-3` workbook.** Their note: *"these people are used to looking
at numbers on an excel and are visual learners… lets make it visual, they want to pull it up and tell
without much reading."*
- **Two big mirrored gauges** (`gauge()` / `gauges()`) — 🦷 **Starts** and 💰 **Production** in the
  same visual language: huge number, huge %, a fat progress bar with a **GOAL** mark and (production)
  a **STRETCH** mark, a colour band (green ≥100 / amber ≥90 / red below) and a one-line verdict
  ("✅ 28 starts ahead of goal"). The wall of small KPI tiles is gone.
- **Goals live in the same tile in small type** — "Main goal $1.51M · Stretch $1.67M (100% there)",
  plus **per day vs needed per day** for both metrics (their sheet tracks both) and days worked.
- **CELEBRATIONS** (`v1/celebrate.js`, canvas, no libraries): **fireworks** when the main goal is hit
  (their row 18), **confetti** for stretch, **both** when both. Fires once per office+period per
  session (`partied` Set) plus a **"Celebrate again"** button on the banner. Works on every office
  page *and* All Offices. Today: Carlsbad, Cruces LCO and San Angelo hit both; the group, Clovis and
  Hobbs hit main; Cruces FFO, Lubbock and Mansfield hit neither — a good spread for the demo.
- **"This month" = the newest month with any production that isn't fully worked** (`partial()`).
  It used to require `0 < done < days`, which broke for **Clovis and Hobbs**: they had August
  production but hadn't typed in any completed days, so the dashboard fell back to showing **July**
  while every other office showed August. When days worked aren't logged, the month is still "this
  month" but goals are **not** pace-scaled — it compares against the whole-month goal and says
  "days worked not logged yet" so nobody misreads a low percentage.
- **Partial months are handled honestly.** August is part-worked, so `live()` counts only **finished**
  months for the year, `partial()` finds the in-progress one, and in MTD view `paceRatio()` scales
  the goal to the days actually worked — otherwise every office looks catastrophic on the 2nd of the
  month. The wording switches to "ahead/behind **pace**" and shows "4 of 8 days".

**Round 2 of their feedback (2026-08-08):**
- **Production days** is one visual line (`daysTiles` → `.daycard`): "52 of 52 days worked" + a bar +
  a % + day pips when the count is small. The "days left remaining this year" tile is **gone**.
- **Starts chart now has last-year bars**, same as production, and the **starts/production toggle**
  sits on that one chart. Their words: *"comparison vs last year less important for lower level
  staff, but needs to be there"* — so it lives on the bottom chart, not in the headline tiles.
- **Look back at any finished month** — a "Look back at a month…" select next to This month /
  Year to date. A past month is judged against its **full** goal (no pace scaling).
- **Combine offices** — "➕ Combine offices" turns the chips into multi-select. **Bug fixed
  2026-08-08:** `isAll` (sel==='ALL') took precedence over combine mode, so starting from the
  All Offices tab the chips never selected and the view never changed. `isAll` is now
  `sel==='ALL' && !combine`, chip state reads from `combined` whenever combining, and picking
  nothing shows a "pick the offices you want to add together" prompt. It picking Carlsbad +
  Clovis + Hobbs shows one combined set of numbers and one combined celebration. **Permissioning is
  implicit**: you can only combine offices you can already see, so a single-office manager has
  nothing to combine and leadership can combine anything. No new permission level was invented.
- **Starts stretch is DERIVED.** Their workbook has no starts stretch goal, so it uses the same reach
  as production (`stretchRatio = production stretch ÷ production goal`) — e.g. San Angelo goal 310 →
  stretch 341. If they add a real starts stretch row, use theirs instead.
- **Last-year starts are DERIVED too**: 2025 production ÷ 2025 average case fee (+ Medicaid at its
  own fee). Stated in the chart legend. No such row exists in the workbook.
- Gauge marker labels are staggered when GOAL and STRETCH are close — they used to overlap and read
  as "GOALSTRETCH", which is why they thought stretch was missing.
- **Bug fixed:** All Offices showed **January** as the current month, because the group summed every
  office's scheduled days including months they never reported. `group()` now rolls up only each
  office's finished months plus its in-progress one.

#### (previous notes)
**Their written feedback sheet, all of it, implemented:**
1. **Starts first**, then Production — two stacked sections (`🦷 Starts`, `💰 Production`).
2. **Toggle the bottom bar chart between Starts and Production** (`chartMode`, `chartToggle()`).
3. **Defaults to MTD**; **toggle to Year to date** (`period='mtd'|'ytd'`, `periodBar()`).
4. **Production days scheduled** and **completed** tiles (+ days left) via `daysTiles()`.
5. **Main AND stretch goals** — card shows % of main with % of stretch beneath; chart draws a
   **dashed main-goal line** and a **dotted stretch line**.
6. **Last-year column** — grey 2025 bar beside each 2026 bar.
7. **Removed** the "5 of 8 offices are ahead of goal…" ribbon.
8. All-Offices page **mirrors an office page**, with the **leaderboard** as the bottom section,
   **best on top** (ranked by **% of starts goal**), including **production days remaining**.
9. **Location-scoped** (their later note): a persona sees only its own offices. One office → lands
   straight there, no All-Offices tab, no leaderboard. No access → a clear panel.

**Data is REAL**, parsed from `2026 PRODUCTION DASHBOARD (New)-2.xlsx` (openpyxl is NOT installed —
the xlsx was unzipped and the sheet XML parsed directly).
- Production `act` = their **"2026 Actual TC ONLY + Medicaid Production"** row (the row their goal
  comparison uses — *not* the adjusted-net row). `goal`, `stretch`, `ly` (2025 net + 2025 Medicaid),
  `days`, `done`.
- Starts `sGoal` = "Needed Number of Starts per day" × "Number of Production Days (2026)";
  `sAct` = that goal + their "Current # of Starts Ahead or Behind Goal" row. Since hc359 (11/12/2026) the dashboard lays
  OrthoFi's count (contracts signed) over `sAct` from November 2026 (v1/startsofi.js); earlier months stay this estimate.
- **Templates differ per office.** Medicaid offices (Carlsbad, Clovis, Hobbs, Cruces LCO) use
  "2026 Total Production Goal (TC + Medicaid)"; TC-only offices (Lubbock, San Angelo, Mansfield,
  Cruces FFO) use "2026 TC Production Goal". **Match labels flexibly, never fixed row numbers.**
- **A month counts only when it has BOTH an actual and a goal** (`live()`). Mansfield has production
  from January but goals only from **April** — get this wrong and it reads 154% instead of 92%. With
  this rule **every office reconciles exactly** with their own tracking row.
- **Workbook reconciliation (re-checked on the `-3` file, 2026-08-08):** the earlier "total skips
  Mansfield" error is **FIXED** in their new version — January to June now match the eight office
  tabs **to the cent**. What remains is **July $16,273 low** and **August $26,638 high** on the
  Dashboard tab versus the office tabs, most likely a total not yet stretched across the two Cruces
  columns. The page footer says exactly this. **Re-verify this claim whenever they send a new
  workbook — do not leave a stale accusation on screen.**

### 5b. `v1/production.html` — Enter Production
- Four boxes: TC net production, Medicaid (if the office bills it), adjustments, completed days.
  Maths (totals, % of main, % of stretch, per-day) updates live.
- **Editing dashboard data is a permission** (their words): `production` `edit` = type the monthly
  actuals; **`manage` = also set the main and stretch goals**. Without `manage` the goal boxes render
  as locked read-only inputs reading *"Set by leadership — you can't change this."*
- **Medicaid is a COUNT × a CASE FEE**, not a dollar entry (their ask, and how the workbook works:
  row 6 × row 42 = row 17). The form takes **Medicaid starts** and shows a live
  "16 starts × $4,200 = $67,200" line. The **case fee is leadership-only** (`canGoals()`, i.e.
  `manage`) and applies to **every month at that office**; managers see it locked.
- Edits persist to `localStorage.ph_prod` as `{tc,mds,fee,adj,dys,goal,str,_total,_days,_goal}`;
  `index.html` applies `_total`/`_days`/`_goal` on load. **Store the computed `_total`** — deriving
  it in the dashboard silently dropped the Medicaid portion once.

### 5c. `v1/schedule.html` — Schedule (rebuilt 2026-08-08)
**The OFFICE carries the colour, not the doctor** — their explicit instruction. `PALETTE` holds the
exact colours they named: Carlsbad **Hot Pink**, Mansfield **Purple**, San Angelo **Sky Blue**,
Clovis **Highlighter Orange**, Hobbs **Lime Green**, Lubbock **Highlighter Yellow**,
Cruces LCO **Light Pink**, Cruces FFO **Light Orange**. **Doctors have no colour** and no colour
picker — a day is tinted by its office.

**Date-keyed model** (this is why it was rebuilt): `sched['2026-08-10']['Carlsbad'] = {p,s,e} |
{ydot:true} | {closed:true}`, persisted to `localStorage.ph_sched`. The old model was one generic
week, which could never hold a year.

- **Opens on MONTH view** — that's where she works. Week is kept for day-to-day detail.
- **Yellow Dot / Closed are one tap from the calendar.** `+ Add / set day` on any month day opens the
  office picker, and each office row has **Yellow Dot** and **Closed** buttons (`quick()`) beside it,
  so a day can be set without going through the doctor step. The full editor still offers both too.
- **Filter by office AND/OR doctor** — both filters work in either view.
- **Yellow Dot Day de-select closes the office** (`markYdot`): tapping it once sets Yellow Dot,
  tapping again turns it off and sets **Closed**. Yellow Dot = open, no doctor; Closed = not open.
- **Half day is 8:00–2:00** (`HALF`), with a one-tap button (plus Full day 8–5).
- **Lunch is optional** — an office can have **no set lunch** (`lunch:null`, shown as "no set lunch").
  Lubbock and Cruces FFO are seeded that way.
- **No "build out the year" button** — they didn't want it. `buildYear()` survives only as the demo
  **seed** so the calendar isn't empty. The way you actually build the calendar is **Month view →
  `+ Add` on any day → pick the office → pick the doctor and hours** (`addTo`). She will live in
  Month view, so that flow is the primary one.
- `PATTERN` deliberately leaves some open days with **nobody rostered** (Clovis Sat, Lubbock Fri,
  Cruces FFO Sat) so real **Yellow Dot Days** appear — previously every day was covered and she
  couldn't see the feature. Yellow Dot is bright `#FDE047` with a dot marker in both views, and
  there's a colour key above the board.
- **Counters** (`tally`): doctor days per doctor, days covered per office, and doctor×office — each
  for **the displayed month and the whole year**, with bars.
- Availability guard still applies: a doctor already booked elsewhere that date is greyed out.
- Read-only enforcement unchanged (`canEdit`, view-only banner, hidden add/build buttons).

### 5d. `v1/marketing.html` — Marketing
- Kanban `STAGES`: 💡 Ideas → 🗓️ Planned → 🚀 In progress → ✅ Done. Drag-and-drop **or** ◀ ▶.
- **Landing in Done asks "How did it go?"** (`askResult`) — 🟢 Good / 🟡 Mixed / 🔴 Underperformed.
  Never auto-score; the user caught that.
- **Exact dates** — `<input type="date">`, stored ISO (`2026-08-12`), displayed via `niceDate()`.
- **Calendar overview at the bottom** (`renderCalendar`): month grid, campaigns on their real dates,
  colour-coded by type, finished ones carry their result dot, today outlined, ‹ › + Today nav, and an
  **"No date yet"** row of undated cards you can tap to schedule. `TODAY` is pinned to 2026-07-28 so
  the mockup is stable.

### 5e. `v1/documents.html` — Documents
- Persona-aware; persona persists via `localStorage.ph_viewas`.
- **Folders start COLLAPSED for every person** — the user asked for this twice (they were expanded
  at first). `openSet` starts as an empty Set and is **reset to null on every persona change**, so a
  new sign-in never inherits someone else's open folders.
- **Add a document** asks the audience: **location AND team must both match** (`Everyone` /
  specific locations / specific teams) with a live "who will see this" line.
- **Team-restricted files are actually hidden** (`teamScopeOK`) — a file with `scope:'team'` carries
  a `teams` string and is matched against the viewer's team. Regression to avoid: Front Desk could
  once see the **Payroll Tracking Sheet**. Chips read "HR, Managers only" so it's obvious why.
- **Live two-way sync viewer** (`openDoc`): two panes ("In Home-Brace" / "Microsoft drive") over
  one shared model; typing in either updates the other; "Someone edits on the drive →" simulates an
  external change. Demonstrates one file, two doors — never a copy.
- Sections the admin created appear here automatically (`customSecs`, `localStorage.ph_docsecs`).

### 5f. `v1/team.html` — Team
- Built from the practice's **real roster** (`STAFF[]`, 70 people, from
  `Centralized Hub Ideas(User Profile).csv`): real **roles** (Clinical Asst, Front Desk, TC,
  OM/Clinic Lead, Financial Coord, Mktg Liaison combos, Clinic Lead, Records Tech, Associate Doctor,
  Owner/Doctor, COO, CSO, Marketing Director), real **offices**, real **brands**, real emails where
  supplied (others chipped **sample**).
- **Preferred name** is the display name (from the sheet's nicknames — Lexi, Haley, Liz, Emmy — or
  the person's own profile setting), with the legal name underneath.
- Search across name/nickname/role/office/brand/team/phone; filter chips per office + Doctors +
  Leadership; tap-to-call and tap-to-email; the signed-in person's card is outlined "You" with a
  shortcut to edit their profile.
- **This replaced a fabrication.** An earlier version listed a "Staff Directory" app tool that the
  practice never had — the user caught it. They liked the idea, so it was built for real. **Do not
  invent sections or tools they haven't asked for.**

### 5g. `v1/admin.html` — Admin Console
**Four tabs** (`window.AD`), all client-side demo state.

**TOOLS vs DOCUMENT SECTIONS — the user's mental model, get this right:**
- **`TOOLS`** = real app features: Dashboard, **Enter Production**, Schedule, Marketing board,
  **Team**, Admin. **Fixed** — admins only choose *who gets them*. Marketing is a board, **not** a
  document folder; never list it beside HR.
- **`DOCSECS`** = the folders inside **Documents** (HR, Office Docs, Office Forms, Vendors,
  Insurance/W-9, End-of-Month + any the admin creates). **Admins create these freely.**
- **Locations and brands are FOLDERS inside a section, never sections themselves.**

1. **People** — the real 70-person roster, synced from Microsoft. Admin sets **team(s), location(s),
   status** only. Row → profile modal (synced vs admin-managed vs self-service, live "what they can
   access" preview).
2. **Teams & Access** — matrix of **TEAMS × (tools + doc sections)**, grouped headers. **Tap a cell
   → pick** (choices vary per section, see above). A person on two teams gets the **best** level.
   **Teams are editable**: "+ Add team", and a ✎ on each row to rename or delete. `TEAMS` is
   persisted to `ph_teams`; renaming rewrites the team on every user and every section audience.
   **A new team appears as a row immediately; a new document section appears as a column
   immediately** (both verified) — that's the whole point of the grid.
3. **Document Sections** — create/edit/delete sections: name, icon, structure
   (`plain` | `byLocation` → auto folder per office | `byBrand`), plus audience
   (`locMode`/`locs` + `teamMode`/`teams`). **+ Add file asks who can open it** before saving,
   defaulting to the folder and warning when it's an exception. Persisted to `ph_docsecs`, so new
   sections appear in Documents and as matrix columns immediately. "Reset to defaults" for demos.
4. **Locations** — the practice is expanding, so admins add offices themselves (name, brand, state,
   time zone). **States are all 50 + DC, spelled out** (`STATES`); **time zones are spelled out**
   (`TZS`: Eastern/Central/Mountain/Mountain-Arizona/Pacific/Alaska/Hawaii) with `TZSHORT` for the
   compact badges on the schedule board. Both are `<select>`s, not chips — 51 chips is not a UI.
   `LOCS`, `DEFAULT_LOCS`, persisted to `ph_locations`. **Always call `LOCATIONS_OF()` /
   `BRANDS_OF()`** — never hardcode a location list. Adding an office immediately creates its Office
   Docs folder and appears on people's location chips.

**There is no "Roles" tab.** It was removed — the user found it confusing and redundant.
**One rule: team = what you can do; location = whose offices you see.** Do not reintroduce roles as
a permission object (`role` on a person is now just a job title from their sheet).

### 5h. `v1/tour.js` — the walkthrough
- `Tour.init(steps, {key, title, launch, next})`. Steps: `{sel, title, body, pre?}` — `pre()` runs
  first (e.g. `AD.tab('access')`) then the target is spotlighted.
- **`opts.next` chains tours across pages** (via `sessionStorage.ph_tour_auto`), so the COO can walk
  the entire app unaccompanied: Home → Dashboard → Enter Production → Schedule → Marketing →
  Documents → Admin. Admin has its own 10-step **"Teach me the admin side."**
- Spotlight uses **instant** scroll + **double `requestAnimationFrame`** before measuring — with
  smooth scroll the hole landed in the wrong place (the doctor step bug).
- Launcher is **click-only, never auto-start**.

---

## 6. Rules learned the hard way (violate these and the user notices)

### Every section must actually enforce its level
Gaps found by auditing rather than by the user, and now closed: **Marketing had no enforcement at
all** (anyone who could open the board could drag cards and score results). It now gates
`add`/`open`/`move`/`dropTo`/`pickRes`, drops `draggable`, hides the arrows, the "+ Add" buttons and
"+ New idea", renders result chips as `<span>` not `<button>`, and shows the read-only banner.
**When adding any new interactive surface, gate it the same way.**

### One gate, in user.js — never per page
`PH.nav('<key>')` (which every page already calls) runs `guard()`. If the person fails that
section's `show()` rule it paints a **"You don't have access"** panel and adds `body.ph-locked`;
CSS then hides every other child of `.wrap`, so it holds even if the page re-renders later.
**Hiding a nav tab is not access control** — anyone can type the URL. Audit 2026-08-08 found
Admin, Marketing, Documents and Team all fully readable that way (the Admin console handed out
every name and email). Any new page gets this free as long as it calls `PH.nav()`.
Note this is client-side only — right for a mockup, but the real build must enforce server-side.

### Permissions must be ENFORCED, not just displayed
A Doctor with **View** on the schedule could still edit it. Any page rendering editable UI must gate
it: `const canEdit=()=>!window.PH||PH.atLeast('schedule','edit')`, early-return from **every**
mutating entry point, add `body.ph-view-only` (hides pencils/add buttons, kills hover/cursor) and
call `PH.readOnlyBanner('.wrap','schedule')`.

### Never click-to-cycle
"Tap repeatedly until the right value appears" was called out as unintuitive. Always **tap-to-pick**:
one tap opens a `.pk` menu showing **all** options with a plain-English description and a ✓ on the
current one; one tap picks. Implemented as `openPk`/`pickLevel`/`pickAud` (admin) and `pickRes`
(marketing). Multi-value fields are **tappable chips**, never free text.

### Nothing consequential happens silently
Dropping a card into Done **asks** for the result. **+ Add file** asks who can open it. If a new
action shares or scores something, it must prompt.

### Don't invent things
The fake "Staff Directory" and my invented "Heather Farnsworth" were both caught. Use their real
data; where something is a placeholder, **label it** (e.g. emails chipped "sample"). If asked who
someone is or what a role should be, **ask** rather than guess.

### Other standing preferences
- No native `alert()`/`confirm()` — they block automation and feel dated. Use in-page modals.
- Show July/current month as in-progress rather than omitting it.
- Dashed **per-bar** monthly goals, not one flat line across the year.
- Keep the home page to ~5 tiles.
- Don't put explanatory asides into permanent UI labels — put them in tour steps.
- Keep V1 pages self-contained; match the token set.
- Commit style: short imperative subject scoped by page (`V1 Admin: …`).

---

## 7. Verifying work

```bash
# preview_start {name:"practice-hub"} → http://localhost:8790/v1/<page>.html
```
- After **every** change: `read_console_messages` (expect zero errors) + screenshot the page.
- Syntax-check inline scripts quickly:
  `node -e "..."` wrapping each `<script>` body in `new Function(...)`.
- Navigation in the preview is racy — assign the full URL then screenshot.
- The tour places its popover on a double rAF, so **don't** drive it with a synchronous loop; step
  with delays or verify each step's selector resolves.
- Demo state lives in `localStorage`: `ph_viewas`, `ph_me_<id>`, `ph_prod`, `ph_docsecs`,
  `ph_locations`. Clear them to reset a demo.

---

## 8. PRODUCTION ARCHITECTURE — how sign-in & users actually work

Production must use **their existing Microsoft licenses**.

**OPEN DECISION (2026-08-08):** the practice is deciding whether people can *also* be created
directly in the hub, or **only** in Microsoft. **Microsoft-only is confirmed; hub-side creation is
"maybe".** The mockup currently reflects Microsoft-only: Admin → People has no "+ Add person", just
a **"Someone missing?"** explainer (`whyNoAdd`). If they say yes to both, re-add a create flow there.

**THE HUB OWNS ITS OWN PERMISSIONS.** (Corrected 2026-08-08 — an earlier draft of this
file said permissions came from Entra security groups. That is WRONG and the user rejected it.)

- **The hub has its own user list, its own teams, its own access rules.** Everything in the Admin
  console — People, Teams & Access, Document Sections, Locations — is the hub's own data, managed by
  the practice, not mirrored from Microsoft. Do not push permission decisions into Entra groups.
- **Microsoft is used for exactly two things:**
  1. **Signing in.** "Sign in with Microsoft" (Entra ID) so nobody needs another password. Needs only
     the delegated `User.Read` scope.
  2. **Knowing a new person exists.** When IT creates a Microsoft account, that person should appear
     in the hub automatically.
- **How auto-creation works (recommended: both):**
  - **Just-in-time on first sign-in** — an unknown but valid Microsoft account signs in, the hub
    creates their record from the token (name, email), sets them to **no access**, and flags them in
    Admin for the admin to assign a team + location. Requires nothing from IT beyond sign-in.
  - **A periodic staff-list sync** (`User.ReadBasic.All`) so new hires appear in Admin *before* they
    first log in, and leavers show as inactive.
- **Offboarding is automatic:** disabling the Microsoft account blocks sign-in, so hub access ends
  without anyone touching the hub.
- **Which fields come from where:** name + email + (optionally) employee ID arrive from Microsoft at
  creation. **Team, location, status and every access level are the hub's own.** Preferred name,
  photo, phone and About me belong to the person.

| Mockup concept | Production reality |
|---|---|
| Sign-in | Entra ID (`User.Read` only) |
| New person appears | JIT on first sign-in + optional staff-list sync (`User.ReadBasic.All`) |
| Teams & access levels | **The hub's own data** — not Entra groups |
| Documents & folders | SharePoint document libraries; folder permissions per group/location |
| "Who can see this" | The hub decides (team AND location), then requests the file from SharePoint |
| Two-way sync | It IS the same file — hub links/embeds it; Office-for-the-web for in-hub editing |
| "Updates for you" | Power Automate: file added/changed → notify matching group |
| Dashboard | Excel on SharePoint via Graph (or the Excel web part) |
| Schedule | One SharePoint List via Graph |
| Marketing board | Microsoft Lists (board view) or Planner |

**Recommended build path (hybrid):** storage/permissions/identity 100% Microsoft; front-end = a small
custom web app with the mockup's UX on **Azure Static Web Apps (free tier) inside their tenant**,
signing in with MSAL.js. Plain SharePoint pages are the zero-code fallback but look like SharePoint,
and adoption is the whole game. **Hard prerequisite: one tenant (below).**

### Deployment reality (the long pole)
- The group is split across **multiple M365 tenants** run by **3 different IT companies**; the live
  KPI workbook sits in yet another. ~9 licences today — most staff have **no work email**.
- SharePoint/Teams/permissions **cannot span tenants** → **Phase 0 = consolidate into ONE master
  tenant**, adding all brand domains so per-brand email survives.
- **Licensing:** Frontline **F1 (~$2.25)/F3 (~$8)** for deskless clinical staff + **Business
  Standard (~$12.50)/E3** for admins, leadership, doctors, managers.

### Rollout game plan — for Cory only, do NOT put this in the mockup
**Phase 0 (wks 1–4):** CEO picks the master tenant + names its global admin; wrangle the 3 IT
companies; add domains; licence everyone; create Entra groups matching the hub's teams.
**Phase 1 — managers first (wks 4–8):** load their REAL content and live workbook; onboard the ~10
managers + 4 doctors personally (the built-in tours do the teaching); they run their week in it;
weekly friction-fix loop with the COO. Managers must love it before staff see it.
**Phase 2 — everyone (wks 8–12):** managers announce it office-by-office (not corporate email);
staff sign in on phones; **new documents go only to the hub** so checking it becomes necessary;
notifications pull people back.
**Adoption metrics:** % staff signed in weekly · docs opened via hub vs texted · schedule questions
to managers (should drop) · EOM reports on time.

Answers to the friend's original 8 brief questions: `~/Downloads/Home-Brace - Response to Design
Brief.docx` (regenerate via the gitignored `build-response-doc.js`).

---

## 9. Status & open questions

**Done and verified:** everything in §5. Real production + starts data reconciled to their workbook;
real roster and roles; permissions enforced and location-scoped; profile with photo upload, preferred
name and editable phone; chained walkthroughs on all pages; admin can create sections and add
locations; mobile verified at 375px on every page.

### Workbook reconciliation — full re-audit 2026-08-17
Verified with a **label-driven** parser (row numbers differ between tabs — see below).
**44 series across all 8 offices, zero mismatches**: actual production, main goal, stretch goal,
scheduled days, completed days, Medicaid starts, last-year production, case fees.

**`Sites.ReadWrite.All` does NOT allow creating lists.** Verified 2026-08-28: reading a site works,
`POST /sites/{id}/lists` returns **403 Access denied**. Creating lists needs `Sites.Manage.All`.
**Do not request it.** The app should never create schema at run time - make each list once, by hand,
in the SharePoint UI, and the app then reads and writes ITEMS, which `Sites.ReadWrite.All` covers.
This keeps the app's permissions as small as they can be and avoids another IT consent round.

**HEATHER VERIFIED THE MOCKUP'S NUMBERS.** `v1/snapshot.json` is the hand-imported set she
reviewed against her own workbook and confirmed correct. It is the **reference** for the live
Graph reader, not a draft. If `workbook.js` ever disagrees with it, the live reader is wrong -
do not rewrite the figures or "simplify" a derivation to make a difference go away.

**Exact row labels for actual production (confirmed against the live file 2026-08-28):**
- Medicaid tabs (Carlsbad, Clovis, Hobbs, Cruces LCO): **`2026 Actual TC ONLY + Medicaid Production`**
- TC-only tabs (Lubbock, San Angelo, Cruces FFO, Mansfield): **`2026 Actual TC Net Production`**
- **The trap:** Medicaid tabs ALSO carry `2026 Actual TC Net Production (Non-Medicaid)` - a subset,
  not the total. Match the Medicaid label first AND exclude `non-medicaid`, or every Medicaid
  office silently understates.
- Other labels, identical across both layouts: `2026 STRETCH Production Goal[ (TC + Medicaid)]`,
  `Number of Production Days (2026)`, `Completed Number of Production Days`.
- Starts labels DIFFER: TC-only says `Current # of Starts (Ahead/Behind) TC Goal`; Medicaid says
  `Current # of Starts Ahead or Behind Goal`.

**Two different tab layouts.** Carlsbad / Clovis / Cruces LCO / Hobbs carry Medicaid rows
("Total Production Goal (TC + Medicaid)"). Cruces FFO / Lubbock / Mansfield / San Angelo have no
Medicaid at all and use "2026 TC Production Goal". **Never read these tabs by row number** — an
earlier pass did and silently compared the wrong rows. Match on the column-A label.
Note Cruces FFO's tab is titled **"CRUCES (LEGACY)"**.

**In the workbook, deliberately NOT in the app** (raise with Heather before the build):
- **Roswell** — a 9th office named in 4 places on the Dashboard sheet, no tab, no data yet.
- **Retainer Insurance** — monthly count per office (Dashboard r45–54).
- **Average Production per Day: 2026 vs 2025 vs YOY** table (Dashboard r32–42).
- **2024 baseline** — 2024 net production, 2024 Medicaid production, 2024 production days.
- **Comfort/Rebond % of Total Appointments** and **OECD (Over Estimated Completion Date)**.
- **Total Starts / Total Debands / Difference** — YTD single values per office.
- **Number of NPE (2022)** — New Patient Exams, only on the Cruces FFO and Lubbock tabs.
- Five unlabelled numbers at Dashboard B26:B30 (look like case fees; nothing identifies them).

**Two judgement calls that need Heather's sign-off:**
1. **Starts are reconstructed, not read.** The workbook has **no monthly actual-starts row**.
   The dashboard's headline starts = derived goal + "Current # of Starts (Ahead/Behind) Goal".
   Verified to reproduce their figures exactly, but it is a derivation, not their data.
   SETTLED 11/12/2026 (Heather: "could we make it the real number?"): from November 2026 the dashboard's starts are
   OrthoFi's count of contracts signed, no Medicaid starts (hc359); she chose "from now on" - earlier months stay derived.
2. **Adjusted vs unadjusted production.** The app shows "Actual TC ONLY + Medicaid"; the workbook's
   own YOY growth % uses "TOTAL Adjusted Net Production" (which adds write-offs). Carlsbad February
   differs by $16,042 between the two. Which is "the" number is theirs to decide.

**Fixed 2026-08-17:** San Angelo works **half days** (January = 10.5 production days). Both arrays
had rounded it to 10, understating the month and skewing that office's per-day and pace maths.

**Waiting on the practice:**
- **Team column is blank for most people** in their sheet — only some are marked "Staff". Which
  team does each role map to (e.g. is a Clinic Lead an "Office Manager" for access purposes)?
- Employee IDs, phone numbers, and the remaining emails (many are blank).
- Whether the two Las Cruces practices should be one location filtered by brand (their sheet says
  "Las Cruces" once) or two separate offices (the workbook tracks them separately).
- Do any of the End-of-Month / Medicaid / RIP tracker files contain **patient names**? If yes that's
  PHI and changes access, auditing and device policy.
- Whether managers should be able to overwrite **goals** — currently `manage` only.

**Ideas raised but not built:** a Requests/Forms section (PTO, supplies, IT) and an Announcements
broadcast — both real gaps against the original brief, both awaiting a yes.
