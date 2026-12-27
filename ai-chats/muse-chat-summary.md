# AI chat record — Company Search project

Built with Muse (Don) on 27 Dec 2026, at Pranjal's request, using AI tools as
the brief allows. Pranjal asked for a copy-paste prompt for ChatGPT and/or for
the project to be built for him with a GitHub repository.

Key decisions made in the chat:
- Read the exact brief from Pranjal's FileSure project page before building.
- Checked OpenCorporates first: its API now requires a token, so that route
  was rejected as too slow/fragile for a 1-second search.
- Chose MCA company master data via data.gov.in (Government Open Data
  Licence - India) so every result is a real company, no MCA21 scraping,
  no paid data.
- Bundled a cleaned 120,000-company subset as data.json and searched in the
  browser, so typing never waits on a network request.
- Normalised names and queries the same way (& -> and, punctuation removed,
  Private/Limited ignored) so spelling variants match.
- Directors are not in this dataset; the page says "Not available in source
  data" instead of inventing names.
- Honest limitation recorded in README: subset of the full register, snapshot
  Oct 2026, confirm exact CIN before a transaction.
