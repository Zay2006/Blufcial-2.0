import { resolve } from "node:path";
import { defineConfig } from "vite";
import { activePathFromFile, footerHTML, headerHTML } from "./src/chrome.js";

const PAGE_REWRITE = {
  "/shop": "/shop.html",
  "/about": "/about.html",
  "/contact": "/contact.html",
};

function rewriteHtmlPaths() {
  return {
    name: "html-path-rewrite",
    configureServer: applyRewrite,
    configurePreviewServer: applyRewrite,
  };
}

function injectChrome() {
  return {
    name: "inject-chrome",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const active = activePathFromFile(ctx.filename || ctx.path || "");
        return html
          .replace("<div data-header></div>", headerHTML(active))
          .replace("<div data-footer></div>", footerHTML());
      },
    },
  };
}

function hoistStylesheets() {
  return {
    name: "hoist-stylesheets",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        const sheets = [];
        const next = html.replace(/\s*<link[^>]*rel="stylesheet"[^>]*>/g, (tag) => {
          sheets.push(tag.trim());
          return "";
        });
        if (!sheets.length) return html;
        return next.replace(
          "<script",
          `${sheets.map((tag) => `    ${tag}`).join("\n")}\n    <script`
        );
      },
    },
  };
}

function applyRewrite(server) {
  server.middlewares.use((req, _res, next) => {
    if (!req.url) return next();
    const url = new URL(req.url, "http://localhost");
    const mapped = PAGE_REWRITE[url.pathname.replace(/\/+$/, "") || "/"];
    if (mapped) {
      url.pathname = mapped;
      req.url = `${url.pathname}${url.search}`;
    }
    next();
  });
}

export default defineConfig({
  appType: "mpa",
  plugins: [rewriteHtmlPaths(), injectChrome(), hoistStylesheets()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        shop: resolve(__dirname, "shop.html"),
        about: resolve(__dirname, "about.html"),
        contact: resolve(__dirname, "contact.html"),
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      "/store": {
        target: "https://bluficial.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/store/, ""),
      },
    },
  },
  preview: {
    proxy: {
      "/store": {
        target: "https://bluficial.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/store/, ""),
      },
    },
  },
});
