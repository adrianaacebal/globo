// =====================================================================================
// api.js -> THE ONLY PLACE THAT CALLS fetch.
// =====================================================================================
//   api("/api/restaurants", { query: { brand: "sushita" } })        -> GET with ?brand=sushita
//   api("/api/dishes", { method: "POST", body: { name: "Tiramisu", ... } })
// It builds the URL, sends the token (Authorization: Bearer ...), checks response.ok and
// returns the JSON, or throws an ApiError that carries the status and the field errors.
// =====================================================================================
const TOKEN_KEY = "globoToken";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// AuthContext registers here what to do when the server says our token is no longer valid.
let onExpiredToken = () => {};
export function setExpiredTokenHandler(fn) {
  onExpiredToken = fn;
}

export class ApiError extends Error {
  constructor(status, data) {
    const errors = Array.isArray(data?.errors) ? data.errors : [];
    super(data?.error || (errors.length ? "Please fix the fields marked in red." : `Unexpected error (${status})`));
    this.status = status; // 0 = the server could not be reached
    this.errors = errors; // [{ field, message }] from the 400 answers
    this.data = data;
  }

  // { name: "name is required", ... } to show each message next to its field
  get fieldErrors() {
    return Object.fromEntries(this.errors.map((e) => [e.field, e.message]));
  }
}

function buildUrl(path, query) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || String(value).trim() === "") continue;
    params.append(key, String(value).trim());
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function api(path, { method = "GET", body, query, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError(0, { error: "Could not connect to the server. Start it with npm start and try again." });
  }

  const text = await response.text(); // 204 has no body
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!response.ok) {
    if (response.status === 401 && token) onExpiredToken();
    throw new ApiError(response.status, data);
  }
  return data;
}
