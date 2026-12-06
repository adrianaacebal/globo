// Search for restaurants on a map (public/search.html + js/search.js).
// The filters go to the server (GET /api/restaurants?search=&area=&type=).
// useRef keeps the Leaflet map and its markers between renders: they are not React state
// (changing them must not re-render the page), they are objects Leaflet manages in the DOM.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import { Field } from "../components/FormFields.jsx";
import { useDebounce } from "../hooks/useDebounce.js";
import { useFetch } from "../hooks/useFetch.js";

const KINDS = {
  burger: { icon: "🍔", menu: "/burgers" },
  pizza: { icon: "🍕", menu: "/pizza" },
  sushi: { icon: "🍣", menu: "/sushi" },
  vegan: { icon: "🥗", menu: "/vegan" },
};
const DEFAULT_KIND = { icon: "📍", menu: "/order" };
const kindOf = (type) => KINDS[type] || DEFAULT_KIND;

export default function Search() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ search: "", area: "", type: "" });
  const query = useDebounce(filters, 300);
  const { data, error, loading } = useFetch("/api/restaurants", query);
  const [info, setInfo] = useState("");

  const mapDiv = useRef(null); // the <div> where Leaflet draws
  const mapRef = useRef(null); // the L.map object
  const layerRef = useRef(null); // group with the markers of the current results
  const markersRef = useRef(new Map()); // restaurant id -> marker (to open its popup from the list)

  // Create the map once, when the page opens; remove it when the page closes.
  useEffect(() => {
    const map = L.map(mapDiv.current).setView([40.45, -3.7], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(map);
    layerRef.current = L.featureGroup().addTo(map);
    mapRef.current = map;
    return () => map.remove();
  }, []);

  // Draw the markers again every time the results change.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || !data) return;
    layer.clearLayers();
    markersRef.current.clear();
    for (const place of data) {
      const popup = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = place.name;
      const link = document.createElement("a");
      link.href = kindOf(place.type).menu;
      link.textContent = "View menu";
      link.addEventListener("click", (e) => {
        e.preventDefault();
        navigate(kindOf(place.type).menu); // stay inside the React app
      });
      popup.append(name, document.createElement("br"), place.area, document.createElement("br"), link);
      const marker = L.marker([place.lat, place.lon], {
        title: place.name,
        icon: L.divIcon({ className: "globo-pin", html: kindOf(place.type).icon, iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -18] }),
      }).bindPopup(popup);
      marker.addTo(layer);
      markersRef.current.set(place.id, marker);
    }
    if (data.length) mapRef.current.fitBounds(layer.getBounds(), { padding: [40, 40], maxZoom: 16 });
  }, [data, navigate]);

  function focus(place) {
    mapRef.current.setView([place.lat, place.lon], 16);
    markersRef.current.get(place.id)?.openPopup();
    mapDiv.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function nearMe() {
    if (!navigator.geolocation) return setInfo("Your browser cannot share your location.");
    setInfo("Looking for your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here = [pos.coords.latitude, pos.coords.longitude];
        L.circleMarker(here, { radius: 9, color: "#0d5f49", fillColor: "#eec32c", fillOpacity: 1 }).addTo(mapRef.current).bindPopup("You are here").openPopup();
        mapRef.current.setView(here, 14);
        setInfo("This is you. Restaurants near you are on the map.");
      },
      () => setInfo("We could not get your location.")
    );
  }

  const change = (name, value) => {
    setInfo("");
    setFilters((f) => ({ ...f, [name]: value }));
  };

  let status = info;
  if (!status) {
    if (loading && !data) status = "Loading the restaurants...";
    else if (error) status = error.status === 400 ? `Please check your search. ${error.errors.map((e) => e.message).join(" ")}` : error.message;
    else if (data) status = data.length === 0 ? "No restaurants found. Try another name, area or type." : `${data.length} ${data.length === 1 ? "restaurant" : "restaurants"} found.`;
  }

  return (
    <main>
      <section>
        <div className="hero-head">
          <h1>Search for restaurants</h1>
          <p className="tagline">
            Find the <span>best restaurants</span>
            <br />
            near you on the map.
          </p>
        </div>

        <form className="search-box" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="search-input">Restaurant or area</label>
          <div className="search-row">
            <input
              type="search"
              id="search-input"
              name="search"
              placeholder="e.g. Burger King, Gran Vía..."
              autoComplete="off"
              value={filters.search}
              onChange={(e) => change("search", e.target.value)}
            />
            <button type="button" onClick={nearMe}>
              📍 Near me
            </button>
          </div>
          <div className="filter-grid">
            <div>
              <Field field={{ name: "area", label: "Area", type: "select", options: "areas", emptyLabel: "All areas" }} idPrefix="search" value={filters.area} onChange={change} />
            </div>
            <div>
              <Field field={{ name: "type", label: "Type of food", type: "select", options: "types", emptyLabel: "All types" }} idPrefix="search" value={filters.type} onChange={change} />
            </div>
          </div>
        </form>

        <div className="map-frame">
          <div id="map" ref={mapDiv}></div>
        </div>

        <p id="map-info" role="status">
          {status}
        </p>

        <ul className="results-list">
          {(error ? [] : data ?? []).map((place) => (
            <li key={place.id}>
              <button type="button" onClick={() => focus(place)}>
                <span className="cat-icon">{kindOf(place.type).icon}</span>
                <strong>{place.name}</strong>
                <small>{place.area}</small>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="section-title">How to use the map</h2>
        <ol>
          <li>Write the name of a restaurant or an area in the search box.</li>
          <li>
            Press <strong>Near me</strong> to see the restaurants closest to you.
          </li>
          <li>Click a restaurant in the list and the map will take you there.</li>
        </ol>
      </section>
    </main>
  );
}
