(() => {
  const D = window.DOORWAY, L = window.DoorwayLogic;
  const app = document.getElementById("app");
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DOOR = '<svg viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#101826"/><path d="M146 420V200q0-90 110-90t110 90v220z" fill="#ffb84a"/><path d="M200 420V212q0-52 56-52t56 52v208z" fill="#101826"/></svg>';
  const today = () => L.nigeriaToday();
  const saved = { get() { try { return JSON.parse(localStorage.getItem("dw_saved") || "[]"); } catch { return []; } }, set(a) { localStorage.setItem("dw_saved", JSON.stringify(a)); }, has(id) { return this.get().includes(id); }, toggle(id) { const a = this.get(); const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); this.set(a); } };
  const prefs = { get() { try { return JSON.parse(localStorage.getItem("dw_prefs") || "{}"); } catch { return {}; } }, set(p) { localStorage.setItem("dw_prefs", JSON.stringify(p)); } };
  function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }

  function shell(view, body) {
    app.innerHTML = `<header><div class="logo">${DOOR}Doorway</div><nav>
      <a href="#/" class="${view === "list" ? "on" : ""}">Open</a><a href="#/saved" class="${view === "saved" ? "on" : ""}">Saved${saved.get().length ? " (" + saved.get().length + ")" : ""}</a><a href="#/guide" class="${view === "guide" ? "on" : ""}">Guide</a></nav></header>${body}
      <footer class="muted small">Dates last checked ${L.fmt(D.updated)}. Dates marked "reported" come from listings, so always confirm on the official page. Applying never costs money.</footer>`;
  }
  const searchUrl = (i) => "https://www.google.com/search?q=" + encodeURIComponent(i.name + " " + i.by + " official application");

  function card(i) {
    const t = today(), d = L.daysLeft(i.deadline, t), st = L.state(i, t);
    const cls = st === "closed" ? "closed" : d !== null && d <= 14 ? "urgent" : d !== null && d <= 45 ? "soon" : "";
    const fund = { full: "Fully funded", partial: "Partial funding", varies: "Funding varies" }[i.funding];
    return `<div class="card"><h3>${esc(i.name)}</h3><div class="muted small">${esc(i.by)} · ${esc(i.country)}</div>
      <div class="tags"><span class="tag ${i.funding === "full" ? "full" : ""}">${fund}</span>${i.levels.map((l) => `<span class="tag">${esc(l)}</span>`).join("")}</div>
      <div class="when ${cls}">${esc(L.when(i, t))}</div>
      ${i.note ? `<div class="small muted" style="margin-top:4px">${esc(i.note)}</div>` : ""}
      <div class="small" style="margin-top:8px"><b>Covers:</b> <span class="muted">${esc(i.covers)}</span></div>
      <div class="small"><b>Nigerians:</b> <span class="muted">${esc(i.nigeria)}</span></div>
      ${i.src === "reported" && st !== "closed" ? '<div class="small muted" style="margin-top:6px">Date reported by a listing. Confirm it on the official page.</div>' : ""}
      <div class="row">${i.url ? `<a class="btn primary" href="${esc(i.url)}" target="_blank" rel="noopener">Official page</a>` : ""}<a class="btn ${i.url ? "" : "primary"}" href="${esc(searchUrl(i))}" target="_blank" rel="noopener">${i.url ? "Search" : "Find official page"}</a>
      <button class="btn ${saved.has(i.id) ? "saved" : ""}" data-save="${esc(i.id)}">${saved.has(i.id) ? "★ Saved" : "☆ Save"}</button></div></div>`;
  }
  function bindSave(rerender) {
    document.querySelectorAll("[data-save]").forEach((b) => (b.onclick = () => { saved.toggle(b.dataset.save); toast(saved.has(b.dataset.save) ? "Saved" : "Removed"); rerender(); }));
  }

  function viewList() {
    const p = Object.assign({ level: "All", fullOnly: false, q: "", country: "All" }, prefs.get());
    const t = today();
    const countries = ["All", ...[...new Set(D.items.map((i) => i.country))].sort()];
    const levels = ["All", "Undergraduate", "Masters", "PhD"];
    const draw = () => {
      const all = L.sortItems(L.filter(D.items, p, t), t);
      const open = all.filter((i) => L.state(i, t) === "open");
      const rolling = all.filter((i) => L.state(i, t) === "rolling");
      const closed = all.filter((i) => L.state(i, t) === "closed");
      $("#results").innerHTML = `<h2>Open now · ${open.length}</h2>${open.map(card).join("") || '<p class="muted">Nothing matches. Try another level or turn off the filters.</p>'}
        ${rolling.length ? `<h2>Dates vary by programme · ${rolling.length}</h2>${rolling.map(card).join("")}` : ""}
        <h2>Coming round again</h2><div class="card">${D.watch.map((w) => `<div style="padding:6px 0"><b>${esc(w.name)}</b><div class="small muted">${esc(w.note)}${w.url ? ` · <a href="${esc(w.url)}" target="_blank" rel="noopener" style="color:var(--gold)">website</a>` : ""}</div></div>`).join("")}</div>
        ${closed.length ? `<details><summary>Closed this round · ${closed.length}</summary>${closed.map(card).join("")}</details>` : ""}`;
      bindSave(draw);
    };
    shell("list", `<h1>Scholarships open to Nigerians</h1><p class="muted" style="margin-top:0">Sorted by deadline. Official links. Free to use.</p>
      <input id="q" type="search" placeholder="Search a scholarship, school or country" value="${esc(p.q)}">
      <div class="chips" id="lv">${levels.map((l) => `<button class="chip ${p.level === l ? "on" : ""}" data-l="${l}">${l === "All" ? "All levels" : l}</button>`).join("")}</div>
      <div class="chips"><button class="chip ${p.fullOnly ? "on" : ""}" id="full">Fully funded only</button></div>
      <select id="country">${countries.map((c) => `<option ${c === p.country ? "selected" : ""} value="${esc(c)}">${c === "All" ? "Any country" : esc(c)}</option>`).join("")}</select>
      <div id="results"></div>`);
    const save = () => prefs.set(p);
    $("#q").oninput = (e) => { p.q = e.target.value; save(); draw(); };
    document.querySelectorAll("#lv .chip").forEach((c) => (c.onclick = () => { p.level = c.dataset.l; save(); document.querySelectorAll("#lv .chip").forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
    $("#full").onclick = (e) => { p.fullOnly = !p.fullOnly; save(); e.target.classList.toggle("on", p.fullOnly); draw(); };
    $("#country").onchange = (e) => { p.country = e.target.value; save(); draw(); };
    draw();
  }

  function viewSaved() {
    const t = today();
    const draw = () => {
      const items = L.sortItems(D.items.filter((i) => saved.has(i.id)), t);
      shell("saved", `<h1>Saved</h1><p class="muted" style="margin-top:0">Your shortlist, soonest deadline first. Kept only on this phone.</p>
        ${items.length ? items.map(card).join("") : '<div class="card muted">Nothing saved yet. Tap ☆ Save on a scholarship.</div>'}`);
      bindSave(draw);
    };
    draw();
  }

  function viewGuide() {
    shell("guide", `<h1>How to apply, and not get scammed</h1>
      <div class="card warn"><b>Never pay to apply.</b><ul class="plain"><li>Real scholarships do not charge "registration", "processing" or "slot" fees.</li><li>Apply only on the official website, never through a WhatsApp number, a Facebook page or an agent.</li><li>A few universities charge a normal application fee. That goes to the university's own payment page and some programmes refund it.</li></ul></div>
      <h2>Getting ready</h2>
      <div class="card"><details><summary>Papers to get ready early</summary><ul class="plain"><li>Degree certificate and transcript (ask your school now, it can take weeks)</li><li>International passport (the data page)</li><li>CV, one or two pages</li><li>Personal statement or essays</li><li>Two or three reference letters</li><li>English test (IELTS or similar). Some schools accept a letter saying you were taught in English.</li><li>Research proposal for PhD and some Master's</li></ul></details>
      <details><summary>Writing a strong statement</summary><p>Say what you want to do, why this course, and how you will use it back home. Use real examples with numbers. Leadership and community work count for a lot in Chevening-type awards.</p></details>
      <details><summary>Reference letters</summary><p>Ask referees at least a month before. Give them your CV, the scholarship page and your deadline. Pick people who know your work, not only a famous name.</p></details>
      <details><summary>Plan the timeline</summary><p>Apply to the school and the scholarship separately when the rules say so. Start 6 to 8 weeks before the earliest date and submit at least a day early. Portals slow down at closing time.</p></details></div>
      <h2>Spotting a fake scholarship</h2>
      <div class="card"><ul class="plain"><li>"You have been selected" for something you never applied to</li><li>An email from a free address (gmail, yahoo) claiming to be a big organisation</li><li>A website that looks like the real one but has a different ending</li><li>A deadline of "today only", or a limited number of "slots"</li></ul><p class="small muted">Paste any suspicious message into <a href="https://checkam-fawn.vercel.app" style="color:var(--gold)">CheckAm</a>.</p></div>`);
  }

  function route() { const h = location.hash || "#/"; if (h === "#/saved") viewSaved(); else if (h === "#/guide") viewGuide(); else viewList(); window.scrollTo(0, 0); }
  window.addEventListener("hashchange", route);
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (matchMedia("(prefers-color-scheme: light)").matches) document.documentElement.dataset.theme = "light";
  route();
})();
