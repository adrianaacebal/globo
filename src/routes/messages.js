// Router fino: solo une rutas con funciones del controlador.
// =====================================================================================
// routes/messages.js: rutas de /api/messages (mensajes del formulario de contacto).
// Flujo: crud.js -> app.js -> middleware -> [routes] -> controller -> validator -> store
// El router mira el METODO HTTP (GET, POST, PUT, PATCH, DELETE) y la URL, y elige que
// funcion del controlador ejecutar. No valida ni guarda nada: eso lo hacen el controlador,
// el validator y el store. En app.js se monta con app.use("/api/messages", router),
// por eso aqui "/" significa /api/messages y "/:id" significa /api/messages/7.
// =====================================================================================
const express = require("express");
// Middleware que comprueba que :id es un numero entero positivo
const validateId = require("../middleware/validateId");
// "c" es el controlador: un objeto con todas las funciones (listMessages, getMessage...)
const c = require("../controllers/messagesController");

// Creamos un router: es como una "mini app" solo con las rutas de este recurso
const router = express.Router();

// router.param: cada vez que una ruta tenga :id, ANTES del controlador se ejecuta validateId
// (/api/messages/abc -> 400 sin llegar al controlador)
router.param("id", validateId);

// GET /api/messages -> lista todos los mensajes (puede llevar filtros en la URL: ?status=new)
router.get("/", c.listMessages);
// GET /api/messages/stats -> estadisticas de los mensajes
// Express prueba las rutas en orden: si /:id fuera antes, "stats" se tomaria como un id y daria 400
router.get("/stats", c.messageStats); // antes de /:id para que "stats" no se lea como id
// GET /api/messages/7 -> un mensaje concreto
router.get("/:id", c.getMessage);
// POST /api/messages -> crear un mensaje nuevo (los datos vienen en req.body)
router.post("/", c.createMessage);
// PUT /api/messages/7 -> sustituir el mensaje entero
router.put("/:id", c.replaceMessage);
// PATCH /api/messages/7 -> cambiar solo algunos campos (por ejemplo el status)
router.patch("/:id", c.updateMessage);
// DELETE /api/messages/7 -> borrar el mensaje
router.delete("/:id", c.deleteMessage);

// Exportamos el router para que app.js lo monte en /api/messages
module.exports = router;
