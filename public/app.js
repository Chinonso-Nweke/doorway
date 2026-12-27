(() => {
  const D = window.DOORWAY, J = window.DOORWAY_JOBS, L = window.DoorwayLogic;
  const app = document.getElementById("app");
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DOOR = '<svg viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#101826"/><path d="M146 420V200q0-90 110-90t110 90v220z" fill="#ffb84a"/><path d="M200 420V212q0-52 56-52t56 52v208z" fill="#101826"/></svg>';
  const today = () => L.nigeriaToday();
  const store = (k, d) => ({ get() { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } });
  const savedS = store("dw_saved", []), prefsS = store("dw_prefs", {}), trackS = store("dw_track", {});
  const saved = { get: () => savedS.get(), has(id) { return this.get().includes(id); }, toggle(id) { const a = this.get(); const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); savedS.set(a); } };
  const STATUS = ["Not started", "Preparing", "Applied", "Waiting for result", "Won", "Not selected"];
  const track = (id) => Object.assign({ status: "Not started", done: {} }, trackS.get()[id] || {});
  const setTrack = (id, v) => { const t = trackS.get(); t[id] = v; trackS.set(t); };
  function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  const bySlug = (id) => D.items.find((i) => i.id === id);

  function shell(view, body) {
    const n = saved.get().length;
    const tabs = [["list", "#/", "Scholarships"], ["cheap", "#/cheap", "Low cost"], ["jobs", "#/jobs", "Jobs abroad"], ["saved", "#/saved", "My list" + (n ? " (" + n + ")" : "")], ["guide", "#/guide", "Guide"]];
    app.innerHTML = `<header><div class="logo">${DOOR}Doorway</div></header><nav class="tabs">${tabs.map(([v, h, t]) => `<a href="${h}" class="${view === v ? "on" : ""}">${t}</a>`).join("")}</nav>${body}
      <footer class="muted small">Checked ${L.fmt(D.updated)}. Dates marked "reported" come from listings, so look at the official page before you pay for tests or documents. Applying never costs money.</footer>`;
  }
  const searchUrl = (i) => "https://www.google.com/search?q=" + encodeURIComponent(i.name + " " + i.by + " official application");

  function card(i, opts = {}) {
    const t = today(), d = L.daysLeft(i.deadline, t), st = L.state(i, t);
    const cls = st === "closed" ? "closed" : d !== null && d <= 14 ? "urgent" : d !== null && d <= 45 ? "soon" : "";
    const fund = { full: "Fully funded", partial: "Partial funding", waiver: "Tuition waiver", varies: "Funding varies" }[i.funding] || "Funding varies";
    const reqs = L.requirements(i, D.reqByLevel);
    const tr = track(i.id);
    const prog = L.progress(i, D.reqByLevel, tr.done);
    const own = !!(i.req && i.req.length);
    return `<div class="card ${st === "closed" ? "dim" : ""}" id="c-${esc(i.id)}"><h3>${esc(i.name)}</h3><div class="muted small">${esc(i.by)} · ${esc(i.country)}</div>
      <div class="tags"><span class="tag ${i.funding === "full" ? "full" : ""}">${esc(fund)}</span>${i.levels.map((l) => `<span class="tag">${esc(l)}</span>`).join("")}</div>
      <div class="when ${cls}">${esc(L.when(i, t))}</div>
      ${i.note ? `<div class="small muted" style="margin-top:4px">${esc(i.note)}</div>` : ""}
      <div class="elig"><b>For Nigerians:</b> ${esc(i.nigeria)}</div>
      <div class="small" style="margin-top:6px"><b>Covers:</b> <span class="muted">${esc(i.covers)}</span></div>
      <details class="req"><summary>What you need${opts.checklist ? ` · ${prog.done}/${prog.total} ready` : ""}</summary>
        <p class="small muted" style="margin:6px 0">${own ? "Documents this scholarship asks for." : "Usual documents for this level. The programme may add more."}</p>
        <ul class="checks">${reqs.map((r, k) => `<li><label><input type="checkbox" data-chk="${esc(i.id)}:${k}" ${tr.done[k] ? "checked" : ""}> <span>${esc(r)}</span></label></li>`).join("")}</ul></details>
      ${i.src === "reported" && st !== "closed" && i.deadline ? '<div class="small muted" style="margin-top:6px">Date reported by a listing. The official page has the final word.</div>' : ""}
      ${opts.checklist ? `<label class="small" style="display:block;margin-top:8px">Status <select data-status="${esc(i.id)}">${STATUS.map((s) => `<option ${s === tr.status ? "selected" : ""}>${s}</option>`).join("")}</select></label>` : ""}
      <div class="row">${i.url ? `<a class="btn primary" href="${esc(i.url)}" target="_blank" rel="noopener">Official page</a>` : ""}<a class="btn ${i.url ? "" : "primary"}" href="${esc(searchUrl(i))}" target="_blank" rel="noopener">${i.url ? "Search" : "Find official page"}</a>
      <button class="btn ${saved.has(i.id) ? "saved" : ""}" data-save="${esc(i.id)}">${saved.has(i.id) ? "★ Saved" : "☆ Save"}</button>
      ${i.deadline && st === "open" ? `<button class="btn" data-ics="${esc(i.id)}">Remind me</button>` : ""}<button class="btn" data-share="${esc(i.id)}">Share</button></div></div>`;
  }
  function bind(rerender) {
    document.querySelectorAll("[data-save]").forEach((b) => (b.onclick = () => { saved.toggle(b.dataset.save); toast(saved.has(b.dataset.save) ? "Saved to My list" : "Removed"); rerender(); }));
    document.querySelectorAll("[data-chk]").forEach((c) => (c.onchange = () => { const [id, k] = c.dataset.chk.split(":"); const t = track(id); t.done[k] = c.checked; setTrack(id, t); const sum = c.closest("details").querySelector("summary"); if (sum.textContent.includes("ready")) { const p = L.progress(bySlug(id), D.reqByLevel, t.done); sum.textContent = `What you need · ${p.done}/${p.total} ready`; } }));
    document.querySelectorAll("[data-status]").forEach((s) => (s.onchange = () => { const t = track(s.dataset.status); t.status = s.value; setTrack(s.dataset.status, t); toast("Status saved"); }));
    document.querySelectorAll("[data-ics]").forEach((b) => (b.onclick = () => { const i = bySlug(b.dataset.ics); const blob = new Blob([L.ics(i)], { type: "text/calendar" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = i.id + "-deadline.ics"; document.body.appendChild(a); a.click(); a.remove(); toast("Calendar reminder downloaded"); }));
    document.querySelectorAll("[data-share]").forEach((b) => (b.onclick = async () => { const i = bySlug(b.dataset.share); const text = `${i.name} (${i.country}): ${L.when(i, today())}. ${i.url || ""}\nFound on Doorway: ${location.origin}`; try { if (navigator.share) await navigator.share({ title: i.name, text }); else { await navigator.clipboard.writeText(text); toast("Copied. Paste it in WhatsApp"); } } catch {} }));
  }

  function viewList() {
    const p = Object.assign({ level: "All", mode: "All", region: "All", q: "" }, prefsS.get());
    const t = today();
    const regions = ["All", ...[...new Set(D.items.map((i) => i.region))].sort()];
    const levels = ["All", "Undergraduate", "Masters", "PhD"];
    const modes = [["All", "All"], ["full", "Fully funded"], ["partial", "Partial and waivers"]];
    const draw = () => {
      const all = L.sortItems(L.filter(D.items, { q: p.q, level: p.level, region: p.region, fullOnly: p.mode === "full", partial: p.mode === "partial" }), t);
      const open = all.filter((i) => L.state(i, t) === "open"), exp = all.filter((i) => L.state(i, t) === "expected"), roll = all.filter((i) => L.state(i, t) === "rolling"), closed = all.filter((i) => L.state(i, t) === "closed");
      const urgent = open.filter((i) => L.daysLeft(i.deadline, t) <= 14).length;
      $("#results").innerHTML = `<div class="stat"><b>${open.length}</b> open now · <b>${urgent}</b> closing within 2 weeks · <b>${exp.length}</b> opening soon</div>
        <h2>Open now · ${open.length}</h2>${open.map((i) => card(i)).join("") || '<p class="muted">Nothing matches. Try another level or region.</p>'}
        ${exp.length ? `<h2>Opening soon · ${exp.length}</h2><p class="small muted" style="margin-top:-4px">No date yet, but this is when each one usually runs.</p>${exp.map((i) => card(i)).join("")}` : ""}
        ${roll.length ? `<h2>No fixed date · ${roll.length}</h2>${roll.map((i) => card(i)).join("")}` : ""}
        ${closed.length ? `<details class="closed"><summary>Closed this round · ${closed.length}</summary>${closed.map((i) => card(i)).join("")}</details>` : ""}
        <h2>Not open to Nigerians</h2><div class="card warn">${D.alerts.map((a) => `<div style="padding:6px 0"><b>${esc(a.title)}</b><div class="small muted">${esc(a.text)} <a href="${esc(a.url)}" target="_blank" rel="noopener" style="color:var(--gold)">source</a></div></div>`).join("")}</div>
        <h2>Coming round again</h2><div class="card">${D.watch.map((w) => `<div style="padding:6px 0"><b>${esc(w.name)}</b><div class="small muted">${esc(w.note)}${w.url ? ` · <a href="${esc(w.url)}" target="_blank" rel="noopener" style="color:var(--gold)">website</a>` : ""}</div></div>`).join("")}</div>`;
      bind(draw);
    };
    shell("list", `<h1>Scholarships open to Nigerians</h1><p class="muted" style="margin-top:0">Every entry says whether Nigerians qualify. Sorted by deadline. Free to use.</p>
      <input id="q" type="search" placeholder="Search a scholarship, school or country" value="${esc(p.q)}">
      <div class="chips" id="lv">${levels.map((l) => `<button class="chip ${p.level === l ? "on" : ""}" data-l="${l}">${l === "All" ? "All levels" : l}</button>`).join("")}</div>
      <div class="chips" id="md">${modes.map(([v, l]) => `<button class="chip ${p.mode === v ? "on" : ""}" data-m="${v}">${l}</button>`).join("")}</div>
      <select id="region" aria-label="Region">${regions.map((c) => `<option ${c === p.region ? "selected" : ""} value="${esc(c)}">${c === "All" ? "Anywhere" : esc(c)}</option>`).join("")}</select>
      <div id="results"></div>`);
    const save = () => prefsS.set(p);
    $("#q").oninput = (e) => { p.q = e.target.value; save(); draw(); };
    document.querySelectorAll("#lv .chip").forEach((c) => (c.onclick = () => { p.level = c.dataset.l; save(); document.querySelectorAll("#lv .chip").forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
    document.querySelectorAll("#md .chip").forEach((c) => (c.onclick = () => { p.mode = c.dataset.m; save(); document.querySelectorAll("#md .chip").forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
    $("#region").onchange = (e) => { p.region = e.target.value; save(); draw(); };
    draw();
  }

  function viewCheap() {
    const p = Object.assign({ under: false }, prefsS.get().cheap || {});
    const draw = () => {
      const list = D.cheap.filter((c) => !p.under || (c.semLow !== null && c.semLow <= 900));
      $("#cheapres").innerHTML = list.map((c) => `<div class="card"><h3>${c.flag} ${esc(c.country)}</h3>
        <div class="when">${esc(c.perSem)} per semester</div>${c.semLow !== null && c.semLow <= 900 ? '<span class="tag full">Under about $1,000 a semester</span>' : ""}
        <p class="small" style="margin:8px 0 4px">${esc(c.tuition)}</p>
        <div class="small muted"><b>Languages:</b> ${esc(c.english)}</div><div class="small muted"><b>After you graduate:</b> ${esc(c.work)}</div>
        <div class="small" style="margin-top:6px"><b>Tip:</b> <span class="muted">${esc(c.tip)}</span></div>
        <div class="row"><a class="btn primary" href="${esc(c.url)}" target="_blank" rel="noopener">Official study portal</a></div></div>`).join("") || '<p class="muted">Nothing under that line.</p>';
    };
    shell("cheap", `<h1>Study abroad for little money</h1><p class="muted" style="margin-top:0">Countries where tuition is free or low. Fees are what non-EU students pay at public universities, reported in late 2026. Living costs are extra: plan for about €500 to €1,100 a month.</p>
      <div class="chips"><button class="chip ${p.under ? "on" : ""}" id="under">Under $1k per semester</button></div><div id="cheapres"></div>
      <div class="card warn"><b>"Free tuition" is not free living.</b><p class="small muted" style="margin:6px 0 0">Germany needs a blocked account for your visa (about €992 a month). Italy's regional grants can cover housing and meals. Poland and Hungary have the lowest living costs. Pair a cheap country with a scholarship from the Scholarships tab.</p></div>`);
    $("#under").onclick = (e) => { p.under = !p.under; const pr = prefsS.get(); pr.cheap = p; prefsS.set(pr); e.target.classList.toggle("on", p.under); draw(); };
    draw();
  }

  function viewJobs() {
    const tags = ["All", ...new Set(J.routes.flatMap((r) => r.tags))];
    let tag = "All";
    const draw = () => {
      const list = J.routes.filter((r) => tag === "All" || r.tags.includes(tag));
      $("#jobres").innerHTML = list.map((r) => `<div class="card"><h3>${r.flag} ${esc(r.country)}</h3><div class="muted small">${esc(r.visa)}</div>
        <div class="tags">${r.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
        <div class="small"><b>Pay rule:</b> <span class="muted">${esc(r.salary)}</span></div>
        <div class="small"><b>Language:</b> <span class="muted">${esc(r.english)}</span></div>
        <div class="small"><b>In demand:</b> <span class="muted">${esc(r.roles)}</span></div>
        <details><summary>Rules to know</summary><ul class="plain">${r.rules.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>
        <details><summary>Your steps</summary><ol class="plain">${r.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></details>
        <div class="row">${r.links.map((l, k) => `<a class="btn ${k === 0 ? "primary" : ""}" href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join("")}</div></div>`).join("");
    };
    shell("jobs", `<h1>Jobs abroad with visa sponsorship</h1><p class="muted" style="margin-top:0">These are the real routes Nigerians use, with the pay rules and the official places to search. I do not list individual job adverts, because they expire and fake ones are everywhere. Search on the official portals below.</p>
      <div class="card warn"><b>Keep yourself safe</b><ul class="plain">${J.rules.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="chips" id="tg">${tags.map((x) => `<button class="chip ${x === "All" ? "on" : ""}" data-t="${esc(x)}">${esc(x)}</button>`).join("")}</div><div id="jobres"></div>
      <h2>Papers you will need for most routes</h2><div class="card"><ul class="plain">${J.checklist.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <p class="small muted">Salary limits change every year. Figures here are the late 2026 ones reported by official sources and immigration guides.</p>`);
    document.querySelectorAll("#tg .chip").forEach((c) => (c.onclick = () => { tag = c.dataset.t; document.querySelectorAll("#tg .chip").forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
    draw();
  }

  function viewSaved() {
    const t = today();
    const draw = () => {
      const items = L.sortItems(D.items.filter((i) => saved.has(i.id)), t);
      shell("saved", `<h1>My list</h1><p class="muted" style="margin-top:0">Your shortlist, soonest deadline first. Tick off papers as you get them and keep your status up to date. Kept only on this phone.</p>
        ${items.length ? items.map((i) => card(i, { checklist: true })).join("") : '<div class="card muted">Nothing saved yet. Tap ☆ Save on a scholarship.</div>'}`);
      bind(draw);
    };
    draw();
  }

  function viewGuide() {
    shell("guide", `<h1>How to apply, and not get scammed</h1>
      <div class="card warn"><b>Never pay to apply.</b><ul class="plain"><li>Real scholarships do not charge "registration", "processing" or "slot" fees.</li><li>Apply only on the official website, never through a WhatsApp number, a Facebook page or an agent.</li><li>A few universities charge a normal application fee. That goes to the university's own payment page and some programmes refund it.</li></ul></div>
      <h2>Getting ready</h2>
      <div class="card"><details><summary>Papers to get ready early</summary><ul class="plain"><li>Degree certificate and transcript (ask your school now, it can take weeks)</li><li>International passport (the data page)</li><li>CV, one or two pages</li><li>Personal statement or essays</li><li>Two or three reference letters</li><li>English test (IELTS or similar). Some schools accept a letter saying you were taught in English.</li><li>Research proposal for PhD and some Master's</li><li>For Germany: an APS certificate. Nigerians need it before a German university will process the visa.</li></ul></details>
      <details><summary>Writing a strong statement</summary><p>Say what you want to do, why this course, and how you will use it back home. Use real examples with numbers. Leadership and community work count for a lot in Chevening-type awards.</p></details>
      <details><summary>Reference letters</summary><p>Ask referees at least a month before. Give them your CV, the scholarship page and your deadline. Pick people who know your work, not only a famous name.</p></details>
      <details><summary>Government-nominated scholarships</summary><p>Some awards go through the Federal Ministry of Education (Department of Scholarship Awards), such as Stipendium Hungaricum and the Commonwealth plan. The ministry's date is earlier than the foreign one, so work to that date.</p></details>
      <details><summary>Plan the timeline</summary><p>Apply to the school and the scholarship separately when the rules say so. Start 6 to 8 weeks before the earliest date and submit at least a day early. Portals slow down at closing time.</p></details></div>
      <h2>Spotting a fake scholarship</h2>
      <div class="card"><ul class="plain"><li>"You have been selected" for something you never applied to</li><li>An email from a free address (gmail, yahoo) claiming to be a big organisation</li><li>A website that looks like the real one but has a different ending</li><li>A deadline of "today only", or a limited number of "slots"</li><li>Blogs that say Nigerians are eligible. Some are wrong (Czech Government Scholarship 2027/28 is not open to Nigerians).</li></ul><p class="small muted">Paste any suspicious message into <a href="https://checkam-fawn.vercel.app" style="color:var(--gold)">CheckAm</a>.</p></div>`);
  }

  function route() { const h = location.hash || "#/"; ({ "#/saved": viewSaved, "#/guide": viewGuide, "#/cheap": viewCheap, "#/jobs": viewJobs }[h] || viewList)(); window.scrollTo(0, 0); }
  window.addEventListener("hashchange", route);
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (matchMedia("(prefers-color-scheme: light)").matches) document.documentElement.dataset.theme = "light";
  route();
})();
