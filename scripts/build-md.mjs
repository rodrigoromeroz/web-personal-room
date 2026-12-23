// Writes the version of the room for AI agents: one .md per object, rodrigo.md with everything and llms.txt (the index).
// It comes from site-room/content.js (and the intro of the bridges, from index.html): if a text changes, run it again. Don't edit the .md files by hand.
// Usage:  node build-md.mjs [output folder]      (site-room by default)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOM = join(dirname(fileURLToPath(import.meta.url)), "../site-room"), OUT = resolve(process.argv[2] || ROOM), WEB = "https://rodrigoromeroz.com/";
const { projects, bridges, objects, files } = await import("data:text/javascript;base64," + readFileSync(join(ROOM, "content.js")).toString("base64"));
const html = readFileSync(join(ROOM, "index.html"), "utf8"), WHO = html.match(/name="description" content="([^"]+)"/)[1], atlas = html.match(/<section id="atlas"[\s\S]*?<\/section>/)[0];
const intro = [...atlas.matchAll(/<p class="say">(.*?)<\/p>/g)].map(m => m[1]); if (!intro.length) throw new Error("Can't find the intro of the bridges in index.html");

const url = u => u === "@story" ? WEB + "story/" : /^(https?:|mailto:)/.test(u) ? u : WEB + u, a = (t, u) => `[${t}](${url(u)})`, list = p => p.map(t => `- ${t}`).join("\n");
// row of a sheet → "- **Title** (when) - detail", with the rest below
const row = ([when, t, sub, x = {}]) => {
  const head = [t && `**${x.url ? a(t, x.url) : t}**`, when && (t ? `(${when})` : `**${when}**`)].filter(Boolean).join(" ") + (sub ? ` - ${sub}` : "");
  return [`- ${head}`, x.text && `  ${x.text}`, ...(x.points || []).map(p => `  - ${p}`), x.links && `  ${x.links.map(l => a(...l)).join(" · ")}`].filter(Boolean).join("\n");
};
const sheet = o => [o.open, o.note, ...(o.say || []), o.votes && list(o.votes.map(v => v[1])), o.soon, o.list && list(o.list), o.points && list(o.points), o.big && list(o.big.map(([k, t, u]) => `${k}: ${a(t, u)}`)),
  ...(o.blocks || []).flatMap(([h, rows]) => [h && `## ${h}`, rows.map(row).join("\n")]), o.close].filter(Boolean).join("\n\n");
const body = {
  mac: ["Things I build in my own time", projects.map(p => [`## ${p.name} (${p.year})`, p.line, list(p.points), p.tags, p.links.length && p.links.map(l => a(...l)).join(" · ")].filter(Boolean).join("\n\n")).join("\n\n")],
  map: ["I find bridges", [...intro, bridges.map((b, i) => `${i + 1}. **${b.title}** (${b.place} · ${b.years}) - ${b.teaser}`).join("\n"), a("Walk the bridges", "@story")].join("\n\n")],
};
for (const k in objects) body[k] = [objects[k].title, sheet(objects[k])];
const missing = Object.keys(body).filter(k => !files[k]).concat(Object.keys(files).filter(k => !body[k])); if (missing.length) throw new Error("Missing file or text: " + missing.join(", "));

const save = (n, t) => { if (/undefined|\[object/.test(t)) throw new Error("Broken text in " + n); writeFileSync(join(OUT, n), t.trim() + "\n"); };
for (const k in files) save(files[k][0] + ".md", `[← All files](${WEB}llms.txt)\n\n# Rodrigo Romero: ${body[k][0]}\n\n${body[k][1]}`);
save("rodrigo.md", `# Rodrigo Romero\n\n> ${WHO}\n\nEverything on ${WEB} in one file.\n\n` + Object.keys(files).map(k => `# ${body[k][0]}\n\n${body[k][1]}`).join("\n\n"));
save("llms.txt", `# Rodrigo Romero\n\n> ${WHO}\n\nThis site is a 3D room where every object opens something. The same content is here as plain markdown, one file per object.\n\n## Everything in one file\n\n- ${a("rodrigo.md", "rodrigo.md")}: All the files below, together.\n\n## Files\n\n${Object.values(files).map(([n, d]) => `- ${a(n + ".md", n + ".md")}: ${d}`).join("\n")}\n\n## For humans\n\n- ${a("The room", "")}\n- ${a("Plain version", "lofi/")}\n- ${a("Walk my story", "@story")}: The same story as a small 3D game.`);
console.log(`${Object.keys(files).length + 2} files in ${OUT}`);
