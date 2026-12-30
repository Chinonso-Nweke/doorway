(() => {
  const D = window.DOORWAY, J = window.DOORWAY_JOBS, L = window.DoorwayLogic;
  const app = document.getElementById("app");
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DOOR = '<svg viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#101826"/><path d="M146 420V200q0-90 110-90t110 90v220z" fill="#ffb84a"/><path d="M200 420V212q0-52 56-52t56 52v208z" fill="#101826"/></svg>';
  const today = () => L.nigeriaToday();
  const store = (k, d) => ({ get() { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } });
  const savedS = store("dw_saved", []), prefsS = store("dw_prefs", {}), trackS = store("dw_track", {}), countryS = store("dw_country", "Nigeria"), planS = store("dw_plan", {}), docsS = store("dw_docs", {});
  const country = () => countryS.get() || "Nigeria";
  const who = () => (country() === "Nigeria" ? "Nigerians" : country());
  const saved = { get: () => savedS.get(), has(id) { return this.get().includes(id); }, toggle(id) { const a = this.get(); const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); savedS.set(a); } };
  const STATUS = ["Research pending", "Research completed", "Documents pending", "Ready to apply", "Submitted", "Won", "Not selected"];
  const OLD = { "Not started": "Research pending", Preparing: "Documents pending", Applied: "Submitted", "Waiting for result": "Submitted" };
  const track = (id) => { const t = Object.assign({ status: "Research pending", done: {}, money: {} }, trackS.get()[id] || {}); t.status = OLD[t.status] || t.status; return t; };
  const setTrack = (id, v) => { const t = trackS.get(); t[id] = v; trackS.set(t); };
  function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  const bySlug = (id) => D.items.find((i) => i.id === id);

  function shell(view, body) {
    const n = saved.get().length;
    const tabs = [["list", "#/", "Scholarships"], ["cheap", "#/cheap", "Low cost"], ["jobs", "#/jobs", "Jobs abroad"], ["plan", "#/plan", "Planner"], ["saved", "#/saved", "My list" + (n ? " (" + n + ")" : "")], ["guide", "#/guide", "Guide"]];
    app.innerHTML = `<header><div class="logo">${DOOR}Doorway</div></header><nav class="tabs">${tabs.map(([v, h, t]) => `<a href="${h}" class="${view === v ? "on" : ""}">${t}</a>`).join("")}</nav><label class="who">Passport <select id="mycountry" aria-label="Your country">${["Nigeria", ...D.africa.filter((c) => c !== "Nigeria")].map((c) => `<option ${c === country() ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>${body}
      <footer class="muted small">Checked ${L.fmt(D.updated)}. Every entry was first checked for Nigerian applicants. For other African countries Doorway says what is confirmed and what is not. Dates marked "reported" come from listings, so look at the official page before you pay for tests or documents. Applying never costs money.</footer>`;
    $("#mycountry").onchange = (e) => { countryS.set(e.target.value); route(); };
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
      ${(() => { const el = L.eligFor(i, country()); const lab = country() === "Nigeria" ? "For Nigerians:" : { yes: "Confirmed for " + country() + ":", likely: "Likely open to " + country() + ":", unchecked: "Not checked for " + country() + ":", no: "Not open to " + country() + ":" }[el.level]; return `<div class="elig ${el.level}"><b>${esc(lab)}</b> ${esc(el.text)}</div>`; })()}
      <div class="small" style="margin-top:6px"><b>Covers:</b> <span class="muted">${esc(i.covers)}</span></div>
      <details class="req"><summary>What you need${opts.checklist ? ` · ${prog.done}/${prog.total} ready` : ""}</summary>
        <p class="small muted" style="margin:6px 0">${own ? "Documents this scholarship asks for." : "Usual documents for this level. The programme may add more."}</p>
        <ul class="checks">${reqs.map((r, k) => `<li><label><input type="checkbox" data-chk="${esc(i.id)}:${k}" ${tr.done[k] ? "checked" : ""}> <span>${esc(r)}</span></label></li>`).join("")}</ul></details>
      ${opts.checklist ? moneyBox(i, tr) : ""}
      ${i.src === "reported" && st !== "closed" && i.deadline ? '<div class="small muted" style="margin-top:6px">Date reported by a listing. The official page has the final word.</div>' : ""}
      ${opts.checklist ? `<label class="small" style="display:block;margin-top:8px">Status <select data-status="${esc(i.id)}">${STATUS.map((s) => `<option ${s === tr.status ? "selected" : ""}>${s}</option>`).join("")}</select></label>` : ""}
      <div class="row">${i.url ? `<a class="btn primary" href="${esc(i.url)}" target="_blank" rel="noopener">Official page</a>` : ""}<a class="btn ${i.url ? "" : "primary"}" href="${esc(searchUrl(i))}" target="_blank" rel="noopener">${i.url ? "Search" : "Find official page"}</a>
      <button class="btn ${saved.has(i.id) ? "saved" : ""}" data-save="${esc(i.id)}">${saved.has(i.id) ? "★ Saved" : "☆ Save"}</button>
      ${i.deadline && st === "open" ? `<button class="btn" data-ics="${esc(i.id)}">Remind me</button>` : ""}<button class="btn" data-share="${esc(i.id)}">Share</button></div></div>`;
  }
  const MONEY = [["fee", "Admission application fee"], ["sfee", "Scholarship application fee (if any)"], ["tuition", "Tuition per year"], ["english", "English test cost"], ["transcripts", "Transcript processing cost"], ["visa", "Visa and proof of funds"]];
  function moneyBox(i, tr) {
    const m = tr.money || {};
    return `<details class="req"><summary>Money and rules</summary>
      <p class="small muted" style="margin:6px 0">A fully funded award does not always pay for everything. Compare what it says it covers with your own costs: <i>${esc(i.covers)}</i></p>
      ${MONEY.map(([k, l]) => `<label class="small fld">${l}<input data-money="${esc(i.id)}:${k}" value="${esc(m[k] || "")}" placeholder="Amount or note"></label>`).join("")}
      <label class="small fld">Can the application fee be waived?<select data-money="${esc(i.id)}:waiver">${["Not checked", "Yes", "No"].map((o) => `<option ${m.waiver === o ? "selected" : ""}>${o}</option>`).join("")}</select></label>
      <label class="small fld">Are admission and scholarship applications separate?<select data-money="${esc(i.id)}:sep">${["Not checked", "Separate", "One application"].map((o) => `<option ${m.sep === o ? "selected" : ""}>${o}</option>`).join("")}</select></label>
      <label class="small fld">Renewal conditions and grades to keep it<input data-money="${esc(i.id)}:renew" value="${esc(m.renew || "")}" placeholder="What the rules say"></label></details>`;
  }
  function bind(rerender) {
    document.querySelectorAll("[data-money]").forEach((f) => (f.onchange = () => { const [id, k] = f.dataset.money.split(":"); const t = track(id); t.money[k] = f.value; setTrack(id, t); toast("Saved"); }));
    document.querySelectorAll("[data-save]").forEach((b) => (b.onclick = () => { saved.toggle(b.dataset.save); toast(saved.has(b.dataset.save) ? "Saved to My list" : "Removed"); rerender(); }));
    document.querySelectorAll("[data-chk]").forEach((c) => (c.onchange = () => { const [id, k] = c.dataset.chk.split(":"); const t = track(id); t.done[k] = c.checked; setTrack(id, t); const sum = c.closest("details").querySelector("summary"); if (sum.textContent.includes("ready")) { const p = L.progress(bySlug(id), D.reqByLevel, t.done); sum.textContent = `What you need · ${p.done}/${p.total} ready`; } }));
    document.querySelectorAll("[data-status]").forEach((s) => (s.onchange = () => { const t = track(s.dataset.status); t.status = s.value; setTrack(s.dataset.status, t); toast("Status saved"); }));
    document.querySelectorAll("[data-ics]").forEach((b) => (b.onclick = () => { const i = bySlug(b.dataset.ics); const blob = new Blob([L.ics(i)], { type: "text/calendar" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = i.id + "-deadline.ics"; document.body.appendChild(a); a.click(); a.remove(); toast("Calendar reminder downloaded"); }));
    document.querySelectorAll("[data-share]").forEach((b) => (b.onclick = async () => { const i = bySlug(b.dataset.share); const text = `${i.name} (${i.country}): ${L.when(i, today())}. ${i.url || ""}\nFound on Doorway: ${location.origin}`; try { if (navigator.share) await navigator.share({ title: i.name, text }); else { await navigator.clipboard.writeText(text); toast("Copied. Paste it in WhatsApp"); } } catch {} }));
  }

  function viewList() {
    const p = Object.assign({ level: "All", mode: "All", region: "All", q: "", mine: true }, prefsS.get());
    const t = today();
    const regions = ["All", ...[...new Set(D.items.map((i) => i.region))].sort()];
    const levels = ["All", "Undergraduate", "Masters", "PhD"];
    const modes = [["All", "All"], ["full", "Fully funded"], ["partial", "Partial and waivers"]];
    const draw = () => {
      const all = L.sortItems(L.filter(D.items, { q: p.q, level: p.level, region: p.region, fullOnly: p.mode === "full", partial: p.mode === "partial" }).filter((i) => !p.mine || L.eligFor(i, country()).level !== "no"), t);
      const open = all.filter((i) => L.state(i, t) === "open"), exp = all.filter((i) => L.state(i, t) === "expected"), roll = all.filter((i) => L.state(i, t) === "rolling"), closed = all.filter((i) => L.state(i, t) === "closed");
      const urgent = open.filter((i) => L.daysLeft(i.deadline, t) <= 14).length;
      $("#results").innerHTML = `<div class="stat"><b>${open.length}</b> open now · <b>${urgent}</b> closing within 2 weeks · <b>${exp.length}</b> opening soon</div>
        <h2>Open now · ${open.length}</h2>${open.map((i) => card(i)).join("") || '<p class="muted">Nothing matches. Try another level or region.</p>'}
        ${exp.length ? `<h2>Opening soon · ${exp.length}</h2><p class="small muted" style="margin-top:-4px">No date yet, but this is when each one usually runs.</p>${exp.map((i) => card(i)).join("")}` : ""}
        ${roll.length ? `<h2>No fixed date · ${roll.length}</h2>${roll.map((i) => card(i)).join("")}` : ""}
        ${closed.length ? `<details class="closed"><summary>Closed this round · ${closed.length}</summary>${closed.map((i) => card(i)).join("")}</details>` : ""}
        <h2>Coming round again</h2><div class="card">${D.watch.map((w) => `<div style="padding:6px 0"><b>${esc(w.name)}</b><div class="small muted">${esc(w.note)}${w.url ? ` · <a href="${esc(w.url)}" target="_blank" rel="noopener" style="color:var(--gold)">website</a>` : ""}</div></div>`).join("")}</div>`;
      bind(draw);
    };
    shell("list", `<h1>Scholarships for African students</h1><p class="muted" style="margin-top:0">Each card says whether ${esc(who())} qualify, and how sure we are. Sorted by deadline. Free to use.</p>
      <input id="q" type="search" placeholder="Search a scholarship, school or country" value="${esc(p.q)}">
      <div class="chips" id="lv">${levels.map((l) => `<button class="chip ${p.level === l ? "on" : ""}" data-l="${l}">${l === "All" ? "All levels" : l}</button>`).join("")}</div>
      <div class="chips" id="md">${modes.map(([v, l]) => `<button class="chip ${p.mode === v ? "on" : ""}" data-m="${v}">${l}</button>`).join("")}</div>
      <div class="chips"><button class="chip ${p.mine ? "on" : ""}" id="mine">Hide ones that exclude ${esc(country())}</button></div>
      <select id="region" aria-label="Region">${regions.map((c) => `<option ${c === p.region ? "selected" : ""} value="${esc(c)}">${c === "All" ? "Anywhere" : esc(c)}</option>`).join("")}</select>
      <div id="results"></div>`);
    const save = () => prefsS.set(p);
    $("#q").oninput = (e) => { p.q = e.target.value; save(); draw(); };
    document.querySelectorAll("#lv .chip").forEach((c) => (c.onclick = () => { p.level = c.dataset.l; save(); document.querySelectorAll("#lv .chip").forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
    document.querySelectorAll("#md .chip").forEach((c) => (c.onclick = () => { p.mode = c.dataset.m; save(); document.querySelectorAll("#md .chip").forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
    $("#region").onchange = (e) => { p.region = e.target.value; save(); draw(); };
    $("#mine").onclick = (e) => { p.mine = !p.mine; save(); e.target.classList.toggle("on", p.mine); draw(); };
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
    shell("jobs", `<h1>Jobs abroad with visa sponsorship</h1><p class="muted" style="margin-top:0">These are real routes African applicants use. The notes come from Nigerian experience, so read the visa rules for your own passport too. Pay rules and the official places to search. I do not list individual job adverts, because they expire and fake ones are everywhere. Search on the official portals below.</p>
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


  const MONTHS = [["January", "University and scholarship research"], ["February", "Eligibility and fee investigation"], ["March", "Document preparation"], ["April", "Scholarship monitoring and early applications where open"], ["May to June", "Application submissions where portals are open"], ["July to September", "Further applications, interviews and follow-ups"], ["October to December", "Track upcoming scholarship cycles and prepare for the next intake"]];
  const monthIdx = (m) => (m < 4 ? m : m === 4 || m === 5 ? 4 : m <= 8 ? 5 : 6);
  const MASTER_DOCS = ["CV (one or two pages)", "Statement of purpose", "Motivation letter", "Academic transcripts", "Degree certificate", "Recommendation letters (two or three)", "International passport (data page)", "English language proof (IELTS, TOEFL or a medium-of-instruction letter)", "Research proposal (PhD and some Master's)", "Academic writing sample (where asked)", "Proof of relevant experience (where asked)"];
  function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

  function viewPlan() {
    const t = today();
    const p = Object.assign({ level: "Masters", year: "Either 2027 or 2028", funding: "fullpartial", countries: [] }, planS.get());
    const dests = [...new Set(D.items.flatMap((i) => i.country.split(/,| and /).map((x) => x.trim())).filter((x) => x && !/^Multiple|^Europe$|^others$/i.test(x)))].sort();
    const opt = (list, cur, attr) => list.map(([v, l]) => `<button class="chip ${cur === v ? "on" : ""}" data-${attr}="${esc(v)}">${esc(l)}</button>`).join("");
    const draw = () => {
      planS.set(p);
      const base = L.sortItems(L.planList(D.items, p, t), t);
      const fit = base.filter((i) => ["yes", "likely"].includes(L.eligFor(i, country()).level));
      const unchecked = base.filter((i) => L.eligFor(i, country()).level === "unchecked");
      const mini = (i) => { const el = L.eligFor(i, country()); return `<div class="card"><h3>${esc(i.name)}</h3><div class="muted small">${esc(i.country)} · ${esc({ full: "Fully funded", partial: "Partial funding", waiver: "Tuition waiver", varies: "Funding varies" }[i.funding])}</div><div class="when">${esc(L.when(i, t))}</div><div class="elig ${el.level}"><span class="small">${esc(el.text)}</span></div><div class="row">${i.url ? `<a class="btn primary" href="${esc(i.url)}" target="_blank" rel="noopener">Official page</a>` : ""}<button class="btn ${saved.has(i.id) ? "saved" : ""}" data-save="${esc(i.id)}">${saved.has(i.id) ? "★ In my plan" : "☆ Add to my plan"}</button></div></div>`; };
      const mine = L.sortItems(D.items.filter((i) => saved.has(i.id)), t);
      const counts = STATUS.map((s) => [s, mine.filter((i) => track(i.id).status === s).length]);
      const docs = docsS.get();
      const cur = monthIdx(new Date(t + "T00:00:00Z").getUTCMonth());
      $("#planres").innerHTML = `
        <h2>1 · Your shortlist · ${fit.length}</h2>
        <p class="small muted" style="margin-top:-4px">Open or upcoming, for ${esc(p.level)}, matching your funding choice, and not excluding ${esc(country())}.</p>
        ${fit.map(mini).join("") || '<div class="card muted">Nothing matches yet. Widen the funding choice or clear the destination filter.</div>'}
        ${unchecked.length ? `<details class="closed"><summary>Needs checking for ${esc(country())} · ${unchecked.length}</summary><p class="small muted">These were confirmed for Nigerians only. Their rules depend on your country, so read each official page first.</p>${unchecked.map(mini).join("")}</details>` : ""}
        <h2>2 · Documents you collect once</h2>
        <div class="card"><p class="small muted" style="margin:0 0 6px">Prepare these before any portal opens. Each scholarship's own list is under My list.</p><ul class="checks">${MASTER_DOCS.map((d, k) => `<li><label><input type="checkbox" data-doc="${k}" ${docs[k] ? "checked" : ""}> <span>${esc(d)}</span></label></li>`).join("")}</ul><div class="small muted" id="docprog">${Object.values(docs).filter(Boolean).length} of ${MASTER_DOCS.length} ready</div></div>
        <h2>3 · Tracker · ${mine.length} in my plan</h2>
        <div class="card">${mine.length ? `<div class="small muted" style="margin-bottom:6px">${counts.filter(([, n]) => n).map(([s, n]) => `${esc(s)}: <b>${n}</b>`).join(" · ") || ""}</div>` + mine.map((i) => { const pr = L.progress(i, D.reqByLevel, track(i.id).done); return `<div class="trow"><div><b>${esc(i.name)}</b><div class="small muted">${esc(L.when(i, t))} · papers ${pr.done}/${pr.total}</div></div><select data-status="${esc(i.id)}" aria-label="Status">${STATUS.map((s) => `<option ${s === track(i.id).status ? "selected" : ""}>${s}</option>`).join("")}</select></div>`; }).join("") : '<span class="muted">Add scholarships from the shortlist and they show up here.</span>'}
          <div class="row"><button class="btn" id="csv" ${mine.length ? "" : "disabled"}>Download tracker (spreadsheet)</button><button class="btn" id="icsall" ${mine.some((i) => i.deadline && L.state(i, t) === "open") ? "" : "disabled"}>All deadlines to my calendar</button></div></div>
        <h2>4 · Your year</h2>
        <div class="card"><p class="small muted" style="margin:0 0 8px">A planning sequence, not a claim that every university follows these dates. The real date for each scholarship is on its card.</p>${MONTHS.map(([m, a], k) => `<div class="trow ${k === cur ? "now" : ""}"><div><b>${esc(m)}</b><div class="small muted">${esc(a)}</div></div>${k === cur ? '<span class="tag full">Now</span>' : ""}</div>`).join("")}</div>`;
      bind(draw);
      document.querySelectorAll("[data-doc]").forEach((c) => (c.onchange = () => { const d = docsS.get(); d[c.dataset.doc] = c.checked; docsS.set(d); $("#docprog").textContent = `${Object.values(d).filter(Boolean).length} of ${MASTER_DOCS.length} ready`; }));
      const csvB = $("#csv"); if (csvB) csvB.onclick = () => { const head = ["Scholarship", "Country", "Level", "Funding", "Deadline or window", "Status", "Papers ready", "Intake year", "Admission fee", "Scholarship fee", "Tuition", "English test", "Transcripts", "Visa and proof of funds", "Fee waiver", "Separate applications", "Renewal", "Official page"]; download("doorway-tracker.csv", L.csv([head, ...mine.map((i) => { const tr = track(i.id), m = tr.money || {}, pr = L.progress(i, D.reqByLevel, tr.done); return [i.name, i.country, i.levels.join("/"), i.funding, L.when(i, t), tr.status, pr.done + "/" + pr.total, p.year, m.fee, m.sfee, m.tuition, m.english, m.transcripts, m.visa, m.waiver, m.sep, m.renew, i.url]; })]), "text/csv"); toast("Tracker downloaded"); };
      const icsB = $("#icsall"); if (icsB) icsB.onclick = () => { download("doorway-deadlines.ics", L.icsMany(mine.filter((i) => i.deadline && L.state(i, t) === "open")), "text/calendar"); toast("Calendar file downloaded"); };
    };
    shell("plan", `<h1>Study planner</h1><p class="muted" style="margin-top:0">Answer three questions. Doorway builds your shortlist, a documents list, a tracker and a year plan. It stays on this device.</p>
      <div class="card"><b>1. What degree are you applying for?</b><div class="chips" id="pl">${opt([["Undergraduate", "Bachelor's"], ["Masters", "Master's"], ["PhD", "PhD"]], p.level, "pl")}</div>
      <b>2. Intended admission year</b><div class="chips" id="py">${opt([["2027", "2027"], ["2028", "2028"], ["Either 2027 or 2028", "Either 2027 or 2028"]], p.year, "py")}</div>
      <p class="small muted" style="margin:0 0 10px">Each scholarship shows its next real deadline, so read the intake on its official page.</p>
      <b>3. Scholarship preference</b><div class="chips" id="pf">${opt([["full", "Fully funded only"], ["fullpartial", "Fully funded and partial"], ["any", "Any with tuition support"]], p.funding, "pf")}</div>
      <details><summary>Study destinations ${p.countries.length ? "(" + p.countries.length + " chosen)" : "(all)"}</summary><div class="chips" id="pc">${dests.map((c) => `<button class="chip ${p.countries.includes(c) ? "on" : ""}" data-pc="${esc(c)}">${esc(c)}</button>`).join("")}</div></details></div>
      <div id="planres"></div>`);
    const bindChips = (id, attr, key) => document.querySelectorAll(`#${id} .chip`).forEach((c) => (c.onclick = () => { p[key] = c.dataset[attr]; document.querySelectorAll(`#${id} .chip`).forEach((x) => x.classList.toggle("on", x === c)); draw(); }));
    bindChips("pl", "pl", "level"); bindChips("py", "py", "year"); bindChips("pf", "pf", "funding");
    document.querySelectorAll("#pc .chip").forEach((c) => (c.onclick = () => { const v = c.dataset.pc, k = p.countries.indexOf(v); if (k >= 0) p.countries.splice(k, 1); else p.countries.push(v); c.classList.toggle("on", k < 0); document.querySelector("#pc").previousElementSibling.textContent = "Study destinations " + (p.countries.length ? "(" + p.countries.length + " chosen)" : "(all)"); draw(); }));
    draw();
  }

  function viewGuide() {
    shell("guide", `<h1>How to apply, and not get scammed</h1>
      <div class="card warn"><b>Never pay to apply.</b><ul class="plain"><li>Real scholarships do not charge "registration", "processing" or "slot" fees.</li><li>Apply only on the official website, never through a WhatsApp number, a Facebook page or an agent.</li><li>A few universities charge a normal application fee. That goes to the university's own payment page and some programmes refund it.</li></ul></div>
      <h2>Getting ready</h2>
      <div class="card"><details><summary>Papers to get ready early</summary><ul class="plain"><li>Degree certificate and transcript (ask your school now, it can take weeks)</li><li>International passport (the data page)</li><li>CV, one or two pages</li><li>Personal statement or essays</li><li>Two or three reference letters</li><li>English test (IELTS or similar). Some schools accept a letter saying you were taught in English.</li><li>Research proposal for PhD and some Master's</li><li>For Germany: an APS certificate where your country requires it. Nigerians need it before a German university will process the visa. Check the German embassy page for your country.</li></ul></details>
      <details><summary>Writing a strong statement</summary><p>Say what you want to do, why this course, and how you will use it back home. Use real examples with numbers. Leadership and community work count for a lot in Chevening-type awards.</p></details>
      <details><summary>Reference letters</summary><p>Ask referees at least a month before. Give them your CV, the scholarship page and your deadline. Pick people who know your work, not only a famous name.</p></details>
      <details><summary>Government-nominated scholarships</summary><p>Some awards go through the Federal Ministry of Education (Department of Scholarship Awards), such as Stipendium Hungaricum and the Commonwealth plan. The ministry's date is earlier than the foreign one, so work to that date.</p></details>
      <details><summary>Plan the timeline</summary><p>Apply to the school and the scholarship separately when the rules say so. Start 6 to 8 weeks before the earliest date and submit at least a day early. Portals slow down at closing time.</p></details></div>
      <h2>Spotting a fake scholarship</h2>
      <div class="card"><ul class="plain"><li>"You have been selected" for something you never applied to</li><li>An email from a free address (gmail, yahoo) claiming to be a big organisation</li><li>A website that looks like the real one but has a different ending</li><li>A deadline of "today only", or a limited number of "slots"</li><li>Blogs that say your country is eligible. Some are wrong (Czech Government Scholarship 2027/28 is not open to Nigerians, and the Aga Khan programme is open to only a few African countries).</li></ul><p class="small muted">Paste any suspicious message into <a href="https://checkam-fawn.vercel.app" style="color:var(--gold)">CheckAm</a>.</p></div>`);
  }

  function route() { const h = location.hash || "#/"; ({ "#/saved": viewSaved, "#/plan": viewPlan, "#/guide": viewGuide, "#/cheap": viewCheap, "#/jobs": viewJobs }[h] || viewList)(); window.scrollTo(0, 0); }
  window.addEventListener("hashchange", route);
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (matchMedia("(prefers-color-scheme: light)").matches) document.documentElement.dataset.theme = "light";
  route();
})();
