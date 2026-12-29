(() => {
  "use strict";

  if (!("serviceWorker" in navigator)) return;
  if (!window.isSecureContext) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .catch((error) => {
        console.warn("Service worker registration failed:", error);
      });
  });
})();
