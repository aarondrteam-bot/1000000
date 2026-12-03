// Prepara los recursos de un render: extrae a <public>/emoji/*.svg los iconos
// (Fluent Emoji Flat, licencia MIT) que usan las escenas.
// Uso: node scripts/prepare.cjs <props.json> <publicDir>
const fs = require("fs");
const path = require("path");
const { getIconData, iconToSVG, iconToHTML, replaceIDs } = require("@iconify/utils");
const set = require("@iconify-json/fluent-emoji-flat/icons.json");

const [, , propsPath, publicDir] = process.argv;
const props = JSON.parse(fs.readFileSync(propsPath, "utf8"));
const outDir = path.join(publicDir, "emoji");
fs.mkdirSync(outDir, { recursive: true });

const names = Object.keys(set.icons);
function resolve(name) {
  if (!name) return "sparkles";
  const n = String(name).toLowerCase().trim().replace(/[\s_]+/g, "-");
  if (set.icons[n] || (set.aliases || {})[n]) return n;
  const hit = names.find((k) => k === n + "-flat") || names.find((k) => k.startsWith(n)) || names.find((k) => k.includes(n));
  return hit || "sparkles";
}

const found = new Set();
(function walk(o) {
  if (Array.isArray(o)) return o.forEach(walk);
  if (o && typeof o === "object") {
    for (const [k, v] of Object.entries(o)) {
      if (k === "emoji" && typeof v === "string") {
        const r = resolve(v);
        o[k] = r;
        found.add(r);
      } else walk(v);
    }
  }
})(props);
["robot", "sparkles", "backhand-index-pointing-up", "link", "check-mark-button", "cross-mark", "bell", "snail", "rocket", "money-bag"].forEach((n) => found.add(n));

for (const name of found) {
  const data = getIconData(set, name);
  if (!data) continue;
  const svg = iconToSVG(data, { height: "auto" });
  const html = iconToHTML(replaceIDs(svg.body, name + "-"), { ...svg.attributes, xmlns: "http://www.w3.org/2000/svg" });
  fs.writeFileSync(path.join(outDir, name + ".svg"), html);
}
fs.writeFileSync(propsPath, JSON.stringify(props, null, 2));
console.log(`emoji: ${found.size}`);
