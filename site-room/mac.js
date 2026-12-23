// The Mac desktop: menu bar, Finder, Dock, windows and search. Icons and wallpaper are drawn here (nothing copied from Apple).
import { projects } from "./content.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true"${extra}>${d.startsWith("<") ? d : `<path d="${d}"/>`}</svg>`;
const G = {      // own icons
  apple: '<path d="M12 7.600c-1.600-1.300-6.400-1.300-6.400 4.300 0 4.300 2.700 8.100 4.700 8.100.8 0 1.100-.4 1.700-.4s.9.400 1.700.400c2 0 4.700-3.800 4.700-8.100 0-5.600-4.800-5.600-6.400-4.300z" fill="currentColor" stroke="none"/><path d="M12 6.600c0-2 1.200-3.500 3.200-3.900.1 2.100-1.200 3.700-3.200 3.900z" fill="currentColor" stroke="none"/>',
  folder: "M3 7.500V18a1.500 1.500 0 0 0 1.500 1.500h15A1.500 1.500 0 0 0 21 18V9a1.500 1.500 0 0 0-1.500-1.500H12L10 5H4.500A1.500 1.500 0 0 0 3 6.500z", mail: "M3.500 6.500h17v11h-17zM4 7l8 6.500L20 7", map: "M4 17c4-9 12-9 16 0M3 17h18M8 12.200V17M12 10.300V17M16 12.200V17", note: "M6 3.500h12v17H6zM9 8h6M9 11.500h6M9 15h4",
  trash: "M5 7h14M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 10.500v6M14 10.500v6", search: "M10.500 4.500a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5", mic: "M12 4a5.500 5.500 0 0 1 5.500 5.500c0 4-5.500 10.500-5.500 10.500S6.500 13.500 6.500 9.500A5.500 5.500 0 0 1 12 4z", file: "M6 3.500h8l4 4v13H6zM14 3.500v4h4" };
const tile = (c, d) => `<span class="tile" style="--c:${c}">${svg(d)}</span>`, icon = p => tile(p.color, p.glyph), folder = `<span class="fold"></span>`;
const byId = id => projects.find(p => p.id === id);

// wallpaper: sunset with a cable-stayed bridge
const cables = Array.from({ length: 13 }, (_, i) => `M${394 - i * 13} ${236 + i * 24}L${470 + i * 42} 560`).join("");
const WALL = `<svg class="wall" viewBox="0 0 1180 766" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="wa" x2="0" y2="1"><stop stop-color="#151c4b"/><stop offset=".42" stop-color="#4c4584"/><stop offset=".68" stop-color="#d2775c"/><stop offset=".76" stop-color="#f0a868"/></linearGradient><linearGradient id="wb" x2="0" y2="1"><stop stop-color="#d98560"/><stop offset=".25" stop-color="#7c4d6d"/><stop offset="1" stop-color="#1a1c46"/></linearGradient><radialGradient id="wc"><stop stop-color="#ffe0a6"/><stop offset=".25" stop-color="#ffc27c" stop-opacity=".7"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient></defs>
<path fill="url(#wa)" d="M0 0h1180v590H0z"/><circle cx="760" cy="560" r="330" fill="url(#wc)"/><path fill="#6a4672" opacity=".55" d="M0 540c160-50 260-20 400-34s250-52 420-30 230 10 360-16v130H0z"/><path fill="#45305e" opacity=".8" d="M0 566c140-26 300-8 460-20s300-20 440-8 180 0 280-14v66H0z"/>
<path fill="url(#wb)" d="M0 584h1180v182H0z"/><g fill="#ffd9a0" opacity=".34"><path d="M560 600h400v4H560zM610 622h290v4H610zM660 646h210v4H660zM600 676h240v3H600zM690 706h170v3H690z"/></g><g transform="translate(-205)"><path d="${cables}" stroke="#1a1838" stroke-width="2"/><path fill="#1a1838" d="M388 214l22 0L262 566h-52z"/></g><path fill="#1a1838" d="M0 558h1180v15H0zM10 572h44v30h-44zM960 572h26v24h-26z"/></svg>`;

export function mac(os, { go, sections, story, small }) {
  let z = 10, list = false, app = "Finder";
  const api = { scale: 1 }, dockApps = [["finder", "Finder", tile("#2b83e6", G.folder)], ...projects.map(p => [p.id, p.name, icon(p)]), null, ["@map", "Bridges", tile("#3f9b63", G.map)], ["@lessons", "Notes", tile("#e2b33c", G.note)], ["@contact", "Mail", tile("#3a7bd5", G.mail)], null, ["trash", "Trash", tile("#8b8f98", G.trash)]];
  os.innerHTML = `${WALL}<div class="menu"><button data-menu="mac" aria-label="Mac menu">${svg(G.apple)}</button><button data-menu="app"><b>Finder</b></button>${["File", "View", "Go", "Window", "Help"].map(m => `<button data-menu="${m}">${m}</button>`).join("")}
<span class="right"><svg class="bat" viewBox="0 0 28 14" aria-hidden="true"><rect x=".7" y="1.200" width="23" height="11.600" rx="3.400" fill="none" stroke="currentColor" opacity=".6"/><rect x="2.500" y="3" width="17" height="8" rx="1.800" fill="currentColor"/><path d="M25.500 5v4c1.300-.4 1.300-3.600 0-4z" fill="currentColor"/></svg>${svg("M3 9.500a13 13 0 0 1 18 0M6 13a8.500 8.500 0 0 1 12 0M9 16.300a4.200 4.200 0 0 1 6 0M12 19.300v.1")}<button data-spot aria-label="Search">${svg(G.search)}</button><time></time></span><button class="notch" data-app="notch" aria-label="Open Notch Sales"></button></div>
<div class="hello"><h1>Things I build in my own time</h1></div>
<div class="icons">${projects.map(p => `<button class="app" data-app="${p.id}">${icon(p)}${p.short || p.name}</button>`).join("")}</div>
<div class="desk"><button data-app="finder">${folder}Things I build</button><button data-go="talks">${folder}Talks</button><button data-go="lessons"><span class="doc">${svg(G.file)}</span>Lessons.txt</button></div>
<div class="dock">${dockApps.map(a => a ? `<button data-app="${a[0]}" aria-label="${a[1]}">${a[2]}<em>${a[1]}</em></button>` : "<hr>").join("")}</div><div class="drop" hidden></div>
<form class="spotlight" hidden><label>${svg(G.search)}<input placeholder="Search" aria-label="Search projects and sections" autocomplete="off" spellcheck="false"></label><ul></ul></form>`;
  const dock = $(".dock", os), drop = $(".drop", os), spot = $(".spotlight", os), input = $("input", spot), wins = () => $$(".win:not(.min)", os), top = () => wins().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  const tick = () => { const d = new Date(), o = { timeZone: "Europe/Madrid" }; $("time", os).textContent = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", ...o }).replace(",", "") + "  " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", ...o }); };
  tick(); setInterval(tick, 10000);

  // ---------- windows ----------
  function sync() { const t = top(); app = t ? t.dataset.title : "Finder"; $("[data-menu=app] b", os).textContent = app; wins().forEach(w => w.classList.toggle("back2", w !== t)); $$("[data-app]", dock).forEach(b => b.classList.toggle("run", b.dataset.app === "finder" || !!$(`[data-win="${b.dataset.app}"]`, os))); }
  const front = w => { w.style.zIndex = ++z; sync(); };
  const lights = n => `<span class="lights"><button class="x" aria-label="Close ${n}"></button><button class="mi" aria-label="Minimise ${n}"></button><button class="zo" aria-label="Zoom ${n}"></button></span>`;
  function make(id, title, cls, html, x, y) {
    let w = $(`[data-win="${id}"]`, os); if (w) { restore(w); return w; }
    w = document.createElement("article"); w.className = "win " + cls; w.dataset.win = id; w.dataset.title = title; w.setAttribute("aria-label", title); w.style.left = x + "px"; w.style.top = y + "px"; w.innerHTML = html; os.append(w); drag(w); front(w); return w;
  }
  function restore(w) { w.classList.remove("min"); $(`[data-back="${w.dataset.win}"]`, dock)?.remove(); front(w); }
  const close = w => { $(`[data-back="${w.dataset.win}"]`, dock)?.remove(); w.remove(); sync(); };
  function minimise(w) {
    const a = w.getBoundingClientRect(), t = $("[data-app=trash]", dock), b = document.createElement("button"); b.dataset.back = w.dataset.win; b.setAttribute("aria-label", "Restore " + w.dataset.title); b.innerHTML = `<span class="mini">${byId(w.dataset.win) ? icon(byId(w.dataset.win)) : folder}</span><em>${w.dataset.title}</em>`; t.before(b);
    const r = b.getBoundingClientRect(), s = api.scale || 1; w.style.setProperty("--mx", (r.left + r.width / 2 - a.left - a.width / 2) / s + "px"); w.style.setProperty("--my", (r.top - a.top - a.height / 2) / s + "px"); w.classList.add("min"); sync();
  }
  function drag(w) {
    const bar = $(".bar", w); let d; w.addEventListener("pointerdown", () => front(w));
    bar.addEventListener("dblclick", e => { if (!e.target.closest("button")) w.classList.toggle("max"); });
    bar.addEventListener("pointerdown", e => { if (small() || w.classList.contains("max") || e.target.closest("button")) return; d = [e.clientX, e.clientY, w.offsetLeft, w.offsetTop]; bar.setPointerCapture(e.pointerId); });
    bar.addEventListener("pointermove", e => { if (!d) return; w.style.left = clamp(d[2] + (e.clientX - d[0]) / api.scale, -480, 1080) + "px"; w.style.top = clamp(d[3] + (e.clientY - d[1]) / api.scale, 30, 700) + "px"; });
    for (const t of ["pointerup", "pointercancel"]) bar.addEventListener(t, () => d = null);
  }
  const side = [["finder", "Things I build", G.folder, 1], ["@talks", "Talks", G.file], ["@lessons", "Lessons", G.note], ["@map", "Bridges", G.map], ["@contact", "Contact", G.mail]];
  const files = () => list ? `<table><thead><tr><th>Name</th><th>What it is</th><th>Year</th></tr></thead><tbody>${projects.map(p => `<tr data-app="${p.id}"><td><button>${icon(p)}${p.name}</button></td><td>${p.line}</td><td>${p.year}</td></tr>`).join("")}</tbody></table>` : `<div class="grid">${projects.map(p => `<button class="app" data-app="${p.id}">${icon(p)}${p.name}</button>`).join("")}</div>`;
  const finder = () => { const w = make("finder", "Finder", "finder", `<div class="side">${lights("Finder")}<small>Favourites</small>${side.map(([a, t, g, on]) => `<button data-app="${a}"${on ? ' class="on"' : ""}>${svg(g)}${t}</button>`).join("")}</div>
<div class="main"><div class="bar"><b>Things I build</b><span class="seg"><button data-list="" aria-label="As icons">${svg("M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z")}</button><button data-list="1" aria-label="As list">${svg("M5 7h14M5 12h14M5 17h14")}</button></span><button data-spot aria-label="Search">${svg(G.search)}</button></div><div class="files"></div><footer>${projects.length} items</footer></div>`, 268, 178); view(list); return w; };
  const view = l => { list = !!l; const w = $("[data-win=finder]", os); if (!w) return; $(".files", w).innerHTML = files(); $$("[data-list]", w).forEach(b => b.classList.toggle("on", !!b.dataset.list === list)); };
  const trash = () => make("trash", "Trash", "small", `<div class="bar">${lights("Trash")}<span>Trash</span></div><div class="body"><div class="txt bin">${tile("#c0362c", G.mic)}<div><h2>Boom Social<small>17 yrs old</small></h2><p class="line">Built Boom Social, a social network for nightlife. It failed.</p><p>Trying and failing beats not trying at all.</p></div></div></div>`, 610, 420);
  const about = () => make("about", "About This Mac", "small", `<div class="bar">${lights("About This Mac")}<span></span></div><div class="body"><div class="txt mac"><img src="assets/portrait.jpg" alt="Portrait of Rodrigo Romero"><h2>Rodrigo Romero</h2><p class="line">Seville, Spain · Strategy &amp; Operations</p><div class="links"><button data-go="about">More about me</button></div></div></div>`, 400, 190);
  function open(id) {
    if (id[0] === "@") return go(id.slice(1)); if (id === "finder") return finder(); if (id === "trash") return trash(); if (id === "about") return about();
    const p = byId(id), n = $$(".win", os).length;
    const w = make(id, p.name, "", `<div class="bar">${lights(p.name)}<span>${p.name}</span></div><div class="body"><div class="shots">${p.shots.map((s, i) => `<img src="assets/work/${s}.jpg" alt="${p.name}, screenshot ${i + 1}">`).join("")}</div>
<div class="txt"><h2>${p.name}<small>${p.year}</small></h2><p class="line">${p.line}</p><ul>${p.points.map(t => `<li>${t}</li>`).join("")}</ul><p class="tags">${p.tags}</p>${p.links.length ? `<div class="links">${p.links.map(([t, u]) => u === "@story" ? `<a href="${story}#walk">${t} →</a>` : `<a href="${u}" target="_blank" rel="noopener">${t} →</a>`).join("")}</div>` : ""}</div></div>`, 478 - n % 4 * 34, 46 + n % 4 * 26);
    $(".x", w).focus({ preventScroll: true }); return w;
  }

  // ---------- menus ----------
  const act = {}; let n = 0; const it = (t, f, k = "") => { const i = "a" + n++; act[i] = f; return `<button data-act="${i}">${t}<i>${k}</i></button>`; }, sep = "<hr>";
  const menus = { mac: () => it("About This Mac", about) + sep + it("Back to the room", () => go("room"), "esc"), app: () => it(`Close ${app}`, () => top() && close(top())) + it("Close all windows", () => $$(".win", os).forEach(close)),
    File: () => it("New Finder Window", finder) + sep + projects.map(p => it("Open " + p.name, () => open(p.id))).join("") + sep + it("Close Window", () => top() && close(top())),
    View: () => it("as Icons", () => { finder(); view(false); }, list ? "" : "✓") + it("as List", () => { finder(); view(true); }, list ? "✓" : ""), Go: () => sections().map(([k, t]) => it(t, () => go(k))).join(""),
    Window: () => it("Minimise", () => top() && minimise(top())) + it("Zoom", () => top()?.classList.toggle("max")) + sep + $$(".win", os).map(w => it(w.dataset.title, () => restore(w), w === top() ? "✓" : "")).join(""), Help: () => it("Search", search) + it("Contact", () => go("contact")) };
  const shut = () => { drop.hidden = true; $$("[data-menu]", os).forEach(b => b.classList.remove("on")); };
  function menu(b) { const was = b.classList.contains("on"); shut(); if (was) return; n = 0; drop.innerHTML = menus[b.dataset.menu](); drop.style.left = b.offsetLeft + "px"; drop.hidden = false; b.classList.add("on"); }
  $(".menu", os).addEventListener("pointerover", e => { const b = e.target.closest("[data-menu]"); if (b && !drop.hidden && !b.classList.contains("on")) menu(b); });

  // ---------- search ----------
  let cur = 0;
  const found = () => { const q = input.value.trim().toLowerCase(), all = [...projects.map(p => [p.name, "Project", icon(p), () => open(p.id), p.line + p.tags]), ...sections().filter(s => s[0] !== "mac").map(([k, t]) => [t, "In the room", tile("#c0362c", G.mic), () => go(k), ""])]; return all.filter(a => !q || (a[0] + " " + a[4]).toLowerCase().includes(q)).slice(0, 6); };
  const draw = () => { const f = found(); cur = clamp(cur, 0, Math.max(0, f.length - 1)); $("ul", spot).innerHTML = f.map((a, i) => `<li><button type="button" data-hit="${i}"${i === cur ? ' class="on"' : ""}>${a[2]}<b>${a[0]}</b><small>${a[1]}</small></button></li>`).join("") || "<li class='none'>No results</li>"; };
  function search() { shut(); spot.hidden = !spot.hidden; if (!spot.hidden) { input.value = ""; cur = 0; draw(); input.focus({ preventScroll: true }); } }
  const run = i => { const f = found()[i]; if (f) { spot.hidden = true; f[3](); } };
  input.addEventListener("input", () => { cur = 0; draw(); }); spot.addEventListener("submit", e => { e.preventDefault(); run(cur); });
  input.addEventListener("keydown", e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); cur += d; draw(); } });

  os.addEventListener("click", e => {
    const q = s => e.target.closest(s), w = q(".win"); let b;
    if (b = q("[data-menu]")) return menu(b); if (b = q("[data-act]")) { shut(); return act[b.dataset.act](); } shut();
    if (b = q("[data-hit]")) return run(+b.dataset.hit); if (q("[data-spot]")) return search(); if (!q(".spotlight")) spot.hidden = true;
    if (q(".x")) return close(w); if (q(".mi")) return minimise(w); if (q(".zo")) return w.classList.toggle("max");
    if (b = q("[data-list]")) return view(b.dataset.list); if (b = q("[data-back]")) return restore($(`[data-win="${b.dataset.back}"]`, os));
    if (b = q("[data-app]")) { if (b.closest(".dock")) { b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); } open(b.dataset.app); }
  });
  // the Dock grows around the mouse
  dock.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; $$("button", dock).forEach(b => { const r = b.getBoundingClientRect(), d = Math.abs(e.clientX - r.left - r.width / 2) / api.scale; b.style.setProperty("--k", (1 + .55 * Math.max(0, 1 - d / 120) ** 1.5).toFixed(3)); }); });
  dock.addEventListener("pointerleave", () => $$("button", dock).forEach(b => b.style.setProperty("--k", 1)));

  if (!small()) finder(); sync();
  api.escape = () => { if (!spot.hidden) { spot.hidden = true; return true; } if (!drop.hidden) { shut(); return true; } const w = wins().filter(w => w.dataset.win !== "finder").sort((a, b) => b.style.zIndex - a.style.zIndex)[0]; if (w) close(w); return !!w; };
  api.search = search; return api;
}
