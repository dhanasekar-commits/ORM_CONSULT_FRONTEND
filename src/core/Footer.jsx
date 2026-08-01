import { motion } from "framer-motion";
import { Mail } from "lucide-react";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Google Reviews Widget", href: "#services" },
      { label: "Google Maps Widget", href: "#services" },
      { label: "XML Sitemap Generator", href: "#services" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "FAQ", href: "#faq" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
    ],
  },
];

const SOCIALS = [
  { icon: "/icons/twitter.svg", href: "#" },
  { icon: "/icons/linkedin.svg", href: "#" },
  { icon: "/icons/facebook.svg", href: "#" },
  { icon: "/icons/instagram.svg", href: "#" },
  { icon: "/icons/youtube.svg", href: "#" },
];

function Footer() {
  return (
    <footer className="relative border-t border-gray-100 bg-gray-50">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center">
             <img src="/icons/orm_logo.png"
             alt="logo"
             className="w-13 h-13"></img>
              <span className="text-lg font-semibold text-gray-900">
                ORM <span className="text-primary-600">Consult</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-gray-500">
              Build and embed premium widgets — reviews, maps, sitemaps, and social scheduling — on any website in minutes.
            </p>
            <a
              href="mailto:info@niftysoft.com"
              className="mt-4 flex items-center gap-2 text-sm font-medium text-primary-700 hover:underline"
            >
              <Mail size={14} /> info@niftysoft.com
            </a>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-sm text-gray-600 transition-colors hover:text-primary-600">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-8 md:flex-row">
          <p className="text-xs text-gray-500">© {new Date().getFullYear()} Copyright 2023 Lead SEO Marketing Private Limited</p>
          <div className="flex gap-3">
            {SOCIALS.map(({ icon, href }, i) => (
              <motion.a
                key={i}
                href={href}
                whileHover={{ y: -3 }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white transition-colors hover:border-primary-300"
              >
                <img src={icon} alt="" className="h-4 w-4 opacity-70" />
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
