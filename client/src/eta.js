// Estimated time of an order from the distance between the customer and the restaurant
// (ported from public/js/order.js). Pure functions: no React, no fetch.
const AREA_COORDS = {
  centro: [40.4168, -3.7038], chamartin: [40.4589, -3.6773], tetuan: [40.46, -3.699],
  moncloa: [40.435, -3.719], chamberi: [40.434, -3.703], retiro: [40.411, -3.676],
  fuencarral: [40.498, -3.709], montecarmelo: [40.505, -3.697], salamanca: [40.43, -3.677],
  arganzuela: [40.398, -3.699], latina: [40.403, -3.736], carabanchel: [40.383, -3.728],
  usera: [40.387, -3.706], puentedevallecas: [40.39, -3.665], vallecas: [40.39, -3.665],
  moratalaz: [40.407, -3.644], ciudadlineal: [40.444, -3.651], hortaleza: [40.472, -3.641],
  villaverde: [40.346, -3.709], vicalvaro: [40.404, -3.608], sanblas: [40.429, -3.615],
  barajas: [40.47, -3.58], atocha: [40.407, -3.691], sol: [40.4169, -3.7035],
};

const normalize = (text) =>
  String(text || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export function coordsOf(text) {
  const key = normalize(text);
  if (!key) return null;
  if (AREA_COORDS[key]) return AREA_COORDS[key];
  const area = Object.keys(AREA_COORDS).find((a) => key.includes(a));
  return area ? AREA_COORDS[area] : null;
}

function distanceKm(a, b) {
  const R = 6371;
  const toRad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * toRad;
  const dLon = (b[1] - a[1]) * toRad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * toRad) * Math.cos(b[0] * toRad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// -> { text, etaMinutes, travelMinutes }   (travelMinutes decides the delivery fee: 5 % or 7 %)
export function estimateEta(restaurantArea, type, from) {
  const to = coordsOf(restaurantArea);
  if (!from || !to) {
    return type === "pickup"
      ? { etaMinutes: 15, travelMinutes: 0, text: "We couldn't find your location. Your order will be ready in about 15 min." }
      : { etaMinutes: 40, travelMinutes: 25, text: "We couldn't find your location. Estimated delivery time: about 30–45 min." };
  }
  const km = distanceKm(from, to) * 1.3; // streets are not straight lines
  if (type === "pickup") {
    const walk = Math.max(5, Math.round(((km / 5) * 60) / 5) * 5);
    return { etaMinutes: 15, travelMinutes: 0, text: `🚶 The restaurant is about ${km.toFixed(1)} km away (~${walk} min walking). Your order will be ready in about 15 min.` };
  }
  const low = Math.round((15 + (km / 20) * 60) / 5) * 5;
  return {
    etaMinutes: low,
    travelMinutes: Math.max(5, Math.round(((km / 20) * 60) / 5) * 5),
    text: `🛵 Estimated delivery time: ${low}–${low + 10} min (${km.toFixed(1)} km away)`,
  };
}
