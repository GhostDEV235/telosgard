+++
id = 105
stage = 10
title = "Fresh vs tested zones"
objective = "tell a fresh zone from a tested or broken one, know when a zone has been used up, and keep only the few zones worth watching on your chart."
hook = "Your demand zone at 4,060 held twice: a strong bounce in September, a weaker one in October. Price is heading there a third time. Better, worse, or the same?"
analogy = "Think of a well in a dry village. The first bucket comes up full. Every visit after that brings up a little less, until one day the bucket comes up empty. A well that has never been used is the one worth walking to."
analogy_tag = "the village well"
example = "Demand zone 4,060–4,067, fresh since August. In September price comes back to 4,064 and bounces $45: first test. In October it returns again and bounces only $18: second test, now skipped. In November an H4 candle closes at 4,052, through the zone: it's broken. When price later rallies back up to 4,060–4,067, it turns down there. The old demand is acting as supply. (Illustrative prices.)"
mistake = "Treating a zone as permanent. Each return uses up some of the orders that made it, and a close through it ends it. Traders who keep buying an old, battered demand zone eventually buy the time it breaks."
takeaways = [
  "A fresh zone, never returned to since price left it, is the strongest.",
  "Each test uses up some of its orders: after two tests, skip it.",
  "An H4 close through a zone breaks it; on the way back it may act the other way, like broken support becoming resistance.",
  "Keep only one or two live zones above and below price, with a strong departure and a thin base; delete the dead ones.",
]

[[steps]]
heading = "Fresh is strongest"
text = "A zone is **fresh** while price hasn't returned to it since leaving. Whatever orders sat there are still unused. The **first return** to a fresh zone, especially with the trend, is the one most worth watching."
why = "The idea behind a zone is unfilled orders. The first return is when they're most likely still there."

[[steps]]
heading = "Each test uses it up"
text = "Every time price comes back and bounces, it **fills some** of the orders behind the zone. A second bounce is usually smaller than the first. After **two tests**, mark the zone as used and **skip** it."
why = "Bounces that keep shrinking are the chart telling you the other side is getting through. Waiting for a fresher zone costs you nothing."

[[steps]]
heading = "Broken zones flip"
text = "An **H4 candle closing through** a zone breaks it; it no longer counts as demand (or supply). On the way back, it may act the **other way**: broken demand as supply, broken supply as demand. It's the same flip as support and resistance."
why = "CME Group's course notes that when price breaks support or resistance, support becomes resistance and resistance becomes support."

[[steps]]
heading = "A clean chart"
text = "Keep only **one or two** live zones above price and below it, the nearest with a strong departure and a thin base. **Delete** broken and twice-tested ones. Too many zones and every price looks like a reason to trade."
why = "A cluttered chart invites trades at random levels. A few good zones keep you waiting for the right price."

[[videos]]
id = "mWExoyLkYvM"
title = "How To Identify Fresh And Tested Supply And Demand Level Zones"
channel = "Moneyball Austin"
duration = "6:16"
watch_for = "What makes a zone fresh, and how its reaction changes once price has come back to it. His market is different; the idea is the same."
fallback_search = "fresh vs tested supply and demand zones"
checked = "2026-11-29"

[[videos]]
id = "Y_irRFmsRAI"
title = "4 Proven Ways To Identify STRONG Supply & Demand Zones In Trading"
channel = "ForexBee"
duration = "8:31"
watch_for = "Features of a strong zone, such as a fast departure and freshness. Treat \"proven\" as their word, not a guarantee."
fallback_search = "strong supply and demand zones"
checked = "2026-11-29"

[[sources]]
claim = "When price breaks support or resistance, support becomes resistance and resistance becomes support."
name = "CME Group Education: Support and Resistance"
url = "https://www.cmegroup.com/education/courses/technical-analysis/support-and-resistance.html"
checked = "2026-11-29"

[[sources]]
claim = "Currency take-profit orders cluster particularly strongly at round numbers and stop-loss orders cluster just beyond them, which could explain why trends tend to reverse at support and resistance levels and move unusually fast after crossing them."
name = "Journal of Finance (2003): Currency Orders and Exchange Rate Dynamics"
url = "https://ideas.repec.org/a/bla/jfinan/v58y2003i5p1791-1819.html"
checked = "2026-11-29"

[[quiz]]
id = "q1"
q = "Which zone is most worth watching?"
options = ["A fresh zone price hasn't returned to since it left", "A zone tested three times", "A zone price has closed through", "Any zone, they're all the same"]
answer = 0
why = "Unused orders, first return."

[[quiz]]
id = "q2"
q = "A demand zone bounced $45 the first time and $18 the second. Price is coming back a third time. What do you do?"
options = ["Skip it: it's been tested twice", "Buy with double size", "Buy, because it held twice", "Move the zone higher"]
answer = 0
why = "After two tests, it's used up."

[[quiz]]
id = "q3"
q = "An H4 candle closes below a demand zone. What's the zone now?"
options = ["Broken: it may act as supply if price comes back up", "Still demand, but stronger", "Fresh again", "Nothing changes on H4"]
answer = 0
why = "A close through breaks it, and it may flip."

[[quiz]]
id = "q4"
q = "Your chart has nine zones above and below price. What should you do?"
options = ["Keep the one or two nearest strong ones on each side and delete the rest", "Add more for safety", "Trade each one", "Switch to M1"]
answer = 0
why = "A clean chart keeps you waiting for the right price."

[[quiz]]
id = "q5"
q = "Why does a second bounce from a zone tend to be smaller?"
options = ["The first one filled some of the orders behind it", "Brokers limit second bounces", "Zones only work once a week", "It doesn't: it's always bigger"]
answer = 0
why = "Each test uses some of it up."

[[recall]]
id = "r1"
q = "A fresh zone is one that…"
options = ["Price hasn't returned to since it left", "Was drawn today", "Is near a round number"]
answer = 0
why = "Its orders are still unused."

[[recall]]
id = "r2"
q = "After how many tests do you skip a zone?"
options = ["Two", "Five", "Never"]
answer = 0
why = "It's been used up."

[[recall]]
id = "r3"
q = "A zone price has closed through on H4 is…"
options = ["Broken, and may flip", "Fresh"]
answer = 0
why = "Like support becoming resistance."

[explain_back]
prompt = "How do fresh, tested and broken zones differ, and which ones do you keep?"
must_include = ["a fresh zone, which price hasn't returned to since it left, is the strongest, and its first return is the one to watch", "each test uses up some of the orders behind it, so after two tests you skip it, and an H4 close through it breaks it, after which it may act the other way", "keep only one or two strong, thin zones above and below price and delete the broken or used ones"]
misconceptions = ["a zone that has held several times is stronger each time", "a zone lasts forever once drawn"]

[[explain_back.fixtures]]
answer = "A fresh zone is one price hasn't come back to since it left, so its orders are unused and the first return is the best one to watch. Each time price comes back and bounces, it fills some of those orders, so bounces shrink; after two tests I skip it. If an H4 candle closes through it, it's broken, and on the way back it may act the other way, like broken support becoming resistance. I keep only one or two strong, thin zones above and below price and delete the rest."
expect = "got_it"

[[explain_back.fixtures]]
answer = "Fresh zones are stronger than tested ones, and after a couple of tests I stop using a zone."
expect = "almost"

[[explain_back.fixtures]]
answer = "The more times a zone has held, the stronger it gets, so I keep buying it every time price comes back, and I never delete a zone."
expect = "almost_or_not_yet"
+++
