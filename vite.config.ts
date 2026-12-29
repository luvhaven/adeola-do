import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  // "Present" on the rota is drawn up to the day of the build.
  define: { __BUILT__: JSON.stringify(new Date().getFullYear() + new Date().getMonth() / 12) },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  server: { port: 5173 },
  build: {
    rollupOptions: {
      input: { main: "index.html", resume: "resume.html" },
    },
  },
});
