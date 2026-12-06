// Reviews. Anyone can read them; a logged-in user can write one and edit or delete only
// their own; an admin can change any review and is the only one who sees "Verified order".
import CrudPage from "../../components/CrudPage.jsx";

const config = {
  endpoint: "/api/reviews",
  label: "review",
  title: "Reviews",
  intro: "What customers think of each restaurant. Log in to write your own.",
  readRole: null,
  canCreate: (user) => Boolean(user),
  canChange: (review, user) => Boolean(user) && (user.role === "admin" || review.userId === user.id),
  loginHint: "to write a review.",
  filters: [
    { name: "search", label: "Author or text", type: "search", placeholder: "e.g. pizza" },
    {
      name: "restaurantId",
      label: "Restaurant",
      type: "select",
      all: "All restaurants",
      options: { endpoint: "/api/restaurants", toOption: (r) => ({ value: String(r.id), label: r.name }) },
    },
    { name: "rating", label: "Rating", type: "select", options: "ratings", all: "Any rating" },
    {
      name: "verified",
      label: "Verified",
      type: "select",
      all: "All",
      options: [
        { value: "true", label: "✅ Verified" },
        { value: "false", label: "❔ Not verified" },
      ],
    },
  ],
  fields: [
    {
      name: "restaurantId",
      label: "Restaurant",
      type: "select",
      required: true,
      options: { endpoint: "/api/restaurants", toOption: (r) => ({ value: String(r.id), label: `${r.name} (#${r.id})` }) },
    },
    { name: "author", label: "Your name", required: true, minLength: 2, maxLength: 40, placeholder: "e.g. Alice" },
    { name: "rating", label: "Rating", type: "select", options: "ratings", required: true },
    { name: "comment", label: "Comment", type: "textarea", required: true, minLength: 3, maxLength: 300, placeholder: "What did you think?" },
    // Only admins see it; for a customer it is sent as false and the server enforces it anyway.
    { name: "verified", label: "Verified order", type: "checkbox", default: false, visible: (user) => user?.role === "admin" },
  ],
  describe: (r) => ({
    icon: r.verified ? "✅" : "💬",
    title: `${"⭐".repeat(r.rating)} ${r.author}`,
    subtitle: `“${r.comment}” · restaurant #${r.restaurantId} · #${r.id}`,
  }),
  renderStats: (s) => [
    `Total: ${s.total}`,
    `✅ Verified: ${s.verified}`,
    `⭐ Average: ${s.averageRating}`,
    ...Object.entries(s.byRating).map(([n, count]) => `${"⭐".repeat(Number(n))}: ${count}`),
  ],
};

export default function ReviewsPage() {
  return <CrudPage config={config} />;
}
