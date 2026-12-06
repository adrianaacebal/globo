// =====================================================================================
// CONTROLADOR DE OPCIONES -> GET /api/options
// =====================================================================================
// In Practice 1 every <select> had its options written in the HTML. Now the React app asks
// the server, so the fixed lists exist in one place only: src/constants.js (the same lists
// the validators and the CHECK constraints use).
// Each option is { value, label }: value is what the API expects, label what the user reads.
// =====================================================================================
const C = require("../constants");

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const plain = (list) => list.map((value) => ({ value, label: capitalize(value) }));
const labelled = (list, labels) => list.map((value) => ({ value, label: labels[value] || capitalize(value) }));

function getOptions(req, res) {
  res.json({
    brands: C.BRAND_KEYS.map((value) => ({ value, label: C.BRANDS[value] })),
    areas: plain(C.AREAS),
    types: plain(C.TYPES),
    categories: plain(C.CATEGORIES),
    orderTypes: labelled(C.ORDER_TYPES, { pickup: "Pick up" }),
    orderStatuses: labelled(C.ORDER_STATUSES, { "on-the-way": "On the way" }),
    couponOrderTypes: labelled(C.COUPON_ORDER_TYPES, { all: "All orders", delivery: "Delivery only", pickup: "Pickup only" }),
    vehicles: plain(C.VEHICLES),
    complaintTypes: labelled(C.COMPLAINT_TYPES, {
      delivery: "Delivery issue",
      food: "Food quality",
      payment: "Payment issue",
      other: "Other",
    }),
    complaintStatuses: labelled(C.COMPLAINT_STATUSES, { "in progress": "In progress" }),
    messageSubjects: plain(C.MESSAGE_SUBJECTS),
    messageStatuses: plain(C.MESSAGE_STATUSES),
    paymentMethods: labelled(C.PAYMENT_METHODS, { cash: "Cash", card: "Card" }),
    ratings: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: "⭐".repeat(n) + " " + n })),
  });
}

module.exports = { getOptions };
