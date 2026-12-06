// client/vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the browser only talks to Vite (http://localhost:5173), and Vite
// forwards every request that starts with /api to the Express API on port 3000.
// The browser sees a single origin, so no CORS set-up is needed.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:3000" } },
});
