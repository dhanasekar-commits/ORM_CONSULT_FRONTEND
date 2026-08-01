import { useRef } from "react";

export const DEFAULT_QR_STYLE = {
  fgColor: "#111827",
  bgColor: "#ffffff",
  transparentBg: false,
  gradient: false,
  gradientFrom: "#16a34a",
  gradientTo: "#22c55e",
  dotsType: "rounded", // square | dots | rounded | classy | classy-rounded | extra-rounded
  cornerSquareType: "extra-rounded", // square | dot | extra-rounded
  cornerDotType: "dot", // square | dot
  errorCorrection: "M", // L | M | Q | H
  size: 300,
  margin: 12,
  rotation: 0,
  shadow: false,
  logo: null, // data URL
  logoSize: 0.4,
  logoMargin: 6,
  frame: "none", // none | bottom | top
  frameText: "SCAN ME",
};

const DOT_TYPES = ["square", "dots", "rounded", "classy", "classy-rounded", "extra-rounded"];
const CORNER_SQUARE_TYPES = ["square", "dot", "extra-rounded"];
const CORNER_DOT_TYPES = ["square", "dot"];
const ERROR_LEVELS = ["L", "M", "Q", "H"];

function QrStylePanel({ style, onChange }) {
  const values = { ...DEFAULT_QR_STYLE, ...(style || {}) };
  const fileRef = useRef(null);

  function set(key, value) {
    onChange({ ...values, [key]: value });
  }

  function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set("logo", reader.result);
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Colors</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Foreground</label>
            <input type="color" value={values.fgColor} onChange={(e) => set("fgColor", e.target.value)} className="h-9 w-full rounded border border-gray-300" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Background</label>
            <input
              type="color"
              value={values.bgColor}
              onChange={(e) => set("bgColor", e.target.value)}
              disabled={values.transparentBg}
              className="h-9 w-full rounded border border-gray-300 disabled:opacity-40"
            />
          </div>
        </div>
        <label className="mt-2 flex items-center justify-between text-sm text-gray-700">
          Transparent background
          <input type="checkbox" checked={values.transparentBg} onChange={(e) => set("transparentBg", e.target.checked)} className="h-4 w-4 rounded border-gray-300" />
        </label>

        <label className="mt-3 flex items-center justify-between text-sm text-gray-700">
          Use gradient
          <input type="checkbox" checked={values.gradient} onChange={(e) => set("gradient", e.target.checked)} className="h-4 w-4 rounded border-gray-300" />
        </label>
        {values.gradient && (
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Gradient from</label>
              <input type="color" value={values.gradientFrom} onChange={(e) => set("gradientFrom", e.target.value)} className="h-9 w-full rounded border border-gray-300" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Gradient to</label>
              <input type="color" value={values.gradientTo} onChange={(e) => set("gradientTo", e.target.value)} className="h-9 w-full rounded border border-gray-300" />
            </div>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Shape</h3>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Dots</label>
            <select value={values.dotsType} onChange={(e) => set("dotsType", e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
              {DOT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Corner (eye) style</label>
            <select value={values.cornerSquareType} onChange={(e) => set("cornerSquareType", e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
              {CORNER_SQUARE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Corner dot style</label>
            <select value={values.cornerDotType} onChange={(e) => set("cornerDotType", e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
              {CORNER_DOT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Logo</h3>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleLogoUpload} className="block w-full text-xs text-gray-500" />
        {values.logo && (
          <div className="mt-2 flex items-center gap-3">
            <img src={values.logo} alt="Logo preview" className="h-10 w-10 rounded border border-gray-200 object-contain" />
            <button onClick={() => set("logo", null)} className="text-xs font-medium text-red-600 hover:underline">
              Remove
            </button>
          </div>
        )}
        {values.logo && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Logo size ({Math.round(values.logoSize * 100)}%)</label>
              <input type="range" min="0.1" max="0.6" step="0.05" value={values.logoSize} onChange={(e) => set("logoSize", Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Logo padding ({values.logoMargin}px)</label>
              <input type="range" min="0" max="20" value={values.logoMargin} onChange={(e) => set("logoMargin", Number(e.target.value))} className="w-full" />
            </div>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Size &amp; quality</h3>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">QR size ({values.size}px)</label>
            <input type="range" min="150" max="800" step="10" value={values.size} onChange={(e) => set("size", Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Margin ({values.margin}px)</label>
            <input type="range" min="0" max="60" value={values.margin} onChange={(e) => set("margin", Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Rotation ({values.rotation}°)</label>
            <input type="range" min="0" max="270" step="90" value={values.rotation} onChange={(e) => set("rotation", Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Error correction</label>
            <select value={values.errorCorrection} onChange={(e) => set("errorCorrection", e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
              {ERROR_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <p className="mt-1 text-[11px] text-gray-400">Higher levels stay scannable even if part of the code is covered (e.g. by a logo) -- but produce a denser pattern.</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Effects</h3>
        <label className="flex items-center justify-between text-sm text-gray-700">
          Shadow
          <input type="checkbox" checked={values.shadow} onChange={(e) => set("shadow", e.target.checked)} className="h-4 w-4 rounded border-gray-300" />
        </label>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Frame</h3>
        <select value={values.frame} onChange={(e) => set("frame", e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
          <option value="none">None</option>
          <option value="bottom">Text below</option>
          <option value="top">Text above</option>
        </select>
        {values.frame !== "none" && (
          <input
            type="text"
            value={values.frameText}
            onChange={(e) => set("frameText", e.target.value)}
            placeholder="SCAN ME"
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        )}
      </div>
    </div>
  );
}

export default QrStylePanel;