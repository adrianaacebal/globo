// UserList: loads a list of users from a public API (Hooks in Practice lab).

// Step 5: useEffect added to the import.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// Step 7 / Step 8 / Step 9: the right address (the broken ones were only for testing).
const USERS_URL = "https://jsonplaceholder.typicode.com/users";

export default function UserList() {
  // Step 3: the users arrive after the first render, so they live in state.
  const [users, setUsers] = useState([]);
  // Step 6: loading starts as true, because the request starts at once.
  const [loading, setLoading] = useState(true);
  // Step 8: the error message, if there was one.
  const [error, setError] = useState(null);
  // Step 10: a value that changes on every click of Refresh.
  const [version, setVersion] = useState(0);
  // Step 11: how many users to show.
  const [limit, setLimit] = useState(10);

  // Step 4: fetch in the body of the component caused endless requests, so it was deleted.
  // Step 5: the request goes in an effect.
  // Step 13: the cleanup marks the old request as ignored, so a late answer is thrown away.
  useEffect(() => {
    let ignore = false;
    // Step 11: the address includes the limit.
    fetch(`${USERS_URL}?_limit=${limit}`)
      // Step 8: fetch does not fail on a 404 or a 500, so check res.ok.
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      // Step 13: .then(randomDelay) was used to see the race, then deleted.
      .then((data) => {
        if (!ignore) setUsers(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      // Step 6: loading is over, well or badly.
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
    // Step 10 / Step 11: every value the effect uses goes in the array.
  }, [version, limit]);

  // Step 10: the click starts the new load, so it shows loading and clears the old error.
  function handleRefresh() {
    setLoading(true);
    setError(null);
    setVersion(version + 1);
  }

  // Step 11: same idea, for a new limit.
  function handleLimit(newLimit) {
    setLoading(true);
    setError(null);
    setLimit(newLimit);
  }

  // Step 6 / 8 / 9: one of four things: loading, error, empty list or the list.
  let content;
  if (loading) {
    content = <p>Loading users…</p>;
  } else if (error) {
    content = <p role="alert">Could not load the users ({error}).</p>;
  } else if (users.length === 0) {
    content = <p>No users yet.</p>;
  } else {
    content = (
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <Link to={`/users/${user.id}`}>{user.name}</Link> — {user.email}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section>
      {/* Step 11: the heading shows the limit; the buttons choose it. */}
      <h2>The first {limit} users</h2>
      <p>
        Show:{" "}
        {[3, 5, 10].map((n) => (
          <button key={n} onClick={() => handleLimit(n)} disabled={n === limit}>
            {n}
          </button>
        ))}{" "}
        {/* Step 10 */}
        <button onClick={handleRefresh}>Refresh</button>
      </p>
      {content}
    </section>
  );
}
