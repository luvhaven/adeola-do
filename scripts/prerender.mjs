// Writes the rendered page into dist/*.html, so the text is there before any script runs.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { pages } from "../.ssr/entry-server.js";

for (const [file, render] of Object.entries(pages)) {
  const path = new URL(`../dist/${file}`, import.meta.url);
  const shell = readFileSync(path, "utf8");
  if (!shell.includes("<!--app-->")) throw new Error(`${file} has no <!--app--> slot`);
  const html = render();
  writeFileSync(path, shell.replace("<!--app-->", () => html));
  console.log(`prerendered ${file} (${(html.length / 1024).toFixed(1)} kB)`);
}
rmSync(new URL("../.ssr", import.meta.url), { recursive: true });
