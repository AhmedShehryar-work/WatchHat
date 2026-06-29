import Navbar from "../components/layout/Navbar";
import Hero from "../components/sections/Hero";
import Stats from "../components/sections/Stats";
import Features from "../components/sections/Features";
import SDK from "../components/sections/SDK";
import CTA from "../components/sections/CTA";
import Footer from "../components/layout/Footer";
import Background from "../components/sections/Background";

export default function Landing() {
  return (
    <>
      <Background />

      <Navbar />

      <main>
        <Hero />
        <Stats />
        <Features />
        <SDK />
        <CTA />
      </main>

      <Footer />
    </>
  );
}