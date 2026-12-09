// Search enhancement: if Pagefind's local index is available, replace the
// DDG form's behavior with live on-site search. Queries never leave the
// visitor's browser - the index and the search both run locally against
// static files served by this site.
//
// If Pagefind is unavailable for any reason (JavaScript disabled, index
// missing, fetch error), this script does nothing and the DDG form keeps
// working exactly as-is.
//
// NOTE: this file is imported by src/components/header/Search.astro so the
// bundler emits it as an external hashed chunk, satisfying the site CSP
// (script-src 'self'), which blocks inline scripts.
const PAGEFIND_URL = "/pagefind/pagefind.js";

const enhance = async () => {
  try {
    // Import Pagefind's runtime from its static location. Resolved via a
    // variable so the build-time type checker doesn't try to resolve it
    // (the index is only generated after the site build completes).
    const pagefind = await import(PAGEFIND_URL);

    const form = document.getElementById("site-search");
    const container = document.getElementById("pagefind-search");
    if (!form || !container) return;

    await pagefind.options();

    const input = document.getElementById("site-search-input");
    const results = document.createElement("div");
    results.className =
      "fixed right-4 top-16 z-50 max-h-[70vh] w-96 overflow-auto rounded-lg border-2 border-black/20 bg-primary p-4 shadow-lg text-primary-contrast";

    const renderResults = async (query) => {
      if (query.trim().length === 0) {
        results.remove();
        return;
      }
      const search = await pagefind.search(query);
      const top = search.results.slice(0, 8);
      const rendered = await Promise.all(top.map((r) => r.data()));

      container.appendChild(results);
      results.innerHTML = "";
      if (rendered.length === 0) {
        results.textContent = "No results found.";
        return;
      }
      for (const r of rendered) {
        const item = document.createElement("a");
        item.href = r.url;
        item.className = "block rounded-md p-2 hover:bg-secondary";
        const title = document.createElement("p");
        title.textContent = r.meta.title;
        title.className = "font-bold";
        const excerpt = document.createElement("p");
        excerpt.innerHTML = r.excerpt;
        excerpt.className = "text-sm opacity-80";
        item.appendChild(title);
        item.appendChild(excerpt);
        results.appendChild(item);
      }
    };

    let debounce;
    const onChange = () => {
      clearTimeout(debounce);
      const value = input.value;
      debounce = setTimeout(() => renderResults(value), 150);
    };
    input.addEventListener("input", onChange);

    // Hide the no-JS submit button since search is now live
    const button = document.getElementById("site-search-button");
    if (button) button.hidden = true;

    // Close results when clicking elsewhere
    document.addEventListener("click", (e) => {
      if (!results.contains(e.target) && e.target !== input) {
        results.remove();
      }
    });
  } catch {
    // Pagefind not present (e.g. dev server, or index not built) - keep
    // the DDG form as-is.
  }
};

enhance();
