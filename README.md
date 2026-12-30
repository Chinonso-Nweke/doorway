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


## Coming up, universities and email alerts

- `#/coming` lists scholarships that open or close in the next 150 days. Opening dates marked "usual timing" are patterns, not confirmed dates.
- `#/unis` holds `public/universities.js`: 16 programmes in Australia, the Netherlands and Switzerland, read from university pages. A field that was not on the page is `null` and shows as "Not on the page I read". Do not fill it from memory.
- `#/alerts` signs people up for email alerts. Subject tags live in `public/africa.js` (`FIELDS`) and are added only where the official rules name a subject. An entry without tags is open to any subject.
- `server/` is the alert service (Node, Express, Postgres, SMTP). It reuses `public/data.js`, `africa.js` and `logic.js`, so a data update plus a redeploy is all it takes to change what it emails.
  - `POST /api/subscribe` stores a sign-up and sends a confirmation link. Nothing else is sent until it is confirmed (double opt-in).
  - `GET /api/confirm` confirms and sends one welcome email. `GET /api/unsubscribe` shows a button, `POST` removes the address. Every email carries the unsubscribe link and the one-click header.
  - `/api/digest/run` is safe to call as often as you like. A sent-log means nobody gets the same alert twice. It is called once a day by `api/cron.js` on Vercel.
  - Environment: `DATABASE_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `SITE_URL`, `PUBLIC_API_URL`.
  - `cd server && npm install && npm test`
- `public/config.js` holds the alert service address (`window.DOORWAY_API`).
