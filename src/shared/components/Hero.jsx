import { motion } from "framer-motion";
import { ArrowRight, Star, Sparkles, MapPin, MessageSquareQuote, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const STATS = [
  { label: "Widgets embedded", value: "12,400+" },
  { label: "Avg. setup time", value: "< 5 min" },
  { label: "Uptime", value: "99.9%" },
];

/**
 * Hero.jsx (Child of HomePage)
 * ------------------------------
 * Same props as before (title, subtitle, ctaLabel) so HomePage.jsx needs no
 * changes -- everything else here is new: animated gradient background,
 * floating widget-preview cards, a dashboard mockup, and live stats.
 */
function Hero({ title, subtitle, ctaLabel }) {
  return (
    <section id="hero" className="relative overflow-hidden bg-white pt-20 pb-28">
      {/* Animated gradient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary-200/50 blur-3xl animate-blob" />
        <div className="absolute top-40 -right-24 h-96 w-96 rounded-full bg-emerald-200/50 blur-3xl animate-blob" style={{ animationDelay: "4s" }} />
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3.5 py-1.5 text-xs font-medium text-primary-700"
            >
              <Sparkles size={14} /> New: Google Maps widgets are live
            </motion.span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-gray-900 md:text-6xl">
              {title.split(" ").map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.04 }}
                  className={`inline-block mr-3 ${i % 4 === 0 ? "gradient-text" : ""}`}
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 max-w-lg text-lg text-gray-600"
            >
              {subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/register"
                className="gradient-btn group flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
              >
                {ctaLabel}
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#services"
                className="rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-semibold text-gray-700 transition-colors hover:border-primary-300 hover:text-primary-700"
              >
                See what you can build
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-12 flex flex-wrap gap-8 border-t border-gray-100 pt-8"
            >
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: dashboard mockup + floating widget previews */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="glass-card relative rounded-2xl p-4">
              <div className="flex items-center gap-1.5 pb-3">
                <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
              </div>
              <div className="space-y-3 rounded-xl bg-gray-50 p-4">
                <div className="h-3 w-1/3 rounded-full bg-primary-200" />
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 rounded-lg bg-white shadow-sm" />
                  ))}
                </div>
                <div className="h-24 rounded-lg bg-gradient-to-br from-primary-100 to-emerald-50" />
              </div>
            </div>

            {/* Floating card: Google Review */}
            <motion.div
              className="glass-card animate-float absolute -left-10 top-6 w-52 rounded-xl p-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
            >
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={12} fill="currentColor" />
                ))}
              </div>
              <p className="mt-1.5 text-xs text-gray-600">"Set up in minutes — looks fantastic."</p>
              <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-gray-400">
                <MessageSquareQuote size={10} /> Google Review
              </p>
            </motion.div>

            {/* Floating card: Maps */}
            <motion.div
              className="glass-card animate-float-delayed absolute -right-6 top-1/3 w-44 rounded-xl p-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.1 }}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
                  <MapPin size={14} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-800">Store Locator</p>
                  <p className="text-[10px] text-gray-400">Live map widget</p>
                </div>
              </div>
            </motion.div>

            {/* Floating card: stats */}
            <motion.div
              className="glass-card animate-float-slow absolute -bottom-8 left-8 w-48 rounded-xl p-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.3 }}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <TrendingUp size={14} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-800">+38% engagement</p>
                  <p className="text-[10px] text-gray-400">After embedding widgets</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
