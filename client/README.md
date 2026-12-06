# GLOBO — React front end (Practice 2, Part C)

Vite + React app that replaces the Practice 1 `public/` pages. See the main README for the full description.

    npm install
    npm run dev      # http://localhost:5173 (the API must be running on :3000: npm start in the root)
    npm run build    # builds into dist/, which the API serves at http://localhost:3000

- `src/api.js` — the only place that calls `fetch` (URL, token, `response.ok`, JSON or `ApiError`).
- `src/context/AuthContext.jsx` — logged-in user, `login()`, `signup()`, `logout()`.
- `src/hooks/` — `useFetch`, `useDebounce`, `useOptions` (lists for every `<select>` from `GET /api/options`).
- `src/components/CrudPage.jsx` — generic admin page (filters, stats, list, create/edit form with `useReducer`).
- `src/pages/` — one component per Practice 1 page; `src/pages/admin/` — the eight resource pages.
