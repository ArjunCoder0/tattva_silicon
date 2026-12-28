// Bundles the whole site into one small folder (preview/dist) that works without a server or real URLs.
// It reuses the real pages; only next/link and next/navigation are replaced by hash routing.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, ".."), out = join(here, "dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await build({
  entryPoints: [join(here, "main.tsx")], outdir: out, bundle: true, splitting: true, format: "esm", minify: true, jsx: "automatic", target: "es2022",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_BASE_PATH": '"."', "process.env.NEXT_PUBLIC_FORM_ENDPOINT": "undefined" },
  alias: { "@": root, "next/link": join(here, "link.tsx"), "next/navigation": join(here, "navigation.ts") },
});
execFileSync(join(root, "node_modules/.bin/tailwindcss"), ["-i", join(root, "app/globals.css"), "-o", join(out, "site.css"), "--minify"], { cwd: root, stdio: "inherit" });
for (const f of ["display", "text"]) cpSync(join(root, `node_modules/@fontsource-variable/red-hat-${f}/files`), join(out, "files"), { recursive: true, filter: (s) => !/\.woff2$/.test(s) || /-latin(-ext)?-wght-normal\.woff2$/.test(s) });
cpSync(join(root, "public/images"), join(out, "images"), { recursive: true });
writeFileSync(join(out, "index.html"), `<!DOCTYPE html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8"><title>TattvaSilicon website preview</title>
<meta name="claude:search" content="Preview of the TattvaSilicon business website: a dark, clean corporate site for a semiconductor company with a realistic 3D chip that moves as you scroll. Every inner page has its own live 3D scene: a tour of services, a clickable chip and robot, a gate-to-wafer journey, a platform map, a wafer of partnerships and an Earth with the offices. Build a quote list and ask the assistant.">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="./site.css"></head>
<body><div id="root"><h1 style="padding:40vh 8vw;font-size:2.6rem">TattvaSilicon</h1></div><script type="module" src="./main.js"></script></body></html>
`);
