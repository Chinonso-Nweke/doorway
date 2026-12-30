# Doorway

Scholarships, a study planner, low-cost study countries and visa-sponsorship job routes for African students. Static site, no backend, free to use.

- `public/data.js`: 52 scholarships (54 with `africa.js`), each with a plain answer on Nigerian eligibility, plus the low-cost country guide. Last checked 27 Dec 2026.
- `public/africa.js`: the Africa layer. The 54 African countries, how far each entry's eligibility travels (`elig`: africa, all or check), the countries confirmed for country-specific entries (`only`), and the Africa-wide scholarships added after the Nigeria checks.
- `public/jobs.js`: visa-sponsorship routes by country. Routes and rules only, no job adverts.
- `public/logic.js`: dates, filters, sorting, calendar (.ics) export.
- `public/app.js`: the app (Scholarships, Low cost, Jobs abroad, Planner, My list, Guide). The planner builds a shortlist from degree, intake year and funding choice, a documents list, a status tracker (Research pending, Research completed, Documents pending, Ready to apply, Submitted), a spreadsheet export and a calendar file.

Rules for adding an entry: write plainly whether Nigerians are eligible in `nigeria`, set `elig` (and `only` when the rules are country by country), and label the date `official` or `reported`. Never claim eligibility for a country you have not confirmed. Drop anything you cannot confirm. Never list anything that charges applicants.

Tests: `node tests/logic.test.js`, and `NODE_PATH=$(npm root -g) node tests/ui.test.js` with `python3 -m http.server 3400` running in `public/`.

Deploy: push to `main`. Vercel serves `public/`.
