// Item: renders one element of the list.
import { useState } from "react";
import { Link } from "react-router-dom";

export default function Item({ item, onRemove }) {
  // Step 19: the click counter was deleted after the && trap.
  // Step 20: each row remembers whether its details are open.
  const [showDetails, setShowDetails] = useState(false);

  function handleClick() {
    setShowDetails(!showDetails);
  }

  return (
    <li>
      <Link to={`/list/${item.id}`}>
        <strong>{item.title}</strong>
      </Link>{" "}
      — {item.subtitle}
      {/* Step 18: && when the other option is nothing. */}
      {item.starred && " ★"}{" "}
      {/* Step 20: ternary for the label, && for the paragraph. */}
      <button onClick={handleClick}>
        {showDetails ? "Hide details" : "Show details"}
      </button>{" "}
      {/* Step 21: arrow function so onRemove gets the id only on click. */}
      <button onClick={() => onRemove(item.id)}>Remove</button>
      {showDetails && <p>{item.details}</p>}
    </li>
  );
}
