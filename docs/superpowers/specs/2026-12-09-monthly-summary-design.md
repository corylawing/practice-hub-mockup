# Monthly Report: one Summary page (design, approved 09/12/2026)

## Why
Jessica and Heather show the doctors last month's performance (first: November 2026, meeting Tuesday 15/12/2026).
Two pages (Overview + Results) made them fumble. They want ONE executive summary of the previous month, built from
Results' four blocks, with the detail one click away. Heather: "I love A for my own visual sanity but can you make
the stuff in B collapsible so it looks like A but if I press an arrow it drops down the B information?"
Cory: they "will want the Quarter Month or Year ability for sure". Jessica: "get rid of AR Ratio that doesn't make sense".

## Approaches (mock-ups shown 09/12)
- A, whole practice first: practice totals per block; each office and the charts behind a button.
- B, office by office: totals plus every office's row in each block; charts behind a button.
- Picked: A, with B's office table under an arrow in each block (Heather).

## What gets built
- Overview and Results become ONE tab, "Summary" (One office and Settings stay). Month / Quarter / Year stays,
  as does the office picker (All offices together / one office) and the Excel download.
- Four blocks: Production & collections, Accounts receivable (patient + insurance / patient / insurance switch stays),
  Practice health, Medicaid (Medicaid offices only). Old practice software stays at the end when it applies.
- Each block: practice-total tiles for the picked month / quarter / year (as Results' tiles), then
  - "Each office" arrow: drops down the office-by-office table for that block (Option B's rows + an All offices row),
    office names open that office. Hidden when one office is picked.
  - "Month by month" arrow: the 12-month chart(s) and the months sheet (what Results showed open).
  - Closed by default; each arrow remembers being open on that device.
- Top: "numbers an office says look wrong" (Heather), the month-so-far banner, the "reports in" line with Copy the
  summary (month view). Bottom: "Worth a conversation" (month view).
- Removed from the page: the "$ more production needed" banner and "On a roll".
- A/R ratio removed everywhere a person sees it: tiles, office tables, One office "At a glance" and 12-month lines,
  the months sheet, Copy the summary, Worth a conversation, Settings targets, the Excel download.

## Non-goals / anti-goals
- No change to how any number is calculated (Heather's numbers stay the reference). No data written.
- Nothing hard-coded: offices, Medicaid offices, targets come from Admin / Settings as today.
- Phones stay usable (tables scroll sideways inside their own box).

## Left to the builder
Exact tile choice per block (from the mock-up), quarter/year roll-ups per office (flows add up, balances = latest
month in the window, OECD = average), tests.
