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

    // The Search component may be rendered more than once per page (e.g.
    // header for desktop plus the mobile menu), so wire up every instance
    // rather than assuming a single one. Within each form's DOM subtree the
    // IDs are unique, so scoping queries to the form avoids getElementById
    // ambiguity from duplicate IDs across instances.
    const forms = document.querySelectorAll("form#site-search");

    await pagefind.options();

    const instances = [];

    for (const form of forms) {
      const input = form.querySelector("#site-search-input");
      const button = form.querySelector("#site-search-button");
      const container = form.parentElement?.querySelector(
        ":scope > #pagefind-search",
      );
      if (!input || !container) continue;

      const results = document.createElement("div");
      results.className =
        "fixed right-4 top-16 z-50 max-h-[70vh] w-96 overflow-auto rounded-lg border-2 border-black/20 dark:border-white/10 bg-primary dark:bg-primary-dark p-4 shadow-lg text-primary-contrast dark:text-primary-dark-contrast";

      const renderResults = async (query) => {
        if (query.trim().length === 0) {
          results.remove();
          container.hidden = true;
          return;
        }
        const search = await pagefind.search(query);
        const top = search.results.slice(0, 8);
        const rendered = await Promise.all(top.map((r) => r.data()));

        // The container ships with `hidden` in the static HTML so it takes
        // no space before enhancement. Un-hide it once there is something
        // to show, or the results render inside an invisible element.
        container.hidden = false;
        container.appendChild(results);
        results.innerHTML = "";
        if (rendered.length === 0) {
          results.textContent = "No results found.";
          return;
        }
        for (const r of rendered) {
          const item = document.createElement("a");
          item.href = r.url;
          item.className =
            "block rounded-md p-2 hover:bg-secondary hover:text-secondary-contrast dark:hover:bg-secondary-dark dark:hover:text-secondary-dark-contrast";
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
      if (button) button.hidden = true;

      instances.push({ input, results, container });
    }

    if (instances.length === 0) return;

    // Close results when clicking elsewhere
    document.addEventListener("click", (e) => {
      for (const { input, results, container } of instances) {
        if (!results.contains(e.target) && e.target !== input) {
          results.remove();
          container.hidden = true;
        }
      }
    });
  } catch {
    // Pagefind not present (e.g. dev server, or index not built) - keep
    // the DDG form as-is.
  }
};

enhance();
