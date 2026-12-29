import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Hash routing is used, so no SPA fallback rewrites are required on
  // Cloudflare Pages / any static host. Switch to history routing later
  // only with a /* -> /index.html fallback rule.
  build: { outDir: "dist", sourcemap: false },
});
