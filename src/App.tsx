import Night from "@/night/Night";
import City from "@/sections/City";
import Drill from "@/sections/Drill";
import Fit from "@/sections/Fit";
import Hero from "@/sections/Hero";
import Morning from "@/sections/Morning";
import Release from "@/sections/Release";
import Roster from "@/sections/Roster";
import Header from "@/ui/Header";

export default function App() {
  return (
    <>
      <a className="skip" href="#work">Skip to experience</a>
      <Night />
      <Header />
      <main>
        <Hero />
        <City />
        <Roster />
        <Release />
        <Drill />
        <Fit />
        <Morning />
      </main>
    </>
  );
}
