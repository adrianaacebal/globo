// Iconos y textos que solo sirven para ensenar los datos (los valores salen de la API).
export const TYPE_ICONS = { burger: "🍔", pizza: "🍕", sushi: "🍣", vegan: "🥗" };
export const CATEGORY_ICONS = { main: "🍽️", side: "🍟", drink: "🥤", dessert: "🍨" };
export const VEHICLE_ICONS = { bike: "🚲", motorbike: "🛵", car: "🚗" };
export const STATUS_ICONS = { pending: "🕒", preparing: "🍳", "on-the-way": "🛵", delivered: "✅", cancelled: "❌" };

// La pagina de la carta de cada marca (/menu/:brand)
export const BRAND_OF_TYPE = { burger: "burgerking", pizza: "telepizza", sushi: "sushita", vegan: "honestgreens" };

export const euros = (n) => `${Number(n).toFixed(2)} €`;

// "Burger King" a partir de "burgerking", con la lista de /api/options
export const labelOf = (options, value) => options?.find((o) => o.value === value)?.label ?? value;
