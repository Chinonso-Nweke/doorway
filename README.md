# Doorway

Scholarships, low-cost study countries and visa-sponsorship job routes for Nigerians. Static site, no backend, free to use.

- `public/data.js`: 52 scholarships, each with a plain answer on Nigerian eligibility, plus the low-cost country guide. Last checked 27 Dec 2026.
- `public/jobs.js`: visa-sponsorship routes by country. Routes and rules only, no job adverts.
- `public/logic.js`: dates, filters, sorting, calendar (.ics) export.
- `public/app.js`: the app (Scholarships, Low cost, Jobs abroad, My list, Guide).

Rules for adding an entry: confirm Nigerians are eligible, write that down in `nigeria`, and label the date `official` or `reported`. Drop anything you cannot confirm. Never list anything that charges applicants.

Tests: `node tests/logic.test.js`, and `NODE_PATH=$(npm root -g) node tests/ui.test.js` with `python3 -m http.server 3400` running in `public/`.

Deploy: push to `main`. Vercel serves `public/`.
