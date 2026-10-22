import { useCallback, useState } from "react";
import { AnimatePresence } from "motion/react";
import { useLenis } from "@/lib/useLenis";
import Preloader, { hasBooted } from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import Nav from "@/components/Nav";
import CommandPalette from "@/components/CommandPalette";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Signals from "@/components/Signals";
import Manifesto from "@/components/Manifesto";
import Capabilities from "@/components/Capabilities";
import Pipeline from "@/components/Pipeline";
import Experience from "@/components/Experience";
import Incident from "@/components/Incident";
import Stack from "@/components/Stack";
import Credentials from "@/components/Credentials";
import Contact from "@/components/Contact";
import HireDock from "@/components/HireDock";

export default function App() {
  const [booted, setBooted] = useState(hasBooted);
  const done = useCallback(() => setBooted(true), []);
  useLenis();

  return (
    <div className="grain">
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:rounded-full focus:bg-signal focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <AnimatePresence>{!booted && <Preloader onDone={done} />}</AnimatePresence>
      <Cursor />
      <Nav />
      <CommandPalette />
      <HireDock />
      <main>
        <Hero ready={booted} />
        <Marquee />
        <Signals />
        <Manifesto />
        <Capabilities />
        <Pipeline />
        <Experience />
        <Incident />
        <Stack />
        <Credentials />
        <Contact />
      </main>
    </div>
  );
}
