import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { API_BASE_URL } from "../api/axiosClient.js";
import BusinessHoursPreview from "../shared/components/BusinessHoursPreview.jsx";

export default function BusinessHoursEmbed() {
  const { id } = useParams();
  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewHoursOpen, setPreviewHoursOpen] = useState(true);
  const containerRef = useRef(null);

  useEffect(() => {
    async function fetchWidget() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/public/business-hours/${id}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("Widget not found or currently disabled.");
          } else {
            setError("Failed to load widget.");
          }
          return;
        }
        const data = await res.json();
        setWidget(data);
      } catch (err) {
        setError("Error connecting to server.");
      } finally {
        setLoading(false);
      }
    }
    fetchWidget();
  }, [id]);

  // Send height updates to the parent window
  useEffect(() => {
    if (!containerRef.current) return;
    
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const height = entry.target.getBoundingClientRect().height;
        try {
          window.parent.postMessage(
            { type: "WIDGET_RESIZE", id: id, height: Math.ceil(height) },
            "*"
          );
        } catch (err) {
          // Ignore: happens if parent is a file:// URL which blocks cross-origin messaging
        }
      }
    });
    
    observer.observe(containerRef.current);
    
    return () => {
      observer.disconnect();
    };
  }, [id, widget, loading, error]);

  // Notify parent that the iframe is fully loaded
  useEffect(() => {
    if (!loading) {
      try {
        window.parent.postMessage({ type: "WIDGET_READY", id: id }, "*");
      } catch (err) {
        // Ignore file:// restrictions
      }
    }
  }, [loading, id]);

  if (loading) {
    return <div ref={containerRef} className="p-4 text-center text-gray-500 font-sans text-sm">Loading...</div>;
  }

  if (error || !widget) {
    return <div ref={containerRef} className="p-4 text-center text-red-500 font-sans text-sm">{error || "Widget unavailable."}</div>;
  }

  const photoSrc = widget.location_photo_url
    ? widget.location_photo_url.startsWith("http")
      ? widget.location_photo_url
      : `${API_BASE_URL}${widget.location_photo_url}`
    : null;

  return (
    <div ref={containerRef} className="w-full bg-transparent p-0 m-0 overflow-hidden font-sans">
      <BusinessHoursPreview
        widget={widget}
        hours={widget.hours || []}
        buttons={widget.cta_buttons || []}
        style={widget.style || {}}
        photoSrc={photoSrc}
        previewHoursOpen={previewHoursOpen}
        onToggleHours={() => setPreviewHoursOpen((prev) => !prev)}
      />
    </div>
  );
}
