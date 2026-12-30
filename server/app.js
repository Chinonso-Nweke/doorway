// The alert service. createApp takes its dependencies so tests can use an in-memory database and a fake mailer.
const express = require("express");
const crypto = require("crypto");
const { loadData, digestEmail, confirmEmail, cleanPrefs, validEmail, esc } = require("./core");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS dw_subscribers (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  prefs TEXT NOT NULL,
  confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  confirm_token TEXT NOT NULL,
  unsub_token TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  confirm_sent_at TIMESTAMP
);
CREATE TABLE IF NOT EXISTS dw_sent (
  sub_id INTEGER NOT NULL,
  key TEXT NOT NULL,
  sent_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (sub_id, key)
);`;
const token = () => crypto.randomBytes(24).toString("hex");
const page = (title, body, site) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><body style="font-family:Arial,sans-serif;background:#101826;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0"><div style="max-width:440px;padding:24px"><h1 style="color:#ffb84a">Doorway</h1>${body}<p><a style="color:#ffb84a" href="${esc(site)}">Back to Doorway</a></p></div></body>`;

function createApp({ pool, mail, site, apiUrl, now = () => new Date(), maxPerRun = 250, data = loadData() }) {
  const { D, L } = data;
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "20kb" }));
  const origin = new URL(site).origin;
  app.use((req, res, next) => {
    const o = req.headers.origin;
    if (o && (o === origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o))) { res.setHeader("Access-Control-Allow-Origin", o); res.setHeader("Vary", "Origin"); }
    res.setHeader("Access-Control-Allow-Headers", "Content-Type"); res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
  const today = () => L.nigeriaToday(now().getTime());
  const links = (s) => ({ site, confirm: apiUrl + "/api/confirm?t=" + s.confirm_token, unsub: apiUrl + "/api/unsubscribe?t=" + s.unsub_token });
  const unsubHeaders = (s) => ({ "List-Unsubscribe": "<" + apiUrl + "/api/unsubscribe?t=" + s.unsub_token + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" });

  // Simple per-address and per-IP limits so the form cannot be used to spam someone.
  const hits = new Map();
  const limited = (k, max, ms) => { const t = Date.now(); const a = (hits.get(k) || []).filter((x) => t - x < ms); a.push(t); hits.set(k, a); if (hits.size > 5000) hits.clear(); return a.length > max; };

  app.get("/health", (req, res) => res.json({ ok: true, mail: mail.ready }));

  app.post("/api/subscribe", async (req, res) => {
    try {
      const b = req.body || {};
      if (b.website) return res.json({ ok: true }); // honeypot
      if (!validEmail(b.email)) return res.status(400).json({ error: "Type a full email address, like name@example.com." });
      if (!mail.ready) return res.status(503).json({ error: "Email alerts are not switched on yet. Please check back soon." });
      const email = b.email.trim().toLowerCase();
      if (limited("ip:" + req.ip, 10, 3600000) || limited("em:" + email, 3, 3600000)) return res.status(429).json({ error: "Too many tries. Please wait an hour." });
      const prefs = JSON.stringify(cleanPrefs(b, L, D));
      const ex = (await pool.query("SELECT * FROM dw_subscribers WHERE email=$1", [email])).rows[0];
      if (ex && ex.confirmed) { await pool.query("UPDATE dw_subscribers SET prefs=$1 WHERE id=$2", [prefs, ex.id]); return res.json({ ok: true }); }
      let s = ex;
      if (ex) await pool.query("UPDATE dw_subscribers SET prefs=$1 WHERE id=$2", [prefs, ex.id]);
      else s = (await pool.query("INSERT INTO dw_subscribers (email,prefs,confirm_token,unsub_token) VALUES ($1,$2,$3,$4) RETURNING *", [email, prefs, token(), token()])).rows[0];
      const m = confirmEmail(links(s));
      await mail.send({ to: email, ...m, headers: {} });
      await pool.query("UPDATE dw_subscribers SET confirm_sent_at=NOW() WHERE id=$1", [s.id]);
      res.json({ ok: true });
    } catch (e) { console.error("subscribe failed:", e.message); res.status(500).json({ error: "Something went wrong. Try again in a minute." }); }
  });

  app.get("/api/confirm", async (req, res) => {
    try {
      const s = (await pool.query("SELECT * FROM dw_subscribers WHERE confirm_token=$1", [String(req.query.t || "")])).rows[0];
      if (!s) return res.status(404).send(page("Link not found", "<p>This link is not valid any more. Sign up again on Doorway.</p>", site));
      if (!s.confirmed) {
        await pool.query("UPDATE dw_subscribers SET confirmed=TRUE WHERE id=$1", [s.id]);
        await welcome({ ...s, confirmed: true }).catch((e) => console.error("welcome failed:", e.message));
      }
      res.redirect(302, site + "/#/alerts?confirmed=1");
    } catch (e) { console.error(e.message); res.status(500).send("Something went wrong."); }
  });

  // GET only shows a button, so link scanners cannot unsubscribe anyone by accident. POST (also the one-click header) does it.
  app.get("/api/unsubscribe", async (req, res) => {
    const s = (await pool.query("SELECT email FROM dw_subscribers WHERE unsub_token=$1", [String(req.query.t || "")])).rows[0];
    if (!s) return res.status(404).send(page("Link not found", "<p>You are already unsubscribed, or this link is not valid.</p>", site));
    res.send(page("Unsubscribe", `<p>Stop Doorway emails to <b>${esc(s.email)}</b>?</p><form method="post" action="/api/unsubscribe?t=${esc(String(req.query.t))}"><button style="background:#ffb84a;border:0;padding:10px 16px;border-radius:8px;font-weight:bold">Yes, stop the emails</button></form>`, site));
  });
  app.post("/api/unsubscribe", express.urlencoded({ extended: false }), async (req, res) => {
    const t = String(req.query.t || "");
    const s = (await pool.query("SELECT id FROM dw_subscribers WHERE unsub_token=$1", [t])).rows[0];
    if (s) { await pool.query("DELETE FROM dw_sent WHERE sub_id=$1", [s.id]); await pool.query("DELETE FROM dw_subscribers WHERE id=$1", [s.id]); }
    res.send(page("Unsubscribed", "<p>Done. Your address was removed and you will get no more emails.</p>", site));
  });

  // The first email: what is open now and what is about to open. Marks everything sent so the daily run does not repeat it.
  async function welcome(s) {
    const sub = JSON.parse(s.prefs);
    const ev = L.dueEvents(D.items, sub, today(), new Set());
    const keys = ev.flatMap((e) => e.keys);
    if (ev.length) {
      const m = digestEmail(L, sub, ev.slice(0, 12), links(s), today());
      await mail.send({ to: s.email, subject: "Welcome to Doorway alerts: " + ev.length + " scholarships match you", text: m.text, html: m.html, headers: unsubHeaders(s) });
    }
    for (const k of keys) await pool.query("INSERT INTO dw_sent (sub_id,key) VALUES ($1,$2) ON CONFLICT DO NOTHING", [s.id, k]);
  }

  // Safe to call as often as you like: the sent log means nobody is emailed the same thing twice.
  let running = false;
  async function digest() {
    if (running) return { skipped: "already running" };
    running = true;
    try {
      await pool.query("DELETE FROM dw_subscribers WHERE confirmed=FALSE AND created_at < $1", [new Date(now().getTime() - 7 * 86400000)]);
      const subs = (await pool.query("SELECT * FROM dw_subscribers WHERE confirmed=TRUE ORDER BY id")).rows;
      let sent = 0, subsEmailed = 0, failed = 0;
      for (const s of subs) {
        if (sent >= maxPerRun) break;
        const have = new Set((await pool.query("SELECT key FROM dw_sent WHERE sub_id=$1", [s.id])).rows.map((r) => r.key));
        const ev = L.dueEvents(D.items, JSON.parse(s.prefs), today(), have);
        if (!ev.length) continue;
        const take = ev.slice(0, 12);
        const m = digestEmail(L, JSON.parse(s.prefs), take, links(s), today());
        try {
          await mail.send({ to: s.email, subject: m.subject, text: m.text, html: m.html, headers: unsubHeaders(s) });
          for (const k of take.flatMap((e) => e.keys)) await pool.query("INSERT INTO dw_sent (sub_id,key) VALUES ($1,$2) ON CONFLICT DO NOTHING", [s.id, k]);
          sent++; subsEmailed++;
        } catch (e) { failed++; console.error("send failed for subscriber", s.id, e.message); }
      }
      return { subscribers: subs.length, emailed: subsEmailed, failed, date: today() };
    } finally { running = false; }
  }
  app.post("/api/digest/run", async (req, res) => {
    if (limited("digest", 30, 3600000)) return res.status(429).json({ error: "slow down" });
    try { res.json(await digest()); } catch (e) { console.error("digest failed:", e.message); res.status(500).json({ error: "digest failed" }); }
  });
  app.get("/api/digest/run", async (req, res) => { // for a cron service that can only send GET
    if (limited("digest", 30, 3600000)) return res.status(429).json({ error: "slow down" });
    try { res.json(await digest()); } catch (e) { console.error("digest failed:", e.message); res.status(500).json({ error: "digest failed" }); }
  });
  return { app, digest, welcome, init: () => pool.query(SCHEMA) };
}
module.exports = { createApp, SCHEMA };
