// Builds the site into public/ from the content in data.mjs and the templates.
// Usage (from the repo root): node src/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as data from "./data.mjs";
import { home, detail, research, network, projectPath } from "./templates.mjs";

const src = dirname(fileURLToPath(import.meta.url));
const out = join(src, "..", "public");
const write = (path, text) => {
    const file = join(out, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    console.log("wrote", path, `(${(Buffer.byteLength(text) / 1024).toFixed(1)} KB)`);
};
const read = name => readFileSync(join(src, name), "utf8");

// Pages
write("index.html", home(data));
for (const p of data.projects) write(projectPath(p) + "index.html", detail(p, data));
write("research/index.html", research(data));
write("network/index.html", network(data, read("network-body.html")));

// The old project list now lives on the home page. _redirects sends a 301;
// this page is the fallback if redirects are ever unavailable.
write("myprojects/index.html", `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="robots" content="noindex">
    <meta http-equiv="refresh" content="0; url=/#work">
    <link rel="canonical" href="https://diego-orozco.com/#work">
    <title>Projects | Diego Orozco</title>
</head>
<body><p><a href="/#work">See my projects</a></p></body>
</html>
`);

// Styles and scripts
write("css/site.css", read("site.css"));
write("js/theme.js", read("theme.js"));
write("js/site.js", read("core.js") + "\n" + read("main.js"));
write("js/soc-feed.js", read("soc-feed.js"));
