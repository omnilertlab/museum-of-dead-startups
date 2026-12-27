# Fact-check log

Last run: 27 December 2026. 119 exhibits.

## Automated checks (`python3 scripts/check.py`)

For every exhibit, against the saved source text (`research/wiki.json` = English Wikipedia extracts pinned by revision ID; `research/ext/sources.json` = verbatim excerpts of court filings, regulator releases and news reports):

- **Funding quote** must appear word for word in a source, and the amount stored must match the figure in the quote (within 1%).
- **Founding year** must appear in a source sentence with founding/launch language. Where a source gives only a launch year, the exhibit is labelled "first launched". Where no start year could be verified (Beenz, Fyre Festival, Rockmelt, Skully), it is left blank.
- **Closing year** must appear in a source sentence with closing language (or, for press sources, the article's publication year must match and the article must report the closure).

Result: 0 issues.

`scripts/support_scan.py` flags any obituary clause whose content words are poorly covered by its sources. Every flagged clause was reviewed by hand; clauses that a source did not support were rewritten or removed.

## Manual review: random 20% sample

`python3 scripts/sample_review.py` draws a reproducible sample (seed 20261227) and lines each obituary sentence up with the closest source sentences. Output: `research/fact-check-sample.txt`.

The first sample run (24 exhibits) found unsupported wording in about half of them, which triggered a full review of all exhibits. Corrections made across the collection included:

| Exhibit | Problem | Fix |
|---|---|---|
| FTX | "convicted by a jury in November 2023" not in pinned source; DOJ link was dead (404) | Uses the DOJ archive release: "found guilty after a one-month trial", sentenced to 25 years (March 2024) |
| Nikola | Fine as "indicted"; added the March 2025 pardon from the source | — |
| Lilium, Arrival, Cruise, Humane, Argo AI | Shutdown wording ran ahead of sources | Rewritten to the sourced events and dates |
| Bench | Said customers had no notice; source says employees | Corrected |
| Friendster | "Slow pages" not in source; "launched 2002" conflicts with source | Rewritten; cause changed to Outcompeted + Pivot gone wrong |
| Babylon Health, Beenz, Turntable.fm, Fab.com, Bowery Farming | Cause of death not supported | Causes changed; Bowery and Convoy given press sources (PitchBook, Trucking Dive) |
| Pear Therapeutics | Insurer coverage claim needed a source | Added MedCity News |
| Yik Yak, Gowalla, Wonga, VanMoof, Doppler Labs, Boo.com, Excite@Home, Ello, Essential, Pebble, Secret, Sidecar, Lytro, Google Wave, Google+, Cuil, Coda, LivingSocial, Vine, Voyager, MoviePass, Synapse, Skully, Lily, Zymergen, Katerra and others | Phrases not in sources (e.g. "sold poorly", "deal fatigue", "record-breaking") | Rewritten to source wording |
| Pseudo.com, Quirky | Closing year / cause not supported by saved source | Dropped |
| Olive AI, Fast, IRL, Pear Therapeutics | No Wikipedia article saved | Verified against full pages (Becker's, Fierce Healthcare, PR Newswire, Payments Dive, NPR, SEC, TechCrunch, Delaware Chancery, court filings, MobiHealthNews) |

Legal outcomes use the sources' own verbs. "Charged" and "indicted" are never written as "convicted"; IRL's page states that the SEC case is an allegation.

## Known limits

- Causes of death are editorial judgements.
- "Raised" is the largest figure a source states and is sometimes one round, labelled as such.
- Wikipedia text can change; each exhibit links the exact revision that was checked.
