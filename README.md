# Doorway

Scholarships and opportunities open to Nigerians, sorted by deadline, with official links, filters (level, funding, country), a saved shortlist and a guide on applying and avoiding fake scholarships. Static site: no server, no accounts, works offline.

- Data lives in `public/data.js`. Each entry says whether its date is `official` or `reported` by a listing. Keep "Dates last checked" (`updated`) current when you edit it.
- Past deadlines move to "Closed this round" automatically.

```
cd public && python3 -m http.server 3400
node tests/logic.test.js
NODE_PATH=$(npm root -g) node tests/ui.test.js
```
Deploy on any static host (Vercel: `vercel.json` points to `public`).
