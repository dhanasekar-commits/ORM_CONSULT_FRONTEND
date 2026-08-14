import { Clock, ChevronDown, Phone, MapPin, Mail, Globe } from "lucide-react";

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const CTA_TYPE_META = {
  rfq:       { defaultLabel: "RFQ",       placeholder: "Link to your enquiry form, e.g. https://example.com/rfq" },
  call:      { defaultLabel: "Call Now",  placeholder: "Phone number, e.g. +919444116316" },
  whatsapp:  { defaultLabel: "WhatsApp",  placeholder: "WhatsApp number, e.g. +919444116316" },
  directions:{ defaultLabel: "Directions",placeholder: "Leave blank to use business address" },
  custom:    { defaultLabel: "New Button",placeholder: "https://..." },
};

export function formatDayLabel(day) {
  if (day.is_closed)    return "Closed";
  if (day.is_24_hours)  return "Open 24 hours";
  const open  = day.open_time  || "09:00";
  const close = day.close_time || "18:00";
  return `${open} - ${close}`;
}

export function getCtaHref(button, widgetAddress) {
  const val = (button.value || "").trim();
  switch (button.button_type) {
    case "call":
      return val ? `tel:${val.replace(/\s+/g, "")}` : "#";
    case "whatsapp": {
      const cleanNum = val.replace(/[^\d]/g, "");
      return cleanNum ? `https://wa.me/${cleanNum}` : "#";
    }
    case "directions": {
      if (val) return val.startsWith("http") ? val : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(val)}`;
      if (widgetAddress) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(widgetAddress)}`;
      return "#";
    }
    case "rfq":
    case "custom":
    default:
      if (!val) return "#";
      return val.startsWith("http://") || val.startsWith("https://") ? val : `https://${val}`;
  }
}

/** Client-side status text computer as fallback to server status */
export function computeClientStatus(widget, hours) {
  if (!hours || hours.length < 7) return { isOpen: false, statusText: "Closed" };
  
  // Use business timezone if provided
  let now = new Date();
  try {
    if (widget && widget.timezone) {
      const tzString = now.toLocaleString("en-US", { timeZone: widget.timezone });
      now = new Date(tzString);
    }
  } catch (e) {
    // fallback to local time
  }

  const currentDayIdx = now.getDay(); // 0 = Sun .. 6 = Sat
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const todayHours = hours.find((h) => h.day_of_week === currentDayIdx);

  if (todayHours && !todayHours.is_closed) {
    if (todayHours.is_24_hours) {
      return { isOpen: true, statusText: "Open 24 hours" };
    }
    if (todayHours.open_time && todayHours.close_time) {
      const [openH, openM] = todayHours.open_time.split(":").map(Number);
      const [closeH, closeM] = todayHours.close_time.split(":").map(Number);
      const openMinutes = openH * 60 + openM;
      const closeMinutes = closeH * 60 + closeM;

      if (currentMinutes >= openMinutes && currentMinutes <= closeMinutes) {
        // Format 12h close time
        const period = closeH >= 12 ? "PM" : "AM";
        const h12 = closeH % 12 || 12;
        const mStr = closeM < 10 ? `0${closeM}` : closeM;
        return { isOpen: true, statusText: `Open · Closes at ${h12}:${mStr} ${period}` };
      } else if (currentMinutes < openMinutes) {
        const period = openH >= 12 ? "PM" : "AM";
        const h12 = openH % 12 || 12;
        const mStr = openM < 10 ? `0${openM}` : openM;
        return { isOpen: false, statusText: `Closed · Opens today at ${h12}:${mStr} ${period}` };
      }
    }
  }

  // Look ahead for next opening day
  for (let offset = 1; offset <= 7; offset++) {
    const nextIdx = (currentDayIdx + offset) % 7;
    const nextDay = hours.find((h) => h.day_of_week === nextIdx);
    if (nextDay && !nextDay.is_closed) {
      const dayLabel = offset === 1 ? "tomorrow" : DAY_NAMES[nextIdx];
      if (nextDay.is_24_hours) {
        return { isOpen: false, statusText: `Closed · Opens ${dayLabel}` };
      }
      if (nextDay.open_time) {
        const [openH, openM] = nextDay.open_time.split(":").map(Number);
        const period = openH >= 12 ? "PM" : "AM";
        const h12 = openH % 12 || 12;
        const mStr = openM < 10 ? `0${openM}` : openM;
        return { isOpen: false, statusText: `Closed · Opens ${dayLabel} at ${h12}:${mStr} ${period}` };
      }
    }
  }

  return { isOpen: false, statusText: "Closed" };
}

export default function BusinessHoursPreview({ widget, hours, buttons, style, photoSrc, previewHoursOpen, onToggleHours }) {
  const accentColor = style.accentColor || "#10b981";
  const isDark = style.colorScheme === "dark";
  const radius = style.borderRadius != null ? style.borderRadius : 12;

  const previewBg   = isDark ? "#111827" : "#ffffff";
  const textPrimary = isDark ? "#f9fafb" : "#111827";
  const textMuted   = isDark ? "#9ca3af" : "#6b7280";
  const dividerCol  = isDark ? "#374151" : "#f3f4f6";

  // Real-time calculated status
  const calculated = computeClientStatus(widget, hours);
  const isOpen = widget.is_open_now !== undefined ? widget.is_open_now : calculated.isOpen;
  const statusText = widget.status_text || calculated.statusText;

  // Determine current day using business timezone
  let currentBusinessDayIdx = new Date().getDay();
  try {
    if (widget && widget.timezone) {
      const tzString = new Date().toLocaleString("en-US", { timeZone: widget.timezone });
      currentBusinessDayIdx = new Date(tzString).getDay();
    }
  } catch (e) {
    // ignore
  }

  return (
    <div
      className="mx-auto w-full max-w-xl shadow-2xl transition-all"
      style={{
        backgroundColor: previewBg,
        borderRadius: radius,
        overflow: "hidden",
      }}
    >
      {/* Location photo */}
      {style.showPhoto !== false && photoSrc && (
        <img
          src={photoSrc}
          alt="Location"
          className="h-44 w-full object-cover"
        />
      )}

      <div className="p-6 space-y-4">
        {/* Business name */}
        <h1
          className="text-xl font-bold leading-tight"
          style={{ color: textPrimary }}
        >
          {widget.business_name || "Your Business Name"}
        </h1>

        {/* Description */}
        {style.showDescription !== false && widget.description && (
          <p className="text-sm leading-relaxed" style={{ color: textMuted }}>
            {widget.description}
          </p>
        )}

        {/* Divider */}
        <div style={{ borderTop: `1px solid ${dividerCol}` }} />

        {/* Open/Closed status row */}
        <button
          onClick={onToggleHours}
          className="flex w-full items-center gap-2 text-sm text-left font-medium"
        >
          <Clock
            size={16}
            className={isOpen ? "text-emerald-500" : "text-red-400"}
          />
          <span
            className="font-bold"
            style={{ color: isOpen ? "#10b981" : "#ef4444" }}
          >
            {isOpen ? "Open" : "Closed"}
          </span>
          {statusText && (
            <span className="text-xs" style={{ color: textMuted }}>
              - {statusText.replace(/^Open \xB7 |^Closed \xB7 |^Open - |^Closed - /, "")}
            </span>
          )}
          <ChevronDown
            size={15}
            style={{
              color: textMuted,
              marginLeft: "auto",
              transform: previewHoursOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          />
        </button>

        {/* Weekly schedule */}
        {previewHoursOpen && (
          <div
            className="rounded-lg overflow-hidden"
            style={{ border: `1px solid ${dividerCol}` }}
          >
            {hours.map((day, idx) => {
              const isToday = currentBusinessDayIdx === idx;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between px-4 py-2.5 text-xs"
                  style={{
                    borderTop: idx === 0 ? "none" : `1px solid ${dividerCol}`,
                    backgroundColor: isToday
                      ? isDark ? "#1a2e22" : "#f0fdf4"
                      : "transparent",
                  }}
                >
                  <span
                    className="font-medium"
                    style={{
                      color: isToday
                        ? accentColor
                        : isDark ? "#d1d5db" : "#374151",
                    }}
                  >
                    {DAY_NAMES[idx]} {isToday && "(Today)"}
                  </span>
                  <span
                    className="font-mono"
                    style={{
                      color: day.is_closed
                        ? isDark ? "#6b7280" : "#9ca3af"
                        : isDark ? "#d1d5db" : "#374151",
                    }}
                  >
                    {formatDayLabel(day)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Contacts */}
        {style.showContacts !== false && (widget.phone || widget.address || widget.email || widget.website) && (
          <div className="space-y-2 pt-1 border-t border-gray-100" style={{ borderColor: dividerCol }}>
            {widget.phone && (
              <a
                href={`tel:${widget.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-2.5 text-xs hover:underline"
                style={{ color: textMuted }}
              >
                <Phone size={14} className="text-emerald-500 shrink-0" />
                <span>{widget.phone}</span>
              </a>
            )}
            {widget.address && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(widget.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-xs hover:underline"
                style={{ color: textMuted }}
              >
                <MapPin size={14} className="text-emerald-500 shrink-0" />
                <span>{widget.address}</span>
              </a>
            )}
            {widget.email && (
              <a
                href={`mailto:${widget.email}`}
                className="flex items-center gap-2.5 text-xs hover:underline"
                style={{ color: textMuted }}
              >
                <Mail size={14} className="text-emerald-500 shrink-0" />
                <span>{widget.email}</span>
              </a>
            )}
            {widget.website && (
              <a
                href={widget.website.startsWith("http") ? widget.website : `https://${widget.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-xs hover:underline"
                style={{ color: textMuted }}
              >
                <Globe size={14} className="text-emerald-500 shrink-0" />
                <span>{widget.website}</span>
              </a>
            )}
          </div>
        )}

        {/* CTA Buttons */}
        {style.showCtaButtons !== false && buttons.filter((b) => b.enabled).length > 0 && (
          <div 
            className="flex flex-wrap gap-2 pt-4"
            style={{ borderTop: `1px solid ${dividerCol}` }}
          >
            {buttons
              .filter((b) => b.enabled)
              .map((b, idx) => {
                const href = getCtaHref(b, widget.address);
                return (
                  <a
                    key={idx}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (href === "#") e.preventDefault();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-90 transition-all cursor-pointer select-none"
                    style={{ backgroundColor: accentColor }}
                  >
                    {b.button_type === "call" && <Phone size={13} />}
                    {b.button_type === "whatsapp" && <Globe size={13} />}
                    {b.button_type === "directions" && <MapPin size={13} />}
                    {b.button_type === "rfq" && <Mail size={13} />}
                    {b.label || CTA_TYPE_META[b.button_type]?.defaultLabel || "Button"}
                  </a>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
