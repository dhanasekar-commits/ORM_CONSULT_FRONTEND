import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Clock, Send } from "lucide-react";

const SOCIALS = [
  { icon: "/icons/twitter.svg", href: "#" },
  { icon: "/icons/linkedin.svg", href: "#" },
  { icon: "/icons/facebook.svg", href: "#" },
  { icon: "/icons/instagram.svg", href: "#" },
];

const HOURS = [
  ["Monday – Friday", "9:00 AM – 6:00 PM"],
  ["Saturday", "10:00 AM – 2:00 PM"],
  ["Sunday", "Closed"],
];

// Used for both the embedded map (needs the "output=embed" query-based URL,
// since a maps.app.goo.gl short link cannot be loaded inside an <iframe>)
// and the "Get Directions" link, so both always point at the same place.
const MAP_QUERY = "Lead+SEO+Marketing+Private+Limited+Guindy+Chennai";
const MAP_EMBED_SRC = `https://www.google.com/maps?q=${MAP_QUERY}&output=embed`;
const MAP_DIRECTIONS_LINK = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;

/**
 * Contact.jsx (Child of HomePage)
 * Same props as before (heading, description) for the left-column intro.
 * Everything else -- split layout, map, hours, socials -- is new.
 */
function Contact({ heading, description }) {
  const [form, setForm] = useState({ email: "", message: "" });
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    // No backend contact endpoint exists yet -- this stays a client-side
    // confirmation state rather than calling an API that doesn't exist.
    setSent(true);
  }

  return (
    <section id="contact" className="relative py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-600">Contact</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">{heading}</h2>
          <p className="mt-4 text-gray-600">{description}</p>
        </motion.div>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {/* Left: business info + map + hours + social */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="glass-card rounded-2xl p-6">
              <ul className="space-y-4 text-sm text-gray-600">
                <li className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-100 text-primary-700"><Mail size={16} /></span>
                  info@leadseo.com
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-100 text-primary-700"><Phone size={16} /></span>
                  +91 94449 16316
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700"><MapPin size={16} /></span>
                  Unit No.23 Block I, SIDCO Electronic Complex, Guindy Industrial Estate, Chennai 600032. Tamilnadu, India.
                </li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-[0_20px_60px_rgba(34,197,94,0.10)]">
              <iframe
                title="ORM Consult location"
                src={MAP_EMBED_SRC}
                width="100%"
                height="220"
                style={{ border: 0, display: "block" }}
                loading="lazy"
              />
              <div className="flex justify-end border-t border-gray-100 bg-white px-4 py-2.5">
                <a
                  href={MAP_DIRECTIONS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm font-medium text-primary-700 transition-colors hover:text-primary-800"
                >
                  Get Directions →
                </a>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                <Clock size={16} className="text-primary-600" /> Business hours
              </p>
              <ul className="space-y-2 text-sm text-gray-600">
                {HOURS.map(([day, time]) => (
                  <li key={day} className="flex justify-between">
                    <span>{day}</span>
                    <span className="font-medium text-gray-800">{time}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-3">
              {SOCIALS.map(({ icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 transition-colors hover:border-primary-300"
                >
                  <img src={icon} alt="" className="h-4 w-4 opacity-70" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right: contact form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl p-8"
          >
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                  <Send size={20} />
                </span>
                <p className="mt-4 font-semibold text-gray-900">Message sent</p>
                <p className="mt-1 text-sm text-gray-500">We'll get back to you within one business day.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="How can we help?"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400"
                  />
                </div>
                <button type="submit" className="gradient-btn flex items-center justify-center gap-2 self-start rounded-xl px-6 py-3 text-sm font-semibold">
                  Send message <Send size={14} />
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Contact;