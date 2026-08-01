import { useEffect, useState } from "react";
import { Globe, Link2, ShieldCheck, FileCode2, Check } from "lucide-react";

// Staged, decorative visualization shown while POST /api/sitemap/generate is
// in flight. The backend endpoint is a single blocking call -- it doesn't
// stream real per-page progress -- so this is intentionally an honest,
// timed "here's roughly what's happening" sequence rather than a fake
// precise progress bar. Steps advance on a timer and simply hold at the
// last one if the real request takes longer than the animation.
const STEPS = [
  { key: "connect", label: "Connecting to your website", icon: Globe },
  { key: "crawl", label: "Discovering pages", icon: Link2 },
  { key: "check", label: "Checking links & images", icon: ShieldCheck },
  { key: "build", label: "Building your XML sitemap", icon: FileCode2 },
];

const STEP_DURATION_MS = 2200;

function CrawlVisualization() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (activeStep >= STEPS.length - 1) return;
    const timer = setTimeout(() => setActiveStep((s) => s + 1), STEP_DURATION_MS);
    return () => clearTimeout(timer);
  }, [activeStep]);

  return (
    <div className="mt-10 rounded-2xl border border-cyan-100 bg-white p-8 shadow-sm">
      {/* Hub-and-spoke crawl animation */}
      <div className="relative mx-auto mb-10 h-40 w-40">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="absolute h-40 w-40 animate-ping rounded-full bg-cyan-100 opacity-40" />
          <span className="absolute h-28 w-28 animate-ping rounded-full bg-cyan-200 opacity-40 [animation-delay:0.4s]" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-cyan-700 text-white shadow-lg">
            <Globe size={26} />
          </span>
        </div>

        {/* Orbiting "page" nodes discovered around the site */}
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="absolute h-3 w-3 rounded-full bg-cyan-500"
            style={{
              top: "50%",
              left: "50%",
              transform: `rotate(${i * 72}deg) translate(70px) rotate(-${i * 72}deg)`,
              animation: `orm-node-fade 2.6s ease-in-out ${i * 0.35}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Step tracker */}
      <div className="mx-auto flex max-w-xl flex-col gap-3">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx < activeStep;
          const isActive = idx === activeStep;
          return (
            <div
              key={step.key}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive ? "bg-cyan-50 text-cyan-800" : isDone ? "text-gray-500" : "text-gray-300"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  isDone
                    ? "border-cyan-600 bg-cyan-600 text-white"
                    : isActive
                    ? "border-cyan-600 text-cyan-600"
                    : "border-gray-200 text-gray-300"
                }`}
              >
                {isDone ? <Check size={14} /> : <Icon size={13} />}
              </span>
              <span className="font-medium">{step.label}</span>
              {isActive && (
                <span className="ml-auto flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-600 [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-600 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-600 [animation-delay:300ms]" />
                </span>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes orm-node-fade {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default CrawlVisualization;
