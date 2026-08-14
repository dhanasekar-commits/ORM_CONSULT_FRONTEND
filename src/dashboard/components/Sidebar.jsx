import { NavLink } from "react-router-dom";
import { Star, MapPin, QrCode, Link2, Settings, ClipboardList, Clock, Phone, FileEdit, Shield, Calculator } from "lucide-react";

// Google Maps / QR Code are additional entries under the same Widgets
// section rather than their own top-level items -- they all reuse the same
// Widget model/table as Google Reviews (see WidgetsPage.jsx). Business Hours,
// Click to Call, and Contact Form are standalone modules (own tables, own
// routers) like Social Media Icons, but still live under the same
// "Widgets" nav section.
const NAV_SECTIONS = [
  {
    title: "Widgets",
    items: [
      { label: "Google Reviews", to: "/dashboard/widgets/google-reviews", icon: Star },
      { label: "Google Maps", to: "/dashboard/widgets/google-maps", icon: MapPin },
      { label: "QR Code", to: "/dashboard/widgets/qr-code", icon: QrCode },
      { label: "Social Media Icons", to: "/dashboard/widgets/social-icons", icon: Link2 },
      { label: "Business Hours", to: "/dashboard/widgets/business-hours", icon: Clock },
      { label: "Click to Call", to: "/dashboard/widgets/click-to-call", icon: Phone },
      { label: "Contact Form", to: "/dashboard/widgets/contact-form", icon: FileEdit },
      { label: "Form Builder", to: "/dashboard/widgets/form-builder", icon: FileEdit },
      { label: "Cookie Consent", to: "/dashboard/widgets/cookie-consent", icon: Shield },
      { label: "Calculator", to: "/dashboard/widgets/calculator", icon: Calculator },
    ],
  },
  {
    title: "SEO Tools",
    items: [{ label: "XML Sitemap", to: "/dashboard/seo/sitemap", icon: Link2 }],
  },
  {
    title: null,
    items: [{ label: "Account", to: "/dashboard/account", icon: Settings }],
  },
];

function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-gray-100 bg-white/80 backdrop-blur-sm md:block">
      <nav className="flex flex-col gap-5 p-4">
        {NAV_SECTIONS.map((section, idx) => (
          <div key={section.title || `section-${idx}`}>
            {section.title && (
              <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                {section.title}
              </p>
            )}
            <div className="flex flex-col gap-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/dashboard"}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-primary-50 to-primary-100/60 text-primary-700 shadow-sm"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`
                  }
                >
                  <item.icon size={16} className="shrink-0" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;