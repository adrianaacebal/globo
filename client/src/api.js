// =====================================================================================
// api.js  ->  el UNICO sitio de la app que llama a fetch.
// =====================================================================================
// - Construye la URL: todas empiezan por /api (Vite las pasa a Express, ver vite.config.js).
// - Manda el token de la sesion en la cabecera Authorization: Bearer <token>.
// - Comprueba response.ok: si es un 2xx devuelve el JSON; si no, lanza un ApiError con el
//   codigo HTTP, un mensaje y los errores por campo ({ email: "...", password: "..." }).
// =====================================================================================

// Clave de localStorage donde se guarda el token (la misma que usaban las paginas de public/)
const TOKEN_KEY = "globoToken";

// localStorage puede fallar (navegacion privada, almacenamiento bloqueado): try/catch
export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // sin localStorage la sesion dura hasta que se recarga la pagina
  }
}

// Error de la API con todo lo que necesitan los formularios
export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// Que hacer cuando el servidor dice 401 a una peticion que llevaba token (sesion caducada).
// Lo registra AuthProvider (cierra la sesion y manda al login).
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// apiRequest("POST", "/auth/login", { email, password }) -> el JSON de la respuesta
export async function apiRequest(method, path, body) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Is the API running?");
  }

  // 204 No Content (p. ej. un DELETE) no trae cuerpo
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!response.ok) {
    // Solo un 401 de "sesion no valida" (needLogin, lo manda requireAuth) cierra la sesion.
    // Otros 401, como una contrasena mal escrita al confirmar un pedido, son errores normales.
    if (response.status === 401 && token && data?.needLogin) onUnauthorized();
    // La API manda los errores de validacion como [{ field, message }]
    const fieldErrors = Object.fromEntries((data?.errors ?? []).map((e) => [e.field, e.message]));
    const message = data?.error ?? Object.values(fieldErrors).join(". ") ?? `HTTP ${response.status}`;
    throw new ApiError(response.status, message || `HTTP ${response.status}`, fieldErrors);
  }
  return data;
}
