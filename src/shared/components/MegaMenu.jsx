import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

// New component -- the requirements asked for an Elfsight-style mega menu
// under "Widgets" on the landing page nav. Items that map to real, working
// modules link to their dashboard route (via /login, since these are gated
// behind auth); items with no corresponding code yet (Keyword Generator,
// Contact Form, AI tools, etc.) are marked "Coming soon" rather than linking
// to a working feature that doesn't exist.
const SECTIONS = [
  {
    title: "Reviews",
    items: [
      { label: "Google Reviews Widget", to: "/login", ready: true },
      { label: "Google Maps Widget", to: "/login", ready: true },
    ],
  },
  {
    title: "SEO Tools",
    items: [
      { label: "XML Sitemap Generator", to: "/login", ready: true },
      { label: "Keyword Generator", ready: false },
      { label: "Keyword Difficulty Checker", ready: false },
      { label: "SERP Checker", ready: false },
    ],
  },
  {
    title: "Business",
    items: [
      { label: "Contact Form", ready: false },
      { label: "Business Hours", ready: false },
    ],
  },
  {
    title: "AI (Future)",
    items: [
      { label: "AI Content Generator", ready: false },
      { label: "AI SEO Assistant", ready: false },
    ],
  },
];

function MegaMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="flex items-center gap-1 text-sm text-gray-600 transition-colors hover:text-primary-600"
        aria-expanded={open}
      >
        Widgets
        <motion.svg
          animate={{ rotate: open ? 180 : 0 }}
          className="h-3.5 w-3.5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </motion.svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-1/2 top-full z-50 w-[600px] -translate-x-1/2 pt-3"
          >
            <div className="grid grid-cols-4 gap-6 rounded-2xl border border-gray-100 bg-white/95 p-6 shadow-2xl backdrop-blur-xl">
              {SECTIONS.map((section) => (
                <div key={section.title}>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    {section.title}
                  </p>
                  <ul className="space-y-2.5">
                    {section.items.map((item) =>
                      item.ready ? (
                        <li key={item.label}>
                          <Link
                            to={item.to}
                            className="text-sm text-gray-700 transition-colors hover:text-primary-600"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ) : (
                        <li key={item.label} className="text-sm text-gray-400">
                          {item.label}
                          <span className="ml-1.5 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
                            Soon
                          </span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MegaMenu;
