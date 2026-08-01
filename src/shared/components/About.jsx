import { motion } from "framer-motion";
import { Target, Eye, Rocket, Users, Globe2, ShieldCheck } from "lucide-react";

const STATS = [
  { label: "Widgets created", value: 12400 },
  { label: "Websites embedded on", value: 6800 },
  { label: "Countries served", value: 42 },
  { label: "Avg. setup time (min)", value: 5 },
];

const TIMELINE = [
  { year: "2022", title: "The idea", text: "Started as an internal tool to embed review widgets for consulting clients." },
  { year: "2023", title: "Public launch", text: "Opened ORM Consult to the public with reviews, sitemap, and social scheduling." },
  { year: "2025", title: "Maps & AI", text: "Added Google Maps widgets and began building AI-assisted SEO tooling." },
  { year: "Now", title: "Growing fast", text: "Trusted by teams across 40+ countries to manage their online presence." },
];

const COMPARISON = [
  { feature: "No-code widget builder", us: true, others: true },
  { feature: "Google Maps + Reviews in one place", us: true, others: false },
  { feature: "Built-in XML sitemap generator", us: true, others: false },
  { feature: "Social post scheduling", us: true, others: false },
  { feature: "Transparent, predictable pricing", us: true, others: false },
];

function StatCounter({ value, label }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center"
    >
      <p className="text-3xl font-bold text-gray-900 md:text-4xl">
        {value.toLocaleString()}
        <span className="gradient-text">+</span>
      </p>
      <p className="mt-1 text-xs text-gray-500">{label}</p>
    </motion.div>
  );
}

/**
 * About.jsx (Child of HomePage)
 * --------------------------------
 * Same props as before (heading, description) drive the top of the
 * section; everything below (mission/vision, stats, timeline, comparison)
 * is new, self-contained presentational content.
 */
function About({ heading, description }) {
  return (
    <section id="about" className="relative py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-600">Our story</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">{heading}</h2>
          <p className="mt-4 text-gray-600">{description}</p>
        </motion.div>

        {/* Mission / Vision */}
        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {[
            { icon: Target, title: "Our Mission", text: "Give every business — not just enterprises — the tools to look credible online in minutes, not months." },
            { icon: Eye, title: "Our Vision", text: "A web where any team can build, brand, and embed professional widgets without touching a line of code." },
          ].map(({ icon: Icon, title, text }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-2xl p-8"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{title}</h3>
              <p className="mt-2 text-sm text-gray-600">{text}</p>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-2 gap-8 rounded-2xl border border-gray-100 bg-gray-50/60 p-10 md:grid-cols-4">
          {STATS.map((s) => (
            <StatCounter key={s.label} {...s} />
          ))}
        </div>

        {/* Timeline */}
        <div className="mt-24">
          <h3 className="text-center text-2xl font-semibold text-gray-900">Our journey</h3>
          <div className="relative mt-12 grid gap-8 md:grid-cols-4">
            <div className="absolute left-0 right-0 top-5 hidden h-px bg-gray-200 md:block" />
            {TIMELINE.map((t, i) => (
              <motion.div
                key={t.year}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative"
              >
                <div className="relative z-10 mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white md:mx-0">
                  {i + 1}
                </div>
                <p className="mt-3 text-sm font-bold text-primary-600">{t.year}</p>
                <p className="mt-1 font-semibold text-gray-900">{t.title}</p>
                <p className="mt-1 text-sm text-gray-500">{t.text}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Feature comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24 overflow-hidden rounded-2xl border border-gray-100 shadow-sm"
        >
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 font-semibold text-gray-500">Feature</th>
                <th className="px-6 py-4 text-center font-semibold text-primary-700">ORM Consult</th>
                <th className="px-6 py-4 text-center font-semibold text-gray-400">Typical tools</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row.feature} className="border-t border-gray-100">
                  <td className="px-6 py-4 text-gray-700">{row.feature}</td>
                  <td className="px-6 py-4 text-center">
                    <ShieldCheck size={18} className="mx-auto text-primary-600" />
                  </td>
                  <td className="px-6 py-4 text-center text-gray-300">{row.others ? "✓" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Illustration strip */}
        <div className="mt-20 grid grid-cols-3 gap-6 md:grid-cols-3">
          {[
            { icon: Users, label: "Built for teams" },
            { icon: Globe2, label: "Works on any site" },
            { icon: Rocket, label: "Ships fast" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-3 rounded-2xl bg-gradient-to-b from-primary-50 to-transparent p-8 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-primary-600 shadow-sm">
                <Icon size={24} />
              </span>
              <p className="text-sm font-medium text-gray-700">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default About;
