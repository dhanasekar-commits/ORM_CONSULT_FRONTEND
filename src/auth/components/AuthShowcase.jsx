import { motion } from "framer-motion";
import { Star, MapPin, Share2, ShieldCheck } from "lucide-react";

/**
 * AuthShowcase.jsx -- NEW component. The illustrated left panel shared by
 * the redesigned LoginPage/RegisterPage split-screen layout.
 */
function AuthShowcase() {
  return (
    <div className="relative hidden h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-emerald-600 p-12 text-white lg:flex">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-blob" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-blob" style={{ animationDelay: "5s" }} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] [background-size:24px_24px]" />
      </div>

      <a href="/" className="relative flex items-center">
        <img src="/icons/orm_logo.png"
             alt="logo"
             className="w-13 h-13"></img>
        <span className="text-lg font-semibold">ORM Consult</span>
      </a>

      <div className="relative">
        <h2 className="max-w-sm text-3xl font-bold leading-tight">
          Build widgets your customers actually trust.
        </h2>
        <p className="mt-4 max-w-sm text-sm text-white/80">
          Reviews, maps, sitemaps, and social scheduling — all embeddable in one line of code.
        </p>

        <div className="mt-10 space-y-4">
          {[
            { icon: Star, text: "Google Reviews widgets, live in minutes" },
            { icon: MapPin, text: "Interactive maps, no API key required" },
            { icon: Share2, text: "Schedule social posts across platforms" },
            { icon: ShieldCheck, text: "SOC2-ready infrastructure" },
          ].map(({ icon: Icon, text }, i) => (
            <motion.div
              key={text}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 * i }}
              className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm"
            >
              <Icon size={16} />
              <span className="text-sm">{text}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <p className="relative text-xs text-white/60">Trusted by 6,800+ websites worldwide</p>
    </div>
  );
}

export default AuthShowcase;
