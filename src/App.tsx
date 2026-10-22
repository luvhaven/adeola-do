import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { useLenis } from "@/lib/useLenis";
import Preloader from "@/components/Preloader";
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

export default function App() {
  const [booted, setBooted] = useState(false);
  useLenis();

  return (
    <div className="grain">
      <AnimatePresence>{!booted && <Preloader onDone={() => setBooted(true)} />}</AnimatePresence>
      <Cursor />
      <Nav />
      <CommandPalette />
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
