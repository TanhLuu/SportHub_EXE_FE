// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: "./postcss.config.js",
  },
  server: {
    proxy: {
      '/hubs': {
        target: 'https://localhost:7019',
        changeOrigin: true,
        secure: false,
        ws: true,
      }
    }
  }
});
