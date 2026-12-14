# Proyecto-SPA-Cliente

## Backlog

Propuesta de trabajo priorizada a partir de los mockups. Cada tarea debe poder implementarse y comprobarse por separado. **P0** es imprescindible para el flujo principal; **P1** completa la coordinación de grupos; **P2** añade gestión de perfil y reputación. Las tareas marcadas con ✅ están terminadas; 🟡 indica que están hechas de forma simulada y que falta un backend real.

| Prioridad | Tarea | Comprobación independiente |
|---|---|---|
| P0 | ✅ Registro de cuenta | Se puede crear una cuenta con los datos obligatorios y se muestran errores si faltan o no son válidos. |
| P0 | 🟡 Inicio y cierre de sesión | Un usuario registrado puede iniciar sesión con correo o nombre de usuario y contraseña, mantener la sesión y cerrarla. En el Hito 3 se entra con usuario y correo, sin contraseña, y la sesión vive en `sessionStorage`. |
| P0 | Alta de personaje | Se puede crear un personaje indicando nombre, nivel, raza, clase y rol; los campos obligatorios se validan. |
| P0 | Listado de grupos publicados | Inicio muestra las raids disponibles con nombre, fecha, idioma, plazas y datos principales del grupo. |
| P0 | Solicitud para unirse | Un usuario puede enviar una solicitud a un grupo y consultar si está pendiente, aceptada o rechazada. |
| P1 | ✅ Formulario de contacto y mensajes enviados | Se puede enviar un mensaje con nombre, correo, motivo y texto; queda guardado y se puede borrar. |
| P1 | ✅ Búsqueda y filtros de raids | Se puede buscar por texto y filtrar por raid, idioma y fecha; los resultados se actualizan según los criterios elegidos. |
| P1 | Creación de grupo | El líder puede indicar raid, capacidad, fecha, idioma y notas, y definir cuántos tanques, sanadores y DPS necesita. |
| P1 | Composición de plazas | El líder puede revisar y completar las plazas del grupo según los roles requeridos antes de publicarlo. |
| P1 | Guardar plantilla o publicar grupo | Se puede guardar una composición como plantilla o publicar el grupo para recibir solicitudes. |
| P1 | Gestión de solicitudes | El líder consulta candidatos, valoración, equipo y mensaje; puede aceptar o rechazar cada solicitud y actualizar las plazas. |
| P1 | Chat y miembros del grupo | Los miembros ven el roster agrupado por rol y el contador de plazas, y pueden leer y enviar mensajes. |
| P1 | Salir de un grupo | Un miembro puede abandonar el grupo y el roster y las plazas se actualizan. |
| P2 | Perfil de personaje | El perfil muestra raza, clase, rol, especialización, habilidad principal, profesiones, Gear Score y valoraciones. |
| P2 | Edición del perfil | El propietario puede actualizar los datos del personaje y guardar los cambios. |
| P2 | Personajes alternativos | Se pueden consultar los personajes de la cuenta, añadir otro y elegir cuál está activo. |
| P2 | Valorar a un jugador | Tras compartir un grupo, se puede enviar una puntuación, etiquetas de experiencia y un comentario. |
| P2 | Consultar reseñas | El perfil muestra la valoración resumida y reseñas con autor, contexto, puntuación y comentario. |

## Puesta en marcha

Hacen falta dos terminales en la raíz del proyecto. La primera instala las dependencias y arranca la API:

```bash
npm install
npm run api
```

La segunda sirve la web:

```bash
python3 -m http.server 8000
```

También se puede usar Live Server. `.vscode/settings.json` ya ignora `db.json` para que la página no se recargue cada vez que json-server guarda un cambio.

La API queda en `http://localhost:3000` y la web en `http://localhost:8000`. `db.json` es a la vez los datos iniciales y la base de datos: json-server lo reescribe al crear, editar o borrar. Para volver al estado inicial, `git checkout db.json`. La API tiene CORS abierto, por eso la página puede llamarla desde otro puerto.

## SPA con enrutador hash

La aplicación es una SPA con un único archivo HTML: `index.html`. Dentro de su `<main>` vive una sección por vista (`data-vista="listado"`, `data-vista="detalle"`, etc.), todas ocultas salvo la activa, y solo se carga un script, `js/main.js`. La navegación no recarga la página: los enlaces cambian el hash de la URL y el enrutador propio de `js/enrutador.js` muestra la sección correspondiente.

| Ruta | Vista | Función que la arranca |
|---|---|---|
| `#/` | Listado de grupos | `iniciarListado()` |
| `#/detalle/2` | Detalle del grupo 2 | `iniciarDetalle("2")` |
| `#/usuarios` | Usuarios | `iniciarUsuarios()` |
| `#/contacto` | Contacto | `iniciarContacto()` |
| `#/mensajes` | Mensajes enviados | `iniciarMensajes()` |
| `#/acceso` | Iniciar sesión | `iniciarAcceso()` |
| Cualquier otra | Página no encontrada | — |

Cómo funciona el enrutador:

- Un enlace como `<a href="#/detalle/2">` cambia el hash sin recargar y el navegador dispara `hashchange`. `obtenerSegmentos()` separa la ruta en trozos (`detalle`, `2`) y `mostrarVista()` muestra solo esa sección, actualizando el título de la pestaña y el `aria-current` de la navegación.
- Cada vista se inicia una sola vez: `entrarVista()` ejecuta su función `iniciar...()` en la primera visita —configura listeners y carga los datos— y guarda la función de refresco que esta devuelve en `alEntrar`. En las visitas siguientes no se repiten los listeners; solo se llama a esa función (`cargarGrupos`, `renderizarMensajes` o `renderizar`). Contacto y acceso no devuelven función de refresco porque no cargan datos propios; acceso se repinta con el evento `sesion:cambio`.
- El detalle es la excepción: recibe el `id` como parámetro del enrutador (`iniciarDetalle("2")`), limpia el grupo anterior y lo pide a la API. Si no hay segmento de `id` o el grupo no existe, muestra el aviso de «Grupo no encontrado».
- El estado de la vista vive en memoria: las secciones ocultas conservan los filtros del listado y lo escrito en los formularios al navegar sin recargar. Los datos del dominio siguen en la API de json-server y la sesión simulada en `sessionStorage`.
- Al recargar o pegar una dirección, el navegador nunca envía al servidor la parte del `#` en adelante: la petición es simplemente `GET /` y el servidor devuelve `index.html`. Después, el enrutador lee `window.location.hash` al arrancar y reconstruye la misma vista. Con rutas limpias sin `#`, el servidor estático buscaría un archivo inexistente y devolvería 404.

Esta sección sustituye a la arquitectura multipágina que describen las secciones históricas de los Hitos 2 y 3, que se conservan como fotografía de cada hito.

## Hito 2 · Formularios, validación y persistencia

Esta sección describe el estado al terminar el Hito 2. El Hito 3 sustituye `localStorage` y `datos.js` por la API.

### Qué está hecho

- **Aplicación multipágina**: cada pantalla vive en su propio HTML (`index.html`, `detalle.html`, `usuarios.html`, `contacto.html` y `mensajes.html`). Todas cargan `js/main.js`, que crea los datos iniciales y arranca la pantalla indicada con `<body data-pagina="...">`. No hay router por hash ni secciones ocultas: la navegación son enlaces normales y el detalle se abre con `detalle.html?id=1`.
- **Capa de datos centralizada** en `js/almacen.js`: `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar` y `borrar`. Todo se serializa en `localStorage` y el resto de la aplicación pasa por este módulo.
- **Datos iniciales**: los grupos y las solicitudes de `js/datos.js` se siembran una vez en `localStorage` si las colecciones están vacías. El listado y el detalle ya leen a través de `almacen`.
- **Formulario de registro / vista «Usuarios»**: creación, edición y borrado con confirmación. El mismo formulario se rellena al editar y se vacía al guardar. La contraseña nunca se almacena.
- **Formulario de contacto**: nombre, correo, teléfono opcional, motivo, casilla «Prefiero que me llaméis» y mensaje con contador de caracteres.
- **Vista «Mensajes enviados»**: los mensajes se guardan, se ordenan por fecha y se pueden borrar con confirmación.
- **Recordatorio del último contacto**: se guarda nombre y correo del último envío en `localStorage` con caducidad de 180 días. Es la adaptación del enunciado de cookies: no se usa `document.cookie`, sino una preferencia con fecha de caducidad, como se pidió.
- **Validación accesible**: todos los formularios llevan `novalidate`; se leen los atributos `required`, `type`, `min`, `max`, `minlength`, `maxlength` y `pattern` del HTML. Los errores se muestran junto al campo con `aria-invalid` y `aria-describedby`, sin `alert()`.
- **Borrado y edición con delegación de eventos**: no hay ningún `onclick` en el HTML.
- **Persistencia**: al recargar la página se mantienen usuarios, mensajes, grupos y solicitudes.

### Qué falta

- Inicio y cierre de sesión reales, con contraseña hasheada en un backend.
- Gestión de personajes, solicitudes, chats y valoraciones del resto del backlog.
- CRUD visual de grupos y solicitudes (ahora se leen de la API, pero no hay formulario para crearlos).
- Envío real de correos; el mensaje se guarda en la API, pero no se envía un correo.
- Pruebas automatizadas y revisión de accesibilidad con lector de pantalla real.

### Qué me ha costado más

- Diseñar un gestor de validación común que leyera las restricciones del HTML sin duplicarlas y que, a la vez, permitiera reglas cruzadas como «teléfono obligatorio si prefieres que te llamen».
- Mantener la coherencia de la edición de usuarios: la contraseña no se guarda, así que al editar queda en blanco y es opcional; el resto de campos sí se rellena con los datos guardados.
- La accesibilidad: asociar cada error con su campo, enfocar el primer campo inválido al enviar y no ensuciar la vista con mensajes cuando el campo todavía no se ha tocado.
- Compartir la misma capa de datos y el mismo gestor de formularios entre páginas distintas sin duplicar lógica.

### Mapa de validación

| Formulario | Campo | Regla | Mensaje de error |
|---|---|---|---|
| Registro | Nombre de usuario | Obligatorio; entre 3 y 20 caracteres; solo letras, números y `_` (`required`, `minlength="3"`, `maxlength="20"`). | «El nombre de usuario es obligatorio.» / «El nombre de usuario debe tener al menos 3 caracteres.» / «El nombre de usuario no puede superar los 20 caracteres.» / «El nombre de usuario solo puede contener letras, números y guiones bajos.» |
| Registro | Correo electrónico | Obligatorio; máximo 120 caracteres; expresión regular `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`. | «El correo electrónico es obligatorio.» / «El correo electrónico no puede superar los 120 caracteres.» / «El correo electrónico no tiene un formato válido.» |
| Registro | Contraseña | Obligatoria al crear; en edición es opcional si se deja en blanco; mínimo 8 y máximo 64 caracteres; al menos una mayúscula y un número. | «La contraseña es obligatoria.» / «La contraseña debe tener al menos 8 caracteres.» / «La contraseña no puede superar los 64 caracteres.» / «La contraseña debe incluir al menos una letra mayúscula.» / «La contraseña debe incluir al menos un número.» |
| Registro | Repetir contraseña | Obligatoria si hay contraseña; debe coincidir exactamente con la contraseña. | «Debes repetir la contraseña.» / «Las contraseñas no coinciden.» |
| Registro | Fecha de nacimiento | Obligatoria; `min="1900-01-01"`; `max` se actualiza al cargar con la fecha de hoy; no puede ser futura; edad mínima de 18 años (`data-edad-minima="18"`). | «La fecha de nacimiento es obligatoria.» / «La fecha de nacimiento no es válida.» / «La fecha de nacimiento no puede ser futura.» / «Debes tener al menos 18 años para registrarte.» |
| Registro | Aceptar condiciones | Casilla obligatoria (`required`). | «Debes aceptar las condiciones para registrarte.» |
| Contacto | Nombre | Obligatorio; entre 2 y 60 caracteres (`required`, `minlength="2"`, `maxlength="60"`). | «El nombre es obligatorio.» / «El nombre debe tener al menos 2 caracteres.» / «El nombre no puede superar los 60 caracteres.» |
| Contacto | Correo electrónico | Obligatorio; máximo 120 caracteres; misma expresión regular que en el registro. | «El correo electrónico es obligatorio.» / «El correo electrónico no puede superar los 120 caracteres.» / «El correo electrónico no tiene un formato válido.» |
| Contacto | Teléfono | Opcional por defecto; si se rellena, máximo 16 caracteres y expresión regular `^\+?[0-9][0-9\s-]{5,13}[0-9]$` leída de `pattern`. | «El teléfono no puede superar los 16 caracteres.» / «El teléfono no tiene un formato válido.» |
| Contacto | «Prefiero que me llaméis» | Validación cruzada: si la casilla está marcada, el teléfono pasa a ser obligatorio. | «El teléfono es obligatorio si prefieres que te llamemos.» |
| Contacto | Motivo | Obligatorio; debe elegirse una de las opciones del desplegable. | «Selecciona un motivo de contacto.» |
| Contacto | Mensaje | Obligatorio; entre 20 y 500 caracteres (`minlength="20"`, `maxlength="500"`); contador visible. | «El mensaje es obligatorio.» / «El mensaje debe tener al menos 20 caracteres.» / «El mensaje no puede superar los 500 caracteres.» |

### Cómo se guardan los datos

> En el Hito 3 los grupos, las solicitudes, los usuarios y los mensajes pasan a `db.json`. Solo se mantiene `raidfinder:preferencias` en `localStorage`.

- Claves de `localStorage`: `raidfinder:grupos`, `raidfinder:solicitudes`, `raidfinder:usuarios`, `raidfinder:mensajes` y `raidfinder:preferencias`.
- Los usuarios guardan `usuario`, `email`, `nacimiento` (ISO `AAAA-MM-DD`) y `condiciones` (booleano). **No se guarda la contraseña.**
- Los mensajes guardan los datos del formulario, el motivo legible, la preferencia de llamada y la fecha de envío en ISO.
- La preferencia `raidfinder:preferencias` guarda `{ id: "ultimo-contacto", nombre, email, expira }`. Al cargar el formulario de contacto se comprueba la fecha; si ha caducado, se borra y no se rellena nada.

### Cómo probarlo

El arranque actual está en «Puesta en marcha». Al usar módulos ES, conviene abrir el proyecto con un servidor local (por ejemplo, `python3 -m http.server 8000`) en lugar de con `file://`. Cada pantalla tiene su propia URL:

| Pantalla | Archivo | Script de la página |
|---|---|---|
| Inicio / listado | `index.html` | `data-pagina="listado"` → `js/paginas/listado.js` |
| Detalle de un grupo | `detalle.html?id=1` | `data-pagina="detalle"` → `js/paginas/detalle.js` |
| Usuarios | `usuarios.html` | `data-pagina="usuarios"` → `js/paginas/usuarios.js` |
| Contacto | `contacto.html` | `data-pagina="contacto"` → `js/paginas/contacto.js` |
| Mensajes enviados | `mensajes.html` | `data-pagina="mensajes"` → `js/paginas/mensajes.js` |

`js/main.js` es el único archivo que se carga desde el HTML. Según el valor de `data-pagina`, llama a la función `iniciar...()` de la pantalla correspondiente. Esta es la estructura al terminar el Hito 2; el árbol actual está en el Hito 3.

```text
js/
├── main.js          punto de entrada común
├── almacen.js       lectura y escritura en localStorage
├── datos.js         datos de ejemplo
├── validacion.js    reglas de validación
├── formulario.js    gestión de errores de los formularios
└── paginas/
    ├── listado.js
    ├── detalle.js
    ├── usuarios.js
    ├── contacto.js
    └── mensajes.js
```

## Hito 3 · API, asincronía y sesión simulada

### Qué está hecho

- **API falsa con json-server**: `db.json` contiene `grupos`, `solicitudes`, `usuarios` y `mensajes`. `npm run api` la arranca en el puerto 3000. `js/datos.js` ya no existe: los datos iniciales son el propio `db.json`.
- **Capa de datos asíncrona**: `js/almacen.js` mantiene las cinco funciones, ahora con `fetch` y `async/await`. La URL se construye con `URLSearchParams` cuando hay criterios.
- **Búsqueda, filtros y orden en el servidor**: el listado usa `q`, `raid`, `idioma`, `fecha_gte`, `fecha_lte`, `_sort` y `_order`. Los controles se combinan y la lista se actualiza al escribir.
- **Estados de carga, vacío y error** en listado, detalle, usuarios y mensajes. Los formularios esperan la respuesta, deshabilitan el botón y solo se vacían si el guardado ha ido bien.
- **Fichero de texto**: `ayuda.txt` se carga con `fetch` y `response.text()` y se muestra en el listado.
- **Sesión simulada**: `acceso.html` comprueba usuario y correo contra la API. El usuario se guarda en `sessionStorage` y la cabecera se actualiza sin recargar. Sin sesión no se pueden editar ni borrar cuentas ni borrar mensajes; en usuarios solo aparecen acciones en tu propia fila.
- **README**: puesta en marcha, backlog y esta sección.

### Qué falta

- Autenticación real: contraseña hasheada en el servidor, cookie de sesión o token y autorización por recurso.
- Que el servidor compruebe quién puede editar o borrar; ahora solo se ocultan botones.
- El resto del backlog: personajes, solicitudes, chat, valoraciones, etc.
- Pruebas automatizadas.

### Qué me ha costado más

- Separar «no existe» de «no se pudo consultar»: un 404 de json-server no lanza error, así que había que devolver `null` en `obtenerPorId` y lanzar el error solo con los demás estados.
- Que la búsqueda no pisara resultados: con respuestas lentas, una petición vieja puede llegar después de una nueva. Lo resolví con un contador de petición y un `setTimeout` para esperar a que se deje de escribir.
- El límite superior de las fechas: `fecha_lte=2026-11-30` deja fuera las raids de ese día porque la fecha guardada incluye la hora. Hay que enviar `T23:59:59`.
- Decidir dónde va cada cosa: los datos a la API, la preferencia del contacto a `localStorage` y la sesión a `sessionStorage`.

### Asíncrono frente a datos en el código

Ventajas: los datos ya no viajan dentro del JS; puedo cambiar un grupo en `db.json` sin tocar el código, varios usuarios pueden trabajar sobre los mismos datos y la app se parece a una que hablaría con un backend real.

Inconvenientes: hay latencia, así que cada pantalla necesita estados de carga y de error; el código es más largo (`async`, `await`, `try/catch`); la app depende de que la API esté arrancada y de que CORS esté bien; y los ids ya no los controla el navegador, los pone el servidor.

Por eso desaparecieron `datos.js` y las claves de `localStorage` de grupos, solicitudes, usuarios y mensajes. Solo siguen en el navegador la preferencia del último contacto y la sesión.

### Por qué fetch con async/await

Con `await` la petición se lee de arriba abajo: pedir, comprobar la respuesta y devolver el JSON. El `try/catch` de la página captura tanto un fallo de red como un error HTTP que lanza `almacen`. Con `.then()` habría que encadenar y mezclar la lógica dentro de las funciones; con `XMLHttpRequest` habría que escuchar eventos y escribir más código para lo mismo.

```js
export async function obtenerTodos(coleccion, parametros) {
  const respuesta = await fetch(construirUrl(coleccion, parametros));

  if (!respuesta.ok) {
    throw new Error(
      "Error " + respuesta.status + " al obtener " + coleccion,
    );
  }

  return respuesta.json();
}
```

### Qué protege y qué no el acceso simulado

No protege la API. `sessionStorage` se puede editar desde DevTools, json-server no pide credenciales y cualquiera puede hacer `DELETE /usuarios/1` con `curl`. Ocultar un botón solo cambia la interfaz. Tampoco se comprueba ninguna contraseña: el acceso es un filtro por usuario y correo.

En una app real haría falta comprobar la contraseña en el servidor (con hash y sal), guardar la sesión en una cookie `HttpOnly` o un token, usar HTTPS, autorizar cada operación según el usuario y el recurso, limitar los intentos de acceso y protegerse de CSRF.

### Una petición real

`POST http://localhost:3000/mensajes` envía los datos en el cuerpo, en JSON, con la cabecera `Content-Type: application/json`. json-server responde 201 con el objeto creado, incluido el `id`, y la app lo lee con `respuesta.json()`.

```json
{
  "nombre": "Ana",
  "email": "ana@ejemplo.com",
  "telefono": "",
  "motivo": "otro",
  "motivoTexto": "Otro",
  "prefieroLlamada": false,
  "mensaje": "Quiero probar el formulario de contacto.",
  "fecha": "2026-12-08T14:41:43.276Z"
}
```

En cambio, `GET http://localhost:8000/ayuda.txt` no lleva cuerpo ni cabecera especial. La respuesta es texto plano y se lee con `respuesta.text()`, no con `respuesta.json()`. En las búsquedas, los criterios van en la URL: `GET /grupos?q=onyxia&idioma=Espa%C3%B1ol&_sort=fecha&_order=asc`.

### Cómo se guardan los datos (Hito 3)

- `db.json`: `grupos`, `solicitudes`, `usuarios` y `mensajes`. Los ids son números y las referencias (`grupoId`) usan el mismo número.
- `localStorage`: solo `raidfinder:preferencias` (último contacto, 180 días).
- `sessionStorage`: `raidfinder:sesion` con `{ id, usuario }`. Se borra al cerrar la pestaña o al pulsar «Salir».
- Los usuarios no guardan contraseña. Los mensajes guardan el motivo legible, la preferencia de llamada y la fecha ISO.

### Validación del acceso

| Campo | Regla | Mensajes |
|---|---|---|
| Usuario | Obligatorio; 3–20 caracteres; letras, números y `_`. | «El nombre de usuario es obligatorio.» / «El nombre de usuario debe tener al menos 3 caracteres.» / «El nombre de usuario no puede superar los 20 caracteres.» / «El nombre de usuario solo puede contener letras, números y guiones bajos.» |
| Correo | Obligatorio; máximo 120; formato de correo. | «El correo electrónico es obligatorio.» / «El correo electrónico no puede superar los 120 caracteres.» / «El correo electrónico no tiene un formato válido.» |

La comprobación contra la API no es un error de campo: si la pareja no existe, el mensaje aparece junto al formulario y no se distingue si falla el usuario o el correo. El filtro del servidor es exacto y distingue mayúsculas: hay que escribir el usuario y el correo tal como se guardaron.

En la edición de usuarios se ocultan los campos de contraseña; el alta mantiene la validación del Hito 2.

### Archivos del Hito 3

```text
acceso.html
ayuda.txt
db.json
js/
├── main.js
├── almacen.js
├── sesion.js
├── preferencias.js
├── validacion.js
├── formulario.js
├── nav.js
└── paginas/
    ├── listado.js
    ├── detalle.js
    ├── usuarios.js
    ├── contacto.js
    ├── mensajes.js
    └── acceso.js
```

## Mapa de pantallas

| Vista | Datos que muestra | Acciones principales |
|---|---|---|
| **01 · Inicio** | Grupos/raids disponibles, fecha, idioma, plazas, requisitos y resumen de cada grupo. Incluye filtros de raid, idioma y fecha, además de búsqueda. | Buscar y filtrar grupos, abrir un grupo, solicitar plaza y empezar a crear un grupo. |
| **02 · Plantilla de grupo** | Raid, capacidad, fecha, idioma, notas, requisitos por rol y composición de las plazas. | Preparar o guardar una plantilla y crear/publicar el grupo. |
| **03 · Chat del grupo** | Miembros agrupados en tanques, sanadores y DPS, plazas ocupadas, aviso del líder y conversación. | Enviar mensajes, valorar compañeros y abandonar el grupo. |
| **04 · Perfil** | Retrato y nombre del personaje, raza, clase, rol, especialización, estado, habilidad principal, profesiones, Gear Score y reseñas. | Editar el perfil y consultar todas las reseñas. |
| **05 · Acceso** | Nombre de usuario y correo, sin contraseña. | Entrar, ver el nombre en la cabecera y cerrar sesión. |
| **06 · Solicitudes de unión** | Raid, plazas, solicitudes pendientes y una tabla de candidatos con valoración, Gear Score y mensaje; también muestra progreso de plazas por rol. | Revisar, aceptar o rechazar solicitudes. |
| **07 · Valorar jugador** | Jugador valorado, puntuación de una a cinco estrellas, etiquetas de experiencia y campo de comentario. | Seleccionar puntuación y etiquetas, escribir una reseña, enviarla o cancelar. |
| **08 · Personajes alternativos** | Lista de personajes de la cuenta con nombre, raza, clase, nivel, valoración, Gear Score y estado activo. | Cambiar el personaje activo y añadir uno nuevo. |
| **09 · Añadir personaje** | Nombre, nivel y Gear Score; opciones de raza, clase y rol; profesiones y notas. | Completar los datos y crear el personaje. |
