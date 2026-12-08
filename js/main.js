// Punto de entrada de la aplicación.
// Se carga en todas las páginas y arranca la pantalla indicada en el atributo data-pagina del body.

import { iniciarListado } from "./paginas/listado.js";
import { iniciarDetalle } from "./paginas/detalle.js";
import { iniciarUsuarios } from "./paginas/usuarios.js";
import { iniciarContacto } from "./paginas/contacto.js";
import { iniciarMensajes } from "./paginas/mensajes.js";
import { iniciarAcceso } from "./paginas/acceso.js";
import { crearNav, enlaces } from "./nav.js";
import { pintarCuenta } from "./sesion.js";

crearNav(enlaces);
pintarCuenta();
iniciarAplicacion();

function iniciarAplicacion() {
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
  } else if (pagina === "acceso") {
    iniciarAcceso();
  }
}
