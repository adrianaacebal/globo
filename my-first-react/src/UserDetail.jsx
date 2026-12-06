// UserDetail: the page of one user. The address says which one.

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const USERS_URL = "https://jsonplaceholder.typicode.com/users";

export default function UserDetail() {
  const { id } = useParams();
  // Step 12: three pieces of state and the effect that loads the user
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Step 13: navigate, and the handler of the Next button
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;
    fetch(`${USERS_URL}/${id}`)
      .then((res) => {
        if (res.status === 404) throw new Error("User not found");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!ignore) setUser(data);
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
  }, [id]);

  function handleNext() {
    setLoading(true);
    setError(null);
    navigate(`/users/${Number(id) + 1}`);
  }

  // Step 12: choose what to show, one state at a time
  let content;
  if (loading) {
    content = <p>Loading user {id}…</p>;
  } else if (error) {
    content = <p role="alert">Could not load user {id} ({error}).</p>;
  } else {
    content = (
      <>
        <h2>{user.name}</h2>
        <p>Email: {user.email}</p>
        <p>City: {user.address.city}</p>
      </>
    );
  }

  return (
    <section>
      {content}
      <p>
        <button onClick={handleNext}>Next user</button>{" "}
        <Link to="/users">Back to the users</Link>
      </p>
    </section>
  );
}
