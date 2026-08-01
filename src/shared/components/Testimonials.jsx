import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";

/**
 * Testimonials.jsx (Child of HomePage)
 * Same props as before: heading + items[{quote, author}].
 */
function Testimonials({ heading, items = [] }) {
  return (
    <section id="testimonials" className="relative py-24 px-6 bg-gray-50/60">
      <div className="mx-auto max-w-5xl">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-3xl font-bold tracking-tight text-gray-900 md:text-4xl"
        >
          {heading}
        </motion.h2>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          {items.map((item, i) => (
            <motion.blockquote
              key={item.author}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="glass-card relative rounded-2xl p-8"
            >
              <Quote className="text-primary-200" size={32} />
              <div className="mt-2 flex gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} size={14} fill="currentColor" />
                ))}
              </div>
              <p className="mt-4 text-gray-700">"{item.quote}"</p>
              <footer className="mt-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                  {item.author.charAt(0)}
                </span>
                <span className="text-sm font-medium text-gray-500">{item.author}</span>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
