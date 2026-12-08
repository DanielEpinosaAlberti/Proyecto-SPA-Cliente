// Punto de entrada de la aplicación.
// Se carga en todas las páginas y arranca la pantalla indicada en el atributo data-pagina del body.

import * as almacen from "./almacen.js";
import { grupos, solicitudes } from "./datos.js";
import { iniciarListado } from "./paginas/listado.js";
import { iniciarDetalle } from "./paginas/detalle.js";
import { iniciarUsuarios } from "./paginas/usuarios.js";
import { iniciarContacto } from "./paginas/contacto.js";
import { iniciarMensajes } from "./paginas/mensajes.js";
import { crearNav } from "./nav.js";
import { enlaces } from "./nav.js";

iniciarAplicacion();
crearNav(enlaces)

function iniciarAplicacion() {
  crearDatosIniciales();

  const pagina = document.body.dataset.pagina;

  if (pagina === "listado") {
    iniciarListado();
  } else if (pagina === "detalle") {
    iniciarDetalle();
  } else if (pagina === "usuarios") {
    iniciarUsuarios();
  } else if (pagina === "contacto") {
    iniciarContacto();
  } else if (pagina === "mensajes") {
    iniciarMensajes();
  }
}

// Copia los datos de ejemplo a localStorage la primera vez que se abre la aplicación.
function crearDatosIniciales() {
  if (almacen.obtenerTodos("grupos").length === 0) {
    for (let i = 0; i < grupos.length; i++) {
      almacen.crear("grupos", grupos[i]);
    }
  }

  if (almacen.obtenerTodos("solicitudes").length === 0) {
    for (let i = 0; i < solicitudes.length; i++) {
      almacen.crear("solicitudes", solicitudes[i]);
    }
  }
}
