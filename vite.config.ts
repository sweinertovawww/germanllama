import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      // Registered in src/lib/appUpdate.ts, which also shows the new version
      injectRegister: null,
      includeAssets: ["favicon.ico"],
      manifest: {
        name: "GermanLlama – Němčina do práce hravě",
        short_name: "GermanLlama",
        description: "Uč se němčinu do práce zábavnými hrami a slovíčky pro tvůj obor.",
        lang: "cs",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#F5FBF9",
        theme_color: "#15846E",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
    }),
  ].filter(Boolean),
  build: {
    rollupOptions: {
      output: {
        // Each file must stay under 2 MiB, or the offline app cannot store it
        manualChunks(id) {
          const file = id.match(/\/src\/game\/vocabulary\/([a-zA-Z]+)\.ts$/)?.[1];
          if (!file || file === "index") return undefined;
          return file < "o" ? "vocabulary-a" : "vocabulary-b";
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
