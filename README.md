# Adeola Daniel-Oriazowan: portfolio

One night on call in Lagos. The page opens at sunset (18:42) and ends at sunrise (06:30); scrolling is the clock. Behind the page is a real 3D Lagos, built in script and drawn with hand-written WebGL2: the camera flies through it as you scroll. React 19, TypeScript and Vite. No animation, 3D or CSS framework, and no model files.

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
| `src/night/world.ts` | Lagos Island as geometry: towers, mosque, bridge, streets, canoes, the viaduct and the bus. |
| `src/night/shaders.ts`, `renderer.ts` | How it is lit and drawn: sky, reflections in the lagoon, windows, street lights, glow. |
| `src/lib/match.ts` | The fit check: which words in a job spec count as which tool. Runs in the browser only. |
| `src/sections/` | One file per hour of the night, in page order (`App.tsx`). |

## Changing things

- **A new job, tool or certificate:** edit `profile.ts`. The rota (each bar is drawn to the dates), the tower of windows, the fit check and the web résumé follow. If a spec might spell a new tool several ways, add an alias in `match.ts`. If the tool was listed there under `elsewhere` (not on the CV), remove it. If its skill group has a `line`, add the tool there too, or the web résumé will not show it.
- **A new current job** also needs `tonight` in `copy.ts`, the intro and the Tonight fact in `Hero.tsx`, the paragraph in `City.tsx` and the description in `index.html`.
- **The rota** draws "Present" up to the day of the build, so redeploy now and then, and at least each January.
- **The PDF:** `public/Adeola_Daniel-Oriazowan-RESUME.pdf` is printed from the web résumé. After any change to `profile.ts` that the résumé shows, print it again (below) and check it is still two pages.
- **Every claim** on the site should be one the CV makes. The incident drill is invented and says so on the page.

## Without the extras

The text is in the HTML before any script runs. Without WebGL the sky becomes a plain gradient in the same palette, and a drawn bus and road take over from the 3D ones. If the city cannot keep up with the screen it lowers its own resolution. With reduced motion the bus route becomes a grid and the scene only changes when you scroll.

## Printing the web résumé to PDF

This overwrites the PDF in `public/`, the one visitors download.

```bash
npm run build
npx vite preview --port 4173   # keep running
npm run resume:pdf
```
