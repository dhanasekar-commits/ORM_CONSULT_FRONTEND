(function() {
  var currentScript = document.currentScript;
  if (!currentScript) {
    // IE fallback or script moved, try to find it by convention
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      if (scripts[i].src && scripts[i].src.indexOf('/embed/widget.js') !== -1) {
        currentScript = scripts[i];
        break;
      }
    }
  }

  if (!currentScript) {
    console.error("[WidgetCraft] Could not find the embed script tag.");
    return;
  }

  var widgetId = currentScript.getAttribute("data-widget-id");
  if (!widgetId) {
    console.error("[WidgetCraft] Missing data-widget-id on the embed script tag.");
    return;
  }

  var src = currentScript.src;
  var frontendBase = src.substring(0, src.indexOf('/embed/widget.js'));

  var iframeId = "widgetcraft-iframe-" + widgetId;
  
  // Prevent duplicate mounts if script is included twice for the same ID
  if (document.getElementById(iframeId)) return;

  var iframe = document.createElement("iframe");
  iframe.id = iframeId;
  iframe.src = frontendBase + "/embed/business-hours/" + widgetId;
  iframe.style.width = "100%";
  // Default fallback height, gets overridden by postMessage
  iframe.style.height = "300px";
  iframe.style.border = "none";
  iframe.style.overflow = "hidden";
  iframe.style.display = "block";
  iframe.style.background = "transparent";

  // Insert next to the script tag
  currentScript.parentNode.insertBefore(iframe, currentScript.nextSibling);

  // Listen for resize messages from the iframe content
  window.addEventListener("message", function(event) {
    // For security, ideally we'd check event.origin, but since widget can be 
    // hosted anywhere and we allow wildcard cross-origin iframe usage, 
    // we just check the payload structure.
    var data = event.data;
    if (data && data.type === "WIDGET_RESIZE" && data.id === widgetId) {
      var targetIframe = document.getElementById("widgetcraft-iframe-" + data.id);
      if (targetIframe && data.height) {
        targetIframe.style.height = data.height + "px";
      }
    }
  });

})();
