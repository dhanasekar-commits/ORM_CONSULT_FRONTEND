import { motion } from "framer-motion";
import { Star, MapPin, FileCode2, Share2, Sparkles } from "lucide-react";

const ICONS = [Star, MapPin, FileCode2, Share2];
const GRADIENTS = [
  "from-primary-500 to-emerald-400",
  "from-blue-500 to-primary-500",
  "from-amber-400 to-orange-500",
  "from-fuchsia-500 to-primary-500",
];

/**
 * Services.jsx (Child of HomePage) -- rendered as the "Features / What You
 * Can Build" section. Same props as before: heading + items[{title,description}].
 */
function Services({ heading, items = [] }) {
  return (
    <section id="services" className="relative py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-600">
            <Sparkles size={14} /> Features
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">{heading}</h2>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            const gradient = GRADIENTS[i % GRADIENTS.length];
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -8, rotateX: 4, rotateY: -4 }}
                style={{ perspective: 800 }}
                className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl"
              >
                <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-xl transition-opacity group-hover:opacity-25`} />
                <span className={`relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md`}>
                  <Icon size={20} />
                </span>
                <h3 className="relative mt-4 font-semibold text-gray-900">{item.title}</h3>
                <p className="relative mt-2 text-sm text-gray-500">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Services;
