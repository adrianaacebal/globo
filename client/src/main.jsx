<<<<<<< HEAD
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

=======
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { OptionsProvider } from "./context/OptionsContext.jsx";
// La hoja de estilos de GLOBO (la de la Practica 1, antes en public/css/styles.css)
import "./styles.css";
import App from "./App.jsx";

// AuthProvider va dentro de BrowserRouter porque usa useNavigate (manda al login si la sesion
// caduca). OptionsProvider pide una sola vez las listas de los <select> (GET /api/options).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
<<<<<<< HEAD
        <App />
=======
        <OptionsProvider>
          <App />
        </OptionsProvider>
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
