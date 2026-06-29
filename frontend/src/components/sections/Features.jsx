import { ScanFace, ShieldCheck, Fingerprint, Lock, Cpu, Code2 } from "lucide-react";
import Card from "../ui/Card";

const features = [
  {
    icon: ScanFace,
    title: "Face Verification",
    description:
      "Compare two faces with industry-grade AI models optimized for speed and accuracy.",
  },
  {
    icon: Fingerprint,
    title: "Liveness Detection",
    description:
      "Prevent spoofing attacks using intelligent liveness analysis against photos, videos, and masks.",
  },
  {
    icon: ShieldCheck,
    title: "Fraud Prevention",
    description:
      "Detect suspicious verification attempts before they become security incidents.",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description:
      "Encrypted communication, secure authentication, API keys, and privacy-first architecture.",
  },
  {
    icon: Cpu,
    title: "AI Powered",
    description:
      "Fast inference powered by dedicated GPU infrastructure with scalable cloud deployment.",
  },
  {
    icon: Code2,
    title: "Developer Friendly",
    description:
      "REST APIs, SDKs, detailed documentation, and integration in just a few minutes.",
  },
];

export default function Features() {
  return (
    <section id="features" className="section py-24">

      <div className="mb-14 text-center">
        <p className="mb-2.5 text-sm font-semibold uppercase tracking-[0.3em] text-[#FFD400]">
          Features
        </p>
        <h2 className="section-title">
          Everything you need to verify identities.
        </h2>
        <p className="section-subtitle mx-auto mt-5">
          WatchHat combines modern AI with a developer-first experience,
          making identity verification simple, reliable, and scalable.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.title} className="group p-7">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFD400]/10 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#FFD400]/20">
                <Icon size={26} className="text-[#FFD400]" />
              </div>
              <h3 className="mb-3 text-xl font-bold">{feature.title}</h3>
              <p className="leading-7 text-neutral-400">{feature.description}</p>
            </Card>
          );
        })}
      </div>

    </section>
  );
}
