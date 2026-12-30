#!/bin/sh
# Every check, in one command. Run this before any deploy.
#   sh test/all.sh
cd "$(dirname "$0")/.."
fail=0
for t in permissions peoplekey roster rename guard notifications sync theme feedback docs docsearch wordpdf tc tcsave tcscope tcday tcofcheck codereview codereview-pay codereview-mkt tcstore sandboxwb layout sensitive seclock prodbook prodstore prodswitch prodfx prodplan goalsimport proddays prodofi startsofi dashyoy prodoffices schedsplit schedcounts meetings monthly party tasks objectives orthofi datepick push signin paystore payrules payremind payadds payreimb payentered paynext paydibs paystripes payholidays payoffices payspecial payrates payfullpart paytogether paygusto payboxes payrmb paynotes paydoctors payflags picker newhires adminsure alerts chat chatv2 chatgroups chathide chatbadge chatinstant chatlists chatfiles chathint chatpop fbreply usage review yourday loading mic noname holidays vendors vendstore funnel leads expenses paycommutes paymiles paylink wide; do
  out=$(node "test/$t.test.js" 2>&1) || fail=1
  printf '%-14s %s\n' "$t" "$(printf '%s' "$out" | tail -1)"
  printf '%s' "$out" | grep '  FAIL' && fail=1
done
[ $fail -eq 0 ] && echo "\nall green" || echo "\nSOMETHING FAILED - do not deploy"
exit $fail
