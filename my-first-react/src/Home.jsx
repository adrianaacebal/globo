// Home: the first page (Router lab, Step 3: this was App.jsx). It owns the list.

import List from "./List.jsx";
// Step 14: About holds the HTML converted to JSX.
import About from "./About.jsx";
// Router lab, Step 3: UserList removed from here; the users have their own page.
// Hooks lab, Step 15: useEffect as well as useState.
import { useEffect, useState } from "react";

// Router lab, Step 3: App renamed to Home.
export default function Home() {
  // Hooks lab, Step 14: the array of items moved to public/items.json
  // (Vite serves it at http://localhost:5173/items.json).

  // Hooks lab, Step 15: three pieces of state instead of the hardcoded array.
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Hooks lab, Step 15: load the list from the file, with the ignore cleanup of Step 13.
  useEffect(() => {
    let ignore = false;
    // The address starts with / and has no domain: same server as the page.
    // Hooks lab, Step 16: "/item.json" answers 200 with index.html, so res.json()
    // fails with "Unexpected token '<', "<!doctype "...". Keep "/items.json".
    fetch("/items.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!ignore) setItems(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Step 21: filter returns a new array without that item (never splice/push).
  function handleRemove(id) {
    setItems(items.filter((item) => item.id !== id));
  }

  // Router lab, Step 3: <section> instead of <main>; the <main> is in Layout.
  return (
    <section>
      {/* Step 5 */}
      <h1>GLOBO</h1>
      {/* Step 14 */}
      <About />
      {/* Hooks lab, Step 15: three lines with && so the title and About stay on screen. */}
      {loading && <p>Loading the list…</p>}
      {error && <p role="alert">Could not load the list ({error}).</p>}
      {!loading && !error && <List items={items} onRemove={handleRemove} />}
    </section>
  );
}
