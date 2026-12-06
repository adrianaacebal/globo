// Logica de /login
// ============================================================================
// CONTROLADOR DE AUTENTICACION (entrar / registrarse en la web)
// ----------------------------------------------------------------------------
// Que hace: recibe el formulario de login.html (nombre, email y contrasena).
//   - Si el email ya existe -> comprueba que el nombre y la contrasena coinciden (login).
//   - Si el email NO existe -> crea la cuenta nueva (registro) y le regala un codigo
//     de descuento de bienvenida.
//
// Donde esta este archivo en el recorrido de una peticion:
//   navegador (login.html) -> app.js -> middleware (express.json, logger...)
//   -> routes/checkout.js (router.post("/login", login)) -> ESTE CONTROLADOR
//   -> el controlador guarda con store.users.* y responde con res.status(...).json(...)
//
// Aqui no hay un archivo validator aparte: las comprobaciones del registro se hacen
// en la funcion registrationErrors de abajo, que (igual que un validator) SOLO
// devuelve los errores y nunca toca res. Quien decide el codigo HTTP (200, 201,
// 400, 401) y llama a res.status(...) es siempre el controlador.
// ============================================================================

// store: el "almacen" de datos en memoria (store.users es la coleccion de usuarios)
const store = require("../data/store");
// newSession(user): crea un token de sesion para ese usuario (el navegador lo guarda
// y lo manda despues en cada peticion para demostrar que ha iniciado sesion)
const { newSession } = require("../sessions");
// DISCOUNT_PERCENT: el % del codigo de bienvenida. newDiscountCode(): genera un codigo nuevo
const { DISCOUNT_PERCENT, newDiscountCode } = require("../pricing");

// Expresion regular sencilla para comprobar que un email "tiene pinta" de email:
// algo sin espacios + "@" + algo + "." + algo  (por ejemplo ana@mail.com)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Errores del registro, todos a la vez
// Recibe { name, email, password } (destructuring: saca esas 3 propiedades del objeto).
// Va apuntando cada error en el objeto "errors" con el nombre del campo como clave,
// asi el usuario ve TODOS los fallos de golpe y no uno por uno.
// Devuelve el objeto de errores, o null si todo esta bien. No responde nada: eso lo hace login().
function registrationErrors({ name, email, password }) {
  const errors = {};
  if (!name) errors.name = "name is required";
  else if (name.length > 60) errors.name = "name must be at most 60 characters";
  if (!email) errors.email = "email is required";
  else if (!EMAIL_RE.test(email)) errors.email = "email is not valid";
  if (!password) errors.password = "password is required";
  else if (password.length < 6) errors.password = "password must be at least 6 characters";
  // Object.keys(errors).length = cuantos errores hay. Si hay alguno -> devolvemos el objeto;
  // si no hay ninguno -> null (asi en login() basta con hacer "if (errors)")
  return Object.keys(errors).length ? errors : null;
}

// POST /login — si el email existe comprueba nombre y contrasena; si no, registra al usuario nuevo
// Lo llama: login.html con fetch("/login", { method: "POST", body: { name, email, password } })
// Paso a paso:
//   1) Limpia los datos que llegan en req.body (quita espacios, email en minusculas).
//   2) Busca si ya hay un usuario con ese email.
//   3a) Si existe y el nombre/contrasena NO coinciden -> 401 (no autorizado).
//   3b) Si existe y coinciden -> 200 con el token de sesion (login correcto).
//   4) Si no existe -> comprueba los datos del registro; si estan mal -> 400.
//   5) Si estan bien -> crea el usuario con store.users.create y responde 201 (creado).
// Codigos: 200 login OK · 201 cuenta nueva creada · 400 datos de registro mal · 401 contrasena/nombre mal
function login(req, res) {
  // req.body.name ?? "" -> si no viene el nombre (undefined/null) usamos "" para que no falle.
  // String(...) lo convierte a texto y .trim() quita los espacios del principio y del final.
  const name = String(req.body.name ?? "").trim();
  const email = String(req.body.email ?? "").trim().toLowerCase();
  // La contrasena NO se recorta: un espacio tambien cuenta como caracter de la contrasena
  const password = String(req.body.password ?? "");

  // El email no distingue mayusculas (Ana@Mail.com es el mismo que ana@mail.com)
  // Si el email esta vacio ni siquiera buscamos (user = null)
  const user = email ? store.users.find((u) => u.email.toLowerCase() === email) : null;

  // ---- Caso 1: el email YA esta registrado -> es un LOGIN ----
  if (user) {
    // Comparamos el nombre sin tener en cuenta mayusculas ni espacios
    const sameName = user.name.trim().toLowerCase() === name.toLowerCase();
    if (!sameName || user.password !== password) {
      // 401 Unauthorized: el usuario existe pero los datos para entrar no son correctos
      return res.status(401).json({ error: "This email is already registered. Incorrect name or password" });
    }
    // Si todavia no ha usado su codigo de bienvenida, se le vuelve a dar
    const pending = user.discountCode && !user.discountUsed;
    // res.json(...) sin res.status -> Express manda 200 OK por defecto.
    // Si pending es false, discountCode y discountPercent quedan undefined y
    // JSON.stringify los omite (no aparecen en la respuesta).
    return res.json({
      name: user.name,
      email: user.email,
      token: newSession(user),
      discountCode: pending ? user.discountCode : undefined,
      discountPercent: pending ? DISCOUNT_PERCENT : undefined,
    });
  }

  // ---- Caso 2: el email NO existe -> es un REGISTRO ----
  // Primero comprobamos que los datos del registro son validos
  const errors = registrationErrors({ name, email, password });
  if (errors) {
    // 400 Bad Request: los datos enviados estan mal.
    // "error": todos los mensajes juntos en una frase (Object.values saca los textos y
    //          .join(". ") los une con un punto) -> facil de mostrar en la pagina.
    // "errors": el objeto con un mensaje por campo (name, email, password).
    return res.status(400).json({ error: Object.values(errors).join(". "), errors });
  }

  // Primera vez: se crea la cuenta y se le regala un codigo de descuento
  // store.users.create(...) guarda el usuario (le pone un id) y lo devuelve ya creado
  const newUser = store.users.create({
    name,
    email,
    password,
    discountCode: newDiscountCode(),
    discountUsed: false, // todavia no ha gastado el codigo de bienvenida
  });
  // 201 Created: se ha creado un recurso nuevo (la cuenta). Devolvemos el token para
  // que entre directamente, firstTime: true para que la web le de la bienvenida,
  // y su codigo de descuento. Ojo: nunca devolvemos la contrasena.
  res.status(201).json({
    name: newUser.name,
    email: newUser.email,
    token: newSession(newUser),
    firstTime: true,
    discountCode: newUser.discountCode,
    discountPercent: DISCOUNT_PERCENT,
  });
}

// Exportamos login para que routes/checkout.js pueda usarlo en router.post("/login", login)
module.exports = { login };
