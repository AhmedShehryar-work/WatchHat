import { ShieldCheck, Clock3, Globe2, Cpu } from "lucide-react";
import Card from "../ui/Card";

const stats = [
  { icon: ShieldCheck, title: "99.8%", subtitle: "Verification Accuracy" },
  { icon: Clock3,      title: "<1s",   subtitle: "Average Response" },
  { icon: Globe2,      title: "Global",subtitle: "REST API + SDK" },
  { icon: Cpu,         title: "AI",    subtitle: "Powered Detection" },
];

export default function Stats() {
  return (
    <section className="section py-16">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="p-7">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFD400]/10">
                <Icon className="text-[#FFD400]" size={24} />
              </div>
              <h2 className="text-4xl font-bold">{item.title}</h2>
              <p className="mt-2.5 text-neutral-400">{item.subtitle}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
