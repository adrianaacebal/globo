// apiRequest(method, path, body): el UNICO sitio de la web que llama a fetch.
// Todas las paginas piden y envian datos al servidor a traves de esta funcion.
//
//   var result = await apiRequest("GET", "/api/restaurants?type=pizza");
//   result -> { ok: true, status: 200, data: [ ... ] }
//
// - fetch NO lanza error con un 404 o un 500: por eso devolvemos ok y status y cada pagina los mira.
// - Si el servidor no esta arrancado, fetch SI lanza un error: lo captura la pagina con try/catch.
// - Si el usuario ha iniciado sesion (login.html guarda el token), se manda en la cabecera Authorization.
//
// Que paginas lo usan: TODAS las que hablan con el servidor (login.html, order.html, search.html,
// restaurants.html, dishes.html, complaint.html, contact.html, las cartas...). Por eso en el HTML
// <script src="js/api.js"> va SIEMPRE antes que el script de la pagina: asi apiRequest ya existe.
//
// Parametros:
//   method -> el verbo HTTP: "GET" (leer), "POST" (crear), "PUT" (modificar), "DELETE" (borrar)
//   path   -> la ruta del servidor, p. ej. "/api/dishes" o "/api/dishes/3"
//   body   -> (opcional) un objeto JS con los datos a mandar. Solo se usa en POST y PUT.
// Devuelve: una promesa que acaba dando { ok, status, data }
//   ok     -> true si el codigo es 200-299 (todo bien), false si es 400, 404, 500...
//   status -> el codigo HTTP exacto (200, 201, 204, 400, 401, 404...)
//   data   -> lo que ha contestado el servidor, ya convertido de texto JSON a objeto JS
//
// "async" significa que la funcion es asincrona: tarda (hay que esperar a la red) y devuelve una promesa.
// Dentro de una funcion async podemos usar "await" para esperar a que algo termine sin bloquear la pagina.
async function apiRequest(method, path, body) {
    // Las cabeceras (headers) son datos extra que acompanan a la peticion
    var headers = {};
    // Si mandamos datos, avisamos al servidor de que van en formato JSON
    // (asi express.json() del servidor sabe leerlos y rellena req.body)
    if (body !== undefined) headers["Content-Type"] = "application/json";

    // localStorage es un "cajon" del navegador que guarda texto aunque se cierre la pagina.
    // login.js guarda ahi el token cuando el usuario entra; aqui lo leemos.
    var token = null;
    try { token = localStorage.getItem("globoToken"); } catch (err) { /* navegador sin localStorage */ }
    // Si hay token se manda como "Bearer <token>": el servidor lo usa para saber QUIEN hace la peticion
    if (token) headers.Authorization = "Bearer " + token;

    // fetch(ruta, opciones) es la funcion del navegador que hace la peticion HTTP al servidor.
    // await espera a que llegue la respuesta (sin congelar la pagina mientras tanto).
    var response = await fetch(path, {
        method: method,
        headers: headers,
        // JSON.stringify convierte el objeto JS en texto JSON, que es lo que viaja por la red.
        // En un GET o DELETE no hay body (undefined).
        body: body !== undefined ? JSON.stringify(body) : undefined
    });

    // 204 (borrado) no trae body; el resto de respuestas del servidor son JSON
    // Leemos la respuesta como texto (tambien hay que esperarla con await)
    var text = await response.text();
    var data = null;
    if (text) {
        // JSON.parse hace lo contrario que stringify: texto JSON -> objeto JS.
        // Si el servidor no ha mandado JSON valido, guardamos el texto como { error: texto }
        try { data = JSON.parse(text); } catch (err) { data = { error: text }; }
    }
    // Devolvemos siempre la misma forma para que todas las paginas lo manejen igual
    return { ok: response.ok, status: response.status, data: data };
}
