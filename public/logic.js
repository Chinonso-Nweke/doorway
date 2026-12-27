(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.DoorwayLogic = factory(); })(typeof self !== "undefined" ? self : this, function () {
  const DAY = 86400000;
  // Days from today (a "YYYY-MM-DD" string in Nigeria) to the deadline. Negative = closed. null = no fixed date.
  function daysLeft(deadline, today) {
    if (!deadline) return null;
    return Math.round((Date.parse(deadline + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / DAY);
  }
  function state(item, today) {
    const d = daysLeft(item.deadline, today);
    if (d === null) return "rolling";
    return d < 0 ? "closed" : "open";
  }
  function when(item, today) {
    const d = daysLeft(item.deadline, today);
    if (d === null) return "Date varies";
    if (d < 0) return "Closed " + fmt(item.deadline);
    if (d === 0) return "Closes today";
    if (d === 1) return "Closes tomorrow";
    if (d <= 60) return "Closes " + fmt(item.deadline) + " (" + d + " days)";
    return "Closes " + fmt(item.deadline);
  }
  function fmt(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return d + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1] + " " + y;
  }
  function filter(items, o, today) {
    const q = (o.q || "").toLowerCase().trim();
    return items.filter((i) => {
      if (o.level && o.level !== "All" && !i.levels.includes(o.level)) return false;
      if (o.fullOnly && i.funding !== "full") return false;
      if (o.country && o.country !== "All" && i.country !== o.country) return false;
      if (q && !(i.name + " " + i.by + " " + i.country + " " + i.levels.join(" ")).toLowerCase().includes(q)) return false;
      return true;
    });
  }
  // Soonest deadline first. Items with no fixed date go last.
  function sortItems(items, today) {
    return [...items].sort((a, b) => {
      const x = daysLeft(a.deadline, today), y = daysLeft(b.deadline, today);
      if (x === null && y === null) return a.name.localeCompare(b.name);
      if (x === null) return 1; if (y === null) return -1;
      return x - y;
    });
  }
  function nigeriaToday(now = Date.now()) { return new Date(now + 3600000).toISOString().slice(0, 10); }
  return { daysLeft, state, when, fmt, filter, sortItems, nigeriaToday };
});
