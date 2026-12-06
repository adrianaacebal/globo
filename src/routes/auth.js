<<<<<<< HEAD
// routes/auth.js -> /api/auth: sign-up, login and "who am I".
const express = require("express");
const { signup, login, me } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", requireAuth, me);
=======
// =====================================================================================
// ROUTER DE AUTENTICACION  ->  /api/auth  (Parte B)
// =====================================================================================
//   POST /api/auth/signup  crear cuenta       -> 201 | 400 | 409
//   POST /api/auth/login   iniciar sesion     -> 200 | 400 | 401
//   GET  /api/auth/me      quien soy (token)  -> 200 | 401
// La logica esta en src/controllers/authController.js.
// =====================================================================================
const express = require("express");
const { requireAuth } = require("../middleware/auth");
const c = require("../controllers/authController");

const router = express.Router();

router.post("/signup", c.signup);
router.post("/login", c.login);
// requireAuth va entre la ruta y el controlador: sin token valido responde 401 y me() no se ejecuta.
router.get("/me", requireAuth, c.me);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

module.exports = router;
