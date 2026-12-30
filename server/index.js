const { Pool } = require("pg");
const nodemailer = require("nodemailer");
const { createApp } = require("./app");

const site = (process.env.SITE_URL || "https://doorway-gamma.vercel.app").replace(/\/$/, "");
const apiUrl = (process.env.PUBLIC_API_URL || "http://localhost:" + (process.env.PORT || 3000)).replace(/\/$/, "");
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set"); process.exit(1); }
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? false : { rejectUnauthorized: false } });

const ready = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.MAIL_FROM);
const transport = ready ? nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 2525), secure: false, requireTLS: true, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }) : null;
const mail = { ready, send: (m) => { if (!transport) throw new Error("mail is not configured"); return transport.sendMail({ from: process.env.MAIL_FROM, ...m }); } };
if (!ready) console.warn("Mail is not configured yet (SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM). Sign-ups are refused until it is.");

const svc = createApp({ pool, mail, site, apiUrl });
svc.init().then(() => {
  const port = Number(process.env.PORT || 3000);
  svc.app.listen(port, () => console.log("Doorway alerts on", port));
}).catch((e) => { console.error("database setup failed:", e.message); process.exit(1); });
