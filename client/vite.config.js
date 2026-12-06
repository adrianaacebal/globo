// client/vite.config.js
<<<<<<< HEAD
// In development Vite serves the React app on http://localhost:5173 and forwards every
// request that starts with /api to Express (http://localhost:3000). The browser only sees
// one origin, so there is no CORS to configure.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

=======
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the browser only talks to Vite (http://localhost:5173), and Vite
// forwards every request that starts with /api to the Express API on port 3000.
// The browser sees a single origin, so no CORS set-up is needed.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:3000" } },
});
