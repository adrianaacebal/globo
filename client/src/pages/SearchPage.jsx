// =====================================================================================
// SearchPage: buscar restaurantes en el mapa de Madrid (antes search.html + js/search.js).
// =====================================================================================
// Leaflet no es React: dibuja el mapa el mismo dentro de un <div>. Por eso:
//   - useRef guarda el <div> del mapa y el objeto del mapa entre renders (cambiar un ref
//     no vuelve a pintar el componente, y el mapa no se crea dos veces).
//   - un efecto crea el mapa al aparecer la pagina y lo destruye en la limpieza.
//   - otro efecto pone las chinchetas cada vez que cambian los resultados.
// La busqueda la hace la API (GET /api/restaurants?search=&area=&type=), con useFetch.
// =====================================================================================
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import useFetch from "../hooks/useFetch.js";
import { useOptions } from "../context/OptionsContext.jsx";
import FormField from "../components/FormField.jsx";
import { TYPE_ICONS, BRAND_OF_TYPE } from "../labels.js";

const MADRID = [40.45, -3.7];
// La misma lista vacia en cada render (si fuera [] nueva, el efecto de las chinchetas se repetiria siempre)
const NONE = [];

export default function SearchPage() {
  const options = useOptions();
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");
  const [info, setInfo] = useState(null);

  const mapDiv = useRef(null); // el <div id="map">
  const map = useRef(null); // el mapa de Leaflet
  const layer = useRef(null); // el grupo de chinchetas
  const markers = useRef({}); // id del restaurante -> su chincheta
  const timer = useRef(null); // espera a que se deje de escribir

  const { data, loading, error } = useFetch(`/restaurants${query}`);
  const places = data ?? NONE;

  // Cada cambio de filtro: se espera 300 ms y se manda la busqueda a la API
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      if (area) params.append("area", area);
      if (type) params.append("type", type);
      const text = params.toString();
      setQuery(text ? `?${text}` : "");
    }, 300);
    return () => clearTimeout(timer.current);
  }, [search, area, type]);

  // Crear el mapa una vez, al aparecer la pagina; destruirlo al salir
  useEffect(() => {
    map.current = L.map(mapDiv.current).setView(MADRID, 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(map.current);
    layer.current = L.featureGroup().addTo(map.current);
    return () => {
      map.current.remove();
      map.current = null;
    };
  }, []);

  // Poner una chincheta por restaurante encontrado
  useEffect(() => {
    if (!layer.current) return;
    layer.current.clearLayers();
    markers.current = {};
    for (const place of places) {
      // El texto del popup se crea con textContent: nunca se mete HTML que venga de la API
      const box = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = place.name;
      const link = document.createElement("a");
      link.href = BRAND_OF_TYPE[place.type] ? `/menu/${place.brand}` : "/order";
      link.textContent = "View menu";
      box.append(name, document.createElement("br"), place.area, document.createElement("br"), link);

      markers.current[place.id] = L.marker([place.lat, place.lon], {
        title: place.name,
        icon: L.divIcon({
          className: "globo-pin",
          html: TYPE_ICONS[place.type] ?? "📍",
          iconSize: [36, 36],
          iconAnchor: [18, 18],
          popupAnchor: [0, -18],
        }),
      })
        .bindPopup(box)
        .addTo(layer.current);
    }
    if (places.length > 0) map.current.fitBounds(layer.current.getBounds(), { padding: [40, 40], maxZoom: 16 });
  }, [places]);

  // Al pinchar un restaurante de la lista, el mapa va hasta el
  function showPlace(place) {
    map.current.setView([place.lat, place.lon], 16);
    markers.current[place.id]?.openPopup();
    mapDiv.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function nearMe() {
    if (!navigator.geolocation) {
      setInfo("Your browser cannot share your location.");
      return;
    }
    setInfo("Looking for your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here = [pos.coords.latitude, pos.coords.longitude];
        L.circleMarker(here, { radius: 9, color: "#0d5f49", fillColor: "#eec32c", fillOpacity: 1 })
          .addTo(map.current)
          .bindPopup("You are here")
          .openPopup();
        map.current.setView(here, 14);
        setInfo("This is you. Restaurants near you are on the map.");
      },
      () => setInfo("We could not get your location.")
    );
  }

  let status;
  if (info) status = info;
  else if (loading) status = "Searching...";
  else if (error) status = `Please check your search. ${error.message}`;
  else if (places.length === 0) status = "No restaurants found. Try another name, area or type.";
  else status = `${places.length} ${places.length === 1 ? "restaurant" : "restaurants"} found.`;

  return (
    <>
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
              placeholder="e.g. Burger King, Gran Vía..."
              autoComplete="off"
              value={search}
              onChange={(e) => {
                setInfo(null);
                setSearch(e.target.value);
              }}
            />
            <button type="button" onClick={nearMe}>
              📍 Near me
            </button>
          </div>
          <div className="filter-grid">
            <div>
              <FormField id="search-area" label="Area" type="select" options={options?.areas ?? []} placeholder="All areas"
                value={area} onChange={(e) => { setInfo(null); setArea(e.target.value); }} />
            </div>
            <div>
              <FormField id="search-type" label="Type of food" type="select" options={options?.types ?? []} placeholder="All types"
                value={type} onChange={(e) => { setInfo(null); setType(e.target.value); }} />
            </div>
          </div>
        </form>

        {/* Mapa de Madrid con una chincheta en cada restaurante */}
        <div className="map-frame">
          <div id="map" ref={mapDiv}></div>
        </div>
        <p id="map-info" role="status">
          {status}
        </p>

        {/* Lista de restaurantes: al pinchar uno, el mapa va hasta el */}
        <ul className="results-list">
          {places.map((place) => (
            <li key={place.id}>
              <button type="button" onClick={() => showPlace(place)}>
                <span className="cat-icon">{TYPE_ICONS[place.type] ?? "📍"}</span>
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
        <p>
          Found one you like? <Link to="/order">Order it online</Link>.
        </p>
      </section>
    </>
  );
}
