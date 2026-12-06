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
          <Link className="menu-link" to="/order">
            Order online
          </Link>
          .
        </p>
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
    </>
  );
}
