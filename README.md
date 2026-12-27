# Company Search — Find any Indian company

A public web page to check an Indian company before doing business with it.
Type part of a name and matching companies appear as you type; select one to
see its CIN, status, incorporation date and registered address on the same page.

## How it works

- **Data:** Ministry of Corporate Affairs company master data published via
  data.gov.in under the Government Open Data Licence – India (snapshot Oct 2026).
  A cleaned subset is bundled as `data.json` so search runs entirely in the
  browser — no server, no API key, no per-keystroke network request, which is
  how results stay under one second.
- **Search:** names and queries are normalised the same way (`&` → `and`,
  punctuation removed, `Private/Limited/Ltd` ignored), then ranked:
  exact → starts-with → word-boundary → all-words → space-insensitive.
  So "Mahindra & Mahindra", "Mahindra and Mahindra" and "mahindraandmahindra"
  all find the same company.
- **Messy data:** missing CIN/status/date/address fields render as
  "Not available in source data" instead of crashing or being invented.
  Directors are not present in this free dataset, so the page says so plainly.
- **Mobile:** single column, fluid width, no sideways scrolling.

## Limitations (honest)

- The bundled dataset is a subset of the full ~32 lakh-company register,
  chosen to keep the page fast on a phone. A very small/new company may be missing.
- Data is a snapshot; status can change after Oct 2026. Confirm the exact CIN
  before any transaction.

## Run / deploy

Static files only: `index.html` + `data.json`. Host on GitHub Pages
(Settings → Pages → deploy from `main` branch, root folder).
