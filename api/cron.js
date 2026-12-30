// Called once a day by Vercel Cron. It wakes the alert service and asks it to send what is due.
// The service keeps a sent-log, so a repeat call never emails anyone twice.
module.exports = async (req, res) => {
  const base = process.env.ALERTS_URL || "https://doorway-alerts.onrender.com";
  try {
    const r = await fetch(base + "/api/digest/run", { method: "POST", signal: AbortSignal.timeout(55000) });
    const body = await r.text();
    res.status(r.ok ? 200 : 502).send(body);
  } catch (e) {
    res.status(502).json({ error: "alert service did not answer", detail: String(e.message || e) });
  }
};
