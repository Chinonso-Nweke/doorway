const { newDb } = require("pg-mem");
const assert = require("assert");
const { createApp } = require("./app");
const { cleanPrefs, validEmail } = require("./core");

(async () => {
  const db = newDb();
  const { Pool } = db.adapters.createPg();
  const pool = new Pool();
  const outbox = [];
  const mail = { ready: true, send: async (m) => { outbox.push(m); } };
  let clock = new Date("2026-12-30T07:00:00Z");
  const svc = createApp({ pool, mail, site: "https://site.test", apiUrl: "http://127.0.0.1:0", now: () => clock });
  await svc.init();
  const server = svc.app.listen(0); const base = "http://127.0.0.1:" + server.address().port;
  const post = (p, b) => fetch(base + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  const tokenFrom = (txt, name) => (txt.match(new RegExp(name + "=([a-f0-9]+)")) || [])[1];

  assert(validEmail("a@b.co") && !validEmail("a@b") && !validEmail("a b@c.com") && !validEmail("a@b.com,x@y.com"));
  console.log("ok validation");

  let r = await post("/api/subscribe", { email: "not-an-email" }); assert.strictEqual(r.status, 400);
  r = await post("/api/subscribe", { email: "bot@x.com", website: "spam" }); assert.strictEqual((await r.json()).ok, true); assert.strictEqual(outbox.length, 0);
  console.log("ok bad email and honeypot send nothing");

  r = await post("/api/subscribe", { email: "Ada@Example.com", country: "Ghana", levels: ["Masters", "Hacker"], funding: "any", fields: ["politics", "<script>"], regions: [] });
  assert.strictEqual(r.status, 200); assert.strictEqual(outbox.length, 1);
  assert(/Confirm/.test(outbox[0].subject) && outbox[0].to === "ada@example.com");
  const ctoken = tokenFrom(outbox[0].text, "t");
  const row = (await pool.query("SELECT * FROM dw_subscribers")).rows[0];
  assert.deepStrictEqual(JSON.parse(row.prefs), { country: "Ghana", levels: ["Masters"], funding: "any", fields: ["politics"], regions: [] });
  assert.strictEqual(row.confirmed, false);
  console.log("ok subscribe stores cleaned prefs and sends a confirmation only");

  await svc.digest(); assert.strictEqual(outbox.length, 1);
  console.log("ok no digest before confirmation");

  r = await fetch(base + "/api/confirm?t=" + ctoken, { redirect: "manual" });
  assert.strictEqual(r.status, 302); assert(/alerts\?confirmed=1/.test(r.headers.get("location")));
  assert.strictEqual(outbox.length, 2); assert(/Welcome/.test(outbox[1].subject));
  assert(/List-Unsubscribe/.test(Object.keys(outbox[1].headers).join()));
  assert(/Stop these emails: http/.test(outbox[1].text));
  assert(!/Ghana is not open/.test(outbox[1].text));
  console.log("ok confirm sends one welcome email with unsubscribe");

  await fetch(base + "/api/confirm?t=" + ctoken, { redirect: "manual" }); assert.strictEqual(outbox.length, 2);
  console.log("ok confirming twice does not resend");

  let out = await svc.digest(); assert.strictEqual(out.emailed, 0); assert.strictEqual(outbox.length, 2);
  console.log("ok same-day digest sends nothing new after the welcome");

  clock = new Date("2027-01-04T07:00:00Z"); // Gates Cambridge closes 6 Jan: within 3 days
  out = await svc.digest(); assert.strictEqual(out.emailed, 1); assert.strictEqual(outbox.length, 3);
  assert(/Closing very soon/i.test(outbox[2].text), outbox[2].text.slice(0, 300));
  out = await svc.digest(); assert.strictEqual(out.emailed, 0); assert.strictEqual(outbox.length, 3);
  console.log("ok closing-soon email goes once, then never again");

  // A subscriber who picks Agriculture does not get politics-only entries, but still gets any-subject ones.
  await post("/api/subscribe", { email: "farm@example.com", country: "Kenya", levels: [], funding: "full", fields: ["agriculture"], regions: ["Europe"] });
  const t2 = tokenFrom(outbox[outbox.length - 1].text, "t");
  const before = outbox.length;
  await fetch(base + "/api/confirm?t=" + t2, { redirect: "manual" });
  const w = outbox[before]; assert(w && w.to === "farm@example.com");
  assert(!/PTDF/.test(w.text), "PTDF is energy and Nigeria-only");
  assert(!/Doha Institute/.test(w.text), "Doha names other subjects");
  console.log("ok field and region choices narrow what a person gets");

  const unsub = tokenFrom(w.text, "t") || (w.text.match(/unsubscribe\?t=([a-f0-9]+)/) || [])[1];
  r = await fetch(base + "/api/unsubscribe?t=" + unsub); assert.strictEqual(r.status, 200);
  assert.strictEqual((await pool.query("SELECT * FROM dw_subscribers WHERE email='farm@example.com'")).rows.length, 1, "GET must not unsubscribe");
  r = await fetch(base + "/api/unsubscribe?t=" + unsub, { method: "POST" }); assert.strictEqual(r.status, 200);
  assert.strictEqual((await pool.query("SELECT * FROM dw_subscribers WHERE email='farm@example.com'")).rows.length, 0);
  console.log("ok unsubscribe needs a POST and removes the address");

  mail.ready = false;
  r = await post("/api/subscribe", { email: "late@example.com" }); assert.strictEqual(r.status, 503);
  console.log("ok sign-up is refused cleanly while mail is not configured");

  server.close();
  console.log("ALL PASSED");
})().catch((e) => { console.error("FAILED:", e); process.exit(1); });
