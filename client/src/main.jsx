// Entry point of the React app: loads the stylesheets of Practice 1, the router and the
// AuthContext (who is logged in), and mounts <App /> in <div id="root">.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import "./styles/styles.css";
import "./styles/theme-burger.css";
import "./styles/react.css";
import { AuthProvider } from "./context/AuthContext.jsx";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
