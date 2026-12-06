// ItemPage: the page of one item of the list. The address says which one.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

export default function ItemPage() {
  const { id } = useParams();
  // Step 12: three pieces of state and the effect that loads the item
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch("/items.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!ignore) setItem(data.find((entry) => entry.id === Number(id)));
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

  // Step 12: choose what to show, one state at a time
  let content;
  if (loading) {
    content = <p>Loading item {id}…</p>;
  } else if (error) {
    content = <p role="alert">Could not load item {id} ({error}).</p>;
  } else if (!item) {
    content = <p>There is no item {id} in the list.</p>;
  } else {
    content = (
      <>
        <h2>
          {item.title}
          {item.starred && " ★"}
        </h2>
        <p>Type: {item.subtitle}</p>
        <p>{item.details}</p>
      </>
    );
  }

  return (
    <section>
      {content}
      <p>
        <Link to="/">Back to the list</Link>
      </p>
    </section>
  );
}
