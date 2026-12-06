// List: receives the array and renders one row per element.

import Item from "./Item.jsx";

// Step 21: List does not use onRemove; it only hands it down to each Item.
export default function List({ items, onRemove }) {
  // Step 22: early return when the list is empty.
  if (items.length === 0) {
    return <p>The list is empty.</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <Item key={item.id} item={item} onRemove={onRemove} />
      ))}
    </ul>
  );
}
