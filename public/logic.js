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
  return { daysLeft, state, when, fmt, filter, sortItems, nigeriaToday, requirements, progress, ics };
});
