// QuickExit behavior: upgrades the plain <a href> panic button with two
// enhancements when JavaScript is available:
//   1. Click -> location.replace() instead of following the href, so the site
//      leaves NO entry in the tab's back/forward history.
//   2. The Escape key triggers the exit from anywhere on the page.
// With JavaScript restricted, the href fallback in QuickExit.astro still
// navigates - only the back-history scrubbing and Escape key are lost.
// Defends against someone seeing the screen, NOT against browser history
// or stalkerware.
const EXIT_URL = "https://www.google.com/search?q=weather";

const quickExit = (event) => {
  event.preventDefault();
  // location.replace() leaves no entry in the tab's back/forward history,
  // unlike following the href normally.
  window.location.replace(EXIT_URL);
};

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    window.location.replace(EXIT_URL);
  }
});

document.getElementById("quick-exit")?.addEventListener("click", quickExit);
