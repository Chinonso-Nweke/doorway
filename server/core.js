// Pure helpers for the alert service: load the scholarship data and build the emails.
const path = require("path");
function loadData() {
  const pub = path.join(__dirname, "..", "public");
  const keep = global.window;
  global.window = {};
  for (const k of ["/data.js", "/africa.js"]) { const f = require.resolve(pub + k); delete require.cache[f]; require(f); }
  const D = global.window.DOORWAY;
  global.window = keep;
  const L = require(path.join(pub, "logic.js"));
  return { D, L };
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KIND = { live: "Now open", d14: "Closing in two weeks", d3: "Closing very soon", soon: "Opening soon" };

function eligLine(L, item, country) {
  const e = L.eligFor(item, country);
  const lead = { yes: "Confirmed for " + country, likely: "Likely open to " + country, unchecked: "Not checked for " + country + ". Read the official page first" }[e.level] || "";
  return lead;
}
function dateLine(L, item, ev) {
  if (ev.kind === "soon") return "Usually opens around " + L.fmt(item.expSort) + ". Not confirmed yet.";
  const d = ev.days;
  return "Deadline " + L.fmt(item.deadline) + (d === 0 ? " (today)" : d === 1 ? " (tomorrow)" : " (" + d + " days)");
}
// Build one digest email. `links` = { site, unsub }.
function digestEmail(L, sub, events, links, today) {
  const n = events.length;
  const first = events[0];
  const subject = n === 1 ? KIND[first.kind] + ": " + first.item.name : n + " scholarships for you: " + events.slice(0, 2).map((e) => e.item.name).join(", ") + (n > 2 ? " and more" : "");
  const text = [
    "Hello,", "", "Here is what changed for you on Doorway.", "",
    ...events.map((e) => [KIND[e.kind].toUpperCase() + ": " + e.item.name, e.item.by + " · " + e.item.country, dateLine(L, e.item, e), eligLine(L, e.item, sub.country), "Covers: " + e.item.covers, e.item.url ? "Official page: " + e.item.url : "Find it: " + links.site + "/#/", ""].join("\n")),
    "Dates come from official pages when Doorway last checked them (" + L.fmt(today) + "). Confirm on the official page before you pay for tests or documents. Applying to a scholarship never costs money.", "",
    "Open Doorway: " + links.site, "Stop these emails: " + links.unsub
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#101826"><h2 style="margin:0 0 8px">Doorway</h2><p>Here is what changed for you.</p>` +
    events.map((e) => `<div style="border:1px solid #ddd;border-radius:10px;padding:12px;margin:10px 0"><div style="font-size:12px;color:#b36b00;font-weight:bold">${esc(KIND[e.kind].toUpperCase())}</div><div style="font-size:16px;font-weight:bold">${esc(e.item.name)}</div><div style="font-size:13px;color:#555">${esc(e.item.by)} · ${esc(e.item.country)}</div><div style="margin-top:6px"><b>${esc(dateLine(L, e.item, e))}</b></div><div style="font-size:13px;margin-top:4px">${esc(eligLine(L, e.item, sub.country))}</div><div style="font-size:13px;color:#555;margin-top:4px">Covers: ${esc(e.item.covers)}</div>${e.item.url ? `<p style="margin:8px 0 0"><a href="${esc(e.item.url)}">Official page</a></p>` : ""}</div>`).join("") +
    `<p style="font-size:12px;color:#555">Dates come from official pages when Doorway last checked them (${esc(L.fmt(today))}). Confirm on the official page before you pay for tests or documents. Applying to a scholarship never costs money.</p><p style="font-size:12px"><a href="${esc(links.site)}">Open Doorway</a> · <a href="${esc(links.unsub)}">Stop these emails</a></p></div>`;
  return { subject, text, html };
}
function confirmEmail(links) {
  return {
    subject: "Confirm your Doorway scholarship alerts",
    text: "Hello,\n\nSomeone, hopefully you, asked Doorway to email scholarship alerts to this address.\n\nConfirm here: " + links.confirm + "\n\nIf this was not you, ignore this email and nothing will be sent.\n\nDoorway",
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto"><h2>Doorway</h2><p>Someone, hopefully you, asked Doorway to email scholarship alerts to this address.</p><p><a href="${esc(links.confirm)}" style="background:#ffb84a;color:#101826;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold">Confirm my alerts</a></p><p style="font-size:12px;color:#555">If this was not you, ignore this email and nothing will be sent.</p></div>`
  };
}
// Clean and bound what a visitor sends.
function cleanPrefs(body, L, D) {
  const pick = (a, allowed) => Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === "string" && allowed.includes(x)))] : [];
  const country = typeof body.country === "string" && D.africa.includes(body.country) ? body.country : "Nigeria";
  const funding = ["any", "full", "fullpartial"].includes(body.funding) ? body.funding : "any";
  return { country, levels: pick(body.levels, ["Undergraduate", "Masters", "PhD"]), funding, fields: pick(body.fields, L.FIELDS.map((f) => f[0])), regions: pick(body.regions, L.REGIONS) };
}
const validEmail = (e) => typeof e === "string" && e.length <= 200 && /^[^@\s,;<>"']+@[^@\s,;<>"']+\.[^@\s,;<>"']+$/.test(e);
module.exports = { loadData, digestEmail, confirmEmail, cleanPrefs, validEmail, esc, KIND };
