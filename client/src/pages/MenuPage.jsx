<<<<<<< HEAD
// The four menu pages (burgers, pizza, sushi, vegan). In Practice 1 they were four HTML files
// with the same script (js/menu.js); now one component receives the brand as a prop.
// The dishes come from GET /api/menu?restaurant=<brand>.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { DISH_IMAGES } from "../dishImages.js";
import { useFetch } from "../hooks/useFetch.js";

const MENUS = {
  burgerking: { title: "Burger King X Globo", mainTitle: null, extrasTitle: null, combos: true },
  telepizza: { title: "Welcome to Telepizza x Globo", mainTitle: "PIZZAS", extrasTitle: "DRINKS" },
  sushita: { title: "Welcome to Sushita x Globo", mainTitle: "Sushi", extrasTitle: "COMPLEMENTS" },
  honestgreens: { title: "Welcome to Honest Greens x Globo", mainTitle: "Vegan Dishes", extrasTitle: "COMPLEMENTS" },
};

function DishCard({ dish }) {
  const image = DISH_IMAGES[dish.name];
  return (
    <li>
      {image && <img src={image} alt={dish.name} width="180" height="180" />}
      <span className="dish-name">{dish.name.charAt(0).toUpperCase() + dish.name.slice(1)}</span>
      <span className="dish-price">{dish.price.toFixed(2)} €</span>
    </li>
  );
}

function BurgerExtras() {
  return (
    <>
      <section>
        <h2 className="section-title">🍟 Combos</h2>
        <p>Choose one of our two combos and save compared to ordering each item separately:</p>
        <ul className="bk-menu">
          <li>
            <img src="/images/whopper.jpg" alt="Whopper combo" width="180" height="180" />
            <span className="combo-tag">⭐ Combo 1</span>
            <span className="dish-name">Whopper Combo</span>
            <span className="dish-desc">Whopper + Patatas + drink</span>
            <span className="dish-price">9.90 €</span>
          </li>
          <li>
            <img src="/images/long_chicken.jpg" alt="Long Chicken combo" width="180" height="180" />
            <span className="combo-tag">⭐ Combo 2</span>
            <span className="dish-name">Long Chicken Combo</span>
            <span className="dish-desc">Long Chicken + Patatas + drink</span>
            <span className="dish-price">8.90 €</span>
          </li>
        </ul>
      </section>
      <section>
        <h2 className="section-title">Most ordered dishes</h2>
        <p>These are the dishes our users order most often from Burger King:</p>
        <ul>
          <li>Whopper® with fries and a drink</li>
          <li>Long Chicken®</li>
          <li>Crispy chicken nuggets (9 pieces)</li>
          <li>Veggie burger</li>
        </ul>
      </section>
    </>
  );
}

export default function MenuPage({ brand }) {
  const menu = MENUS[brand];
  const { data, error, loading } = useFetch("/api/menu", { restaurant: brand });

  // The menu pages have their own look (theme-burger.css applies to <body class="theme-burger">).
  useEffect(() => {
    document.body.classList.add("theme-burger");
    return () => document.body.classList.remove("theme-burger");
  }, []);

  const dishes = data ?? [];
  const split = Boolean(menu.extrasTitle);
  const isExtra = (d) => d.category === "drink" || d.category === "side";
  const main = split ? dishes.filter((d) => !isExtra(d)) : dishes;
  const extras = split ? dishes.filter(isExtra) : [];

  let status = "";
  if (loading) status = "Loading the menu...";
  else if (error) status = error.status ? `Could not load the menu (error ${error.status}). Please try again later.` : error.message;
  else if (dishes.length === 0) status = "This restaurant has no dishes yet.";

  return (
    <main>
      <section>
        <h1>{menu.title}</h1>
        <p>
          Take a look at the whole menu. When you know what you want, go to{" "}
=======
// MenuPage: la carta de una marca (/menu/burgerking, /menu/telepizza...). Sustituye a
// burgers.html, pizza.html, sushi.html y vegan.html: los platos salen de
// GET /api/dishes?brand=..., y :brand se lee de la direccion con useParams.
import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch.js";
import { useOptions } from "../context/OptionsContext.jsx";
import { euros, labelOf } from "../labels.js";

// Fotos de los platos (estan en client/public/images)
const IMAGES = {
  Whopper: "whopper.jpg",
  Patatas: "patatas_burger.jpg",
  "Big Mac": "burger.jpg",
  McNuggets: "nuggets.jpg",
  McFlurry: "mcflurry.jpg",
  "Veggie Burger": "veggie_burger.jpg",
  "Long Chicken": "long_chicken.jpg",
  "Salmon Maki": "maki_salmon.jpg",
  "Tuna Maki": "maki_tuna.jpg",
  "Veggie Maki": "maki_vegan.jpg",
  "California Roll": "california_roll.jpg",
  "Nigiri with Salmon": "niguiri_salmon.jpg",
  "Nigiri with Tuna": "nigiri_tuna.jpg",
  "Nigiri with Vegetables": "nigiri_vegan.jpg",
  "Soy sauce": "soy_sauce.jpg",
  "Herbal Tea": "herbal_tea.jpg",
  "Japanese Green Tea": "herbal_tea.jpg",
  water: "water.jpg",
  "Hawaiian Pizza": "hawaiana.jpg",
  "Pepperoni Pizza": "peperoni.jpg",
  "Veggie Pizza": "veggie.jpg",
  "Cheese Pizza": "cheese.jpg",
  "Margarita Pizza": "margarita.jpg",
  "Chicken Pizza": "chicken_pizza.jpg",
  "Meat Lovers Pizza": "meat_lover_pizza.jpg",
  "Tuna Pizza": "tuna_pizza.jpg",
  "Coca-Cola": "coca_cola.jpg",
  Beer: "beer.jpg",
  "Quinoa Salad": "quinoa_salad.jpg",
  "Vegan Burger": "vegan_burger.jpg",
  "Green Smoothie": "green_smoothie.jpg",
  "Avocado Toast": "avocado_toast.jpg",
  Kombucha: "kombucha.jpg",
};

// Titulos de cada carta (los de las paginas de la Practica 1)
const PAGES = {
  burgerking: { title: "Burger King X Globo", main: "Menu", extras: null },
  mcdonalds: { title: "McDonald's X Globo", main: "Menu", extras: null },
  telepizza: { title: "Welcome to Telepizza x Globo", main: "PIZZAS", extras: "DRINKS" },
  sushita: { title: "Welcome to Sushita x Globo", main: "Sushi", extras: "COMPLEMENTS" },
  honestgreens: { title: "Welcome to Honest Greens x Globo", main: "Vegan Dishes", extras: "COMPLEMENTS" },
};

function DishList({ dishes }) {
  return (
    <ul className="bk-menu">
      {dishes.map((dish) => (
        <li key={dish.id}>
          {IMAGES[dish.name] && <img src={`/images/${IMAGES[dish.name]}`} alt={dish.name} width="180" height="180" />}
          <span className="dish-name">{dish.name.charAt(0).toUpperCase() + dish.name.slice(1)}</span>
          <span className="dish-price">{euros(dish.price)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function MenuPage() {
  const { brand } = useParams();
  const options = useOptions();
  const page = PAGES[brand];
  // Una marca que no existe no pide nada a la API
  const { data, loading, error } = useFetch(page ? `/dishes?brand=${encodeURIComponent(brand)}` : null);

  if (!page) return <p>Page not found.</p>;

  const dishes = data ?? [];
  // Las bebidas y los acompanamientos van aparte en las cartas que tienen esa seccion
  const isExtra = (d) => page.extras && (d.category === "drink" || d.category === "side");
  const main = dishes.filter((d) => !isExtra(d));
  const extras = dishes.filter(isExtra);

  let status = null;
  if (loading) status = "Loading the menu...";
  else if (error) status = `Could not load the menu (${error.message}). Please try again later.`;
  else if (dishes.length === 0) status = "This restaurant has no dishes yet.";

  return (
    <>
      <section>
        <h1>{page.title}</h1>
        <p>
          Take a look at the whole menu of {labelOf(options?.brands, brand)}. When you know what you want, go to{" "}
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
          <Link className="menu-link" to="/order">
            Order online
          </Link>
          .
        </p>
<<<<<<< HEAD
        {split && <p>Refresh your thirst with our selection of beverages.</p>}
        {!split && <MenuList status={status} dishes={main} />}
        {!split && (
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/order">
              Order now
            </Link>
            <Link className="btn btn-secondary" to="/">
              Back to home
            </Link>
          </div>
        )}
      </section>

      {split && (
        <>
          <section>
            <h2 className="section-title">{menu.mainTitle}</h2>
            <MenuList status={status} dishes={main} />
          </section>
          <section>
            <h2 className="section-title">{menu.extrasTitle}</h2>
            <ul className="bk-menu">
              {extras.map((d) => (
                <DishCard key={d.id} dish={d} />
              ))}
            </ul>
          </section>
        </>
      )}
      {menu.combos && <BurgerExtras />}
    </main>
  );
}

function MenuList({ status, dishes }) {
  return (
    <>
      <p className="list-state" role="status" hidden={!status}>
        {status}
      </p>
      <ul className="bk-menu">
        {dishes.map((d) => (
          <DishCard key={d.id} dish={d} />
        ))}
      </ul>
=======
      </section>
      <section>
        <h2 className="section-title">{page.main}</h2>
        {status && (
          <p className="list-state" role="status">
            {status}
          </p>
        )}
        <DishList dishes={main} />
      </section>
      {page.extras && extras.length > 0 && (
        <section>
          <h2 className="section-title">{page.extras}</h2>
          <DishList dishes={extras} />
        </section>
      )}
      <div className="hero-actions">
        <Link className="btn btn-primary" to="/order">
          Order now
        </Link>
        <Link className="btn btn-secondary" to="/">
          Back to home
        </Link>
      </div>
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    </>
  );
}
