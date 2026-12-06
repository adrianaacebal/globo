// Pantalla de gestion (restaurants.html y dishes.html): lista + filtros + estadisticas + formulario.
// Todo pasa por el API con apiRequest (js/api.js): los filtros se aplican en el servidor, no aqui.
//
// La pagina llama a setupCrud({ endpoint, label, plural, describe, renderStats }) y tiene estos elementos:
//   #filters (form) · #filters-reset · #stats · #list-state · #items · #item-form · #form-title
//   #form-message · #cancel-edit · y un <p class="field-error" data-error-for="campo"> por campo
//
// =====================================================================================
//  EL VIAJE COMPLETO DE UN "ADD" (o "SAVE CHANGES"), PASO A PASO
// =====================================================================================
//  1) El usuario rellena el formulario #item-form y pulsa el boton "Add dish" / "Add restaurant".
//  2) El navegador lanza el evento "submit" del formulario -> lo recoge form.addEventListener("submit")
//     (mas abajo). Lo primero es event.preventDefault() para que la pagina NO se recargue.
//  3) VALIDACION EN EL NAVEGADOR: clientErrors() mira los atributos del HTML (required, min, max,
//     minlength). Si algo esta mal, showErrors() pinta el mensaje en rojo debajo del campo y
//     NO se llama al servidor (ahorramos un viaje).
//  4) CONSTRUIR EL BODY: formBody() convierte el formulario en un objeto JS, p. ej.
//        { name: "Margarita", price: "9.5", restaurant: "telepizza", vegan: false }
//  5) ELEGIR METODO Y URL:
//        - editingId es null  -> CREAR  -> POST /api/dishes
//        - editingId es 3     -> EDITAR -> PUT  /api/dishes/3
//  6) ENVIAR: apiRequest(method, url, body) (js/api.js) hace el fetch y convierte el body a JSON.
//  7) EN EL SERVIDOR (otro programa, en Node) la peticion recorre:
//        app.js            -> recibe todas las peticiones y las reparte
//        middleware        -> p. ej. express.json() lee el JSON y lo deja en req.body
//        routes            -> mira metodo + ruta (POST /api/dishes) y llama al controlador adecuado
//        controller        -> coordina: valida, guarda y responde
//        validator         -> comprueba los datos OTRA VEZ (nunca hay que fiarse del navegador)
//        store             -> guarda / modifica el elemento en los datos
//        res.status(...)   -> contesta: 201 (creado), 200 (modificado) o 400 con { errors: [...] }
//     (archivos, p. ej. para platos: src/app.js -> src/middleware/logger.js -> src/routes/dishes.js
//      -> src/controllers/dishesController.js -> src/validators/dishesValidator.js -> src/data/store.js)
//  8) DE VUELTA EN EL NAVEGADOR, apiRequest devuelve { ok, status, data }:
//        - ok = false (400) -> showErrors() pone cada error del servidor debajo de su campo
//        - ok = true        -> mensaje verde "... was added (id 7)", se limpia el formulario
//                              y load() vuelve a pedir la lista para que salga el elemento nuevo
// =====================================================================================
//
// setupCrud(cfg) prepara toda la pantalla. cfg es un objeto de configuracion que manda cada pagina:
//   cfg.endpoint    -> ruta base del API, p. ej. "/api/dishes"
//   cfg.label       -> nombre en singular para los textos, p. ej. "dish"
//   cfg.plural      -> (opcional) plural si no basta con anadir "s", p. ej. "dishes"
//   cfg.describe    -> funcion(item) que devuelve { icon, title, subtitle } para pintar cada fila
//   cfg.renderStats -> funcion(stats) que devuelve un array de textos para las "chips" de estadisticas
// No devuelve nada: solo engancha los eventos y carga la lista por primera vez.
function setupCrud(cfg) {
    // getElementById busca en el HTML el elemento que tiene ese id y nos lo da para manejarlo desde JS
    var filters = document.getElementById("filters");
    var stats = document.getElementById("stats");
    var state = document.getElementById("list-state");
    var list = document.getElementById("items");
    var form = document.getElementById("item-form");
    var formTitle = document.getElementById("form-title");
    var formMessage = document.getElementById("form-message");
    var cancelBtn = document.getElementById("cancel-edit");
    // querySelector busca DENTRO del formulario el primer elemento que cumple el selector CSS:
    // aqui, el boton de enviar (el de "Add ..." / "Save changes")
    var submitBtn = form.querySelector("button[type=submit]");
    // editingId es la "memoria" que decide si el formulario crea (POST) o edita (PUT)
    var editingId = null;   // null = crear · numero = editar ese id
    var lastLoad = 0;       // para ignorar respuestas viejas si se escribe rapido

    // Solo los filtros con valor: { area: "Centro" } -> "?area=Centro"
    // queryString(): no recibe parametros; devuelve el texto "?clave=valor&..." o "" si no hay filtros.
    function queryString() {
        // URLSearchParams ayuda a montar la parte "?a=1&b=2" de una URL (y escapa espacios, tildes...)
        var params = new URLSearchParams();
        // FormData(form) lee de golpe todos los campos con name del formulario como parejas (clave, valor).
        // forEach recorre cada pareja y solo anadimos las que no estan vacias.
        new FormData(filters).forEach(function (value, key) {
            if (String(value).trim() !== "") params.append(key, String(value).trim());
        });
        var text = params.toString();
        return text ? "?" + text : "";
    }

    // ---------- Errores junto a cada campo ----------
    // clearErrors(box): borra los mensajes rojos de un formulario (box = el formulario o los filtros).
    // querySelectorAll devuelve TODOS los elementos que cumplen el selector (no solo el primero).
    function clearErrors(box) {
        // Vacia cada <p class="field-error">
        box.querySelectorAll(".field-error").forEach(function (p) { p.textContent = ""; });
        // Quita aria-invalid de los campos (el CSS los pinta en rojo y los lectores de pantalla avisan)
        box.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    }

    // errors = [ { field, message }, ... ] (lo que manda el servidor en un 400).
    // Cada mensaje sale debajo de su campo; lo que no tiene sitio (p. ej. "body") se devuelve como texto
    // Parametros: box = formulario donde pintar, errors = lista de errores.
    // Devuelve: un texto con los errores que no tenian campo (o "" si todos se colocaron).
    // Sirve igual para los errores del navegador (clientErrors) y para los del servidor (400).
    function showErrors(box, errors) {
        var rest = [];
        errors.forEach(function (error) {
            // Busca el <p data-error-for="price"> que corresponde al campo del error
            var slot = box.querySelector('[data-error-for="' + error.field + '"]');
            if (slot) {
                slot.textContent = error.message;
                // Y marca el <input name="price"> como invalido para que se vea en rojo
                var input = box.querySelector('[name="' + error.field + '"]');
                if (input) input.setAttribute("aria-invalid", "true");
            } else {
                rest.push(error.message);
            }
        });
        // join(" ") junta los mensajes sobrantes en un solo texto separado por espacios
        return rest.join(" ");
    }

    // Comprobacion en el navegador ANTES de mandar nada (el servidor vuelve a validarlo todo).
    // Mira los campos con required y los min/max/maxlength del HTML. Devuelve la misma forma que el servidor.
    // Es el PASO 3 del viaje del "Add": si devuelve algun error, no se llama al servidor.
    // No recibe parametros (usa el form de arriba). Devuelve [ { field, message }, ... ] o [] si todo esta bien.
    function clientErrors() {
        var errors = [];
        // form.elements es la lista de campos del formulario. No es un array de verdad, por eso
        // se usa Array.prototype.forEach.call(...) para poder recorrerla con forEach.
        Array.prototype.forEach.call(form.elements, function (el) {
            // Se saltan los botones (no tienen name) y los checkbox (siempre son validos: si o no)
            if (!el.name || el.type === "checkbox") return;
            // trim() quita los espacios del principio y del final ("  hola " -> "hola")
            var value = el.value.trim();
            if (value === "") {
                // Vacio: solo es error si el HTML dice required
                if (el.required) errors.push({ field: el.name, message: el.name + " is required" });
                return;
            }
            // Campos numericos: se comprueba que esten entre min y max (si el HTML los pone)
            if (el.type === "number") {
                // Lo que se escribe en un input siempre es texto: Number() lo convierte a numero
                var n = Number(value);
                if (el.min !== "" && n < Number(el.min) || el.max !== "" && n > Number(el.max)) {
                    errors.push({ field: el.name, message: el.name + " must be between " + el.min + " and " + el.max });
                }
            }
            // Textos: minimo de letras segun el atributo minlength del HTML
            if (el.minLength > 0 && value.length < el.minLength) {
                errors.push({ field: el.name, message: el.name + " must have at least " + el.minLength + " characters" });
            }
        });
        return errors;
    }

    // Lee el formulario: los checkbox se mandan como true/false y los campos vacios no se mandan
    // Es el PASO 4 del viaje del "Add": construye el objeto que luego apiRequest convierte en JSON.
    // Devuelve algo como { name: "Margarita", price: "9.5", vegan: true }
    // (el "name" de cada <input> del HTML es la clave; lo escrito es el valor).
    function formBody() {
        var body = {};
        Array.prototype.forEach.call(form.elements, function (el) {
            if (!el.name) return;
            // body[el.name] = ... crea la propiedad con el nombre del campo (body.price, body.name...)
            if (el.type === "checkbox") body[el.name] = el.checked;
            else if (el.value.trim() !== "") body[el.name] = el.value.trim();
        });
        return body;
    }

    // setMessage(text, kind): ensena el mensaje general debajo del formulario.
    //   kind = "ok"    -> clase form-ok (verde): "... was added"
    //   otro valor     -> clase login-error (rojo): errores
    //   text vacio ""  -> se esconde el mensaje (hidden = true)
    function setMessage(text, kind) {
        // textContent pone texto plano (mas seguro que innerHTML: no interpreta etiquetas HTML)
        formMessage.textContent = text;
        // className cambia la clase CSS y con ella el color del mensaje
        formMessage.className = kind === "ok" ? "form-ok" : "login-error";
        // !text es true cuando text esta vacio -> se oculta
        formMessage.hidden = !text;
    }

    // setState(text): el texto encima de la lista ("Loading...", "3 dishes found."...). Vacio = oculto.
    function setState(text) {
        state.textContent = text;
        state.hidden = !text;
    }

    // ---------- Lista + estadisticas ----------
    // load(): pide al servidor la lista (GET) y las estadisticas, y las pinta.
    // Se llama al abrir la pagina, al cambiar un filtro y DESPUES de crear/editar/borrar
    // (paso 8 del viaje del "Add": asi el elemento nuevo aparece en la lista).
    // Es async porque tiene que esperar (await) las respuestas del servidor.
    async function load() {
        // ++lastLoad suma 1 y guarda el numero de esta carga, para reconocer luego si es la ultima
        var id = ++lastLoad;
        var qs = queryString();
        clearErrors(filters);
        setState("Loading...");
        // replaceChildren() sin nada dentro = vaciar la lista (quita todos los <li>)
        list.replaceChildren();
        stats.replaceChildren();

        // try/catch: si algo "explota" dentro del try (p. ej. el servidor esta apagado y fetch
        // lanza un error), en vez de romperse la pagina se salta al catch
        try {
            // Promise.all lanza las DOS peticiones a la vez y espera a que acaben ambas:
            //   GET /api/dishes?...        -> la lista
            //   GET /api/dishes/stats?...  -> las estadisticas
            var results = await Promise.all([apiRequest("GET", cfg.endpoint + qs), apiRequest("GET", cfg.endpoint + "/stats" + qs)]);
            if (id !== lastLoad) return;   // ya hay una busqueda mas nueva
            var items = results[0];
            var summary = results[1];

            // Si el servidor rechaza los filtros (400), se ensenan los errores junto a cada filtro
            if (!items.ok) {
                var other = items.data.errors ? showErrors(filters, items.data.errors) : items.data.error;
                setState("Please check the filters. " + (other || ""));
                return;
            }
            renderStats(summary.ok ? summary.data : null);
            renderItems(items.data);
        } catch (err) {
            if (id !== lastLoad) return;
            setState("Could not connect to the server. Start it with npm start and try again.");
        }
    }

    // Una "chip" por dato de GET <endpoint>/stats, todas de golpe con replaceChildren
    // data = el objeto de estadisticas del servidor (o null si fallo). No devuelve nada.
    function renderStats(data) {
        if (!data) return;
        // cfg.renderStats(data) da un array de textos; map lo convierte en un array de <li>.
        // replaceChildren.apply(stats, array) = stats.replaceChildren(li1, li2, li3...): pone todos a la vez.
        stats.replaceChildren.apply(stats, cfg.renderStats(data).map(function (text) {
            // createElement crea una etiqueta nueva en memoria (aun no se ve hasta meterla en la pagina)
            var li = document.createElement("li");
            li.textContent = text;
            return li;
        }));
    }

    // renderItems(items): pinta la lista. items = array de objetos que ha devuelto el GET.
    // Cada fila lleva su icono, titulo, subtitulo y los botones Edit y Delete.
    function renderItems(items) {
        // || significa "si lo de la izquierda no existe, usa lo de la derecha"
        var plural = cfg.plural || cfg.label + "s";   // "dish" -> "dishes"
        if (items.length === 0) {
            setState("No " + plural + " match these filters.");
            return;
        }
        setState(items.length + " " + (items.length === 1 ? cfg.label : plural) + " found.");

        // Se construye un <li> por elemento y se ponen todos de golpe con replaceChildren
        list.replaceChildren.apply(list, items.map(function (item) {
            var info = cfg.describe(item);   // { icon, title, subtitle }
            var li = document.createElement("li");

            var icon = document.createElement("span");
            icon.className = "cat-icon";
            icon.textContent = info.icon;

            var text = document.createElement("div");
            var title = document.createElement("strong");
            title.textContent = info.title;
            var subtitle = document.createElement("small");
            subtitle.textContent = info.subtitle;
            text.appendChild(title);
            text.appendChild(subtitle);

            var actions = document.createElement("div");
            actions.className = "admin-actions";
            var edit = document.createElement("button");
            // type="button" para que el boton NO envie ningun formulario al pulsarlo
            edit.type = "button";
            edit.textContent = "Edit";
            // addEventListener("click", funcion): "cuando hagan clic aqui, ejecuta esta funcion".
            // Cada boton recuerda SU item gracias a la funcion anonima (closure).
            edit.addEventListener("click", function () { startEdit(item); });
            var del = document.createElement("button");
            del.type = "button";
            del.className = "danger";
            del.textContent = "Delete";
            del.addEventListener("click", function () { remove(item, del); });
            actions.appendChild(edit);
            actions.appendChild(del);

            // appendChild mete un elemento dentro de otro (al final): asi se monta el <li> por piezas
            li.appendChild(icon);
            li.appendChild(text);
            li.appendChild(actions);
            return li;
        }));
    }

    // ---------- Borrar ----------
    // remove(item, button): borra un elemento con DELETE /api/<endpoint>/<id>.
    //   item   -> el objeto a borrar (se usa su id y su titulo)
    //   button -> el boton Delete pulsado (se desactiva mientras se espera al servidor)
    async function remove(item, button) {
        // confirm() abre una ventanita del navegador con Aceptar/Cancelar; devuelve true o false
        if (!confirm('Delete "' + cfg.describe(item).title + '"?')) return;
        // disabled = true: el boton no se puede volver a pulsar (evita borrar dos veces)
        button.disabled = true;
        try {
            var result = await apiRequest("DELETE", cfg.endpoint + "/" + item.id);
            // Si da 404 es que ya no existia: lo tratamos como borrado y recargamos sin mas
            if (!result.ok && result.status !== 404) {
                alert(result.data.error || "Could not delete it.");
                button.disabled = false;
                return;
            }
            // Si estabamos editando justo ese elemento, el formulario vuelve a modo "crear"
            if (editingId === item.id) resetForm();
            // Se vuelve a pedir la lista al servidor para que desaparezca el borrado
            load();
        } catch (err) {
            alert("Could not connect to the server.");
            button.disabled = false;
        }
    }

    // ---------- Formulario crear / editar ----------
    // startEdit(item): se llama al pulsar "Edit" en una fila. Copia los datos del item al formulario
    // y pone editingId = item.id. A partir de ahi, el siguiente submit sera un PUT (editar), no un POST.
    function startEdit(item) {
        resetForm();
        editingId = item.id;
        // Para cada campo del formulario, busca en el item la propiedad con el mismo nombre
        // (input name="price" <- item.price) y la escribe en el campo
        Array.prototype.forEach.call(form.elements, function (el) {
            if (!el.name || item[el.name] === undefined) return;
            if (el.type === "checkbox") el.checked = item[el.name] === true;
            else el.value = item[el.name] === null ? "" : item[el.name];
        });
        // Se cambian los textos para que se note que estamos editando
        formTitle.textContent = "Edit " + cfg.label + " #" + item.id;
        submitBtn.textContent = "Save changes";
        cancelBtn.hidden = false;
        // scrollIntoView baja la pagina suavemente hasta el formulario
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        // focus() pone el cursor en el primer campo para empezar a escribir directamente
        form.querySelector("input, select").focus({ preventScroll: true });
    }

    // resetForm(): deja el formulario vacio y en modo "crear" (editingId = null -> el proximo submit es POST).
    // Se usa al empezar, al pulsar Cancel, y despues de guardar con exito.
    function resetForm() {
        editingId = null;
        // form.reset() devuelve todos los campos a su valor inicial del HTML (normalmente vacio)
        form.reset();
        clearErrors(form);
        setMessage("");
        // /^[aeiou]/.test(...) es una expresion regular: mira si la palabra empieza por vocal
        // para escribir "Add an item" o "Add a dish" (gramatica inglesa)
        formTitle.textContent = (/^[aeiou]/.test(cfg.label) ? "Add an " : "Add a ") + cfg.label;
        submitBtn.textContent = "Add " + cfg.label;
        cancelBtn.hidden = true;
    }

    // ===== AQUI EMPIEZA EL "ADD" (PASO 2 del viaje explicado arriba del todo) =====
    // "submit" salta cuando se pulsa el boton de enviar del formulario (o Enter dentro de un campo).
    // La funcion es async porque dentro esperamos (await) la respuesta del servidor.
    // "event" es un objeto con informacion de lo que ha pasado.
    form.addEventListener("submit", async function (event) {
        // Por defecto, un formulario HTML recarga la pagina al enviarse.
        // preventDefault() lo impide: nosotros mandamos los datos con fetch y la pagina se queda como esta.
        event.preventDefault();
        // Se limpian los errores y mensajes del intento anterior
        clearErrors(form);
        setMessage("");

        // 1) Primero se comprueba en el navegador; si hay errores no se llama al servidor
        //    (PASO 3) clientErrors() devuelve un array; si tiene algo (length > 0) hay errores
        var local = clientErrors();
        if (local.length) {
            var otherLocal = showErrors(form, local);
            setMessage(otherLocal || "Please fix the fields marked in red.", "error");
            // return corta la funcion aqui: NO se llega a apiRequest, el servidor ni se entera
            return;
        }

        // 2) Despues se manda al servidor (POST para crear, PUT para editar)
        //    (PASO 4) El body es el objeto con los datos del formulario
        var body = formBody();
        //    (PASO 5) condicion ? siDa : noDa  -> si editingId tiene un id, editamos (PUT); si es null, creamos (POST)
        var method = editingId ? "PUT" : "POST";
        //    Crear: POST /api/dishes     Editar: PUT /api/dishes/3 (el id va en la URL)
        var url = editingId ? cfg.endpoint + "/" + editingId : cfg.endpoint;

        // Mientras se espera al servidor, el boton se desactiva (evita enviar dos veces) y dice "Saving..."
        submitBtn.disabled = true;
        submitBtn.textContent = "Saving...";
        try {
            // (PASO 6) Aqui sale la peticion. await espera la respuesta.
            // (PASO 7) Mientras tanto, en el servidor: app.js -> middleware (express.json) -> routes
            //          -> controller -> validator -> store -> res.status(201 / 200 / 400).json(...)
            var result = await apiRequest(method, url, body);
            // (PASO 8a) El servidor dice que no (normalmente 400 con { errors: [ { field, message } ] })
            if (!result.ok) {
                // Si viene la lista "errors", cada uno se pinta debajo de su campo;
                // si solo viene un "error" suelto (p. ej. 404), se ensena como mensaje general
                var other = result.data.errors ? showErrors(form, result.data.errors) : result.data.error;
                setMessage(other || "Please fix the fields marked in red.", "error");
                return;
            }
            // (PASO 8b) Todo bien: result.data es el elemento tal y como lo ha guardado el servidor
            // (ya con su id nuevo, que lo pone el store, no el navegador)
            var saved = result.data;
            // Se vacia el formulario y vuelve a modo "crear"
            resetForm();
            // Mensaje verde ("ok"), p. ej.: "Margarita" was added (id 7).
            setMessage('"' + cfg.describe(saved).title + '" was ' + (method === "PUT" ? "updated" : "added") + " (id " + saved.id + ").", "ok");
            // Se recarga la lista desde el servidor para que salga el elemento nuevo / modificado
            load();
        } catch (err) {
            // Solo llega aqui si fetch falla de verdad (servidor apagado, sin red...)
            setMessage("Could not connect to the server. Please try again.", "error");
        } finally {
            // finally se ejecuta SIEMPRE (haya ido bien, mal, o con return): se reactiva el boton
            submitBtn.disabled = false;
            // Si sigue poniendo "Saving..." (porque hubo error) se le devuelve su texto normal
            if (submitBtn.textContent === "Saving...") {
                submitBtn.textContent = editingId ? "Save changes" : "Add " + cfg.label;
            }
        }
    });

    // Boton Cancel: deja de editar y vuelve el formulario a modo "crear"
    cancelBtn.addEventListener("click", resetForm);

    // ---------- Filtros: se vuelve a pedir al servidor al cambiar algo ----------
    var timer;
    // "input" salta cada vez que se teclea o se cambia algo en cualquier campo de los filtros
    filters.addEventListener("input", function () {
        // clearTimeout cancela la espera anterior y setTimeout empieza una nueva de 300 ms:
        // asi solo se llama al servidor cuando el usuario deja de escribir un momento ("debounce")
        clearTimeout(timer);
        timer = setTimeout(load, 300);   // espera a que se deje de escribir
    });
    // Pulsar Enter en los filtros: se busca ya (sin recargar la pagina)
    filters.addEventListener("submit", function (event) {
        event.preventDefault();
        load();
    });
    // Boton "Reset" de los filtros: los vacia y vuelve a pedir la lista completa
    document.getElementById("filters-reset").addEventListener("click", function () {
        filters.reset();
        load();
    });

    // Al abrir la pagina: formulario en modo "crear" y primera carga de la lista
    resetForm();
    load();
}
