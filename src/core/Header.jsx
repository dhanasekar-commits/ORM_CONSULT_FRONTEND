import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import MegaMenu from "../shared/components/MegaMenu.jsx";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-gray-100 bg-white/80 shadow-sm backdrop-blur-xl"
          : "border-b border-transparent bg-white/40 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="/#top" className="flex items-center">
          <img src="/icons/orm_logo.png"
             alt="logo"
             className="w-13 h-13"></img>
          <span className="text-lg font-semibold tracking-tight text-gray-900">
            ORM <span className="text-primary-600">Consult</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          <MegaMenu />
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-sm text-gray-600 transition-colors hover:text-primary-600"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-primary-600"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="gradient-btn rounded-lg px-4 py-2 text-sm font-medium"
          >
            Get Started
          </Link>
        </div>
      </div>
    </motion.header>
  );
}

export default Header;
