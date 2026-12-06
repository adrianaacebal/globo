// Script de login.html. Las peticiones al servidor pasan por apiRequest (js/api.js).
// Login: el servidor (POST /login) comprueba la contrasena.
// Si es correcta, el nombre se guarda en el navegador (localStorage).
//
// Que hace esta pagina:
//   - Si NO hay nadie conectado: ensena el formulario de login (nombre, email, contrasena).
//   - Si hay alguien conectado: ensena "Welcome, <nombre>", su codigo de descuento (si tiene)
//     y su historial de pedidos (GET /orders).
// localStorage = un pequeno almacen del navegador (clave -> texto) que NO se borra al cerrar la
// pestana. Las demas paginas (p. ej. order.html y api.js) leen de ahi quien esta conectado y su token.
//
// Primero se guardan en variables los elementos del HTML que vamos a usar (por su id)
var form = document.getElementById("login-form");
var welcome = document.getElementById("login-welcome");
var userText = document.getElementById("login-user");
var errorText = document.getElementById("login-error");

// Ensena el formulario o la bienvenida segun si hay alguien conectado
// showState(): no recibe nada ni devuelve nada; solo cambia que partes de la pagina se ven.
function showState() {
    // getItem devuelve el texto guardado con esa clave, o null si no hay nada
    var user = localStorage.getItem("globoUser");
    if (user) {
        // Hay usuario: se escribe su nombre en la bienvenida
        userText.textContent = user;
        // Codigo de bienvenida (se guarda al crear la cuenta y se borra al usarlo)
        var code = localStorage.getItem("globoDiscountCode");
        // hidden = true oculta el elemento; !code es true si NO hay codigo -> se oculta la caja
        document.getElementById("login-discount").hidden = !code;
        if (code) {
            // Si no hay porcentaje guardado se ensena "10" por defecto (eso hace el ||)
            document.getElementById("login-discount-code").textContent = code;
            document.getElementById("login-discount-percent").textContent =
                localStorage.getItem("globoDiscountPercent") || "10";
        }
        // Se esconde el formulario, se ensena la bienvenida y se piden los pedidos al servidor
        form.hidden = true;
        welcome.hidden = false;
        loadHistory();
    } else {
        // Nadie conectado: se ve el formulario y se esconde lo demas
        form.hidden = false;
        welcome.hidden = true;
        historyBox.hidden = true;
    }
}

// Borra todo lo que se guarda en el navegador al cerrar sesion
// Se recorre la lista de claves con forEach y se borra cada una con removeItem.
// Despues showState() vuelve a ensenar el formulario de login.
function logout() {
    ["globoUser", "globoEmail", "globoToken", "globoDiscountCode", "globoDiscountPercent"]
        .forEach(function (key) { localStorage.removeItem(key); });
    showState();
}

// ---------- Historial de pedidos ----------
var historyBox = document.getElementById("order-history");
var historyList = document.getElementById("history-list");
var historyEmpty = document.getElementById("history-empty");

// euros(n): convierte un numero en texto de precio. toFixed(2) deja 2 decimales: 9.5 -> "9.50 €"
function euros(n) { return n.toFixed(2) + " €"; }

// loadHistory(): pide al servidor los pedidos del usuario conectado (GET /orders) y los pinta.
// Es async porque espera (await) la respuesta. No devuelve nada.
async function loadHistory() {
    historyBox.hidden = false;
    // innerHTML mete HTML escrito como texto; aqui solo un aviso fijo mientras llegan los datos
    historyList.innerHTML = "<li>Loading...</li>";
    historyEmpty.hidden = true;
    try {
        // apiRequest manda el token de la sesion en la cabecera Authorization
        var response = await apiRequest("GET", "/orders");
        if (response.status === 401) {
            // La sesion ya no vale (p. ej. se reinicio el servidor): hay que entrar otra vez
            logout();
            errorText.textContent = "Your session has expired. Please log in again.";
            errorText.hidden = false;
            return;
        }
        // response.data es el array de pedidos que ha mandado el servidor
        showHistory(response.data);
    } catch (err) {
        // fetch lanza error si el servidor esta apagado: se avisa en la lista
        historyList.innerHTML = "<li>Could not load your orders (server not running).</li>";
    }
}

// showHistory(orders): pinta un <li> por pedido. orders = array de pedidos del servidor.
// Cada <li> tiene 3 parrafos: restaurante+fecha, platos, y total.
function showHistory(orders) {
    // Vaciar la lista (quitar el "Loading...")
    historyList.innerHTML = "";
    // El mensaje "no tienes pedidos" solo se ve si el array esta vacio
    historyEmpty.hidden = orders.length > 0;
    orders.forEach(function (order) {
        // createElement crea una etiqueta nueva (todavia fuera de la pagina)
        var li = document.createElement("li");

        var title = document.createElement("p");
        // new Date(...) convierte la fecha guardada en un objeto fecha;
        // toLocaleString la escribe bonita, p. ej. "12 Nov 2026, 14:30"
        var date = new Date(order.date).toLocaleString("en-GB",
            { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
        // Truco seguro: el HTML fijo va con innerHTML y los datos del servidor con textContent
        // (asi un nombre raro con "<script>" nunca se ejecuta como codigo)
        title.innerHTML = "<strong></strong> · ";
        // firstChild = el primer hijo del parrafo, o sea el <strong>
        title.firstChild.textContent = order.restaurant + " (" + order.location + ")";
        // createTextNode crea un trozo de texto plano para anadirlo al final
        title.appendChild(document.createTextNode(
            date + " · " + (order.type === "pickup" ? "Pick up" : "Delivery") +
            " · " + (order.payment === "cash" ? "Cash" : "Card")));

        var dishes = document.createElement("p");
        // map convierte cada plato en un texto "2 × Whopper" y join los une con comas
        dishes.textContent = order.items.map(function (i) {
            return i.quantity + " × " + i.dish;
        }).join(", ");

        var total = document.createElement("p");
        // extras = detalles del total (gastos de envio y descuento), solo si los hay
        var extras = [];
        if (order.deliveryFee > 0) extras.push("delivery fee" +
            (order.deliveryFeePercent ? " " + order.deliveryFeePercent + "%" : "") +
            " " + euros(order.deliveryFee));
        if (order.discount > 0) extras.push("discount -" + euros(order.discount));
        total.innerHTML = "<strong></strong>";
        total.firstChild.textContent = "Total: " + euros(order.total);
        if (extras.length) total.appendChild(document.createTextNode(" (" + extras.join(", ") + ")"));

        // Se mete cada parrafo en el <li> y el <li> en la lista (ahora si se ve en pantalla)
        li.appendChild(title);
        li.appendChild(dishes);
        li.appendChild(total);
        historyList.appendChild(li);
    });
}

// Si hay un error: se vacia el formulario, se ensena el mensaje
// y se deja listo para volver a rellenarlo
// message = el texto del error (normalmente el que manda el servidor)
function showLoginError(message) {
    // reset() vacia todos los campos del formulario
    form.reset();
    errorText.textContent = message;
    errorText.hidden = false;
    // focus() pone el cursor en el campo del nombre para volver a escribir
    document.getElementById("login-name").focus();
}

// Al enviar el formulario de login ("submit" = pulsar el boton o Enter).
// async porque dentro hay que esperar (await) la respuesta del servidor.
form.addEventListener("submit", async function (event) {
    // Sin esto el navegador recargaria la pagina; lo mandamos nosotros con fetch (apiRequest)
    event.preventDefault();
    errorText.hidden = true;

    // Objeto con lo escrito en cada campo. .value es el texto del input; trim() quita espacios.
    // (La contrasena no se recorta: un espacio podria ser parte de ella)
    var data = {
        name: document.getElementById("login-name").value.trim(),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    try {
        // POST /login con { name, email, password } en el body (en JSON).
        // Si va bien el servidor contesta { name, email, token, discountCode?, discountPercent? }
        var response = await apiRequest("POST", "/login", data);
        var result = response.data;

        // Contrasena incorrecta: ensena el error y no entra
        if (!response.ok) {
            showLoginError(result.error);
            return;
        }

        // Login correcto: setItem(clave, valor) guarda los datos en el navegador
        // para que las otras paginas sepan quien esta conectado
        localStorage.setItem("globoUser", result.name);
        localStorage.setItem("globoEmail", result.email);
        localStorage.setItem("globoToken", result.token);   // para saber quien pide
        // Primera vez que entra el servidor le da un codigo de descuento
        // (y lo vuelve a mandar en cada login hasta que lo use)
        if (result.discountCode) {
            localStorage.setItem("globoDiscountCode", result.discountCode);
            localStorage.setItem("globoDiscountPercent", result.discountPercent);
        } else {
            localStorage.removeItem("globoDiscountCode");
            localStorage.removeItem("globoDiscountPercent");
        }
        // Se vacia el formulario y se pasa a ensenar la bienvenida + historial
        form.reset();
        showState();
    } catch (err) {
        // Pasa si la pagina no se abre desde el servidor de Node (p. ej. con Live Server)
        showLoginError("Could not connect to the server. Run \"npm start\" and open http://localhost:3000/login.html");
    }
});

// Boton "Log out": al hacer clic se ejecuta logout()
document.getElementById("logout-btn").addEventListener("click", logout);

// Nada mas cargar la pagina se decide que ensenar (formulario o bienvenida)
showState();
