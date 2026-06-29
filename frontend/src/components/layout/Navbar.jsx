import { ShieldCheck } from "lucide-react";
import Button from "../ui/Button";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#090909]/70 backdrop-blur-2xl">
      <nav className="section flex h-18 items-center justify-between">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFD400]">
            <ShieldCheck size={20} className="text-black" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-tight">WatchHat</h1>
            <p className="text-xs text-neutral-400 leading-tight">AI Identity Verification</p>
          </div>
        </div>

        {/* Links */}
        <div className="hidden items-center gap-8 text-sm text-neutral-300 lg:flex">
          <a href="#features" className="transition hover:text-[#FFD400]">Features</a>
          <a href="#sdk"      className="transition hover:text-[#FFD400]">SDK</a>
          <a href="#contact"  className="transition hover:text-[#FFD400]">Contact</a>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm">Documentation</Button>
          <Button size="sm">Get Started</Button>
        </div>

      </nav>
    </header>
  );
}
