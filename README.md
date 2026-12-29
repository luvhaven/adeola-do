# Adeola Daniel-Oriazowan: portfolio

One night on call in Lagos. The page opens at sunset (18:42) and ends at sunrise (06:30); scrolling is the clock. React 19, TypeScript, Vite and one hand-written WebGL2 shader. No animation, 3D or CSS framework.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/index.html and dist/resume.html, both prerendered
npm run preview    # serve the build
```

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/profile.ts` | The CV: roles, skills, certifications. Feeds the site and `/resume.html`. |
| `src/data/copy.ts` | Site-only wording: headlines, bus stops, the incident drill, the sample job spec. |
| `src/night/timeline.ts` | The night as keyframes. Each ties a section and scroll position to a time, a palette and a camera. |
| `src/night/looks.ts` | The six palettes, from dusk to morning. |
| `src/night/engine.ts` | One animation loop. Turns scroll into the current moment and tells every section. |
| `src/night/skyline.ts`, `shader.ts` | The city, painted once to a texture, and the shader that lights it. |
| `src/lib/match.ts` | The fit check: which words in a job spec count as which tool. Runs in the browser only. |
| `src/sections/` | One file per hour of the night, in page order (`App.tsx`). |

## Changing things

- **A new job, tool or certificate:** edit `profile.ts`. The roster, the tower of windows, the fit check and the web résumé follow. If a spec might spell a new tool several ways, add an alias in `match.ts`. If the tool was listed there under `elsewhere` (not on the CV), remove it.
- **The PDF:** `public/Adeola_Daniel-Oriazowan-RESUME.pdf` is the authored CV itself. When it changes, replace it and bring `profile.ts` in line.
- **Every claim** on the site should be one the CV makes. The incident drill is invented and says so on the page.

## Without the extras

The text is in the HTML before any script runs. Without WebGL the sky becomes a plain gradient in the same palette. With reduced motion the bus route becomes a grid and the scene only changes when you scroll.

## Printing the web résumé to PDF

Optional: this overwrites the authored CV in `public/`.

```bash
npm run build
npx vite preview --port 4173   # keep running
npm run resume:pdf
```
