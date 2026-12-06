// client/vite.config.js
// In development Vite serves the React app on http://localhost:5173 and forwards every
// request that starts with /api to Express (http://localhost:3000). The browser only sees
// one origin, so there is no CORS to configure.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:3000" } },
});
