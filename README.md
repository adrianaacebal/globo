<<<<<<< HEAD
# GLOBO food ordering — Practice 2 (full stack)
=======
# GLOBO food ordering — Practice 2
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

Authors: Adriana Acebal, María Cuadrado
Resources: **restaurants** (main), dishes, riders, coupons, orders, reviews, complaints, messages, plus users

GLOBO is a food-ordering site for restaurant chains in Madrid (Burger King, McDonald's, Sushita,
Telepizza, Honest Greens). Users find a restaurant near them, pick dishes from its menu and place a
delivery or pickup order. Admins manage every resource.

Practice 2 takes the Practice 1 API three steps further:

| Part | What changed | Where |
|---|---|---|
| A · Database | The in-memory store is now a **SQLite** database (better-sqlite3): numbered migrations, a seed, one model per resource | `migrations/`, `seed.sql`, `src/db/`, `src/models/` |
| B · Auth | **Sign-up and login** with bcrypt-hashed passwords and JWT; rules for who may do what (401 / 403) | `src/routes/auth.js`, `src/middleware/auth.js`, `src/controllers/authController.js` |
| C · React | The `public/` pages are now a **Vite + React** app; every `<select>` is filled from the API | `client/` |
| D · AI report | How we worked with AI | `AI/ai-report-p2.docx` (Practice 1 report unchanged in `AI/ai-report.docx`) |

## Run it

<<<<<<< HEAD
Requires Node 20.6+ (for `--env-file`). Two terminals: the API and the React app.
=======
Requires Node 20.6+ (for `--env-file`).

`.npmrc` has `ignore-scripts=true`: `better-sqlite3` already ships SQLite compiled for Windows, macOS and
Linux, and without that line a clean `npm install` tries to compile it again (and fails if Visual Studio
C++ tools are not installed).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

    npm install                    # API dependencies (express, better-sqlite3, bcrypt, jsonwebtoken)
    cp .env.example .env           # then edit .env: put a long random JWT_SECRET (see below)
    npm run db:reset               # creates app.db from migrations/ + seed.sql
    npm start                      # API on http://localhost:3000

    cd client
    npm install
<<<<<<< HEAD
    npm run dev                    # React app on http://localhost:5173  <- open this one

In development Vite forwards every `/api` request to Express (`client/vite.config.js`), so the browser
sees a single origin and there is no CORS to configure. `npm run build` (from the root) builds the React
app into `client/dist/`; when that folder exists, `npm start` also serves the app at
http://localhost:3000.

| Script (root) | What it does |
|---|---|
| `npm start` | `node --env-file=.env src/server.js`: applies pending migrations and starts the API |
| `npm run dev` | the same with `--watch` (restarts on save) |
| `npm run db:migrate` | applies the migrations that have not run yet (tracked in the `schema_migrations` table) |
| `npm run db:reset` | deletes the database file and rebuilds it: every migration, then `seed.sql` |
| `npm test` | Jest + Supertest (each test file gets its own in-memory database) |
| `npm run client` / `npm run build` | `npm run dev` / `npm run build` inside `client/` |

### .env (secrets stay out of the repository)

`.env` is in `.gitignore` (as are `*.db` and `*.db-journal`) and is never committed. `.env.example` is
committed with the variable names and **fake** values:

| Variable | `.env.example` | In your `.env` |
|---|---|---|
| `DATABASE_FILE` | `./app.db` | `./app.db` |
| `JWT_SECRET` | `change-me` | a long random string: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | `3000` | `3000` |

The server refuses to start without `DATABASE_FILE` and `JWT_SECRET`. The signing secret is only ever
read from `process.env`, never written in the code.

### Demo users (created by `seed.sql`)

| Email | Password | Role | Can |
|---|---|---|---|
| `admin@globo.com` | `admin1234` | admin | everything: manage every resource |
| `alice@example.com` | `alice1234` | customer | order, see her order history, write reviews and edit/delete her own; has the unused welcome code `GLOBO-A11CE5` |

Anyone can create more customer accounts from the sign-up form.
=======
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
sees one origin and no CORS set-up is needed. The React app is the whole web: see **Front end** below.

### Demo users

| Name | Email | Password | Role |
|---|---|---|---|
| Alice | alice@example.com | password123 | admin |
| Bob | bob@example.com | password456 | customer |
| Ana | ana@example.com | password789 | customer |
| Carlos | carlos@example.com | password012 | customer |

Only bcrypt hashes of these passwords are stored (`seed.sql`). Log in as Alice to see the **Manage**
pages in the menu; log in as Bob to order, write reviews and see an order history.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

## Project structure

```
.env.example           variable names with fake values (.env itself is never committed)
migrations/            001_init.sql (one table per resource), 002_users.sql, 003_order_history.sql, 004_review_owner.sql
seed.sql               demo rows (30 restaurants, 45 dishes, 8 riders, 5 coupons, 12 orders, 11 reviews...) and 2 demo users
src/
<<<<<<< HEAD
  server.js            checks .env, applies pending migrations, app.listen
  app.js               Express app: middleware, /api routers, (client/dist if built), JSON 404, error handler
  constants.js         fixed lists: brands, areas, types, categories, vehicles, statuses... (also served by /api/options)
  utils.js             normalize (case/accent-insensitive), pickOption, brandKeyFromName, round2
  pricing.js           welcome code (10 %) and delivery fee rules
  db/connection.js     opens the SQLite file ONCE, turns on foreign_keys, registers unaccent() for searches
  db/migrate.js        runs pending migrations (db:migrate) or rebuilds everything (db:reset)
  models/              THE ONLY CODE THAT RUNS SQL: index.js hands the connection to every model
    helpers.js         buildWhere / countBy / createCrud (column names from code, values always as ?)
    <resource>Model.js one per resource (list + stats in SQL), plus usersModel.js
  middleware/          logger, validateId (:id), auth (requireAuth, requireRole, optionalAuth), errors (404 + SQLite constraint errors + 500)
  routes/              one router per resource + auth.js, checkout.js (order flow), options.js
  controllers/         validation + model calls + status codes; authController, checkoutController, optionsController
  validators/          one schema per resource; common.js validates any body or query
client/                the React app (Vite) — see "Front end"
tests/                 Jest + Supertest: CRUD of every resource, auth, authorization, checkout, database rules
=======
  server.js            starts the server (app.listen)
  app.js               builds the Express app: middleware, routers, 404, error handler
  constants.js         fixed lists: brands, areas, types, categories, vehicles, statuses...
  utils.js             normalize (case/accent-insensitive), pickOption, countBy, round2
  pricing.js           welcome code (10 %) and delivery fee rules
  db/connection.js     opens the SQLite database once (foreign keys on, normalize() for searches)
  db/migrate.js        runs the pending migrations (npm run db:migrate / db:reset)
  models/              the only code that runs SQL: one model per resource + usersModel.js;
                       index.js hands the connection to every model, sql.js has the shared CRUD
  routes/              one thin router per resource + auth.js, checkout.js (order flow) and options.js
  controllers/         the logic of each resource + authController.js and checkoutController.js
  validators/          one schema per resource; common.js validates any body or query
  middleware/          logger, validateId (:id), auth (JWT: requireAuth, requireRole), errors (404, 409, 500)
client/                the React app (Vite), the whole web: see Front end below
migrations/            001_init.sql (one table per resource), 002_users.sql, 003_user_orders.sql,
                       004_auth.sql (password_hash, role, reviews.user_id)
seed.sql               demo rows: 30 restaurants, 38 dishes, 5 riders, 3 coupons, 10 orders,
                       10 reviews, 3 complaints, 3 messages and the demo users
.env.example           the variable names of .env, with fake values
tests/                 Jest + Supertest tests (restaurants, dishes, complaints, messages, newResources, auth)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
postman/               Postman collection (see Postman below)
MODEL.md               data model and CRUD build order (Practice 1, Session 5)
```

`public/`, `src/data/store.js`, `src/data/seed.js`, `data/users.json` and `src/sessions.js` were removed in
Practice 2 (they are still in the git history).

## Database (Part A)

The request path is the one of the SQL lab: **routes → controllers → models → database**. Controllers
keep calling the same method names they used with the Practice 1 store (`findById`, `create`,
`replace`, `update`, `remove`) plus `list(filters)` and `stats(filters)`; only the models talk SQL.

- **One table per resource** with an `INTEGER PRIMARY KEY id` and the same rules the validators enforce:
  `NOT NULL`, `UNIQUE` (coupon code, dish name per brand, user email) and `CHECK` for every closed set
  and range. Booleans are `INTEGER` 0/1; the models return `true`/`false`, so the JSON did not change.
- **Foreign keys**, each with a reasoned `ON DELETE`:

| Foreign key | ON DELETE | Why |
|---|---|---|
| `orders.restaurant_id → restaurants` | RESTRICT | an order is a money record: a restaurant with orders cannot be deleted (409) |
| `orders.rider_id → riders` | SET NULL | the order stays, just without a rider (Practice 1 did this by hand) |
| `orders.user_id → users` | SET NULL | deleting an account keeps the restaurant's order but forgets who made it |
| `order_items.order_id → orders` | CASCADE | the lines of an order disappear with it |
| `order_items.dish_id → dishes` | SET NULL | old orders keep `dish_name` and `unit_price` (what was actually paid) |
| `reviews.restaurant_id → restaurants` | CASCADE | a review only makes sense next to its restaurant |
| `reviews.user_id → users` | SET NULL | the review stays; only an admin can change it from then on |

- `users` has its own migration (`002_users.sql`). Orders placed from the web now live in `orders` +
  `order_items` (`003`), instead of inside `data/users.json`; reviews got their owner in `004`.
- **Every value goes through a `?` placeholder.** Table and column names are only ever written in the
  models; a search like `' OR 1=1 --` is just text (there is a test for it).
- **Filters and `/stats` run in SQL**: `WHERE brand = ? AND unaccent(name) LIKE ?`, `COUNT`, `SUM`,
  `AVG`, `GROUP BY`. `unaccent()` is the Practice 1 `normalize()` registered as an SQL function in
  `src/db/connection.js`, so `?search=chamberi` still finds `Chamberí`.
- A change that breaks a constraint only the database can see becomes a clean answer in
  `middleware/errors.js`: `UNIQUE` → 409, foreign key / RESTRICT → 409, `CHECK` → 400.
- `npm run db:reset` rebuilds everything from a clean clone; `npm start` applies any pending migration.

## Authentication and authorization (Part B)

**Approach: a JWT sent in the `Authorization: Bearer <token>` header.** Why:

- The API is stateless: the token is signed with `JWT_SECRET` and checked on every request, with no
  session table. Practice 1 kept sessions in a `Map` in memory, so every restart logged everyone out.
- It is the same header the Practice 1 pages already sent, and it works the same from React, Postman
  and the tests. A cookie would need extra CSRF protection for the state-changing routes.
- The React app keeps the token in `localStorage` (simple, survives a reload). The trade-off is that a
  script injected in the page could read it; React escapes everything we render and we never use
  `dangerouslySetInnerHTML`, and tokens expire after **2 hours**.
- The token holds only the user id (`sub`). The role is read from the database on every request, so
  changing a role or deleting a user takes effect immediately.
- **Passwords are stored only as bcrypt hashes** (cost 10, salted). Login gives the same 401 message
  for "unknown email" and "wrong password", so the form cannot be used to discover accounts.

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | /api/auth/signup | `{ name, email, password }` (password 8–72 chars) | 201 `{ token, user }` | 400 per field, 409 email taken |
| POST | /api/auth/login | `{ email, password }` | 200 `{ token, user }` | 400, 401 |
| GET | /api/auth/me 🔒 | | 200 `user` | 401 |

`user` is `{ id, name, email, role, discountCode, discountPercent }` (never the hash). Every new account is
a `customer`: a `role` sent in the body is ignored.

**Who may do what** — no token (or an invalid/expired one) → **401**; logged in but not allowed → **403**:

| Resource | Read (GET) | Create (POST) | Edit / delete (PUT, PATCH, DELETE) |
|---|---|---|---|
| restaurants, dishes | anyone | admin | admin |
| riders, coupons, orders | admin | admin | admin |
| complaints, messages | admin | **anyone** (public forms) | admin |
| reviews | anyone | any logged-in user | **the owner or an admin** (403 otherwise) |
| /api/checkout/* (order flow, history) | logged-in user | logged-in user | — |

The owner of a review and of a web order always comes from the token (`req.user`), never from the
request body. A customer cannot mark their own review as `verified` (only an admin can).

## Resources

Every resource has its own router (`src/routes/`), controller (`src/controllers/`) and validator
<<<<<<< HEAD
(`src/validators/`). Controllers only talk to the models in `src/models/` (SQLite; see Database). For every resource: the `id` is generated by the server and ignored if sent,
unknown fields are stripped, and text is trimmed. Values from fixed lists are accepted in any case
and without accents (`chamberi` → `Chamberí`) and stored with their official spelling.

Everything is stored in the SQLite file (`DATABASE_FILE`), so changes survive a restart;
`npm run db:reset` goes back to the demo data of `seed.sql`.
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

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

<<<<<<< HEAD
An active coupon can be typed in the discount box of the order page.
=======
An active coupon can be typed in the discount box of the **Order online** page.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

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

<<<<<<< HEAD
Orders placed from the order page are also stored here with status `pending`; they also carry
`userId` (the customer's account) and `createdAt`, which PUT/PATCH never change.
=======
Orders confirmed on the **Order online** page are also stored here with status `pending`.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

### reviews

| Field | Type | Rules |
|---|---|---|
| id | number | server-generated, ignored if sent |
| restaurantId | number | whole number; the restaurant must exist |
| author | string | required, 2–40 characters |
| rating | number | whole number, 1 to 5 |
| comment | string | required, 3–300 characters |
| verified | boolean | `true` or `false` (only an admin can set it to `true`) |
| userId | number | read-only: the account that wrote it (set from the token) |

### complaints

Sent from **Report a problem** (`/report`) and managed in **Manage complaints**.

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

Sent from **Contact us** (`/contact`) and managed in **Manage messages**.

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
- the Practice 1 pages already sent `Authorization: Bearer` from their `api.js`, and the React app
  does the same from `client/src/api.js`, while Postman and the tests send the same header;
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

The same seven endpoints exist for every resource (who may call each one: see the table in Part B): replace `<resource>` with `restaurants`, `dishes`,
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
| DELETE | /api/&lt;resource&gt;/:id | | 204 (no body) | 400, 404, 409 (restaurant that still has orders) |
| GET | /api/options | | 200: the fixed lists for every `<select>` (`{ brands: [{ value, label }], areas, ... }`) | |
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
- **401 / 403**: `{ "error": "You need to log in to do this", "needLogin": true }` / `{ "error": "Only admin users can do this" }`.
- **500**: `{ "error": "Internal server error" }` (never a stack trace).

### Examples

The write examples (POST, PUT, PATCH, DELETE) need the admin token: `Authorization: Bearer <token>` from
`POST /api/auth/login` with `admin@globo.com` / `admin1234`.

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

**GET /api/restaurants/stats → 200** (computed by SQL on every request: COUNT, SUM, GROUP BY)

```json
{
  "total": 30, "withDelivery": 23, "pickupOnly": 7,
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

<<<<<<< HEAD
## Web order flow (menu, order, history)

These routes are what the order page and the menu pages use. In Practice 1 they lived outside `/api`
(`/login`, `/menu`, `/order`, `/orders`); they moved under `/api` so the Vite proxy forwards them, and
`/login` became `/api/auth/*`. 🔒 = needs a token (401 otherwise).

| Method | Path | What it does | Success | Errors |
|---|---|---|---|---|
| GET | /api/menu?restaurant=Telepizza | Full menu (dishes) of the brand | 200 | 400 (missing), 404 |
| POST | /api/checkout/validate 🔒 | `{ restaurant, location, type }`: the brand has a restaurant in that area (and it delivers, for delivery) | 200 | 400 (lists the available areas), 404 |
| POST | /api/checkout/total | `{ restaurant, items: [{ dish, quantity }], type, travelMinutes, discountCode }`: price breakdown, saves nothing | 200 | 400, 404 (unknown dish) |
| POST | /api/checkout 🔒 | Same body + `password` (checked against the bcrypt hash), `location`, `payment` (`cash`/`card`): places the order | 201 | 400 (wrong password, invalid code...), 404 |
| GET | /api/checkout/orders 🔒 | Order history of the logged-in user, newest first, each with its dishes | 200 | 401 |
=======
## Order flow (checkout) and options

These routes are not a resource: they are what the **Order online** and **My account** pages use.
They live in `src/routes/checkout.js`, under `/api/checkout`. Routes marked 🔒 need the JWT of
`/api/auth/login` and answer `401 { "error": "You need to log in", "needLogin": true }` without a valid
one. The menu of a brand is `GET /api/dishes?brand=telepizza`.

| Method | Path | What it does | Success | Errors |
|---|---|---|---|---|
| GET | /api/options | Every fixed list for the `<select>`s: `brands`, `areas`, `types`, `categories`, `orderTypes`, `vehicles`, `orderStatuses`, `couponOrderTypes`, `complaintTypes`, `complaintStatuses`, `messageSubjects`, `messageStatuses`, `ratings`, each `[{ value, label }]` | 200 | — |
| POST | /api/checkout/order 🔒 | `{ restaurant, location, type }`: checks the brand has a restaurant in that area | 201 | 400 (lists the available areas), 404 |
| POST | /api/checkout/order/total | `{ restaurant, items: [{ dish, quantity }], type, travelMinutes, discountCode }`: price breakdown, saves nothing | 200 | 400, 404 (unknown dish) |
| POST | /api/checkout/orders 🔒 | Same body + `password`, `location`, `payment`: confirms the order | 201 | 400, 401 (wrong password), 404 |
| GET | /api/checkout/orders 🔒 | Order history of the logged-in user, newest first | 200 | 401 |
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

Price rules (`src/pricing.js`, `checkoutController.js`):

- `subtotal` = sum of dish price × quantity (prices come from the database, never from the browser).
- Delivery fee: 5 % of the subtotal if the trip takes 15 minutes or less, 7 % if longer; 0 for pickup.
- Discount on subtotal + delivery fee: an **active coupon** valid for that order type (can be reused),
  or the user's own **welcome code** (10 %, only once).
- `total` = subtotal + delivery fee − discount, rounded to cents.

<<<<<<< HEAD
A placed order is one row in `orders` (`status: pending`, `user_id` = the logged-in user, `paid` only when
paying by card) plus one row per dish in `order_items`, written in a single transaction. Admins see
it in the orders page (marked 🌐 web).

## Tests

`npm test` runs **93** Jest + Supertest tests against the app without opening a port. `tests/setup.js`
sets `DATABASE_FILE=:memory:`, so every test file gets a fresh database built from the real migrations
and `seed.sql`. `tests/helpers.js` logs in as a demo user.
=======
A confirmed order is saved in the user's history (tables `user_orders` and `user_order_items`) and also created in
`/api/orders` with status `pending`, `riderId: null` and `paid: true` only when paying by card, so it
can be managed from **Manage orders**.

## Tests

`npm test` runs 90 Jest + Supertest tests against the app (without opening a port, because
`src/app.js` does not call `listen`). `tests/setupEnv.js` sets `DATABASE_FILE=:memory:`, so every test
file gets its own fresh database built from the migrations and the seed:
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

| File | What it covers |
|---|---|
| `tests/restaurants.test.js` | full CRUD of restaurants, brand filter, 400/404 |
| `tests/dishes.test.js` | CRUD of dishes, `minPrice > maxPrice`, 409 duplicates |
| `tests/complaints.test.js` | CRUD, filters, stats, default status, email in lower case, `createdAt` kept on PUT |
| `tests/messages.test.js` | CRUD, filters, search, stats, default status, empty PATCH |
| `tests/newResources.test.js` | CRUD of riders, coupons, orders and reviews; relations (400) and duplicate coupon (409); restaurant search, filters and `/stats` |
<<<<<<< HEAD
| `tests/auth.test.js` | sign-up (hash stored, role ignored, 400/409), login (401), `/me`; 401 vs 403 on admin routes; review ownership; RESTRICT and SET NULL; SQL injection; the whole checkout flow and the one-time welcome code |
=======
| `tests/auth.test.js` | sign-up (hash stored, 400, 409), login (200, 401), `/api/auth/me` with a missing, forged or expired token (401), admin-only routes (401 / 403), review owner rules, `/api/options`, the checkout flow |

The CRUD tests log in as the admin first (`tests/helpers.js`), because creating, editing and deleting need a token.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

## Postman

1. In Postman: **Import** → choose `postman/globo.postman_collection.json` (Collection v2.1).
<<<<<<< HEAD
2. `npm run db:reset` and `npm start`.
3. Open the collection → **Run** → run all folders in order (112 requests, 232 tests, all passing).

The collection uses **Bearer auth at collection level** with `{{token}}`. Folder `0b. Auth` signs up a new
customer, shows the 400 / 401 / 409 errors, logs in as the demo customer (`{{customerToken}}`) and as the
demo admin (`{{token}}`), and then shows one protected request **without a token (401)**, **as a customer
(403)** and **as the admin (201)**. After that every CRUD folder (`1. Restaurants` … `8. Messages`) runs as
the admin: each creates an item, saves its id (`restaurantId`, `riderId`…), gets, replaces and deletes it,
and shows the invalid POSTs, the filters and every `/stats`. `9. Web order flow` runs the checkout as
the customer and `10. Errors` covers unknown routes, bad JSON, a forged token and a search with SQL in it.

`postman/collections/Globo API/` (plus `postman/globals/` and `.postman/`) is an older, shorter copy saved
by the Postman app in its folder format (Practice 1, no auth). Use the `.json` file.

## Front end (Part C)

`client/` is a Vite + React app (`npm create vite@latest client -- --template react`) that replaces every
page of `public/`. React Router gives each old page its own URL; the stylesheets of Practice 1
(`styles.css`, `theme-burger.css`) are imported unchanged in `main.jsx`, plus a small `react.css`.

| Practice 1 page | React | Endpoints |
|---|---|---|
| `index.html` | `pages/Home.jsx` (`/`) | — |
| `burgers`, `pizza`, `sushi`, `vegan.html` | `pages/MenuPage.jsx` (one component, the brand is a prop) | `GET /api/menu` |
| `search.html` | `pages/Search.jsx` (Leaflet map) | `GET /api/restaurants?search=&area=&type=` |
| `login.html` | `pages/Login.jsx`: **log-in and sign-up forms** with an error under each field; when logged in, welcome code, logout and order history | `/api/auth/*`, `GET /api/checkout/orders` |
| `order.html` | `pages/Order.jsx` + `components/OrderTracker.jsx` | `GET /api/restaurants`, `GET /api/menu`, `/api/checkout/*` |
| `contact.html`, `complaint.html` | `pages/Contact.jsx`, `pages/Complaint.jsx` (`components/SendForm.jsx`) | `POST /api/messages`, `POST /api/complaints` |
| the 8 admin pages | `pages/admin/*Page.jsx`, each a config for `components/CrudPage.jsx` (the React `crud.js`) | `/api/<resource>` list, stats, POST, PUT, DELETE |

- **`src/api.js` is the only place that calls `fetch`**: it builds the URL and query string, sends the token,
  checks `response.ok` and returns the JSON or throws an `ApiError` with the status and the field errors.
- **`context/AuthContext.jsx`** (`useContext`) shares the user, `login()`, `signup()` and `logout()` with the
  header (name, role and a **Log out** button are always visible), the forms and the protected pages. A
  401 on any request logs out with "Your session has expired".
- **Hide what you may not do**: admin links only appear for admins; admin-only pages show a lock
  message; on Reviews, customers only get Edit/Delete on their own reviews and never see "Verified".
- **Every `<select>` comes from the API**: brands, areas, types, categories, vehicles, statuses, ratings…
  from `GET /api/options` (`hooks/useOptions.js`, fetched once), and restaurants/riders from their
  endpoints. In the order page the areas are the real areas where the chosen brand has restaurants.
- Lists show **loading, error and empty** states; filters are sent to the server; every **400 message
  appears next to its field**; `/stats` are shown as chips.
- Hooks: `useState`, `useEffect` (loading on open and when a filter changes), `useContext`, plus
  `useReducer` (the create/edit form of `CrudPage`), `useRef` (the Leaflet map and markers, focusing the
  form), `useMemo` (brand/area lists of the order page) and the custom hooks `useFetch` (data + loading +
  error, cancels stale requests), `useDebounce` and `useOptions`.
=======
2. Start a fresh server: `npm run db:reset`, then `npm start`.
3. Open the collection → **Run** → run all folders in order.

The collection variable `baseUrl` is `http://localhost:3000/api`, so every request reads
`{{baseUrl}}/<resource>`; `siteUrl` (`http://localhost:3000`) is only used by `10. Errors`.
It has 12 folders: `0. Health`, `0b. Auth` (sign-up, login, the protected `GET /auth/me`, and the
401 and 403 cases), one CRUD folder per resource (`1. Restaurants` … `8. Messages`),
`9. Sign up and order (checkout)` and `10. Errors` (unknown route, bad JSON, and `GET /src/app.js` returning 404
to show the server code cannot be downloaded). Each CRUD folder creates an item first and saves its
id in a variable (`restaurantId`, `riderId`…), then gets, replaces and deletes it. It also includes
invalid POSTs showing the 400 error array, the filters and every `/stats`. Every request has tests
(`pm.test`). `0b. Auth` logs in as the admin and saves the token in `{{token}}`; the collection sends
it as a Bearer token in every request (its **Authorization** tab), and the requests that must run
without a login use **No Auth**.

`postman/collections/Globo API/` (plus `postman/globals/` and `.postman/`) is an older, shorter copy
saved by the Postman app in its folder format during Practice 1: it has no auth requests, so its create,
edit and delete requests now answer 401. Use `postman/globo.postman_collection.json`.

## Front end (Part C)

The web is the React app in `client/` (Vite). `public/` and its `express.static` were removed once the
app did everything the Practice 1 pages did; they are still in the git history.

| Address | Page | API it uses |
|---|---|---|
| `/` | Home (was `index.html`) | — |
| `/login`, `/signup` | Login and sign-up forms | `POST /api/auth/login`, `POST /api/auth/signup` |
| `/account` 🔒 | Who is logged in, welcome code, order history | `GET /api/checkout/orders` |
| `/order` 🔒 | Order online: restaurant and area, dishes, price, payment, tracker | `/api/options`, `/api/restaurants?brand=`, `/api/dishes?brand=`, `/api/checkout/...` |
| `/search` | Leaflet map of the restaurants with search and filters | `GET /api/restaurants?search=&area=&type=` |
| `/menu/:brand` | Menu of a brand (was `burgers`, `pizza`, `sushi`, `vegan.html`) | `GET /api/dishes?brand=` |
| `/reviews` | Reviews: everybody reads, logged-in users write, owners edit | `/api/reviews` |
| `/manage/restaurants`, `/dishes`, `/riders`, `/coupons`, `/orders`, `/complaints`, `/messages` | Admin pages: list with server filters, `/stats`, create, edit, delete | `/api/<resource>` |
| `/report` | Report a problem | `POST /api/complaints` |
| `/contact` | Contact us | `POST /api/messages` |

🔒 = needs a login (the `Protected` component sends you to `/login` and back).

How it is built (`client/src/`):

- `api.js` is the **only** place that calls `fetch`: it adds `/api`, sends the token, checks
  `response.ok` and returns the JSON or throws an `ApiError` with the status and the errors by field.
- `context/AuthContext.jsx` shares the user, `login()`, `signup()` and `logout()`; the token is kept
  in `localStorage`, and a 401 with `needLogin` (expired token) logs out and goes to the login page.
  `context/OptionsContext.jsx` loads `GET /api/options` once: **every `<select>` is filled from the
  API**, including the fixed lists, and restaurants and riders come from `/api/restaurants` and `/api/riders`.
- `pages/ResourcePage.jsx` + `resources.js` are the eight management pages (the React version of
  `crud.js`): server-side search and filters (300 ms after typing stops), `/stats`, loading, error and
  empty states, and each 400 message under its field.
- What the user may not do is hidden: the **Manage** pages appear in the menu only for admins (a
  customer who opens one sees it read-only), and a review shows Edit / Delete only to its owner or an
  admin. The API still decides (401 / 403).
- Hooks: `useState`, `useEffect` (with the `ignore` cleanup) and `useContext`, plus
  **`useFetch`** (`hooks/useFetch.js`, our own hook: data, loading, error and `reload()` for one API
  path), **`useRef`** (the Leaflet map and the debounce timers, which must survive renders without
  causing them) and **`useReducer`** (the three steps of the order page).
- Styles: `src/styles.css` is the stylesheet of Practice 1, imported in `main.jsx`; the dish photos
  are in `client/public/images/`.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

## Design decisions

- **Invalid query parameters are rejected with 400**, with the same `{ errors: [ { field, message } ] }`
  shape as the body. Ignoring them would return the full list and the user would think the filter
  worked. Unknown query parameters are ignored, because they cannot be wrong.
<<<<<<< HEAD
- **`public/` and its `express.static` are gone.** The API only answers under `/api`; when `client/dist`
  exists it is served after the API routers, so a file can never hide an endpoint and `src/` is never served.
- **Searching and filtering happen on the server**: the browser only downloads the matching items,
  the rules (case and accent-insensitive search, valid values) live in one place, and `/stats` uses
  exactly the same filters. In Practice 2 the database does the filtering (`WHERE`/`GROUP BY`) and the pages did not have to change.
=======
- **The API serves only JSON.** Since Part C the pages are the React app, served by Vite in
  development; Express answers `/api` and a JSON 404 for anything else, so the server code (`src/`)
  and the database can never be downloaded.
- **Searching and filtering happen on the server**: the browser only downloads the matching items,
  the rules (case and accent-insensitive search, valid values) live in one place, and `/stats` uses
  exactly the same filters. Since Practice 2 the database does the filtering (SQL `WHERE … LIKE ?`).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
- Orders, reviews and coupons check their relations in the controller (the restaurant or rider must
  exist, coupon codes are unique), because validators only look at the body, not at the data. The foreign keys and `UNIQUE` constraints of the database back them up.

## AI

- Practice 1: `AI/ai-report.docx` (unchanged).
- Practice 2: `AI/ai-report-p2.docx`.
