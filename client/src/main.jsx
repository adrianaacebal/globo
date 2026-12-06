import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
// La hoja de estilos de GLOBO (la misma de public/css/styles.css)
import "./styles.css";
import App from "./App.jsx";

// AuthProvider va dentro de BrowserRouter porque usa useNavigate (manda al login si la sesion caduca)
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
