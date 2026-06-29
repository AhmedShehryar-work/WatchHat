import { ArrowRight, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import Button from "../ui/Button";

export default function CTA() {
  return (
    <section className="section py-24">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="relative overflow-hidden rounded-[36px] border border-white/10 bg-gradient-to-br from-[#151515] via-[#101010] to-[#090909] px-12 py-20 lg:px-20"
      >
        {/* Background Glow */}
        <div className="absolute -right-32 -top-32 h-72 w-72 rounded-full bg-[#FFD400]/15 blur-[120px]" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-7 flex h-18 w-18 items-center justify-center rounded-3xl bg-[#FFD400] p-4">
            <ShieldCheck size={36} className="text-black" />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.35em] text-[#FFD400]">
            Ready to Build?
          </p>

          <h2 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
            Secure your platform with
            <span className="text-[#FFD400]"> AI-powered </span>
            identity verification.
          </h2>

          <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-400">
            Integrate WatchHat in minutes using our SDK or REST API
            and start verifying users with enterprise-grade AI.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button size="lg">
              Get Started
              <ArrowRight className="ml-2" size={18} />
            </Button>
            <Button size="lg" variant="secondary">
              Documentation
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
