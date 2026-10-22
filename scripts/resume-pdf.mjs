// Regenerates public/Adeola_Daniel-Oriazowan-RESUME.pdf from /resume.html using a headless Chromium browser.
// Usage: npm run build && npx vite preview --port 4173 (in another terminal) && npm run resume:pdf
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) throw new Error("No Chromium browser found; set CHROME_PATH.");

const out = path.resolve("public/Adeola_Daniel-Oriazowan-RESUME.pdf");
const url = process.env.RESUME_URL ?? "http://localhost:4173/resume.html";
execFileSync(browser, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=5000", `--print-to-pdf=${out}`, url], { stdio: "inherit" });
console.log("wrote", out);
