import { createRoot, hydrateRoot } from "react-dom/client";
import { Resume } from "./ResumePage";
import "./styles/fonts.css";

const root = document.getElementById("root")!;
if (root.firstElementChild) hydrateRoot(root, <Resume />);
else createRoot(root).render(<Resume />);
