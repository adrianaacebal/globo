# GLOBO food ordering — Practice 2

Authors: Adriana Acebal, María Cuadrado
Resources: **restaurants** (main), dishes, riders, coupons, orders, reviews, complaints, messages

GLOBO is a food-ordering site for restaurant chains in Madrid (Burger King, McDonald's, Sushita,
Telepizza, Honest Greens). Users find a restaurant near them, pick dishes from its menu and place a
delivery or pickup order. Admin pages manage every resource through the REST API.

## Run it

Requires Node 20.6+ (for `--env-file`).

`.npmrc` has `ignore-scripts=true`: `better-sqlite3` already ships SQLite compiled for Windows, macOS and
Linux, and without that line a clean `npm install` tries to compile it again (and fails if Visual Studio
C++ tools are not installed).

    npm install
    cp .env.example .env     -> then write your own JWT_SECRET in .env
    npm run db:reset         -> creates app.db from migrations/ and seed.sql
    npm start                -> open http://localhost:3000

`.env` holds the real values and is never committed; `.env.example` shows the variable names with
fake values:

| Variable | What it is |
|---|---|
| `DATABASE_FILE` | the SQLite file, relative to the project folder (`./app.db`) |
| `JWT_SECRET` | the secret that signs the login tokens (Part B). Use a long random string |

| Script | What it does |
|---|---|
| `npm run db:reset` | deletes the database, runs every migration and inserts the demo rows of `seed.sql` |
| `npm run db:migrate` | runs only the migrations that the database has not run yet (keeps the data) |
| `npm start` / `npm run dev` | starts the server (`dev` restarts it on every save) |
| `npm test` | runs the Jest + Supertest tests on a database in memory (never touches `app.db`) |

The port can be changed with the `PORT` environment variable.

### React app (`client/`)

The React front end (Vite) lives in `client/`. Start the API first (`npm start`, port 3000), then in a
second terminal:

    cd client
    npm install
    npm run dev              -> open http://localhost:5173

Vite forwards every `/api` request to the API on port 3000 (`client/vite.config.js`), so the browser
sees one origin and no CORS set-up is needed. So far it has the Part B pages: **Sign up** and **Log in**
forms (each 400 error under its field, 401 and 409 as a message), the logged-in state in the menu
(`Hello, <name>`) with a **Log out** button, and a protected **My account** page. `client/src/api.js` is
the only place that calls `fetch`, and `client/src/context/AuthContext.jsx` shares the user,
`login()`, `signup()` and `logout()`. The token is kept in `localStorage`, so a reload keeps you
logged in; when the API answers 401 to a request with a token (it expired), the app logs out and
goes to the login page. The other pages of `public/` move to React in Part C.

### Demo users

| Name | Email | Password | Role |
|---|---|---|---|
| Alice | alice@example.com | password123 | admin |
| Bob | bob@example.com | password456 | customer |
| Ana | ana@example.com | password789 | customer |
| Carlos | carlos@example.com | password012 | customer |

Only bcrypt hashes of these passwords are stored (`seed.sql`). On `login.html` type the name, the
email and the password. The admin pages (`restaurants.html`, `dishes.html`…) can only create, edit and
delete after logging in as Alice.

## Project structure

```
src/
  server.js            starts the server (app.listen)
  app.js               builds the Express app: middleware, routers, static files, 404, error handler
  constants.js         fixed lists: brands, areas, types, categories, vehicles, statuses...
  utils.js             normalize (case/accent-insensitive), pickOption, countBy, round2
  pricing.js           welcome code (10 %) and delivery fee rules
  db/connection.js     opens the SQLite database once (foreign keys on, normalize() for searches)
  db/migrate.js        runs the pending migrations (npm run db:migrate / db:reset)
  models/              the only code that runs SQL: one model per resource + usersModel.js;
                       index.js hands the connection to every model, sql.js has the shared CRUD
  routes/              one thin router per resource + checkout.js (web order flow)
  controllers/         the logic of each resource + authController.js and checkoutController.js
  validators/          one schema per resource; common.js validates any body or query
  middleware/          logger, validateId (:id), auth (JWT: requireAuth, requireRole), errors (404, 409, 500)
client/                the React app (Vite): api.js, context/AuthContext.jsx, components/, pages/
migrations/            001_init.sql (one table per resource), 002_users.sql, 003_user_orders.sql,
                       004_auth.sql (password_hash, role, reviews.user_id)
seed.sql               demo rows: 30 restaurants, 38 dishes, 5 riders, 3 coupons, 10 orders,
                       10 reviews, 3 complaints, 3 messages and the demo users
.env.example           the variable names of .env, with fake values
public/                the web pages, CSS, images and browser scripts (public/js/)
tests/                 Jest + Supertest tests (restaurants, dishes, complaints, messages, newResources)
postman/               Postman collection (see Postman below)
MODEL.md               data model and CRUD build order (Session 5)
starter_functions.js   Session 9 lab, part 1 (not used by the app)
```

## Resources

Every resource has its own router (`src/routes/`), controller (`src/controllers/`) and validator
(`src/validators/`). Controllers only talk to the models in `src/models/`, and the models are the only code
that runs SQL: routes → controllers → models → database. For every resource: the `id` is generated by the server and ignored if sent,
unknown fields are stripped, and text is trimmed. Values from fixed lists are accepted in any case
and without accents (`chamberi` → `Chamberí`) and stored with their official spelling.

Everything is saved in the SQLite file `app.db`, so the data survives a restart. `npm run db:reset`
goes back to the demo data.

### Database

One table per resource (`migrations/001_init.sql`), plus `users` (`002_users.sql`) and the order
history of each user (`003_user_orders.sql`: `user_orders` and its lines, `user_order_items`). The
CHECK constraints repeat the rules of the validators, and every relationship is a foreign key:

| Foreign key | ON DELETE | Why |
|---|---|---|
| `orders.restaurant_id` → `restaurants` | RESTRICT | an order is a record of money paid: a restaurant with orders cannot be deleted (409) |
| `orders.rider_id` → `riders` | SET NULL | if a rider leaves, their orders stay, without a rider |
| `reviews.restaurant_id` → `restaurants` | CASCADE | a review only makes sense with its restaurant |
| `user_orders.user_id` → `users` | CASCADE | the history belongs to the account |
| `user_order_items.order_id` → `user_orders` | CASCADE | a line only exists inside its order |

Every value goes through a `?` placeholder. Filters and `/stats` run in SQL (`WHERE … LIKE ?`,
`COUNT`, `SUM`, `AVG`, `GROUP BY`); the search uses `normalize(column) LIKE ?`, a SQL function
registered in `src/db/connection.js`, so it still ignores case and accents. A change to the database
that breaks a rule answers **409** (a repeated unique value, or deleting a restaurant that has orders).

### restaurants (main resource)

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| name | string | required, 2–60 characters |
| brand | closed set | `burgerking` \| `mcdonalds` \| `sushita` \| `telepizza` \| `honestgreens` |
| area | closed set | `Centro` \| `Chamartín` \| `Chamberí` \| `Fuencarral` \| `Moncloa` \| `Retiro` \| `Tetuán` |
| type | closed set | `burger` \| `pizza` \| `sushi` \| `vegan` |
| delivery | boolean | `true` (home delivery) or `false` (pickup only) |
| lat | number | required, −90 to 90 |
| lon | number | required, −180 to 180 |

### dishes

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| name | string | required, 2–60 characters; unique per brand (409 if repeated) |
| brand | closed set | same brands as restaurants |
| category | closed set | `main` \| `side` \| `drink` \| `dessert` |
| price | number | 0.1 to 500, rounded to cents |

### riders

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| name | string | required, 2–60 characters |
| vehicle | closed set | `bike` \| `motorbike` \| `car` |
| area | closed set | same areas as restaurants |
| available | boolean | `true` or `false` |
| rating | number | 0 to 5 |

### coupons

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| code | string | required, 3–20 characters, stored in upper case; unique (409 if repeated) |
| percent | number | whole number, 1 to 90 |
| active | boolean | `true` or `false` |
| orderType | closed set | `all` \| `delivery` \| `pickup` |

An active coupon can be typed in the discount box of `order.html`.

### orders

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| customer | string | required, 2–60 characters |
| restaurantId | number | whole number; the restaurant must exist |
| riderId | number \| null | optional; the rider must exist; a pickup order cannot have one |
| type | closed set | `delivery` \| `pickup` |
| status | closed set | `pending` \| `preparing` \| `on-the-way` \| `delivered` \| `cancelled` |
| total | number | 0 to 1000, rounded to cents |
| paid | boolean | `true` or `false` |

Orders confirmed on `order.html` are also stored here with status `pending`.

### reviews

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| restaurantId | number | whole number; the restaurant must exist |
| author | string | required, 2–40 characters |
| rating | number | whole number, 1 to 5 |
| comment | string | required, 3–300 characters |
| verified | boolean | `true` or `false` |

### complaints

Sent from `complaint.html` ("Report a problem") and managed in `complaints.html`.

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| name | string | required, 2–60 characters |
| email | string | required, valid email, stored in lower case |
| brand | string | one of `burgerking`, `mcdonalds`, `sushita`, `telepizza`, `honestgreens` |
| type | string | one of `delivery`, `food`, `payment`, `other` |
| date | string | `YYYY-MM-DD`, cannot be in the future |
| message | string | required, 10–1000 characters |
| status | string | `open`, `in progress` or `resolved`; `open` if not sent |
| createdAt | string | set by the server, kept on PUT |

### messages

Sent from `contact.html` and managed in `messages.html`.

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| name | string | required, 2–60 characters |
| email | string | required, valid email, stored in lower case |
| subject | string | one of `order`, `restaurant`, `account`, `other` |
| message | string | required, 10–1000 characters |
| status | string | `new`, `read` or `answered`; `new` if not sent |
| createdAt | string | set by the server, kept on PUT |

## Authentication and authorization (Part B)

**Approach: a JWT sent in the `Authorization: Bearer <token>` header.** After sign-up or login the
server answers with a token signed with `JWT_SECRET` (from `.env`, never in the code) that holds only
the user id and role and expires after 2 hours. We chose it over a session cookie because:

- the server keeps no sessions: any request carries everything needed to check it, and a restart of
  the server does not log anybody out (the in-memory sessions of Practice 1 did);
- the pages already sent `Authorization: Bearer` from `public/js/api.js`, and the React app (Part C)
  will do the same from `src/api.js`, while Postman and the tests send the same header;
- a header is not sent automatically by the browser, so there is no cross-site request forgery to
  protect against, as there would be with a cookie.

The cost: a token cannot be cancelled before it expires (logging out just forgets it in the browser),
so the expiry is short, and the user is read again from the database on every request, so a deleted
account stops working at once.

**Passwords** are stored only as bcrypt hashes (`users.password_hash`, cost 10, with a random salt).
Login compares the hash; a wrong password and an unknown email get the same 401, so the login does
not reveal which emails exist.

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | /api/auth/signup | `{ name, email, password }` (password 6–72 characters) | 201 `{ token, user, discountCode, discountPercent }` | 400 (one error per field), 409 (email already used) |
| POST | /api/auth/login | `{ email, password }` | 200 `{ token, user }` | 400, 401 |
| GET | /api/auth/me 🔒 | — | 200 `{ id, name, email, role }` | 401 |

`user` is `{ id, name, email, role }`: the password hash is never sent. Every new account is a
`customer`; a `role` in the body is ignored.

**Authorization rules** (`src/middleware/auth.js`): no token, or a wrong or expired one → **401**;
a valid user who may not do it → **403**.

| What | Who may do it |
|---|---|
| Read anything (`GET`) | everybody |
| Create, edit, delete restaurants, dishes, riders, coupons and orders | admins only |
| Send a complaint or a message (`POST`) | everybody (forms of the web) |
| Edit or delete complaints and messages | admins only |
| Write a review | any logged-in user: the review gets `userId` and `author` **from the token**, never from the body |
| Edit or delete a review | its owner, or an admin |
| Place an order, see the order history | any logged-in user |

## Endpoints

The same seven endpoints exist for every resource: replace `<resource>` with `restaurants`, `dishes`,
`riders`, `coupons`, `orders`, `reviews`, `complaints` or `messages`.

| Method | Path | Query params | Success | Errors |
|---|---|---|---|---|
| GET | /api/restaurants | search, brand, area, type, delivery | 200 | 400 |
| GET | /api/restaurants/stats | same filters | 200 | 400 |
| GET | /api/dishes | search, brand, category, minPrice, maxPrice | 200 | 400 |
| GET | /api/riders | search, vehicle, area, available | 200 | 400 |
| GET | /api/coupons | search, active, orderType | 200 | 400 |
| GET | /api/orders | search, type, status, paid | 200 | 400 |
| GET | /api/reviews | search, restaurantId, rating, verified | 200 | 400 |
| GET | /api/complaints | search, brand, type, status | 200 | 400 |
| GET | /api/messages | search, subject, status | 200 | 400 |
| GET | /api/&lt;resource&gt;/stats | same filters as the list | 200 | 400 |
| GET | /api/&lt;resource&gt;/:id | | 200 | 400 (id not a positive integer), 404 |
| POST | /api/&lt;resource&gt; | | 201 + `Location` | 400, 409 (dishes, coupons) |
| PUT | /api/&lt;resource&gt;/:id | | 200 | 400, 404, 409 (dishes, coupons) |
| PATCH | /api/&lt;resource&gt;/:id | | 200 | 400, 404, 409 (dishes, coupons) |
| DELETE | /api/&lt;resource&gt;/:id | | 204 (no body) | 400, 404 |
| GET | /api/health | | 200 `{ "status": "ok" }` | |

Filters combine (`?type=pizza&delivery=true`). `search` is case-insensitive and ignores accents. It
looks in: `name` (restaurants, dishes, riders), `code` (coupons), `customer` (orders), `author` +
`comment` (reviews), `name` + `email` + `message` (complaints, messages). On dishes, `minPrice`
greater than `maxPrice` is a 400.

Error bodies:

- **400 validation** (body, query or id): `{ "errors": [ { "field": "name", "message": "name is required" } ] }`,
  every problem at once. `PATCH` with no known field → `{ "field": "body", "message": "Send at least one of: ..." }`.
- **400 relation**: an order whose `restaurantId`/`riderId` does not exist, a pickup order with a rider,
  or a review of a restaurant that does not exist (same `errors` array).
- **400 bad JSON**: `{ "error": "Invalid JSON in request body" }`.
- **404**: `{ "error": "Dish not found" }` for an unknown id; `{ "error": "Route GET /x not found" }`
  for an unknown route.
- **409**: `{ "errors": [ { "field": "name", "message": "This brand already has a dish with that name" } ] }`
  or `{ "field": "code", "message": "A coupon with that code already exists" }`.
- **500**: `{ "error": "Internal server error" }` (never a stack trace).

### Examples

**GET /api/restaurants?search=gran via&delivery=true → 200**

```json
[
  { "id": 4, "name": "McDonald's Gran Vía", "brand": "mcdonalds", "area": "Centro", "type": "burger", "delivery": true, "lat": 40.4217486, "lon": -3.7082893 },
  { "id": 12, "name": "Sushita Gran Vía", "brand": "sushita", "area": "Centro", "type": "sushi", "delivery": true, "lat": 40.4217486, "lon": -3.7082893 },
  { "id": 20, "name": "Telepizza Gran Vía", "brand": "telepizza", "area": "Centro", "type": "pizza", "delivery": true, "lat": 40.4217486, "lon": -3.7082893 },
  { "id": 28, "name": "Honest Greens Gran Vía", "brand": "honestgreens", "area": "Centro", "type": "vegan", "delivery": true, "lat": 40.4217486, "lon": -3.7082893 }
]
```

**GET /api/restaurants?delivery=maybe → 400**

```json
{ "errors": [ { "field": "delivery", "message": "delivery must be true or false" } ] }
```

**GET /api/restaurants/stats → 200** (computed on every request, never stored)

```json
{
  "total": 30, "withDelivery": 23,
  "byBrand": { "burgerking": 3, "mcdonalds": 5, "sushita": 8, "telepizza": 8, "honestgreens": 6 },
  "byArea": { "Chamartín": 4, "Tetuán": 8, "Centro": 4, "Moncloa": 4, "Chamberí": 4, "Retiro": 3, "Fuencarral": 3 },
  "byType": { "burger": 8, "sushi": 8, "pizza": 8, "vegan": 6 }
}
```

**GET /api/restaurants/4 → 200**

```json
{ "id": 4, "name": "McDonald's Gran Vía", "brand": "mcdonalds", "area": "Centro", "type": "burger", "delivery": true, "lat": 40.4217486, "lon": -3.7082893 }
```

**GET /api/restaurants/999 → 404**

```json
{ "error": "Restaurant not found" }
```

**POST /api/restaurants → 201**, header `Location: /api/restaurants/31`

```json
// request ("id" and "unknownField" are ignored)
{ "name": "Telepizza Sol", "brand": "telepizza", "area": "Centro", "type": "pizza", "delivery": true, "lat": 40.4169, "lon": -3.7035, "id": 999, "unknownField": "x" }
// response
{ "id": 31, "name": "Telepizza Sol", "brand": "telepizza", "delivery": true, "area": "Centro", "type": "pizza", "lat": 40.4169, "lon": -3.7035 }
```

**POST /api/restaurants with an invalid body → 400** (all problems at once)

```json
// request
{ "name": "", "brand": "kfc", "area": "Paris", "lat": "abc" }
// response
{ "errors": [
  { "field": "name", "message": "name is required" },
  { "field": "brand", "message": "brand must be one of: burgerking, mcdonalds, sushita, telepizza, honestgreens" },
  { "field": "delivery", "message": "delivery is required" },
  { "field": "area", "message": "area must be one of: Centro, Chamartín, Chamberí, Fuencarral, Moncloa, Retiro, Tetuán" },
  { "field": "type", "message": "type is required" },
  { "field": "lat", "message": "lat must be a number" },
  { "field": "lon", "message": "lon is required" }
] }
```

**PUT /api/restaurants/31 → 200** (replaces every field)

```json
// request
{ "name": "Telepizza Puerta del Sol", "brand": "telepizza", "area": "Centro", "type": "pizza", "delivery": false, "lat": 40.4169, "lon": -3.7035 }
// response
{ "id": 31, "name": "Telepizza Puerta del Sol", "brand": "telepizza", "delivery": false, "area": "Centro", "type": "pizza", "lat": 40.4169, "lon": -3.7035 }
```

**PATCH /api/restaurants/31 → 200** (only the fields sent)

```json
// request
{ "area": "Retiro" }
// response
{ "id": 31, "name": "Telepizza Puerta del Sol", "brand": "telepizza", "delivery": false, "area": "Retiro", "type": "pizza", "lat": 40.4169, "lon": -3.7035 }
```

**DELETE /api/restaurants/31 → 204** with an empty body.

The other resources answer in exactly the same way. Below, one real request and response per endpoint for each of them (generated by calling the API on a freshly started server; lists are cut to their first item).

#### dishes

```json
// GET /api/dishes?brand=telepizza&category=main&maxPrice=9 -> 200
[ {"id":21,"name":"Hawaiian Pizza","brand":"telepizza","category":"main","price":8.5}, ... ] (6 items)
// GET /api/dishes/stats -> 200
{"total":38,"averagePrice":5.19,"minPrice":0.5,"maxPrice":10,"byBrand":{"burgerking":{"count":2,"averagePrice":4.5},"mcdonalds":{"count":7,"averagePrice":4.6},"sushita":{"count":11,"averagePrice":4.41},"telepizza":{"count":11,"averagePrice":6.64},"honestgreens":{"count":7,"averagePrice":4.93}},"byCategory":{"main":{"count":24,"averagePrice":6.97},"side":{"count":3,"averagePrice":1.83},"dessert":{"count":1,"averagePrice":3.5},"drink":{"count":10,"averagePrice":2.1}}}
// GET /api/dishes/1 -> 200
{"id":1,"name":"Whopper","brand":"burgerking","category":"main","price":6.5}
// GET /api/dishes/9999 -> 404
{"error":"Dish not found"}
// POST /api/dishes -> 201, Location: /api/dishes/39
// request:  {"name":"Tiramisu","brand":"telepizza","category":"dessert","price":4.5}
{"id":39,"name":"Tiramisu","brand":"telepizza","category":"dessert","price":4.5}
// POST /api/dishes (invalid) -> 400
// request:  {"name":"","brand":"kfc","category":"snack","price":-1}
{"errors":[{"field":"name","message":"name is required"},{"field":"brand","message":"brand must be one of: burgerking, mcdonalds, sushita, telepizza, honestgreens"},{"field":"category","message":"category must be one of: main, side, drink, dessert"},{"field":"price","message":"price must be between 0.1 and 500"}]}
// PUT /api/dishes/39 -> 200
// request:  {"name":"Tiramisu Deluxe","brand":"telepizza","category":"dessert","price":5.9}
{"id":39,"name":"Tiramisu Deluxe","brand":"telepizza","category":"dessert","price":5.9}
// PATCH /api/dishes/39 -> 200
// request:  {"price":4.95}
{"id":39,"name":"Tiramisu Deluxe","brand":"telepizza","category":"dessert","price":4.95}
// DELETE /api/dishes/39 -> 204 (empty body)
```

#### riders

```json
// GET /api/riders?available=true&vehicle=bike -> 200
[ {"id":2,"name":"Javier Ruiz","vehicle":"bike","area":"Chamberí","available":true,"rating":4.5}, ... ] (1 items)
// GET /api/riders/stats -> 200
{"total":5,"available":3,"averageRating":4.46,"byVehicle":{"motorbike":2,"bike":2,"car":1}}
// GET /api/riders/1 -> 200
{"id":1,"name":"Lucía Gómez","vehicle":"motorbike","area":"Centro","available":true,"rating":4.8}
// GET /api/riders/9999 -> 404
{"error":"Rider not found"}
// POST /api/riders -> 201, Location: /api/riders/6
// request:  {"name":"Laura Pérez","vehicle":"bike","area":"Centro","available":true,"rating":4.6}
{"id":6,"name":"Laura Pérez","vehicle":"bike","area":"Centro","available":true,"rating":4.6}
// POST /api/riders (invalid) -> 400
// request:  {"name":"L","vehicle":"plane","rating":9}
{"errors":[{"field":"name","message":"name must be between 2 and 60 characters"},{"field":"vehicle","message":"vehicle must be one of: bike, motorbike, car"},{"field":"area","message":"area is required"},{"field":"available","message":"available is required"},{"field":"rating","message":"rating must be between 0 and 5"}]}
// PUT /api/riders/6 -> 200
// request:  {"name":"Laura Pérez","vehicle":"motorbike","area":"Retiro","available":false,"rating":4.8}
{"id":6,"name":"Laura Pérez","vehicle":"motorbike","area":"Retiro","available":false,"rating":4.8}
// PATCH /api/riders/6 -> 200
// request:  {"available":true}
{"id":6,"name":"Laura Pérez","vehicle":"motorbike","area":"Retiro","available":true,"rating":4.8}
// DELETE /api/riders/6 -> 204 (empty body)
```

#### coupons

```json
// GET /api/coupons?active=true&orderType=delivery -> 200
[]
// GET /api/coupons/stats -> 200
{"total":3,"active":2,"averagePercent":21.67,"byOrderType":{"all":1,"pickup":1,"delivery":1}}
// GET /api/coupons/1 -> 200
{"id":1,"code":"GLOBO20","percent":20,"active":true,"orderType":"all"}
// GET /api/coupons/9999 -> 404
{"error":"Coupon not found"}
// POST /api/coupons -> 201, Location: /api/coupons/4
// request:  {"code":"winter25","percent":25,"active":true,"orderType":"delivery"}
{"id":4,"code":"WINTER25","percent":25,"active":true,"orderType":"delivery"}
// POST /api/coupons (invalid) -> 400
// request:  {"code":"X","percent":95.5,"active":"yes","orderType":"dinner"}
{"errors":[{"field":"code","message":"code must be between 3 and 20 characters"},{"field":"percent","message":"percent must be a whole number"},{"field":"active","message":"active must be true or false"},{"field":"orderType","message":"orderType must be one of: all, delivery, pickup"}]}
// PUT /api/coupons/4 -> 200
// request:  {"code":"WINTER30","percent":30,"active":true,"orderType":"all"}
{"id":4,"code":"WINTER30","percent":30,"active":true,"orderType":"all"}
// PATCH /api/coupons/4 -> 200
// request:  {"active":false}
{"id":4,"code":"WINTER30","percent":30,"active":false,"orderType":"all"}
// DELETE /api/coupons/4 -> 204 (empty body)
```

#### orders

```json
// GET /api/orders?type=delivery&paid=true -> 200
[ {"id":1,"customer":"Alice","restaurantId":4,"riderId":1,"type":"delivery","status":"delivered","total":18.6,"paid":true}, ... ] (1 items)
// GET /api/orders/stats -> 200
{"total":3,"paid":2,"revenue":56.1,"averageTotal":18.7,"byStatus":{"delivered":1,"preparing":1,"on-the-way":1},"byType":{"delivery":2,"pickup":1}}
// GET /api/orders/1 -> 200
{"id":1,"customer":"Alice","restaurantId":4,"riderId":1,"type":"delivery","status":"delivered","total":18.6,"paid":true}
// GET /api/orders/9999 -> 404
{"error":"Order not found"}
// POST /api/orders -> 201, Location: /api/orders/4
// request:  {"customer":"Carlos","restaurantId":4,"riderId":2,"type":"delivery","status":"pending","total":15.4,"paid":false}
{"id":4,"customer":"Carlos","restaurantId":4,"riderId":2,"type":"delivery","status":"pending","total":15.4,"paid":false}
// POST /api/orders (invalid) -> 400
// request:  {"customer":"","restaurantId":"abc","type":"drone","status":"lost","total":5000}
{"errors":[{"field":"customer","message":"customer is required"},{"field":"restaurantId","message":"restaurantId must be a number"},{"field":"type","message":"type must be one of: delivery, pickup"},{"field":"status","message":"status must be one of: pending, preparing, on-the-way, delivered, cancelled"},{"field":"total","message":"total must be between 0 and 1000"},{"field":"paid","message":"paid is required"}]}
// PUT /api/orders/4 -> 200
// request:  {"customer":"Carlos","restaurantId":4,"riderId":null,"type":"pickup","status":"preparing","total":15.4,"paid":true}
{"id":4,"customer":"Carlos","restaurantId":4,"riderId":null,"type":"pickup","status":"preparing","total":15.4,"paid":true}
// PATCH /api/orders/4 -> 200
// request:  {"status":"delivered"}
{"id":4,"customer":"Carlos","restaurantId":4,"riderId":null,"type":"pickup","status":"delivered","total":15.4,"paid":true}
// DELETE /api/orders/4 -> 204 (empty body)
```

#### reviews

```json
// GET /api/reviews?rating=5&verified=true -> 200
[ {"id":1,"restaurantId":4,"author":"Alice","rating":5,"comment":"Fast and hot, the Big Mac was perfect.","verified":true}, ... ] (1 items)
// GET /api/reviews/stats -> 200
{"total":5,"verified":3,"averageRating":3.8,"byRating":{"2":1,"3":1,"4":1,"5":2}}
// GET /api/reviews/1 -> 200
{"id":1,"restaurantId":4,"author":"Alice","rating":5,"comment":"Fast and hot, the Big Mac was perfect.","verified":true}
// GET /api/reviews/9999 -> 404
{"error":"Review not found"}
// POST /api/reviews -> 201, Location: /api/reviews/6
// request:  {"restaurantId":4,"author":"Marta","rating":4,"comment":"Quick delivery and tasty food.","verified":true}
{"id":6,"restaurantId":4,"author":"Marta","rating":4,"comment":"Quick delivery and tasty food.","verified":true}
// POST /api/reviews (invalid) -> 400
// request:  {"restaurantId":4,"author":"","rating":7,"comment":"ok"}
{"errors":[{"field":"author","message":"author is required"},{"field":"rating","message":"rating must be between 1 and 5"},{"field":"comment","message":"comment must be between 3 and 300 characters"},{"field":"verified","message":"verified is required"}]}
// PUT /api/reviews/6 -> 200
// request:  {"restaurantId":4,"author":"Marta","rating":5,"comment":"Even better the second time.","verified":true}
{"id":6,"restaurantId":4,"author":"Marta","rating":5,"comment":"Even better the second time.","verified":true}
// PATCH /api/reviews/6 -> 200
// request:  {"verified":false}
{"id":6,"restaurantId":4,"author":"Marta","rating":5,"comment":"Even better the second time.","verified":false}
// DELETE /api/reviews/6 -> 204 (empty body)
```

#### complaints

```json
// GET /api/complaints?status=open&type=food -> 200
[]
// GET /api/complaints/stats -> 200
{"total":3,"byStatus":{"resolved":1,"in progress":1,"open":1},"byType":{"delivery":1,"food":1,"payment":1},"byBrand":{"telepizza":1,"mcdonalds":1,"sushita":1}}
// GET /api/complaints/1 -> 200
{"id":1,"name":"Alice","email":"alice@example.com","brand":"telepizza","type":"delivery","date":"2026-11-01","message":"The pizza arrived 40 minutes late and cold.","status":"resolved","createdAt":"2026-11-01T15:00:00.000Z"}
// GET /api/complaints/9999 -> 404
{"error":"Complaint not found"}
// POST /api/complaints -> 201, Location: /api/complaints/4
// request:  {"name":"Ana López","email":"Ana@Mail.com","brand":"telepizza","type":"food","date":"2026-11-01","message":"The pizza arrived cold and late."}
{"id":4,"name":"Ana López","email":"ana@mail.com","brand":"telepizza","type":"food","date":"2026-11-01","message":"The pizza arrived cold and late.","status":"open","createdAt":"2026-11-08T17:26:05.541Z"}
// POST /api/complaints (invalid) -> 400
// request:  {"name":"","email":"not-an-email","brand":"kfc","date":"2999-01-01","message":"short"}
{"errors":[{"field":"name","message":"name is required"},{"field":"email","message":"email must be a valid email"},{"field":"brand","message":"brand must be one of: burgerking, mcdonalds, sushita, telepizza, honestgreens"},{"field":"type","message":"type is required"},{"field":"date","message":"date cannot be in the future"},{"field":"message","message":"message must be between 10 and 1000 characters"}]}
// PUT /api/complaints/4 -> 200
// request:  {"name":"Ana López","email":"ana@mail.com","brand":"telepizza","type":"delivery","date":"2026-11-01","message":"The order arrived 40 minutes late.","status":"in progress"}
{"id":4,"name":"Ana López","email":"ana@mail.com","brand":"telepizza","type":"delivery","date":"2026-11-01","message":"The order arrived 40 minutes late.","status":"in progress","createdAt":"2026-11-08T17:26:05.541Z"}
// PATCH /api/complaints/4 -> 200
// request:  {"status":"resolved"}
{"id":4,"name":"Ana López","email":"ana@mail.com","brand":"telepizza","type":"delivery","date":"2026-11-01","message":"The order arrived 40 minutes late.","status":"resolved","createdAt":"2026-11-08T17:26:05.541Z"}
// DELETE /api/complaints/4 -> 204 (empty body)
```

#### messages

```json
// GET /api/messages?subject=order&status=new -> 200
[ {"id":3,"name":"Pedro","email":"pedro@example.com","subject":"order","message":"Can I schedule an order for tomorrow at lunch time?","status":"new","createdAt":"2026-11-07T09:15:00.000Z"}, ... ] (1 items)
// GET /api/messages/stats -> 200
{"total":3,"byStatus":{"answered":1,"read":1,"new":1},"bySubject":{"account":1,"restaurant":1,"order":1}}
// GET /api/messages/1 -> 200
{"id":1,"name":"Carlos","email":"carlos@example.com","subject":"account","message":"How can I change the email of my account?","status":"answered","createdAt":"2026-11-02T10:00:00.000Z"}
// GET /api/messages/9999 -> 404
{"error":"Message not found"}
// POST /api/messages -> 201, Location: /api/messages/4
// request:  {"name":"Luis Gómez","email":"luis@mail.com","subject":"order","message":"Where is my order number 12?"}
{"id":4,"name":"Luis Gómez","email":"luis@mail.com","subject":"order","message":"Where is my order number 12?","status":"new","createdAt":"2026-11-08T17:26:05.559Z"}
// POST /api/messages (invalid) -> 400
// request:  {"name":"","email":"luis@","subject":"spam","message":"hi"}
{"errors":[{"field":"name","message":"name is required"},{"field":"email","message":"email must be a valid email"},{"field":"subject","message":"subject must be one of: order, restaurant, account, other"},{"field":"message","message":"message must be between 10 and 1000 characters"}]}
// PUT /api/messages/4 -> 200
// request:  {"name":"Luis Gómez","email":"luis@mail.com","subject":"account","message":"Please change my account email.","status":"read"}
{"id":4,"name":"Luis Gómez","email":"luis@mail.com","subject":"account","message":"Please change my account email.","status":"read","createdAt":"2026-11-08T17:26:05.559Z"}
// PATCH /api/messages/4 -> 200
// request:  {"status":"answered"}
{"id":4,"name":"Luis Gómez","email":"luis@mail.com","subject":"account","message":"Please change my account email.","status":"answered","createdAt":"2026-11-08T17:26:05.559Z"}
// DELETE /api/messages/4 -> 204 (empty body)
```

## Web order flow (login, menu, order)

These routes are not a resource: they are what `login.html`, `order.html` and the menu pages use.
They live in `src/routes/checkout.js` (outside `/api`). Logging in returns a `token` (the same JWT as
`/api/auth/login`); the browser keeps it and `apiRequest` sends it as `Authorization: Bearer <token>`.
Routes marked 🔒 answer `401 { "error": "You need to log in", "needLogin": true }` without a valid token.
Sessions are kept in memory, so after a restart users have to log in again.

| Method | Path | What it does | Success | Errors |
|---|---|---|---|---|
| POST | /login | `{ name, email, password }`. Unknown email → registers the user and gives a one-time welcome code `GLOBO-XXXXXX` (10 %). Known email → checks name and password. | 201 (new) / 200 | 400 (name, email, password ≥ 6 chars), 401 |
| GET | /menu?restaurant=Telepizza | Full menu (dishes) of the brand | 200 | 400 (missing), 404 |
| POST | /order 🔒 | `{ restaurant, location, type }`: checks the brand has a restaurant in that area | 201 | 400 (lists the available areas), 404 |
| POST | /order/total | `{ restaurant, items: [{ dish, quantity }], type, travelMinutes, discountCode }`: price breakdown, saves nothing | 200 | 400, 404 (unknown dish) |
| POST | /orders 🔒 | Same body + `password`, `location`, `payment`: confirms the order | 201 | 400, 401 (wrong password), 404 |
| GET | /orders 🔒 | Order history of the logged-in user, newest first | 200 | 401 |

Price rules (`src/pricing.js`, `checkoutController.js`):

- `subtotal` = sum of dish price × quantity (prices come from `/api/dishes`, never from the browser).
- Delivery fee: 5 % of the subtotal if the trip takes 15 minutes or less, 7 % if longer; 0 for pickup.
- Discount on subtotal + delivery fee: an **active coupon** from `/api/coupons` valid for that order
  type (can be reused), or the user's own **welcome code** (10 %, only once).
- `total` = subtotal + delivery fee − discount, rounded to cents.

A confirmed order is saved in the user's history (tables `user_orders` and `user_order_items`) and also created in
`/api/orders` with status `pending`, `riderId: null` and `paid: true` only when paying by card, so it
can be managed from `orders.html`.

## Tests

`npm test` runs 89 Jest + Supertest tests against the app (without opening a port, because
`src/app.js` does not call `listen`). `tests/setupEnv.js` sets `DATABASE_FILE=:memory:`, so every test
file gets its own fresh database built from the migrations and the seed:

| File | What it covers |
|---|---|
| `tests/restaurants.test.js` | full CRUD of restaurants, brand filter, 400/404 |
| `tests/dishes.test.js` | CRUD of dishes, `minPrice > maxPrice`, 409 duplicates |
| `tests/complaints.test.js` | CRUD, filters, stats, default status, email in lower case, `createdAt` kept on PUT |
| `tests/messages.test.js` | CRUD, filters, search, stats, default status, empty PATCH |
| `tests/newResources.test.js` | CRUD of riders, coupons, orders and reviews; relations (400) and duplicate coupon (409); restaurant search, filters and `/stats` |
| `tests/auth.test.js` | sign-up (hash stored, 400, 409), login (200, 401), `/api/auth/me` with a missing, forged or expired token (401), admin-only routes (401 / 403), review owner rules, old web login |

The CRUD tests log in as the admin first (`tests/helpers.js`), because creating, editing and deleting need a token.

## Postman

1. In Postman: **Import** → choose `postman/globo.postman_collection.json` (Collection v2.1).
2. Start a fresh server: `npm run db:reset`, then `npm start`.
3. Open the collection → **Run** → run all folders in order.

The collection variable `baseUrl` is `http://localhost:3000/api`, so every request reads
`{{baseUrl}}/<resource>`; `siteUrl` (`http://localhost:3000`) is used for the login and order flow.
It has 12 folders: `0. Health`, `0b. Auth` (sign-up, login, the protected `GET /auth/me`, and the
401 and 403 cases), one CRUD folder per resource (`1. Restaurants` … `8. Messages`),
`9. Login and orders` and `10. Errors` (unknown route, bad JSON, and `GET /src/app.js` returning 404
to show the server code cannot be downloaded). Each CRUD folder creates an item first and saves its
id in a variable (`restaurantId`, `riderId`…), then gets, replaces and deletes it. It also includes
invalid POSTs showing the 400 error array, the filters and every `/stats`. Every request has tests
(`pm.test`). `0b. Auth` logs in as the admin and saves the token in `{{token}}`; the collection sends
it as a Bearer token in every request (its **Authorization** tab), and the requests that must run
without a login use **No Auth**.

`postman/collections/Globo API/` (plus `postman/globals/` and `.postman/`) is the same API saved in
Postman's newer folder format by the Postman app. It is a shorter copy: folders 0–7 only (no
messages, no login/order flow, no errors folder) and complaints without PUT/PATCH/DELETE. Use the
`.json` file for the full run.

## Front end

The pages live in `public/` and are served by Express: open them at `http://localhost:3000`, never by
double-clicking the file. `public/js/api.js` holds `apiRequest(method, path, body)`, the only place
that calls `fetch`. Each page has its own script in `public/js/`.

| Page | Script | Endpoints |
|---|---|---|
| `restaurants.html` | `crud.js` + `restaurants.js` | `GET /api/restaurants?search=&brand=&area=&type=&delivery=`, `GET /api/restaurants/stats`, `POST`, `PUT /:id`, `DELETE /:id` |
| `dishes.html` | `crud.js` + `dishes.js` | `/api/dishes` (list with filters, stats, POST, PUT, DELETE) |
| `riders.html` | `crud.js` + `riders.js` | `/api/riders` (list with filters, stats, POST, PUT, DELETE) |
| `coupons.html` | `crud.js` + `coupons.js` | `/api/coupons` (list with filters, stats, POST, PUT, DELETE) |
| `orders.html` | `crud.js` + `orders.js` | `/api/orders` (list with filters, stats, POST, PUT, DELETE) |
| `reviews.html` | `crud.js` + `reviews.js` | `/api/reviews` (list with filters, stats, POST, PUT, DELETE) |
| `complaints.html` | `crud.js` + `complaints.js` | `/api/complaints` (list with filters, stats, POST, PUT, DELETE) |
| `messages.html` | `crud.js` + `messages.js` | `/api/messages` (list with filters, stats, POST, PUT, DELETE) |
| `complaint.html` | `sendForm.js` + `complaint.js` | `POST /api/complaints` |
| `contact.html` | `sendForm.js` + `contact.js` | `POST /api/messages` |
| `search.html` | `search.js` | `GET /api/restaurants?search=&area=&type=` (Leaflet map + list) |
| `order.html` | `order.js` | `GET /api/restaurants`, `GET /menu`, `POST /order`, `POST /order/total`, `POST /orders` |
| `login.html` | `login.js` | `POST /login`, `GET /orders` |
| `burgers`, `pizza`, `sushi`, `vegan.html` | `menu.js` | `GET /menu?restaurant=` |
| `index.html` | — | home page; its side menu links to every other page |

`exercises.js` (Session 9 lab, part 2: FizzBuzz and other exercises) is loaded by `index.html`,
`login.html`, `order.html` and `complaint.html`; it only prints to the browser console and does not
change the page. Styles are in `public/css/styles.css` (the four menu pages also load
`theme-burger.css`), dish photos in `public/images/`.

`crud.js` is shared by the eight admin pages: it shows a loading, an error and an empty state, checks
the form in the browser before sending it, shows each 400 message under its field, and updates the
list after a create, edit or delete without reloading. Lists are built with `createElement` +
`textContent` and shown with `replaceChildren`. Fixed lists (brands, areas, categories, vehicles,
statuses…) are `<select>` elements in the HTML with exactly the values the validators accept.

## Design decisions

- **Invalid query parameters are rejected with 400**, with the same `{ errors: [ { field, message } ] }`
  shape as the body. Ignoring them would return the full list and the user would think the filter
  worked. Unknown query parameters are ignored, because they cannot be wrong.
- **`express.static` is mounted after the `/api` routers and before the JSON 404 and the error
  handler**, and only serves `public/`. API paths are matched first, so a file can never hide an
  endpoint; unknown routes still reach the JSON 404; and the server code (`src/`) and the database
  cannot be downloaded.
- **Searching and filtering happen on the server**: the browser only downloads the matching items,
  the rules (case and accent-insensitive search, valid values) live in one place, and `/stats` uses
  exactly the same filters. Since Practice 2 the database does the filtering, and the pages did not change.
- Orders, reviews and coupons check their relations in the controller (the restaurant or rider must
  exist, coupon codes are unique), because validators only look at the body, not at the data.

## AI

See AI/ai-report.docx.
