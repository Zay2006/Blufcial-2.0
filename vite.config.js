import { resolve } from "node:path";
import { defineConfig } from "vite";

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
  plugins: [rewriteHtmlPaths()],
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
