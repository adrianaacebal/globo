// Se usa con router.param("id", validateId): comprueba :id antes de llegar al controlador.
// "/restaurants/abc" -> 400 · "/restaurants/7" -> req.id = 7
//
// Flujo: crud.js -> app.js -> middleware -> routes -> [validateId, solo si la URL tiene :id] -> controller
// Gracias a esto los controladores no tienen que comprobar el id: ya les llega limpio en req.id (un numero).
// Parametros: req, res, next y value (el texto que venia en la URL en el sitio de :id, por ejemplo "7")
function validateId(req, res, next, value) {
  // Expresion regular: ^ inicio, [1-9] primer digito del 1 al 9 (sin ceros delante),
  // \d* cualquier cantidad de digitos mas, $ final. Acepta "7" o "120"; rechaza "0", "-3", "abc", "7.5"
  if (!/^[1-9]\d*$/.test(value)) {
    // 400 = "peticion incorrecta". Mismo formato { errors: [...] } que usan los validators
    return res.status(400).json({ errors: [{ field: "id", message: "id must be a positive integer" }] });
  }
  // La URL siempre trae texto ("7"); lo convertimos a numero (7) para buscar en el store
  req.id = Number(value);
  next(); // id correcto: seguimos hacia el controlador
}

module.exports = validateId;
