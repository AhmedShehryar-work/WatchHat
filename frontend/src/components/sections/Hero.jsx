import { motion } from "framer-motion";
import {
  ShieldCheck,
  ScanFace,
  Lock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import Button from "../ui/Button";
import Card from "../ui/Card";

export default function Hero() {
  return (
    <section className="section py-24 min-h-[calc(100vh-80px)] flex items-center">

      <div className="grid w-full items-center gap-14 lg:grid-cols-2 xl:gap-20">

        {/* LEFT */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FFD400]/30 bg-[#FFD400]/10 px-4 py-2 text-sm text-[#FFD400]">
            <ShieldCheck size={16} />
            Enterprise AI Identity Verification
          </div>

          <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.05] tracking-[-0.04em] md:text-6xl xl:text-7xl">
            Verify
            <span className="text-[#FFD400]"> Humans</span>
            <br />
            Prevent Fraud.
            <br />
            Build Trust.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-400">
            WatchHat provides AI-powered face verification,
            liveness detection, and identity authentication
            through one developer-friendly SDK and REST API.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button size="lg">
              Get Started
              <ArrowRight className="ml-2" size={18} />
            </Button>

            <Button variant="secondary" size="lg">
              Documentation
            </Button>
          </div>

          <div className="mt-12 grid max-w-sm grid-cols-3 gap-6">
            <div>
              <h2 className="text-3xl font-extrabold">99.8%</h2>
              <p className="mt-1 text-sm leading-5 text-neutral-500">
                Verification Accuracy
              </p>
            </div>

            <div>
              <h2 className="text-3xl font-bold">&lt;1s</h2>
              <p className="mt-1 text-sm text-neutral-400">Response Time</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold">REST</h2>
              <p className="mt-1 text-sm text-neutral-400">API + SDK</p>
            </div>
          </div>

        </motion.div>

        {/* RIGHT */}

        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
        >

          <Card className="relative p-8">

            <div className="absolute right-6 top-6">
              <div className="rounded-full bg-green-500/20 p-2">
                <CheckCircle2 className="text-green-400" size={22} />
              </div>
            </div>

            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full border border-[#FFD400]/30 bg-[#FFD400]/10">
              <ScanFace size={64} className="text-[#FFD400]" />
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-white/5 px-5 py-3.5">
                <span className="text-neutral-300">Face Match</span>
                <span className="font-bold text-[#FFD400]">99.91%</span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/5 px-5 py-3.5">
                <span className="text-neutral-300">Liveness</span>
                <span className="font-bold text-green-400">Passed</span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/5 px-5 py-3.5">
                <span className="text-neutral-300">Identity</span>
                <Lock size={16} className="text-[#FFD400]" />
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#FFD400]/20 bg-[#FFD400]/10 px-5 py-4">
              <p className="text-sm font-semibold text-[#FFD400]">
                ✔ Verification Complete
              </p>
              <p className="mt-1.5 text-sm text-neutral-300">
                User successfully authenticated with AI-powered face verification.
              </p>
            </div>

          </Card>

        </motion.div>

      </div>

    </section>
  );
}
