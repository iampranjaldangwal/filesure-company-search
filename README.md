# Company Search — Indian company registry lookup

> **Post-submission quality review (29 Dec 2026).** This branch contains additional AI-assisted quality improvements after the original submission. The originally submitted version remains on `main` at commit `dd905d983e8e4564a9a517cd9e225a67375b251d`.

A lightweight, static application for checking Indian companies before doing business with them. Search by partial company name or exact CIN, then inspect the selected company's official registry fields.

## Run locally

Requires Python 3 to serve files locally (no packages or API keys).

```bash
git clone https://github.com/iampranjaldangwal/filesure-company-search.git
cd filesure-company-search
git checkout post-submission-quality-review
python -m http.server 8000
```

Open http://localhost:8000. Avoid opening the HTML via `file://` because browsers may block the JSON fetch.

## Architecture

```mermaid
flowchart LR
  A[data.json snapshot] --> B[Load and validate rows]
  B --> C[Precomputed name and CIN indexes]
  D[Search box] --> E[Normalize query]
  E --> F[Rank matches]
  C --> F
  F --> G[Top 25 results]
  G --> H[Company details]
```

- Name search normalizes case, punctuation, ampersands, and common legal suffixes. Ranking favors exact names, prefixes, word boundaries, all-word matches, then compact substrings.
- Exact CIN matching takes priority over name matches.
- The browser fetches the bundled data once and searches locally. No account, backend service, or API key is required.
- Missing fields are explicitly marked unavailable; malformed rows are skipped, fetch failures display a recoverable error, and registry text is escaped before rendering.
- Responsive layout, keyboard-accessible result buttons, and live result status support mobile and assistive technology.

## Data and limitations

The original dataset is described as a cleaned subset of Ministry of Corporate Affairs company master data via data.gov.in (Government Open Data Licence – India; Oct 2026 snapshot). This branch preserves the existing data unchanged. It does not claim complete registry coverage or independent verification of the original extraction. Directors are absent in the dataset. Companies not in the subset may not appear, and status may change since the snapshot. Always verify critical details against official registry records and the exact CIN.

## Tests

Run with Node.js 18 or newer (no npm dependencies):

```bash
node --test tests/search.test.cjs
```

The suite executes the actual embedded app script using a minimal DOM and synthetic fixtures. It covers normalization, ranking, exact CIN, inactive-status regression, missing values, HTML escaping, empty results, keyboard focus and loading failures.

The 13 test cases passed with `node --test tests/search.test.cjs` during this review (13 passed, 0 failed). They were not run in a real browser or against the full dataset; end-to-end mobile and latency checks remain unverified.

## AI review materials

[Engineering review playbook](docs/engineering-review-playbook.md) contains prospective prompts for future maintenance. It is not a historical chat export. Original development conversations, where available, belong in the `ai-chats/` folder on the submitted branch.
