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

module.exports = router;
