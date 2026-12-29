# Engineering review playbook

**Prepared on 29 Dec 2026 for prospective maintenance.** These are reusable prompt templates, not chat messages from the original build, and not evidence of the candidate's earlier prompts. The original AI conversations should be exported verbatim without rewriting.

The project is a static Indian company-search page with a bundled data snapshot. Each stage below has explicit constraints, a deliverable, and a checkpoint. Give the agent the current repository and actual assignment requirements before starting.

## 1. Requirements and scope

> Act as a senior product engineer. Read the actual brief and inspect the repository without changing anything. Build a traceability table mapping each requirement to code, user-facing behavior and a verification step. Distinguish confirmed requirements from assumptions. Identify the smallest changes that improve correctness without rewriting the original submission. Preserve the submitted commit and create a separate review branch.

**Checkpoint:** requirements mapped; unknowns explicitly listed; no writes.

## 2. Data quality and provenance

> Act as a data engineer reviewing a company registry snapshot. Inspect the actual schema and representative records. Identify source, snapshot date, license, registry coverage, null values and duplicate identifiers using evidence; never invent missing values, director details, row counts or provenance. Design validation for malformed rows and exact identifiers. Explain how the UI should communicate unavailable or stale records. Do not replace the original dataset without authorization.

**Checkpoint:** verified evidence and limitations; deterministic validation plan.

## 3. Search correctness

> Review the name normalization and ranking algorithm against exact names, ampersands, punctuation, legal suffixes, case differences, partial and compact strings, and exact CIN. Create synthetic test fixtures with expected rankings. Find counterexamples in the code, especially ambiguous status strings and missing identifiers. Prefer simple deterministic indexing over unnecessary embeddings or model calls. Implement the smallest robust change and report before/after behavior.

**Checkpoint:** regression tests cover the discovered defects and expected search behavior.

## 4. UX, accessibility and security

> Inspect the rendered app on desktop and mobile when a browser is available. Verify keyboard navigation, result announcement, selection focus, loading/error/empty states, and long company addresses. Treat every dataset field and search query as untrusted text; check escaping of HTML characters and hostile fixtures. Show missing fields without guessing. Report screenshots or measurements only if actually captured.

**Checkpoint:** no known misleading status display or deliberate unescaped HTML injection; unverified device checks documented.

## 5. Verification and handoff

> Run automated regression tests through the real app entry point. If a browser is available, use the bundled dataset and measure initial load and search latency under documented conditions. Report precise commands, actual pass/fail output, known limitations, and what could not be verified. Keep a reproducible README. Keep this later review distinct from the original submission, and never fabricate or rewrite development transcripts.

**Checkpoint:** reviewer can reproduce the tests and distinguish tested behavior from recommendations.

## Evidence convention

For any future AI-assisted work, retain the original user prompts and assistant responses in the actual chat tool; export each real conversation as Markdown. Label subsequent review sessions with their actual dates. Do not present these playbook templates as an exported conversation.
