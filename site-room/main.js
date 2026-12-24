import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { bridges, cities, files, objects, photos } from "./content.js";
import { mac } from "./mac.js";
import { ascii } from "./ascii.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LOCAL = /^(localhost|127\.|\[::1\])/.test(location.hostname);
const STORY = "https://rodrigoromeroz.com/story/";      // only for the "Walk my story" project in the Mac
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, small = () => innerWidth <= 760;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

// ---------- Mac desktop ----------
const os = $("#os"), desk = mac(os, { go: v => go(v), sections: () => ORDER, story: STORY, small });

// ---------- bridges ----------
$("#list").innerHTML = bridges.map((b, i) => `<li data-b="${i}"><button class="br" aria-expanded="false"><i>0${i + 1}</i><b>${b.title}</b><small>${b.place} · ${b.years}</small></button><div class="more"><p>${b.teaser}</p></div></li>`).join("");
$("#pins").innerHTML = Object.keys(cities).map(c => `<button class="pin" data-city="${c}" aria-label="${c}"></button>`).join("");
function pick(i, toggle) {
  const was = $("#list li.on"), same = was && +was.dataset.b === i;
  $$("#list li").forEach(l => { const on = +l.dataset.b === i && !(toggle && same); l.classList.toggle("on", on); $(".br", l).setAttribute("aria-expanded", on); });
  const on = $("#list li.on"); $$(".pin").forEach(p => p.classList.toggle("on", !!on && p.dataset.city === bridges[i].city));
  if (on) on.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
}
$("#list").addEventListener("click", e => { const b = e.target.closest(".br"); if (b) pick(+b.parentNode.dataset.b, true); });
$("#pins").addEventListener("click", e => {          // Seville has several: each click goes to the next one
  const p = e.target.closest(".pin"); if (!p) return; const all = bridges.map((b, i) => b.city === p.dataset.city ? i : -1).filter(i => i >= 0), cur = $("#list li.on");
  pick(all[(all.indexOf(cur ? +cur.dataset.b : -1) + 1) % all.length]);
});

// ---------- photos on the strings ----------
const frame = $("#frame"), shot = $("img", frame), src = i => `assets/memories/${photos[i][0]}.jpg`; let nth = 0;
$("#snaps").innerHTML = photos.map((p, i) => `<button class="snap" data-i="${i}" aria-label="${p[1]}"></button>`).join("");
async function show(i, from) {                                          // from: where the photo comes from (its place on the string) or which way it slides
  nth = i = (i + photos.length) % photos.length; const im = new Image(); im.src = src(i); try { await im.decode(); } catch {} if (nth !== i) return;
  shot.src = im.src; shot.alt = photos[i][1]; $("small", frame).textContent = `${i + 1} / ${photos.length}`; if (!frame.open) frame.showModal(); try { await shot.decode(); } catch {}
  const r = shot.getBoundingClientRect(), k = from.width ? { transform: `translate(${from.x + from.width / 2 - r.x - r.width / 2}px,${from.y + from.height / 2 - r.y - r.height / 2}px) scale(${from.width / r.width})` } : { transform: `translateX(${from * 40}px)`, opacity: 0 };
  if (!calm) shot.animate([k, { transform: "none", opacity: 1 }], { duration: from.width ? 420 : 240, easing: "cubic-bezier(.2,.7,.2,1)" }); new Image().src = src((i + 1) % photos.length);
}
$("#snaps").addEventListener("click", e => { const b = e.target.closest(".snap"); if (b) show(+b.dataset.i, b.getBoundingClientRect()); });
{ let x0 = null, moved = false; frame.addEventListener("pointerdown", e => { x0 = e.clientX; moved = false; }); frame.addEventListener("pointerup", e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (moved = Math.abs(d) > 45) show(nth + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); });
  frame.addEventListener("click", e => { if (moved) return; const b = e.target.closest("button"); if (b?.className === "next") show(nth + 1, 1); else if (b?.className === "prev") show(nth - 1, -1); else if (e.target !== shot) frame.close(); });
  frame.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(nth + 1, 1); if (e.key === "ArrowLeft") show(nth - 1, -1); });
  frame.addEventListener("close", () => $$(".snap")[nth].focus({ preventScroll: true })); shot.draggable = false; }

// ---------- objects: paper sheet ----------
const out = (t, u) => `<a href="${u}"${u.startsWith("mailto") ? "" : ' target="_blank" rel="noopener"'}>${t}</a>`, ul = p => `<ul>${p.map(t => `<li>${t}</li>`).join("")}</ul>`;
const row = ([when, t, sub, x = {}]) => { const head = `${when ? `<i>${when}</i>` : ""}${t ? `<b>${x.url ? out(t + "\u00a0↗", x.url) : t}</b>` : ""}${sub ? `<small>${sub}</small>` : ""}`;
  return `<li>${x.points ? `<details><summary>${head}</summary>${ul(x.points)}</details>` : head}${x.text ? `<p>${x.text}</p>` : ""}${x.links ? `<p class="mini">${x.links.map(l => out(...l)).join("")}</p>` : ""}${x.imgs ? `<div class="shots">${x.imgs.map(([s, alt]) => `<img src="${s}" alt="${alt}" loading="lazy">`).join("")}</div>` : ""}</li>`; };
const sheet = $("#sheet");
// "Only me?": one vote per browser (it can be changed or removed); totals live in /api/votes
const HAND = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v12M15 5.880 14 10h5.830a2 2 0 0 1 1.920 2.560l-2.330 8A2 2 0 0 1 17.500 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.760a2 2 0 0 0 1.790-1.110L12 2a3.130 3.130 0 0 1 3 3.880Z"/></svg>`, SAY = { yes: "Same here", no: "Just you" };
let tally = null, mine = {}; try { mine = JSON.parse(localStorage.getItem("only-me")) || {}; } catch {}
const ballot = o => `<ul class="votes">${o.votes.map(([id, t]) => `<li data-odd="${id}"><p>${t}</p><div>${["yes", "no"].map(v => `<button data-vote="${v}">${HAND}${SAY[v]}<b></b></button>`).join("")}</div></li>`).join("")}</ul>`;
function count() {
  for (const li of $$("[data-odd]", sheet)) for (const b of $$("[data-vote]", li)) { const v = b.dataset.vote, n = tally?.[li.dataset.odd]?.[v]; b.setAttribute("aria-pressed", mine[li.dataset.odd] === v); $("b", b).textContent = n ?? ""; b.setAttribute("aria-label", SAY[v] + (n === undefined ? "" : `, ${n} ${n === 1 ? "vote" : "votes"}`)); }
}
const polls = async () => { count(); try { const r = await fetch("/api/votes"); if (r.ok) { tally = await r.json(); count(); } } catch {} };
sheet.addEventListener("click", async e => {
  const b = e.target.closest("[data-vote]"), li = b?.closest("[data-odd]"); if (!b || li.dataset.busy) return;
  const id = li.dataset.odd, was = mine[id] || null, vote = was === b.dataset.vote ? null : b.dataset.vote, old = tally?.[id] && { ...tally[id] };
  const put = v => { if (v) mine[id] = v; else delete mine[id]; try { localStorage.setItem("only-me", JSON.stringify(mine)); } catch {} };
  li.dataset.busy = 1; put(vote); if (old) { if (was) tally[id][was] = Math.max(0, old[was] - 1); if (vote) tally[id][vote]++; } count();
  try { const r = await fetch("/api/votes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, vote, was }) }); if (!r.ok) throw 0; (tally ||= {})[id] = await r.json(); }
  catch { put(was); if (old) tally[id] = old; }      // no connection to the counter: undo
  delete li.dataset.busy; count();
});
function fill(id) { const o = objects[id];
  sheet.innerHTML = `<h2>${o.title}</h2>${o.img ? `<div class="me"><img src="${o.img}" alt="Portrait of Rodrigo Romero"><p>${o.open}<small>${o.note}</small></p></div>` : o.open ? `<p class="lead">${o.open}</p>` : ""}${(o.say || []).map(t => `<p class="say">${t}</p>`).join("")}${o.votes ? ballot(o) : ""}${o.soon ? `<p class="soon">${o.soon}</p>` : ""}${o.cta ? `<button class="cta" data-go="${o.cta[1]}">${o.cta[0]} →</button>` : ""}${o.list ? `<ol class="learn">${o.list.map(t => `<li>${t}</li>`).join("")}</ol>` : ""}${o.points ? ul(o.points) : ""}${o.big ? `<div class="big">${o.big.map(([a, b, u]) => `<a href="${u}"${u.startsWith("mailto") ? "" : ' target="_blank" rel="noopener"'}><small>${a}</small>${b}</a>`).join("")}</div>` : ""}${(o.blocks || []).map(([h, r]) => `${h ? `<h3>${h}</h3>` : ""}<ol class="rows">${r.map(row).join("")}</ol>`).join("")}${o.close ? `<p class="lead">${o.close}</p>` : ""}`;
  sheet.classList.toggle("left", id === "seville");      // the window: sheet on the left, over the curtain; on the right the poster would show behind it
  sheet.scrollTop = 0; sheet.setAttribute("aria-label", o.title); const d = $("details", sheet); if (d) d.open = true; if (o.votes) polls(); }
const ORDER = [["map", "I find bridges"], ["seville", "Sevilla"], ["about", "About"], ["experience", "Experience"], ["mac", "Things I build"], ["talks", "Talks"], ["recognition", "Awards"], ["programs", "Programs"], ["press", "Press"], ["writing", "Writing"], ["lessons", "Lessons"], ["people", "People"], ["beyond", "Random stuff"], ["photos", "Photos"], ["odd", "Only me?"], ["contact", "Contact"]], VIEWS = ORDER.map(o => o[0]);
// only three at the top; the rest go in "More". A new section has to be added to MORE too
const TOP = ["about", "experience", "contact"], MORE = [["Work", ["mac", "talks", "recognition", "programs", "press"]], ["Me", ["map", "seville", "lessons", "people", "writing", "beyond", "photos", "odd"]]], link = k => `<button data-go="${k}">${ORDER.find(o => o[0] === k)[1]}</button>`;
$("#nav").innerHTML = TOP.map(link).join("") + `<button id="more" aria-expanded="false" aria-controls="all">More<i></i></button>`;
$("#all").innerHTML = MORE.map(([t, ks]) => `<div><small>${t}</small>${ks.map(link).join("")}</div>`).join("");
const isMore = () => $("#all").classList.contains("on"), point = k => $$(".spot").forEach(s => s.classList.toggle("hot", s.dataset.at === k));
const more = on => { $("#all").classList.toggle("on", on); $("#more").setAttribute("aria-expanded", on); if (!on) point(); };
$("#more").addEventListener("click", () => more(!isMore()));
addEventListener("pointerdown", e => { if (isMore() && !e.target.closest("#all,#more")) more(false); });
for (const t of ["pointerover", "focusin"]) $("#all").addEventListener(t, e => { const b = e.target.closest("[data-go]"); if (b) point(b.dataset.go); });      // points at the object in the room
$("#spots").innerHTML = ORDER.map(([k, t]) => `<button class="spot" data-go="${k}" data-at="${k}"><i></i><span>${t}</span></button>`).join("") + [["lamp", "Turn on"], ["mug", "Careful, it's full"]].map(([k, t]) => `<button class="spot do" data-do="${k}" data-at="${k}"><i></i><span>${t}</span></button>`).join("") + `<p id="quip" role="status"></p>`;

// ---------- navigation ----------
let view = "room", fly = null, go3d = () => {}, pending = null;
const early = f => document.body.classList.contains("loading") && (pending = f, window.entry.say("One second, opening it..."), true);      // chosen before the room has loaded: it opens as soon as it does
// The dots: with a mouse the room stays clean. They light up once from left to right after the lamp, and again if nobody opens anything; then each object shows its own on hover. On touch screens they stay
let waves = 0, opened = false, idle, waveEnd;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const rest = () => { clearTimeout(idle); if (mouse && waves && waves < 3 && !opened) idle = setTimeout(() => { if (view === "room" && !agent && !document.hidden) wave(0); else rest(); }, 12000); };
// the first frames of the 3D can stutter: the first wave waits until they run smoothly (5 s at most)
const smooth = async () => { for (let ok = 0, t = performance.now(), end = t + 5000; ok < 8 && t < end;) { await new Promise(requestAnimationFrame); const n = performance.now(); ok = n - t < 50 ? ok + 1 : 0; t = n; } };
function wave(wait) {
  const box = $("#spots"); if (calm) return; waves++; box.classList.remove("wave", "wait"); void box.offsetWidth;
  for (const s of $$(".spot")) s.style.setProperty("--d", Math.round(wait + clamp((s.getBoundingClientRect().left + 14) / innerWidth, 0, 1) * 900) + "ms");
  box.classList.add("wave"); clearTimeout(waveEnd); waveEnd = setTimeout(() => { box.classList.remove("wave"); rest(); }, wait + 3900);
}
function go(v) {
  if (early(() => go(v))) return; if (v !== "room") { opened = true; clearTimeout(idle); } else if (!waves) wave(1300);
  if (agent && v !== "room") setAgent(false); if (v === view) return; if (frame.open) frame.close(); view = v; document.body.dataset.view = v; if (v === "map") $("#atlas .paper").scrollTop = 0;
  for (const [el, k] of [[os, v === "mac"], [$("#atlas"), v === "map"], [$("#snaps"), v === "photos"], [sheet, v in objects]]) { el.classList.remove("on"); el.inert = !k; }
  more(false); $$("#nav [data-go],#all button").forEach(b => { const on = b.dataset.go === v; b.classList.toggle("on", on); on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); }); $("#more").classList.toggle("on", MORE.some(m => m[1].includes(v)));
  if (v in objects) fill(v);
  history.replaceState(null, "", v === "room" ? location.pathname + location.search : "#" + v);
  go3d(v);
}
// ---------- "Agent" view: the room in letters and one .md per object (written by scripts/build-md.mjs) ----------
let agent = false; const term = $("#term"), file = k => $(`.tag[data-at=${k}]`), lit3 = k => $$(".tag").forEach(t => t.classList.toggle("hot", t.dataset.at === k));
$("#files").innerHTML = Object.entries(files).map(([k, [n, d]]) => `<a class="file tag" data-at="${k}" href="${n}.md" target="_blank" title="${d}"><i>&gt;</i>${n}.md</a>`).join("");
function setAgent(on, focus) {
  if (on === agent || early(() => setAgent(on, focus))) return; if (on && view !== "room") go("room"); agent = on; more(false); lit3(); document.body.classList.toggle("agent", on); term.inert = !on; for (const el of [$("#nav"), $("#spots")]) el.inert = on;
  history.replaceState(null, "", on ? "#agent" : location.pathname + location.search); if (focus) $(on ? "#human" : "#agent").focus({ preventScroll: true });
}
$("#agent").onclick = () => setAgent(true, true); $("#human").onclick = () => setAgent(false, true);
{ let t; const b = $("#copy"), label = b.textContent; b.onclick = async () => { let ok = true; try { const r = await fetch("rodrigo.md"); if (!r.ok) throw 0; await navigator.clipboard.writeText(await r.text()); } catch { ok = false; } b.textContent = ok ? "copied, paste it anywhere" : "couldn't copy, open rodrigo.md"; clearTimeout(t); t = setTimeout(() => b.textContent = label, 2600); }; }
const arrive = v => { if (v === "mac") os.classList.add("on"); if (v === "map") $("#atlas").classList.add("on"); if (v === "photos") $("#snaps").classList.add("on"); if (v in objects) { sheet.classList.add("on"); sheet.focus({ preventScroll: true }); } recheck(); };
// mobile: if the open panel doesn't fit, a gradient at the bottom and "Scroll" until you start scrolling
const hint = $("#hint"), panel = () => view === "mac" ? $$(".win:not(.min)", os).sort((a, b) => b.style.zIndex - a.style.zIndex)[0]?.querySelector(".body") : view === "map" ? $("#atlas .paper") : view in objects ? sheet : null;
function hinting() {
  const p = small() && !fly ? panel() : null, left = p ? p.scrollHeight - p.clientHeight - p.scrollTop : 0, on = left > 20; hint.classList.toggle("on", on); hint.classList.toggle("top", on && p.scrollTop < 14); if (!on) return;
  const r = p.getBoundingClientRect(); hint.style.cssText = `left:${r.left}px;width:${r.width}px;top:${r.bottom - 92}px;--bg:${view === "mac" ? "#fff" : "#fbf7ef"}`;
}
const recheck = () => [0, 120, 650].forEach(t => setTimeout(hinting, t));
for (const t of ["scroll", "click", "keyup", "toggle", "load", "transitionend"]) document.addEventListener(t, t === "scroll" ? hinting : recheck, true); addEventListener("resize", recheck);
$("button", hint).addEventListener("click", () => { const p = panel(); p?.scrollBy({ top: p.clientHeight * .7, behavior: calm ? "auto" : "smooth" }); });
let toggle = () => {};                                                  // lamp and mug: they don't open anything, they do something
document.addEventListener("click", e => { const b = e.target.closest("[data-go],[data-do]"); if (b) b.dataset.do ? toggle(b.dataset.do) : go(b.dataset.go); });
addEventListener("keydown", e => { if (frame.open) return; if (view === "mac" && (e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); return desk.search(); } if (e.key === "Escape" && isMore()) { more(false); return $("#more").focus(); } if (e.key === "Escape" && agent) return setAgent(false, true); if (e.key !== "Escape" || view === "room") return; if (!(view === "mac" && desk.escape())) go("room"); });
$("a.lofi").onclick = () => { try { sessionStorage.setItem("hello", "1"); } catch {} };      // the low-fi version doesn't repeat its greeting when you come from here
addEventListener("hashchange", () => { if (document.body.classList.contains("loading")) return; const h = location.hash.slice(1); if (h === "agent") return setAgent(true); setAgent(false); go(VIEWS.includes(h) ? h : "room"); });
// The way in is in index.html (window.entry): it starts without waiting for the 3D to download
let awake = false, tour = null, place = () => {};                                          // awake: the camera follows the mouse. tour: on a phone, from the lamp to the Mac
const frames = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise(r => setTimeout(r, 500))]);
const ready = async () => { await window.entry.done; const kind = await window.entry.take(); place(kind); await frames(); document.body.classList.add("lit"); if (!pending && !location.hash && !calm) { $("#spots").classList.add("wait"); setTimeout(() => smooth().then(() => { $("#spots").classList.remove("wait"); if (!waves && view === "room" && !agent) wave(0); }), 650); } document.body.classList.remove("loading"); setTimeout(() => awake = true, 650); if (pending) return pending(); if (kind === "lamp") setTimeout(() => { if (tour !== false) tour = { t: 0 }; }, 700); const h = location.hash.slice(1); if (h === "agent") setTimeout(() => setAgent(true), calm ? 0 : 1300); else if (VIEWS.includes(h)) setTimeout(() => go(h), 500); };

// No 3D (old browser or loading error): the still image and the same content
function flat(err) {
  console.warn("No 3D:", err); document.body.classList.add("flat"); $$(".snap").forEach((b, i) => b.innerHTML = `<img src="${src(i)}" alt="" loading="lazy">`); go3d = v => { place(); setTimeout(() => arrive(v), 50); }; ready();
  function place() { const s = desk.scale = Math.min(innerWidth * .94 / 1180, innerHeight * .8 / 766); os.style.transform = `translate(${(innerWidth - 1180 * s) / 2}px,${(innerHeight - 766 * s) / 2}px) scale(${s})`; $("#pins").hidden = true; }
}

// ?shot (local only): the desktop at full size, to make the screen texture
if (LOCAL && location.search === "?shot") { document.body.classList.remove("loading"); document.body.append(os); os.style.zIndex = 99; os.style.transition = "none"; os.classList.add("on"); $("time", os).textContent = ""; $("#entry").hidden = true; }
else { if (LOCAL && location.search === "?still") document.body.classList.add("still");      // just the room, to redo assets/still.jpg
  start().catch(flat); }
async function start() {
  await window.entry.pictures;
  const A = "assets/room/", info = await (await fetch(A + "room.json")).json(), V = a => new THREE.Vector3(...a);
  const renderer = new THREE.WebGLRenderer({ canvas: $("#scene"), antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.75 : 2)); renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x140a06);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(info.vfov, 16 / 9, .02, 80);

  const mgr = new THREE.LoadingManager();
  const tl = new THREE.TextureLoader(mgr), maps = {}, LIT = ["room", "curtains", "desk", "mac", "lamp", "left", "right", "spines", "map", "photo", "extras", "papers", "poster", "memories", "strings", "typewriter", "mug", "coffee"], NAMES = [...LIT, "screen", "mug-desk", ...LIT.map(n => "off-" + n)];
  const draco = new DRACOLoader(mgr).setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/");
  const [glb] = await Promise.all([new GLTFLoader(mgr).setDRACOLoader(draco).loadAsync(A + "room.glb"), ...NAMES.map(async n => {
    const t = maps[n] = await tl.loadAsync(A + n + ".jpg"); if (!/^(off|mug)-/.test(n)) t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); })]);
  await window.entry.lamp; await new Promise(r => setTimeout(r, 300));      // building the 3D freezes the page for a moment: make it happen with the lamp already on, not while the pointer is moving
  const time = { value: 0 }, dark = { value: 1 }, spilt = { value: 0 }, M = {};
  // off-*.jpg: how much light is left with the lamp off (4.4th root of the linear value). mug-desk.jpg: the shadow of the mug on the desk
  let minY = 0, spanY = 1; const two = (m, n) => { m.customProgramCacheKey = () => n === "desk" || n === "mug" ? "two-" + n : "two"; m.onBeforeCompile = s => { Object.assign(s.uniforms, { offMap: { value: maps["off-" + n] }, mugMap: { value: maps["mug-desk"] }, dark, spilt });
    if (n === "mug") s.vertexShader = "varying float hy;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nhy=(position.y-MINY)/SPAN;".replace("MINY", minY.toFixed(5)).replace("SPAN", spanY.toFixed(5)));
    s.fragmentShader = "uniform sampler2D offMap,mugMap;uniform float dark,spilt;\n" + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n" + (n === "desk" ? "diffuseColor.rgb*=mix(pow(texture2D(mugMap,vMapUv).rgb,vec3(4.4*(1.-dark*.5))),vec3(1.),spilt);\n" : "") + "diffuseColor.rgb*=mix(vec3(1.),pow(texture2D(offMap,vMapUv).rgb,vec3(4.4)),dark);" + (n === "mug" ? "\ndiffuseColor.rgb=max(diffuseColor.rgb,vec3(1.,.60,.36)*(.03+.26*hy*hy)*(1.-.8*dark));" : "")); if (n === "mug") s.fragmentShader = "varying float hy;\n" + s.fragmentShader; }; return m; };
  glb.scene.traverse(o => { if (!o.isMesh) return; const m = maps[o.name]; M[o.name] = o; if (!m) return;
    o.material = new THREE.MeshBasicMaterial({ map: m, side: ["right", "curtains", "extras", "strings", "mug", "typewriter"].includes(o.name) ? THREE.DoubleSide : THREE.FrontSide }); if (o.name === "mug") { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; minY = b.min.y; spanY = b.max.y - b.min.y; } if (LIT.includes(o.name)) two(o.material, o.name); });
  scene.add(glb.scene);

  // the view: photo by Benjamin Smith with moving water, clouds and lights. Mask: R water, G sky, B lights
  { const tl2 = new THREE.TextureLoader(mgr), [ph, mk] = await Promise.all([tl2.loadAsync(A + "view.jpg"), tl2.loadAsync(A + "view-mask.png")]);
    ph.colorSpace = THREE.SRGBColorSpace; ph.anisotropy = 8; for (const t of [ph, mk]) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    const X0 = -4.95, Y0 = -3.9, W = 16.6, H = W * 1867 / 2800, g = new THREE.PlaneGeometry(56, 30), P = g.attributes.position, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { P.setXYZ(i, P.getX(i) + 3.3, P.getY(i) + 1.6, info.view[0][2]); U.setXY(i, (P.getX(i) - X0) / W, (P.getY(i) - Y0) / H); }
    M.view.geometry = g; M.view.frustumCulled = false; M.view.position.set(0, 0, 0); M.view.quaternion.identity(); M.view.scale.setScalar(1);
    M.view.material = new THREE.ShaderMaterial({ uniforms: { map: { value: ph }, mask: { value: mk }, time, dark }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `
      uniform sampler2D map,mask;uniform float time,dark;varying vec2 u;
      float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y)*2.-1.;}
      void main(){
        vec2 q=u;q.y=min(q.y,.90)+.09*(1.-exp(-max(q.y-.90,0.)/.09));vec3 m=texture2D(mask,q).rgb;float d=clamp((.47-u.y)/.47,0.,1.);
        vec2 w=vec2((u.x-.45)/(d+.05),1./(d+.05));                       // water plane in perspective
        float a=n(w*vec2(26.,7.)+vec2(time*.35,time*1.15)),b=n(w*vec2(48.,13.)+vec2(-time*.5,time*1.7)),r=a*.65+b*.35;
        q+=m.r*vec2(r,b*.6)*mix(.0007,.0042,d);
        float ph=fract(time/70.),p2=fract(ph+.5);vec2 dir=vec2(-.030,.006)*m.g;   // clouds: two blended phases, no jump
        vec3 c=mix(texture2D(map,q+dir*(ph-.5)).rgb,texture2D(map,q+dir*(p2-.5)).rgb,abs(ph-.5)*2.);
        float L=dot(c,vec3(.2126,.7152,.0722));
        c*=1.+m.r*(r*.30+smoothstep(.05,.5,L)*a*.55);                     // glints on the water
        c*=1.+m.b*(1.-m.r)*smoothstep(.22,.6,L)*n(floor(u*vec2(150.,100.))*1.7+time*.9)*.30;   // twinkling lights
        gl_FragColor=vec4(c*(1.12+.22*dark),1.);
        #include <colorspace_fragment>
      }` });
    // dark cover around the window opening: the street can't be seen under the desk
    for (const [x0, y0, x1, y1] of [[-9, -5, 9, .9], [-9, 2.3, 9, 8], [-9, .9, -.5, 2.3], [.95, .9, 9, 2.3]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshBasicMaterial({ color: 0x0e0705 })); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, -.64); scene.add(o); }
    var outside = { map: { value: ph }, rect: { value: new THREE.Vector4(X0, Y0, W, H) } };
    var viewAt = (x, y, z = .3) => [X0 + W * x, Y0 + H * (1 - y), info.view[0][2] + z];
  }

  // light halos, dust specks and coffee steam
  const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.25, "rgba(255,255,255,.34)"); gr.addColorStop(.6, "rgba(255,255,255,.07)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const dot = new THREE.CanvasTexture(cv), glows = [];
  const glow = (p, size, color, a) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, opacity: a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(...p); s.scale.setScalar(size); s.userData.a = a; scene.add(s); glows.push(s); return s; };
  const lampGlow = glow(info.lamp, .42, 0xffa050, .30);
  for (const [x, y, r, a] of [[.924, .459, 1.0, .30], [.788, .575, .7, .22], [.601, .562, .8, .22], [.7295, .480, .7, .20], [.143, .505, .6, .2], [.254, .507, .6, .2]]) M.view.add(glow(viewAt(x, y), r, 0xffa552, a));       // attached to the view: they move with it
  const N = 70, dp = new Float32Array(N * 3), seed = [...Array(N)].map(() => [Math.random(), Math.random(), Math.random(), Math.random()]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: dot, color: 0xffc58a, size: .006, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);
  const steam = new THREE.Mesh(new THREE.PlaneGeometry(.075, .17), new THREE.ShaderMaterial({ uniforms: { time, heat: { value: 1 }, dark }, transparent: true, depthWrite: false, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float time,heat,dark;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec2 p=u;p.x+=(n(vec2(u.y*2.5-time*.35,3.))-.5)*.55*u.y;float d=n(vec2(p.x*5.,p.y*3.-time*.55))*.6+n(vec2(p.x*11.,p.y*6.-time*.9))*.4;
    float a=smoothstep(.42,.85,d)*smoothstep(.5,.12,abs(p.x-.5))*smoothstep(0.,.16,u.y)*smoothstep(1.,.35,u.y);gl_FragColor=vec4(mix(vec3(1.,.86,.72),vec3(.5,.58,.8),dark),a*.34*heat*(1.-dark*.5));}` }));
  steam.position.set(-.17, .845 + .085, .10); scene.add(steam);

  // keyboard letters (backlit)
  { const t = await tl.loadAsync(A + "legends.png"); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; M.legends.material = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .8, depthWrite: false }); }

  // the "only me?" jar: glass and little lights going round inside
  M.jar.geometry.deleteAttribute("uv"); M.jar.geometry.deleteAttribute("normal"); M.jar.geometry = mergeVertices(M.jar.geometry, 1e-5); M.jar.geometry.computeVertexNormals(); M.jar.renderOrder = 3;
  M.jar.material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { dark }, vertexShader: "varying vec3 n,w;void main(){n=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
    fragmentShader: "uniform float dark;varying vec3 n,w;void main(){vec3 v=normalize(cameraPosition-w),m=normalize(n);float f=pow(1.-abs(dot(v,m)),2.6),s=smoothstep(.93,.99,dot(m,normalize(vec3(-.62,.18,.74))));gl_FragColor=vec4(mix(vec3(1.,.80,.58),vec3(.62,.74,1.),dark*.7),f*.5+s*.45*(1.-dark*.7)+.035);}" });
  const JAR = [.405, .9478, -.405], flies = [...Array(9)].map((_, i) => { const s = glow(JAR, .02, [0xffd27a, 0xffb45a, 0xfff0b8][i % 3], .9); s.renderOrder = 2; return s; }); glow([JAR[0], JAR[1] + .045, JAR[2]], .16, 0xffb860, .22);

  // mug: it falls forward, the coffee spreads and reflects the window
  const MUG = V([-.17, .76, .10]), DIR = V([.25, 0, .97]).normalize(), AX = new THREE.Vector3(DIR.z, 0, -DIR.x), cup = new THREE.Group(); cup.position.copy(MUG); scene.add(cup); cup.updateMatrixWorld(); cup.attach(M.mug); cup.attach(M.coffee);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(.17, .13), new THREE.MeshBasicMaterial({ map: dot, color: 0x080302, transparent: true, opacity: 0, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.set(-.150, .7604, .172); scene.add(blob);
  const flow = { value: 0 }, wet = { value: 0 }, puddle = new THREE.Mesh(new THREE.PlaneGeometry(.38, .26), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...outside, flow, wet, dark, lamp: { value: V(info.lamp) } },
    vertexShader: "varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}", fragmentShader: `
    uniform sampler2D map;uniform vec4 rect;uniform float flow,wet,dark;uniform vec3 lamp;varying vec3 w;
    float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y)*2.-1.;}
    float b(vec2 p,vec2 c,float r,float t){r*=smoothstep(t,t+.5,flow);p-=c;return r*r/(dot(p,p)+1e-6);}
    float F(vec2 p){p+=vec2(n(p*38.),n(p*38.+9.))*.0065;return b(p,vec2(-.140,.210),.030,0.)+b(p,vec2(-.132,.258),.040,.08)+b(p,vec2(-.190,.280),.027,.22)+b(p,vec2(-.078,.292),.030,.26)+b(p,vec2(-.150,.318),.024,.36)+b(p,vec2(-.022,.272),.013,.46)+b(p,vec2(-.236,.316),.009,.5);}
    void main(){
      float f=F(w.xz),e=f-1.;if(e<0.)discard;float q=.0012;vec2 g=(vec2(F(w.xz+vec2(q,0.)),F(w.xz+vec2(0.,q)))-f)/q;float t=1.-exp(-e*2.4);
      vec3 N=normalize(vec3(-g.x*exp(-e*5.)*.006,1.,-g.y*exp(-e*5.)*.006)),v=normalize(cameraPosition-w),R=reflect(-v,N);
      vec3 c=mix(vec3(.230,.075,.018),vec3(.042,.0115,.0025),t)*mix(1.,.28,dark),s=vec3(.10,.055,.03)*mix(1.,.2,dark);
      if(R.z<0.){vec3 a=w+R*((-.53-w.z)/R.z);float o=smoothstep(-.34,-.12,a.x)*(1.-smoothstep(.62,.84,a.x))*smoothstep(.90,1.05,a.y)*(1.-smoothstep(2.,2.2,a.y))*smoothstep(.01,.05,abs(a.x-.22))*smoothstep(.005,.035,abs(a.y-1.62));{vec2 u=((w+R*((-30.-w.z)/R.z)).xy-rect.xy)/rect.zw;s=mix(s,texture2D(map,vec2(u.x,min(u.y,.95))).rgb*1.2,o);}}
      s=mix(s,dot(s,vec3(.3,.5,.2))*vec3(1.35,.62,.28),.92);float k=min(.03+.97*pow(1.-max(dot(N,v),0.),5.),.15);c=mix(c,s,k)+vec3(1.,.62,.32)*pow(max(dot(R,normalize(lamp-w)),0.),260.)*1.6*(1.-dark);
      gl_FragColor=vec4(c,smoothstep(0.,.10,e)*wet*smoothstep(.3665,.3635,w.z));
      #include <colorspace_fragment>
    }` })); puddle.rotation.x = -Math.PI / 2; puddle.position.set(-.13, .7607, .255); puddle.renderOrder = 1; scene.add(puddle);

  // ---------- cameras ----------
  const home = V(info.camera), aim = V(info.target), mid = (a, b) => a.clone().add(b).multiplyScalar(.5);
  const rect = c => { const [bl, br, tr, tl] = c.map(V); return { bl, br, tr, tl, c: mid(bl, tr), w: br.distanceTo(bl), h: tl.distanceTo(bl), up: tl.clone().sub(bl).normalize(), n: br.clone().sub(bl).cross(tl.clone().sub(bl)).normalize() }; };
  const snaps = v => { const q = []; for (let i = 0; i < v.length; i += 4) q.push(rect(v.slice(i, i + 4))); q.sort((a, b) => b.c.y - a.c.y); return [[0, 4], [4, 8], [8, 13], [13, 17]].flatMap(([i, j]) => q.slice(i, j).sort((a, b) => a.c.x - b.c.x)); };      // strings of 4, 4, 5 and 4 photos
  const SC = rect(info.screen), MP = rect(info.map), PH = snaps(info.memories), tan = d => Math.tan(THREE.MathUtils.degToRad(d) / 2), m4 = new THREE.Matrix4();
  const face = (r, fov, fw, fh, dx = 0, dy = 0) => {                       // facing a plane, filling fw × fh of the window
    const a = innerWidth / innerHeight, d = Math.max(r.h / (fh * 2 * tan(fov)), r.w / (fw * 2 * tan(fov) * a)), side = r.br.clone().sub(r.bl).normalize();
    const pos = r.c.clone().addScaledVector(r.n, d).addScaledVector(side, dx * 2 * tan(fov) * a * d).addScaledVector(r.up, dy * 2 * tan(fov) * d);
    return { pos, fov, q: new THREE.Quaternion().setFromRotationMatrix(m4.lookAt(pos, pos.clone().sub(r.n), r.up)) }; };
  // box of each object (from room.blend): clickable area and framing. Third value: how much it fills the window
  // fourth and fifth: how much the camera turns to face it and how much it rises
  const B = (a, b, f, fx = .15, fy = 0) => [V(a), V(b), f, fx, fy], BOX = { seville: B([-.36, .95, -.54], [.80, 1.95, -.53], 1.12, 0), about: B([.89, 1.28, -.45], [1.196, 1.775, -.434], .95, .82, .12), experience: B([.458, .76, -.221], [.712, .917, -.037], .62), talks: B([-.547, .761, -.282], [-.258, .973, -.181], .8),
    recognition: B([.54, .917, -.175], [.63, 1.062, -.085], .62), programs: B([-1.14, .935, -.44], [-.93, 1.185, -.41], .74, .8, -.1), press: B([.585, .757, .08], [.885, .772, .31], .86, .5, 1.1), writing: B([-.955, .76, -.06], [-.665, .985, .18], .74, .5, .1), lessons: B([-.638, .757, .012], [-.255, .79, .28], .8, .3, .4),
    people: B([-.255, .947, -.43], [-.095, 1.05, -.36], .56), odd: B([.355, .947, -.452], [.455, 1.07, -.36], .56), beyond: B([.807, .759, -.157], [1.048, .94, .084], .66), contact: B([.367, .757, .07], [.493, .785, .24], .55) };
  const HITS = Object.entries({ ...BOX, mac: B([-.068, .762, -.159], [.315, 1.01, .196]), map: B([-1.18, 1.219, -.46], [-.57, 1.661, -.434]), mug: B([-.245, .76, .055], [-.12, .855, .20]), photos: B([.90, .945, -.46], [1.22, 1.275, -.435]) }).map(([k, [lo, hi]]) => { const s = hi.clone().sub(lo), o = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z)); o.position.copy(mid(lo, hi)); o.updateMatrixWorld(); o.name = k; return o; });
  let pan = 0, panTo = 0; const ptr = { x: 0, y: 0, sx: 0, sy: 0 }, UP = new THREE.Vector3(0, 1, 0);
  function pose(v) {
    const a = innerWidth / innerHeight;
    if (v === "mac") return small() ? face(SC, 30, 1, .5) : face(SC, 30, .93, .82);
    if (v === "map") return small() ? face(MP, 34, .94, .4, 0, -.24) : face(MP, 34, Math.min(.62, 1 - 460 / innerWidth), .74, 185 / innerWidth);
    if (v === "photos") {                                                // slightly from above: the plant doesn't cover the last row
      const c = V([1.057, 1.115, -.447]), d = Math.max(.35 / ((small() ? .62 : .80) * 2 * tan(30)), .32 / (.94 * 2 * tan(30) * a)), p = c.clone().add(new THREE.Vector3(ptr.sx * .03, d * .16 - ptr.sy * .02, d));
      return { pos: p, fov: 30, q: new THREE.Quaternion().setFromRotationMatrix(m4.lookAt(p, c, UP)) };
    }
    if (BOX[v]) {                                                        // object: the camera gets closer and leaves it on the left (at the top on mobile)
      const [lo, hi, fill, fx, fy] = BOX[v], c = mid(lo, hi), s = hi.clone().sub(lo), fov = 30, sm = small(), free = sm ? 1 : 1 - 480 / innerWidth;
      const win = v === "seville" && !sm;                              // the window, on the right and without the poster showing on wide screens
      const d = Math.min(win ? 2.16 / a / (2 * tan(fov)) : 1e9, Math.max(s.y / ((sm ? .34 : .8) * fill), (s.x + s.z * .4) / ((sm ? .9 : free * .86) * fill) / a) / (2 * tan(fov))), dir = home.clone().add(new THREE.Vector3(ptr.sx * .06 + c.x * fx, fy - ptr.sy * .04, 0)).sub(c).normalize();
      const q = new THREE.Quaternion().setFromRotationMatrix(m4.lookAt(dir, new THREE.Vector3(), UP)), dd = v === "seville" ? 2.42 : d;      // it doesn't get closer to the window: it zooms
      return { pos: c.clone().addScaledVector(dir, dd), fov: 2 * Math.atan(tan(fov) * d / dd) * 180 / Math.PI, q, ox: sm ? 0 : win ? -Math.max((1 - free) / 2, .19) : (1 - free) / 2, oy: sm ? .25 : 0 };
    }
    const fov = a > 16 / 9 ? 2 * Math.atan(tan(info.vfov) * (16 / 9) / a) * 180 / Math.PI : info.vfov;
    const pos = home.clone().add(new THREE.Vector3(ptr.sx * .085 + pan * .8, -ptr.sy * .045, 0)), to = aim.clone().add(new THREE.Vector3(ptr.sx * .012 + pan, 0, 0));
    if (a < 1) to.y -= .03;
    return { pos, fov, q: new THREE.Quaternion().setFromRotationMatrix(m4.lookAt(pos, to, UP)) };
  }
  let off = [0, 0], now = pose("room"), t0 = performance.now(), fade = 1, near = 0;
  const set = p => { cam.position.copy(p.pos); cam.quaternion.copy(p.q); cam.fov = p.fov; cam.setViewOffset(innerWidth, innerHeight, (p.ox || 0) * innerWidth, (p.oy || 0) * innerHeight, innerWidth, innerHeight); off = [p.ox || 0, p.oy || 0]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  go3d = v => { fly = { from: { pos: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov, ox: off[0], oy: off[1] }, v, t: 0, d: calm ? .01 : v === "room" ? 1.25 : 1.6 }; };

  const px = p => { const q = p.clone().project(cam); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; };
  const marks = { map: MP.tl.clone().lerp(MP.tr, .13).lerp(MP.bl, .16), mac: SC.c.clone().addScaledVector(SC.up, .02), seville: V([-.215, 1.44, -.53]), about: V([1.05, 1.335, -.44]), experience: V([.685, .83, -.04]), talks: V([-.29, .945, -.2]), recognition: V([.585, 1.03, -.09]), programs: V([-.955, 1.06, -.42]), press: V([.75, .775, .23]), writing: V([-.72, .835, .09]), lessons: V([-.40, .785, .17]), people: V([-.115, 1.03, -.39]), beyond: V([.88, .87, .08]), odd: V([.405, 1.045, -.37]), photos: V([1.06, .925, -.45]), contact: V([.43, .77, .155]), lamp: V([-.555, 1.375, -.05]), mug: V([-.17, .835, .14]) };
  // labels of the Agent view: at the foot of each object, so they don't cover it
  const feet = { ...marks }; for (const k in BOX) { const [a, b] = BOX[k]; if (k !== "seville") feet[k] = V([(a.x + b.x) / 2, a.y, b.z]); } feet.map = MP.bl.clone().lerp(MP.br, .5); feet.mac = SC.bl.clone().lerp(SC.br, .5); feet.seville = V([.22, 1.60, -.53]);
  // the view is very far away: it moves a bit with the camera, but never shows the edges of the photo
  const WC = [.22, 1.45, -.535], through = c => { const k = (c.z - info.view[0][2]) / (c.z - WC[2]); return [c.x + (WC[0] - c.x) * k, c.y + (WC[1] - c.y) * k, k]; }, P0 = through(home), soft = (d, l) => l * Math.tanh(d / l);
  const letters = ascii(renderer, small); let turn = 0;                  // turn: 0 room, 1 letters
  function follow() { const P = through(cam.position), r = Math.max(1, P[2] / P0[2]), o = M.view; o.scale.set(r, r, 1); o.position.set(P[0] - soft(P[0] - P0[0], 1) - r * P0[0], P[1] - soft(P[1] - P0[1], .5) - r * P0[1], 0); }
  function overlay() {
    if (view === "room") for (const s of $$(".spot")) { const [a, b] = px(marks[s.dataset.at]); const w = $("i", s).offsetWidth - 7, flip = !small() && a - 7 + s.offsetWidth > innerWidth - 10; s.classList.toggle("flip", flip); s.style.transform = `translate(${a}px,${b}px) translate(${flip ? `calc(${w}px - 100%)` : "-7px"},-50%)`; }      // flip: if the name doesn't fit on the right, it opens to the left
    if (agent && view === "room") { const low = $(".all", term).offsetTop - 22, put = []; for (const t of $$(".tag")) {
      let [a, b] = px(feet[t.dataset.at]); const w = t.offsetWidth / 2 + 8, h = t.offsetHeight + 4; if (cam.aspect >= 1.3) a = clamp(a, w, innerWidth - w); if (small()) b = Math.min(b, low);
      for (const [x, y, z] of put) if (Math.abs(x - a) < w + z - 12 && Math.abs(y - b) < h) b = y - h;      // on narrow windows, if two overlap, one goes up
      put.push([a, b, w]); t.style.transform = `translate(${a}px,${b}px) translate(-50%,-50%)`; } }
    if (view === "room" && fallen) { const q = $("#quip"), [a, b] = px(QUIP), w = q.offsetWidth / 2 + 14; q.style.transform = `translate(${w * 2 > innerWidth ? innerWidth / 2 : clamp(a, w, innerWidth - w)}px,${Math.min(b + 8, innerHeight - (small() ? 121 : 52))}px) translateX(-50%)`; }
    if (view === "mac" && !small()) { const [l, t] = px(SC.tl), [r] = px(SC.br); desk.scale = (r - l) / 1180; os.style.transform = `translate(${l}px,${t}px) scale(${desk.scale})`; }
    if (view === "photos") $$(".snap").forEach((s, i) => { const q = ["bl", "br", "tr", "tl"].map(k => px(PH[i][k])), X = q.map(p => p[0]), Y = q.map(p => p[1]), l = Math.min(...X), t = Math.min(...Y); s.style.cssText = `transform:translate(${l}px,${t}px);width:${Math.max(...X) - l}px;height:${Math.max(...Y) - t}px`; });
    if (view === "map") for (const p of $$(".pin")) { const [cx, cy] = cities[p.dataset.city], P = MP.tl.clone().add(MP.tr.clone().sub(MP.tl).multiplyScalar(cx / 1600)).add(MP.bl.clone().sub(MP.tl).multiplyScalar(cy / 1120)), [a, b] = px(P); p.style.transform = `translate(${a}px,${b}px)`; }
  }
  // ---------- lamp and mug ----------
  const QUIP = V([-.13, .76, .36]); let quipT, lit = 0, on = false, fallen = false, fell = 9, was = { th: 0, ro: 0 }; const now2 = { th: 0, ro: 0 }, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), tag = (k, t) => { const b = $(`.spot[data-at=${k}]`); $("span", b).textContent = t; };
  toggle = (k, force) => {
    if (k === "lamp") { if (force && on) return; on = force || !on; tag("lamp", on ? "Turn off" : "Turn on"); }
    if (k === "mug") { fallen = !fallen; fell = 0; was = { ...now2 }; tag("mug", fallen ? "Clean it up" : "Careful, it's full"); clearTimeout(quipT); const q = $("#quip"); if (fallen) quipT = setTimeout(() => { q.textContent = "That's why I don't drink coffee."; q.classList.add("on"); }, calm ? 0 : 900); else { q.classList.remove("on"); quipT = setTimeout(() => q.textContent = "", 400); } }
  };
  function live(dt) {
    lit = on ? (calm ? 1 : lit + (1 - lit) * (1 - Math.exp(-dt * 5))) : lit * Math.exp(-dt * 9); if (on && lit > .998) lit = 1; dark.value = 1 - lit;
    fell += dt; const e3 = t => 1 - (1 - clamp(t, 0, 1)) ** 3;
    if (fallen) { const t = fell - .40; now2.th = t < 0 ? 89 * (fell / .40) ** 2.2 : 89 - 8 * Math.exp(-6 * t) * Math.abs(Math.sin(14 * t)); now2.ro = 34 * e3((fell - .30) / .8); flow.value = calm ? 1 : e3((fell - .26) / 2.6); wet.value = 1; }
    else { const k = ease(clamp(fell / .8, 0, 1)); now2.th = was.th * (1 - k); now2.ro = was.ro * (1 - k); wet.value = Math.max(0, 1 - fell / .6); if (!wet.value) flow.value = 0; }
    const a = now2.th * Math.PI / 180, edge = DIR.clone().multiplyScalar(.034); qa.setFromAxisAngle(AX, a); qb.setFromAxisAngle(UP, now2.ro * Math.PI / 180);
    cup.quaternion.copy(qa).multiply(qb); cup.position.copy(MUG).add(edge).sub(edge.clone().applyQuaternion(qa)); cup.position.y += .0088 * Math.sin(a); M.coffee.visible = now2.th < 24;
    spilt.value = clamp(now2.th / 60, 0, 1); blob.material.opacity = .8 * clamp(now2.th / 89, 0, 1); puddle.visible = wet.value > 0 && flow.value > 0; steam.material.uniforms.heat.value += ((now2.th > 5 ? 0 : 1) - steam.material.uniforms.heat.value) * Math.min(1, dt * 4);
    flies.forEach((s, i) => { const t = time.value * (.35 + i * .05) + i * 2.1; s.position.set(JAR[0] + Math.cos(t) * .023 * Math.sin(t * .37 + i), JAR[1] + .046 + Math.sin(t * .8 + i) * .031, JAR[2] + Math.sin(t) * .023); s.scale.setScalar(.018 + .016 * dark.value); s.material.opacity = .35 + .65 * Math.max(0, Math.sin(time.value * 1.3 + i * 1.9)) ** 2; });
  }
  function frame(ms) {
    const real = Math.max(0, (ms - t0) / 1000), dt = Math.min(.05, real); t0 = ms; if (!calm) time.value += dt; live(real > .25 ? .05 : real);
    if (awake) { ptr.sx += (ptr.x - ptr.sx) * Math.min(1, dt * 3.5); ptr.sy += (ptr.y - ptr.sy) * Math.min(1, dt * 3.5); } if (tour) { tour.t = Math.min(1, tour.t + dt / 2.1); pan = panTo = START + (.13 - START) * ease(tour.t); if (tour.t === 1) tour = null; } pan += (panTo - pan) * Math.min(1, dt * 7);
    let p = pose(view);
    if (fly) { fly.t = Math.min(1, fly.t + Math.min(.25, real) / fly.d); const k = ease(fly.t), f = fly.from; p = { pos: f.pos.clone().lerp(p.pos, k), q: f.q.clone().slerp(p.q, k), fov: f.fov + (p.fov - f.fov) * k, ox: f.ox + ((p.ox || 0) - f.ox) * k, oy: f.oy + ((p.oy || 0) - f.oy) * k }; }
    set(p); follow(); overlay();
    if (fly && fly.t === 1) { const v = fly.v; fly = null; arrive(v); }
    // the lamp gets out of the way when you go to the map
    fade += ((view === "map" || view === "programs" ? 0 : 1) - fade) * Math.min(1, dt * 4); const L = M.lamp.material; L.transparent = fade < .99; L.opacity = fade; M.lamp.visible = fade > .02;
    near += ((view === "photos" ? 1 : 0) - near) * Math.min(1, dt * 2.5); M.memories.material.color.setScalar(1 + .9 * near); M.strings.material.color.setScalar(1 + .5 * near); M.room.material.color.setScalar(1 + .25 * near);      // up close, the photos light up
    lampGlow.material.opacity = .30 * fade * lit * (1 + .03 * Math.sin(time.value * 7) * Math.sin(time.value * 2.3)); dust.material.opacity = .5 * fade * lit;
    for (let i = 0; i < N; i++) { const [a, b, c, d] = seed[i], t = time.value * (.006 + d * .01); dp[i * 3] = info.lamp[0] - .06 + (((a + t) % 1) - .2) * .42; dp[i * 3 + 1] = .80 + ((b + t * .6 + Math.sin(time.value * .25 + d * 9) * .02 + 1) % 1) * .42; dp[i * 3 + 2] = info.lamp[2] + (c - .4) * .36; } dg.attributes.position.needsUpdate = true;
    turn = calm ? +agent : clamp(turn + (agent ? 1 : -1) * Math.min(.05, real) / .95, 0, 1);
    if (turn < 1) renderer.render(scene, cam); if (turn > 0) letters.draw(scene, cam, turn, time.value); if (!manual) requestAnimationFrame(frame);
  }
  const size = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); letters.size(); limit(); };
  const limit = () => { const half = tan(info.vfov) * 2.1 * Math.min(cam.aspect, 16 / 9); range = Math.max(0, 1.1 - half); panTo = clamp(panTo, -range, range); }; let range = 0, manual = false;
  addEventListener("resize", size); size();
  const START = window.entry.kind === "lamp" ? -.42 : .13; if (range) { pan = panTo = START; now = pose("room"); place = k => { if (k !== "lamp") pan = panTo = .13; }; }              // in portrait, the Mac centred; the first time, the lamp

  // ---------- mouse and touch ----------
  const targets = [...HITS, M.lamp], ray = new THREE.Raycaster(), hit = e => { ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); return ray.intersectObjects(targets, false)[0]?.object.name || null; };
  let down = null; const C = renderer.domElement;
  addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !calm) { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; } if (down && range && view === "room") { panTo = clamp(down.pan - (e.clientX - down.x) / innerWidth * 2 * tan(info.vfov) * 2.1 * cam.aspect, -range, range); } });
  C.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const h = view === "room" ? hit(e) : null; if (h) rest(); C.style.cursor = h && !(agent && h === "photos") ? "pointer" : ""; agent ? lit3(h) : $$(".spot").forEach(s => s.classList.toggle("hot", s.dataset.at === h)); });
  C.addEventListener("pointerdown", e => { tour = false; down = { x: e.clientX, y: e.clientY, pan: panTo }; });
  addEventListener("pointerup", e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) { if (view === "room") { const h = hit(e); if (h) h === "lamp" || h === "mug" ? toggle(h) : agent ? file(h)?.click() : go(h); } else if (e.target === C) go("room"); } down = null; });

  letters.warm(); renderer.compile(scene, cam); set(now); on = true; lit = 1; tag("lamp", "Turn off"); frame(performance.now()); await frames(); ready();
  // for tests: __room.step(seconds) moves the scene forward even if the tab is hidden
  if (location.search === "?still") { on = true; lit = 1; }
  if (LOCAL) window.__room = { toggle: (...a) => toggle(...a), M, cam, info, step(s = 2) { manual = true; for (let i = 0; i < s * 30; i++) frame(t0 + 33.4); manual = false; }, renderer };
}
