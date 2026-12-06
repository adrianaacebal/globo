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
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <OptionsProvider>
          <App />
        </OptionsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
