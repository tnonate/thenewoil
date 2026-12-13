// https://astro.build/config
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import icon from "astro-icon";
import linkTransformer from "./plugins/astro-link-transformer";

import config from "./config.json";

import playformCompress from "@playform/compress";

// https://astro.build/config
export default defineConfig({
  site: "https://thenewoil.org",
  outDir: "./www",
  output: "static",
  prefetch: { prefetchAll: true },
  redirects: {
    "/": "/en/",
    "/btc/": "/en/crypto#bitcoin-btc",
    "/xmr/": "/en/crypto#monero-xmr",

    // Renamed pages (2026 site overhaul)
    "/guides/moderately-important/mobile-habits/": "/guides/moderately-important/advanced-mobile/",

    // Self-owned
    "/stats/": "https://stats.thenewoil.org/share/jnR7d6tGklwToSOJ/thenewoil.org",
    "/uptime/": "https://uptime.thenewoil.org/status/thenewoil",
    "/blackfriday/": "https://ghost.thenewoil.org/black-friday-2026-privacy-deals",

    // External redirects
    "/filen/": "https://filen.io/r/834a3bd235bca0caa53141f2ebc30438",
    "/liberapay/": "https://liberapay.com/thenewoil",
    "/mega/": "https://mega.nz/aff=UBJLjO7sxZU",
    "/nitrokey/": "https://shop.nitrokey.com/shop?aff_ref=14",
    "/opencollective/": "https://opencollective.com/thenewoil/donate",
    "/patreon/": "https://www.patreon.com/TheNewOil413",
    "/paypal/": "https://www.paypal.com/donate/?hosted_button_id=2LLRWFZQS4E94",
    "/privacy/": "https://privacy.com/join/UZ9WY",
    "/proton/": "https://go.getproton.me/aff_c?offer_id=7&aff_id=2187",
    "/redact/": "https://redact.dev?affiliateCode=NN7BBTMIBM",
    "/simplelogin/": "https://simplelogin.io/?slref=thenewoil",
    "/tuta/": "https://tuta.com/?t-src=the-new-oil",
    "/voipms/": "https://voip.ms/en/code/TheNewOil",
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // The site CSP (script-src 'self') blocks inline scripts, so all
      // client-side bundles must stay external files. Without this,
      // Vite inlines small chunks (<4 KB) as inline <script type=module>
      // code, which the browser then refuses to execute.
      assetsInlineLimit: 0,
    },
  },
  integrations: [
    mdx(),
    icon(),
    sitemap(),
    linkTransformer({
      supportedLanguageCodes: config.languages.map((lang) => lang.code),
      obfuscateEmail: true,
    }),
    playformCompress({
      Logger: 1,
      JavaScript: false,
      CSS: { csso: false, lightningcss: {} },
      HTML: { "html-minifier-terser": { removeComments: true } },
    }),
  ],
});
