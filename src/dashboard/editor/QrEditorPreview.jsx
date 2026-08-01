import { useEffect, useRef, useState } from "react";
import QRCodeStyling from "qr-code-styling";
import jsPDF from "jspdf";
import { Download } from "lucide-react";
import { buildQrData } from "./qrDataBuilders.js";
import { DEFAULT_QR_STYLE } from "./QrStylePanel.jsx";

function QrEditorPreview({ widget }) {
  const containerRef = useRef(null);
  const qrRef = useRef(null);
  const [empty, setEmpty] = useState(true);

  const content = (widget.layout_json || {}).content || { type: "url", fields: {} };
  const style = { ...DEFAULT_QR_STYLE, ...(widget.style_json || {}) };
  const data = buildQrData(content);

  useEffect(() => {
    setEmpty(!data);
    if (!data) return;

    const options = {
      width: style.size,
      height: style.size,
      margin: style.margin,
      data,
      qrOptions: { errorCorrectionLevel: style.errorCorrection },
      backgroundOptions: { color: style.transparentBg ? "transparent" : style.bgColor },
      dotsOptions: style.gradient
        ? { type: style.dotsType, gradient: { type: "linear", colorStops: [{ offset: 0, color: style.gradientFrom }, { offset: 1, color: style.gradientTo }] } }
        : { type: style.dotsType, color: style.fgColor },
      cornersSquareOptions: { type: style.cornerSquareType, color: style.fgColor },
      cornersDotOptions: { type: style.cornerDotType, color: style.fgColor },
      image: style.logo || undefined,
      imageOptions: { imageSize: style.logoSize, margin: style.logoMargin, hideBackgroundDots: true },
    };

    if (!qrRef.current) {
      qrRef.current = new QRCodeStyling(options);
    } else {
      qrRef.current.update(options);
    }

    // containerRef.current is now guaranteed to be mounted because the
    // container div is always rendered (see JSX below) -- no more
    // "append silently no-ops because the div isn't in the DOM yet" bug.
    if (containerRef.current) {
      containerRef.current.innerHTML = "";
      qrRef.current.append(containerRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, JSON.stringify(style)]);

  async function download(extension) {
    if (!qrRef.current) return;
    if (extension === "pdf") {
      const blob = await qrRef.current.getRawData("png");
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: [img.width, img.height] });
        pdf.addImage(img, "PNG", 0, 0, img.width, img.height);
        pdf.save(`${widget.name || "qr-code"}.pdf`);
        URL.revokeObjectURL(url);
      };
      img.src = url;
      return;
    }
    qrRef.current.download({ name: widget.name || "qr-code", extension });
  }

  async function downloadHighRes() {
    if (!data) return;
    const hiRes = new QRCodeStyling({
      width: 1500,
      height: 1500,
      margin: style.margin * 3,
      data,
      qrOptions: { errorCorrectionLevel: style.errorCorrection },
      backgroundOptions: { color: style.transparentBg ? "transparent" : style.bgColor },
      dotsOptions: style.gradient
        ? { type: style.dotsType, gradient: { type: "linear", colorStops: [{ offset: 0, color: style.gradientFrom }, { offset: 1, color: style.gradientTo }] } }
        : { type: style.dotsType, color: style.fgColor },
      cornersSquareOptions: { type: style.cornerSquareType, color: style.fgColor },
      cornersDotOptions: { type: style.cornerDotType, color: style.fgColor },
      image: style.logo || undefined,
      imageOptions: { imageSize: style.logoSize, margin: style.logoMargin * 3, hideBackgroundDots: true },
    });
    hiRes.download({ name: `${widget.name || "qr-code"}-highres`, extension: "png" });
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-80 w-80 items-center justify-center">
        {empty && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white text-center text-sm text-gray-400">
            Fill in the Generate tab to see a preview.
          </div>
        )}
        <div
          className="rounded-2xl bg-white p-6"
          style={{
            visibility: empty ? "hidden" : "visible",
            boxShadow: style.shadow ? "0 20px 45px rgba(15,23,42,0.18)" : "none",
          }}
        >
          {style.frame === "top" && (
            <p className="mb-3 text-center text-sm font-bold tracking-wide text-gray-800">{style.frameText}</p>
          )}
          <div style={{ transform: `rotate(${style.rotation}deg)` }}>
            <div ref={containerRef} />
          </div>
          {style.frame === "bottom" && (
            <p className="mt-3 text-center text-sm font-bold tracking-wide text-gray-800">{style.frameText}</p>
          )}
        </div>
      </div>

      {!empty && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {["png", "jpeg", "svg"].map((ext) => (
            <button
              key={ext}
              onClick={() => download(ext)}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:border-primary-300 hover:text-primary-700"
            >
              <Download size={13} /> {ext.toUpperCase()}
            </button>
          ))}
          <button
            onClick={() => download("pdf")}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:border-primary-300 hover:text-primary-700"
          >
            <Download size={13} /> PDF
          </button>
          <button
            onClick={downloadHighRes}
            className="gradient-btn flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs"
          >
            <Download size={13} /> High-Res PNG
          </button>
        </div>
      )}
    </div>
  );
}

export default QrEditorPreview;