import React from "react";
import {
  Clock,
  Share2,
  Phone,
  Mail,
  FileText,
  Shield,
  MapPin,
  QrCode,
  Calculator,
  Link as LinkIcon,
  Star,
  Globe
} from "lucide-react";

export const WIDGET_CATEGORIES = {
  business_hours: {
    label: "Business Hours",
    icon: Clock,
    getStatus: (w) => (w.is_open_now ? "open" : "closed"),
    getSummary: (w) => w.status_text || (w.is_open_now ? "Open" : "Closed"),
    getMetadata: (w) => w.timezone || "Asia/Kolkata",
  },
  social_icons: {
    label: "Social Media",
    icon: Share2,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => {
      const pCount = w.platforms?.length || 0;
      return `${pCount} platform${pCount === 1 ? "" : "s"} connected`;
    },
    getMetadata: (w) => {
      if (!w.platforms || w.platforms.length === 0) return "No platforms added";
      return w.platforms.map((p) => p.platform_id.charAt(0).toUpperCase() + p.platform_id.slice(1)).join(" · ");
    },
  },
  click_to_call: {
    label: "Click to Call",
    icon: Phone,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Call button active",
    getMetadata: (w) => w.phone_number || "Phone not configured",
  },
  contact_form: {
    label: "Contact Form",
    icon: Mail,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Contact submissions enabled",
    getMetadata: (w) => {
      const fCount = w.fields?.filter(f => f.enabled)?.length || 0;
      if (fCount === 0) return "No fields enabled";
      const labels = w.fields.filter(f => f.enabled).map(f => f.label).slice(0, 3).join(" · ");
      return `${fCount} fields · ${labels}${fCount > 3 ? "..." : ""}`;
    },
  },
  form_builder: {
    label: "Form Builder",
    icon: FileText,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Form ready to collect responses",
    getMetadata: (w) => {
      const fCount = w.fields?.length || 0;
      if (fCount === 0) return "No fields added";
      const labels = w.fields.map(f => f.label || f.type).slice(0, 3).join(" · ");
      return `${fCount} fields · ${labels}${fCount > 3 ? "..." : ""}`;
    },
  },
  cookie_consent: {
    label: "Cookie Consent",
    icon: Shield,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "GDPR consent enabled", // Can pull real logic if backend supports different modes
    getMetadata: (w) => "Banner · Preferences · Privacy Policy",
  },
  google_maps: {
    label: "Google Maps",
    icon: MapPin,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Map · Directions enabled",
    getMetadata: (w) => {
      try {
        const data = typeof w.data === 'string' ? JSON.parse(w.data) : (w.data || {});
        return data.address || "Location not configured";
      } catch (e) {
        return "Location not configured";
      }
    },
  },
  qr_code: {
    label: "QR Code",
    icon: QrCode,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Dynamic · Scannable",
    getMetadata: (w) => {
      try {
        const data = typeof w.data === 'string' ? JSON.parse(w.data) : (w.data || {});
        const type = data.type || "URL";
        return `${type} QR Code`;
      } catch (e) {
        return "QR Code configured";
      }
    },
  },
  calculator: {
    label: "Calculator",
    icon: Calculator,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Calculator widget active",
    getMetadata: (w) => "Financial Calculator",
  },
  xml_sitemap: {
    label: "Website Sitemap",
    icon: LinkIcon,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => w.url_count ? `${w.url_count} URLs indexed` : "Sitemap active",
    getMetadata: (w) => w.domain || "Domain configured",
  },
  google_reviews: {
    label: "Google Reviews",
    icon: Star,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Showing latest reviews",
    getMetadata: (w) => {
      try {
        const data = typeof w.data === 'string' ? JSON.parse(w.data) : (w.data || {});
        return data.place_id ? "Place ID connected" : "Not connected";
      } catch (e) {
        return "Google Places configured";
      }
    },
  },
  default: {
    label: "Widget",
    icon: Globe,
    getStatus: (w) => w.status || "draft",
    getSummary: (w) => "Widget configured",
    getMetadata: (w) => "Ready to embed",
  }
};

export function getWidgetConfig(type) {
  return WIDGET_CATEGORIES[type] || WIDGET_CATEGORIES.default;
}
