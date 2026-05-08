const fs = require("fs");
const path = require("path");

const root = __dirname;
const missing = [];
const external = /^(https?:|mailto:|tel:|#)/;
const referencePattern = /(?:href|src)="([^"]+)"|url\('([^']+)'\)/g;

for (const file of fs.readdirSync(root).filter((name) => name.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  let match;
  while ((match = referencePattern.exec(html))) {
    const ref = match[1] || match[2];
    if (!ref || external.test(ref)) continue;
    const clean = ref.split("#")[0];
    if (!clean) continue;
    if (!fs.existsSync(path.join(root, clean))) missing.push(`${file} -> ${clean}`);
  }
}

if (missing.length) {
  console.error(missing.join("\n"));
  process.exit(1);
}

console.log("All local HTML references exist.");
