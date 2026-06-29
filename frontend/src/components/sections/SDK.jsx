import { Terminal, CheckCircle2, Copy } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";

export default function SDK() {
  return (
    <section id="sdk" className="section py-24">

      <div className="mb-14 text-center">
        <p className="mb-2.5 text-sm font-semibold uppercase tracking-[0.3em] text-[#FFD400]">
          Developer Experience
        </p>
        <h2 className="section-title">Integrate WatchHat in minutes.</h2>
        <p className="section-subtitle mx-auto mt-5">
          A simple SDK and REST API let you verify users without
          building your own AI infrastructure.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">

        {/* Code Window */}
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500" />
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              <span className="h-3 w-3 rounded-full bg-green-500" />
            </div>
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <Terminal size={14} />
              verify.js
            </div>
            <Copy size={14} className="text-neutral-500 cursor-pointer hover:text-neutral-300 transition" />
          </div>

          <pre className="overflow-x-auto p-7 text-sm leading-7 text-neutral-300">
{`import WatchHat from "@watchhat/sdk";

const client = new WatchHat({
  apiKey: process.env.API_KEY,
  secret: process.env.API_SECRET,
});

const result = await client.verify({
  selfie,
  document,
});

if (result.verified) {
  console.log("Identity Verified");
}`}
          </pre>
        </Card>

        {/* Results column */}
        <div className="flex flex-col gap-6">

          <Card className="p-7">
            <div className="mb-5 flex items-center gap-4">
              <div className="rounded-2xl bg-green-500/20 p-3">
                <CheckCircle2 size={24} className="text-green-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Verification Successful</h3>
                <p className="text-sm text-neutral-400">AI Confidence: 99.91%</p>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: "Face Match",  value: "Passed",  cls: "text-[#FFD400]" },
                { label: "Liveness",    value: "Passed",  cls: "text-green-400" },
                { label: "Confidence",  value: "99.91%",  cls: "" },
                { label: "Latency",     value: "0.72s",   cls: "" },
              ].map(({ label, value, cls }) => (
                <div key={label} className="flex justify-between rounded-2xl bg-white/5 px-5 py-3.5">
                  <span className="text-neutral-300">{label}</span>
                  <span className={`font-bold ${cls}`}>{value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-7">
            <h3 className="mb-3 text-xl font-bold">Built for Developers</h3>
            <p className="leading-7 text-neutral-400">
              REST APIs, SDKs, comprehensive documentation, predictable
              responses, and enterprise-grade infrastructure make WatchHat
              simple to integrate into any application.
            </p>
            <div className="mt-6">
              <Button>View Documentation</Button>
            </div>
          </Card>

        </div>

      </div>

    </section>
  );
}
