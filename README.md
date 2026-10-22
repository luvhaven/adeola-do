# Adeola Daniel-Oriazowan — Portfolio

Senior DevOps & Platform Engineer portfolio. React 19 · Vite · TypeScript · Tailwind CSS v4 · Motion · Lenis · Three.js (React Three Fiber).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/ (index.html + resume.html)
```

## Content

All copy lives in `src/data/profile.ts` and feeds both the site and the ATS-friendly resume at `/resume.html`.

## Regenerating the resume PDF

```bash
npm run build
npx vite preview --port 4173   # keep running
npm run resume:pdf             # writes public/Adeola_Daniel-Oriazowan-RESUME.pdf
```
