import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import { Resume } from "./ResumePage";

/** Page HTML by output file, written into dist/ by scripts/prerender.mjs. */
export const pages = {
  "index.html": () => renderToString(<StrictMode><App /></StrictMode>),
  "resume.html": () => renderToString(<Resume />),
};
