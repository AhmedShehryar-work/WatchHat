import { ShieldCheck, Mail, BookOpen } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 py-12">
      <div className="section">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">

          {/* Logo */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFD400]">
                <ShieldCheck size={20} className="text-black" />
              </div>
              <div>
                <h2 className="text-xl font-bold leading-tight">WatchHat</h2>
                <p className="text-xs text-neutral-500 leading-tight">AI Identity Verification</p>
              </div>
            </div>
            <p className="text-sm leading-7 text-neutral-400">
              Modern AI-powered identity verification platform built for
              developers and enterprises.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="mb-4 font-semibold">Product</h3>
            <div className="flex flex-col gap-3 text-sm text-neutral-400">
              <a href="#" className="hover:text-[#FFD400] transition">Features</a>
              <a href="#" className="hover:text-[#FFD400] transition">SDK</a>
              <a href="#" className="hover:text-[#FFD400] transition">Pricing</a>
            </div>
          </div>

          {/* Resources */}
          <div>
            <h3 className="mb-4 font-semibold">Resources</h3>
            <div className="flex flex-col gap-3 text-sm text-neutral-400">
              <a href="#" className="flex items-center gap-2 hover:text-[#FFD400] transition">
                <BookOpen size={14} /> Documentation
              </a>
              <a href="#" className="flex items-center gap-2 hover:text-[#FFD400] transition">
                Source Code
              </a>
              <a href="#" className="flex items-center gap-2 hover:text-[#FFD400] transition">
                <Mail size={14} /> Contact
              </a>
            </div>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-4 font-semibold">Company</h3>
            <p className="text-sm leading-7 text-neutral-400">
              © {new Date().getFullYear()} WatchHat
              <br />
              All rights reserved.
            </p>
          </div>

        </div>
      </div>
    </footer>
  );
}
