// Config-driven QR content types. Adding a new type later means adding one
// entry here -- QrContentPanel.jsx renders its fields generically off this
// list, nothing else needs to change.

export const QR_TYPES = [
  { key: "url", label: "URL", fields: [{ name: "url", label: "URL", placeholder: "https://example.com" }] },
  { key: "text", label: "Text", fields: [{ name: "text", label: "Text", type: "textarea" }] },
  {
    key: "email",
    label: "Email",
    fields: [
      { name: "to", label: "Email address", placeholder: "name@example.com" },
      { name: "subject", label: "Subject", optional: true },
      { name: "body", label: "Message", type: "textarea", optional: true },
    ],
  },
  { key: "phone", label: "Phone", fields: [{ name: "phone", label: "Phone number", placeholder: "+1 555 010 2030" }] },
  {
    key: "sms",
    label: "SMS",
    fields: [
      { name: "phone", label: "Phone number", placeholder: "+1 555 010 2030" },
      { name: "message", label: "Message", type: "textarea", optional: true },
    ],
  },
  {
    key: "wifi",
    label: "WiFi",
    fields: [
      { name: "ssid", label: "Network name (SSID)" },
      { name: "password", label: "Password", optional: true },
      { name: "encryption", label: "Encryption", type: "select", options: ["WPA", "WEP", "nopass"], default: "WPA" },
      { name: "hidden", label: "Hidden network", type: "checkbox", optional: true },
    ],
  },
  {
    key: "vcard",
    label: "vCard",
    fields: [
      { name: "name", label: "Full name" },
      { name: "org", label: "Organization", optional: true },
      { name: "phone", label: "Phone", optional: true },
      { name: "email", label: "Email", optional: true },
      { name: "website", label: "Website", optional: true },
    ],
  },
  {
    key: "location",
    label: "Location",
    fields: [
      { name: "latitude", label: "Latitude", type: "number" },
      { name: "longitude", label: "Longitude", type: "number" },
    ],
  },
  { key: "whatsapp", label: "WhatsApp", fields: [
      { name: "phone", label: "Phone number (with country code)", placeholder: "15550102030" },
      { name: "message", label: "Pre-filled message", type: "textarea", optional: true },
    ] },
  { key: "telegram", label: "Telegram", fields: [{ name: "username", label: "Username", placeholder: "yourname" }] },
  { key: "facebook", label: "Facebook", fields: [{ name: "url", label: "Page URL", placeholder: "https://facebook.com/yourpage" }] },
  { key: "instagram", label: "Instagram", fields: [{ name: "username", label: "Username", placeholder: "yourname" }] },
  { key: "twitter", label: "Twitter / X", fields: [{ name: "username", label: "Username", placeholder: "yourname" }] },
  { key: "youtube", label: "YouTube", fields: [{ name: "url", label: "Video or channel URL" }] },
  { key: "pdf", label: "PDF", fields: [{ name: "url", label: "PDF URL" }] },
  { key: "image", label: "Image", fields: [{ name: "url", label: "Image URL" }] },
  { key: "video", label: "Video", fields: [{ name: "url", label: "Video URL" }] },
  { key: "crypto", label: "Crypto Wallet", fields: [
      { name: "coin", label: "Coin", type: "select", options: ["bitcoin", "ethereum", "litecoin"], default: "bitcoin" },
      { name: "address", label: "Wallet address" },
      { name: "amount", label: "Amount", type: "number", optional: true },
    ] },
];

export function getQrType(key) {
  return QR_TYPES.find((t) => t.key === key) || QR_TYPES[0];
}

/** Turns { type, fields } (as stored in widget.layout_json.content) into
 * the actual string encoded into the QR code. */
export function buildQrData(content) {
  const { type, fields = {} } = content || {};
  const f = (k, fallback = "") => fields[k] ?? fallback;

  switch (type) {
    case "url":
      return f("url");
    case "text":
      return f("text");
    case "email": {
      const params = new URLSearchParams();
      if (f("subject")) params.set("subject", f("subject"));
      if (f("body")) params.set("body", f("body"));
      const qs = params.toString();
      return `mailto:${f("to")}${qs ? "?" + qs : ""}`;
    }
    case "phone":
      return `tel:${f("phone")}`;
    case "sms":
      return `sms:${f("phone")}${f("message") ? "?body=" + encodeURIComponent(f("message")) : ""}`;
    case "wifi":
      return `WIFI:T:${f("encryption", "WPA")};S:${f("ssid")};P:${f("password")};${f("hidden") ? "H:true;" : ""};`;
    case "vcard":
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${f("name")}`,
        f("org") && `ORG:${f("org")}`,
        f("phone") && `TEL:${f("phone")}`,
        f("email") && `EMAIL:${f("email")}`,
        f("website") && `URL:${f("website")}`,
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
    case "location":
      return `geo:${f("latitude", "0")},${f("longitude", "0")}`;
    case "whatsapp":
      return `https://wa.me/${f("phone")}${f("message") ? "?text=" + encodeURIComponent(f("message")) : ""}`;
    case "telegram":
      return `https://t.me/${f("username")}`;
    case "facebook":
      return f("url");
    case "instagram":
      return `https://instagram.com/${f("username")}`;
    case "twitter":
      return `https://x.com/${f("username")}`;
    case "youtube":
    case "pdf":
    case "image":
    case "video":
      return f("url");
    case "crypto":
      return `${f("coin", "bitcoin")}:${f("address")}${f("amount") ? "?amount=" + f("amount") : ""}`;
    default:
      return "";
  }
}