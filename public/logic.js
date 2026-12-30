(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.DoorwayLogic = factory(); })(typeof self !== "undefined" ? self : this, function () {
  const DAY = 86400000;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function daysLeft(deadline, today) { if (!deadline) return null; return Math.round((Date.parse(deadline + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / DAY); }
  // open = has a date in the future, closed = date passed, expected = no date yet but we know roughly when, rolling = no fixed date.
  function state(item, today) {
    const d = daysLeft(item.deadline, today);
    if (d === null) return item.expected ? "expected" : "rolling";
    return d < 0 ? "closed" : "open";
  }
  function fmt(iso) { const [y, m, d] = iso.split("-").map(Number); return d + " " + MONTHS[m - 1] + " " + y; }
  function when(item, today) {
    const d = daysLeft(item.deadline, today);
    if (d === null) return item.expected || "Date varies";
    if (d < 0) return "Closed " + fmt(item.deadline);
    if (d === 0) return "Closes today";
    if (d === 1) return "Closes tomorrow";
    if (d <= 60) return "Closes " + fmt(item.deadline) + " (" + d + " days)";
    return "Closes " + fmt(item.deadline);
  }
  function filter(items, o) {
    const q = (o.q || "").toLowerCase().trim();
    return items.filter((i) => {
      if (o.level && o.level !== "All" && !i.levels.includes(o.level)) return false;
      if (o.fullOnly && i.funding !== "full") return false;
      if (o.partial && i.funding === "full") return false;
      if (o.region && o.region !== "All" && i.region !== o.region) return false;
      if (o.country && o.country !== "All" && i.country !== o.country) return false;
      if (q && !(i.name + " " + i.by + " " + i.country + " " + i.region + " " + i.levels.join(" ")).toLowerCase().includes(q)) return false;
      return true;
    });
  }
  function sortKey(i, today) { const d = daysLeft(i.deadline, today); if (d !== null) return d; if (i.expSort) return daysLeft(i.expSort, today); return null; }
  // Soonest first. Items with only an expected window use that window's date. Items with neither go last.
  function sortItems(items, today) {
    return [...items].sort((a, b) => {
      const x = sortKey(a, today), y = sortKey(b, today);
      if (x === null && y === null) return a.name.localeCompare(b.name);
      if (x === null) return 1; if (y === null) return -1;
      return x - y;
    });
  }
  function nigeriaToday(now = Date.now()) { return new Date(now + 3600000).toISOString().slice(0, 10); }
  // Documents to prepare: the entry's own list, or the usual set for its level.
  function requirements(item, byLevel) { if (item.req && item.req.length) return item.req; return byLevel[item.levels[0]] || []; }
  function progress(item, byLevel, done) { const r = requirements(item, byLevel); const n = r.filter((_, k) => done && done[k]).length; return { done: n, total: r.length }; }
  // A calendar file with a reminder 7 days and 1 day before the deadline.
  function ics(item, now = new Date()) {
    if (!item.deadline) return null;
    const d = item.deadline.replace(/-/g, "");
    const next = new Date(Date.parse(item.deadline + "T00:00:00Z") + DAY).toISOString().slice(0, 10).replace(/-/g, "");
    const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const esc = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Doorway//EN", "BEGIN:VEVENT", "UID:" + item.id + "-" + d + "@doorway", "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + next, "SUMMARY:" + esc("Deadline: " + item.name),
      "DESCRIPTION:" + esc(item.by + ". " + (item.url || "") + " Confirm the date on the official page."),
      "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:One week left", "END:VALARM",
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:One day left", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  }

  // How well an entry fits someone from `country`. level: yes (confirmed), likely (rules are open to the country's group), unchecked (only confirmed for Nigeria), no.
  function eligFor(item, country) {
    const c = country || "Nigeria";
    if (c === "Nigeria") {
      const n = item.nigeria || "";
      return { level: /^no\b/i.test(n) ? "no" : /^yes/i.test(n) ? "yes" : "likely", text: n };
    }
    if (item.only) {
      if (item.only.includes(c)) return { level: "yes", text: c + " is on the list of eligible countries we found. Read the official page before you start, because lists change." };
      return { level: "no", text: "We found no sign that " + c + " is eligible. This one is confirmed only for: " + item.only.join(", ") + "." };
    }
    if (item.elig === "africa") return { level: "likely", text: "Open to citizens of African countries, so " + c + " should qualify. Confirm the country list and any residence rule on the official page." };
    if (item.elig === "all") return { level: "likely", text: "Open to applicants of any nationality (or any non-EU nationality) under its published rules. Confirm on the official page." };
    return { level: "unchecked", text: "We confirmed this one for Nigerians only. It depends on your country (embassy calls, country lists or quotas), so read the official page for " + c + " before you spend time on it." };
  }
  // One calendar file holding every deadline, each with 7-day and 1-day reminders.
  function icsMany(items, now = new Date()) {
    const one = items.map((i) => ics(i, now)).filter(Boolean);
    if (!one.length) return null;
    const body = one.map((x) => x.split("\r\n").filter((l) => !/^(BEGIN|END):VCALENDAR$|^VERSION:|^PRODID:/.test(l)).join("\r\n"));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Doorway//EN", ...body, "END:VCALENDAR"].join("\r\n");
  }
  function csv(rows) {
    const q = (v) => { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    return rows.map((r) => r.map(q).join(",")).join("\r\n");
  }
  // Planner shortlist: level, funding preference, optional countries. Closed entries are left out.
  function planList(items, o, today) {
    const fundOk = (i) => o.funding === "full" ? i.funding === "full" : o.funding === "fullpartial" ? (i.funding === "full" || i.funding === "partial") : true;
    return items.filter((i) => (!o.level || i.levels.includes(o.level)) && fundOk(i) && (!o.countries || !o.countries.length || o.countries.some((c) => i.country.split(/,| and /).map((x) => x.trim()).includes(c))) && state(i, today) !== "closed");
  }

  // Subject areas people can pick. An entry with no `fields` is open to any subject.
  const FIELDS = [["politics", "Politics, international relations, public policy"], ["data", "Data, computing, AI"], ["development", "Development, peace, global affairs"], ["agriculture", "Agriculture and food"], ["energy", "Energy, climate, environment"], ["health", "Health"], ["engineering", "Engineering and technology"], ["business", "Business and economics"], ["law", "Law"], ["education", "Education"], ["humanities", "Humanities and social sciences"]];
  const REGIONS = ["Europe", "North America", "Asia", "Middle East", "Oceania", "Africa", "Latin America"];
  // Does this entry suit a subscriber? sub = { country, levels[], funding: any|full|fullpartial, fields[], regions[] }. Empty lists mean "no preference".
  function matchSub(item, sub) {
    if (eligFor(item, sub.country || "Nigeria").level === "no") return false;
    if (sub.levels && sub.levels.length && !item.levels.some((l) => sub.levels.includes(l))) return false;
    if (sub.funding === "full" && item.funding !== "full") return false;
    if (sub.funding === "fullpartial" && item.funding !== "full" && item.funding !== "partial") return false;
    if (sub.fields && sub.fields.length && item.fields && item.fields.length && !item.fields.some((f) => sub.fields.includes(f))) return false;
    if (sub.regions && sub.regions.length && !sub.regions.includes(item.region)) return false;
    return true;
  }
  // Entries that open or close inside the next `days` days. Open ones carry kind "closing", the rest kind "opening".
  function comingUp(items, today, days) {
    const out = [];
    items.forEach((i) => {
      const d = daysLeft(i.deadline, today);
      if (d !== null) { if (d >= 0 && d <= days) out.push({ item: i, kind: "closing", date: i.deadline, days: d }); return; }
      if (i.expSort) { const e = daysLeft(i.expSort, today); if (e !== null && e <= days) out.push({ item: i, kind: "opening", date: i.expSort, days: Math.max(e, 0) }); }
    });
    return out.sort((a, b) => a.date.localeCompare(b.date) || a.item.name.localeCompare(b.item.name));
  }
  // What to email a subscriber today. `sent` is the set of keys already emailed. Each entry gets at most one email a day.
  // live = now open, d14 / d3 = closing soon, soon = expected to open within 30 days.
  function dueEvents(items, sub, today, sent) {
    const out = [];
    items.forEach((i) => {
      if (!matchSub(i, sub)) return;
      const d = daysLeft(i.deadline, today);
      if (d !== null) {
        if (d < 0) return;
        const live = "live:" + i.id + ":" + i.deadline, k14 = "d14:" + i.id + ":" + i.deadline, k3 = "d3:" + i.id + ":" + i.deadline;
        if (d <= 3 && !sent.has(k3)) out.push({ item: i, kind: "d3", days: d, keys: [live, k14, k3] });
        else if (d <= 14 && d > 3 && !sent.has(k14)) out.push({ item: i, kind: sent.has(live) ? "d14" : "live", days: d, keys: [live, k14] });
        else if (d > 14 && !sent.has(live)) out.push({ item: i, kind: "live", days: d, keys: [live] });
        return;
      }
      if (i.expSort) { const e = daysLeft(i.expSort, today); const k = "soon:" + i.id + ":" + i.expSort; if (e !== null && e >= 0 && e <= 30 && !sent.has(k)) out.push({ item: i, kind: "soon", days: e, keys: [k] }); }
    });
    return out.sort((a, b) => a.days - b.days);
  }
  return { FIELDS, REGIONS, matchSub, comingUp, dueEvents, daysLeft, state, when, fmt, filter, sortItems, nigeriaToday, requirements, progress, ics, eligFor, icsMany, csv, planList };
});
