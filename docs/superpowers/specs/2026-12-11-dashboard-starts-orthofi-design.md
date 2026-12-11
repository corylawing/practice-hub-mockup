# Production Dashboard: real starts from OrthoFi (short design)

11/12/2026. Small change.

## Why
Heather: "This starts number is an estimation from when we first started. Now that we have OrthoFi API, could we make
it the real number? I had the OM in Hobbs asking why Home Brace said 7 starts but they had 9."

Today the dashboard's starts = needed-per-day x days worked + her book's "Current # of Starts Ahead or Behind" row,
which is (production ahead/behind) / average case fee: an estimate from production dollars. Read-only check 11/12:
December so far, estimate vs OrthoFi: Clovis 3 vs 8, San Angelo 4 vs 9, Carlsbad 6 vs 7, Hobbs 10 vs 10.

## What (decided)
- A month's starts on the dashboard = OrthoFi's Starts report count: every contract signed that month, every
  treatment type. That is the Monthly Report's New starts rule (orthofi.js PROVEN.starts = 'stt.all', Heather 07/12,
  checked against her typed Novembers), reused, not re-written.
- From November 2026 (the Monthly Report's starts `since`); earlier months keep the estimate.
- **No Medicaid starts added** (Heather 11/12: "let's do only starts from Orthofi. We do count the medicaid dollars
  toward the overall goal but not toward their bonus"). OrthoFi has no Medicaid types, so its count is the private-pay
  count the card's goal already measures (the Non-Medicaid per-day row on Medicaid tabs). Goals don't change.
- Every place that shows starts follows: each office's card, All Offices, the month-by-month chart, the leaderboard.
- The card says where the number comes from: "Counted in OrthoFi", "Estimated from production" (months before
  November 2026, or an office OrthoFi doesn't cover), or both for a period that mixes them.

## Approaches
1. **The dashboard asks OrthoFi itself (picked).** Up to date through the day (a contract signed today shows today);
   nothing written to live data; each device keeps the answers (this month 30 min, a finished month 12 h).
2. Once a day, the first visitor after 6 AM stores the counts (like production from OrthoFi). Fewer OrthoFi calls,
   but today's starts only show tomorrow, and it writes a shared record.
3. Read the Monthly Report's New starts. No new calls, but it only fills when someone opens the Monthly Report and an
   office can type over it - the dashboard would lag and drift.

## Constraints / edges
- Production only (live). The sandbox keeps its made-up numbers; there it shows the label on November 2026 on so the
  look can be checked, without calling OrthoFi.
- OrthoFi slow or down: the page waits a few seconds at most, then shows the estimate, labelled, and swaps in the
  real count when it answers. A stale device copy is used before the estimate.
- Offices come from the OrthoFi location map (orthofi.html); an office with no OrthoFi location keeps the estimate.
  A 9th office or a new year needs no code change.
- Totals only (counts per location); no patient data, nothing saved to SharePoint.

## Left to the builder
Module name and cache key, how long the page waits, exact label words (short, plain).
