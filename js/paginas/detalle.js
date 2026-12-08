import * as almacen from "../almacen.js";

// Pantalla de detalle: lee el id de la URL y muestra ese grupo con sus solicitudes.
export async function iniciarDetalle() {
  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get("id");
  const detalle = document.querySelector("#detalle");
  const noEncontrado = document.querySelector("#detalle-no-encontrado");
  const bloqueError = document.querySelector("#detalle-error");
  const estado = document.querySelector("#detalle-estado");

  if (!id) {
    noEncontrado.hidden = false;
    return;
  }

  estado.textContent = "Cargando grupo…";

  try {
    const [grupo, solicitudes] = await Promise.all([
      almacen.obtenerPorId("grupos", id),
      almacen.obtenerTodos(
        "solicitudes",
        new URLSearchParams({ grupoId: id }),
      ),
    ]);

    if (grupo === null) {
      estado.textContent = "";
      noEncontrado.hidden = false;
      return;
    }

    mostrarGrupo(grupo, solicitudes);
    estado.textContent = "";
    detalle.hidden = false;
  } catch (error) {
    console.error(error);
    estado.textContent = "";
    bloqueError.hidden = false;
  }
}

function mostrarGrupo(grupo, solicitudes) {
  document.title = grupo.raid + " — " + grupo.nombre + " · Raidfinder Classic";

  escribirTexto("#detalle-titulo", grupo.raid + " — " + grupo.nombre);
  escribirTexto("#detalle-lider", grupo.lider);
  escribirTexto("#detalle-fecha", grupo.fecha);
  escribirTexto("#detalle-idioma", grupo.idioma);
  escribirTexto("#detalle-capacidad", grupo.capacidad + " jugadores");
  escribirTexto("#detalle-estado", grupo.estado);
  escribirTexto("#detalle-tanques", grupo.roles.tanques + " plazas");
  escribirTexto("#detalle-sanadores", grupo.roles.sanadores + " plazas");
  escribirTexto("#detalle-dps", grupo.roles.dps + " plazas");
  escribirTexto("#detalle-notas", grupo.notas || "Sin notas");

  mostrarSolicitudes(solicitudes);
}

function escribirTexto(selector, texto) {
  document.querySelector(selector).textContent = texto;
}

function mostrarSolicitudes(solicitudes) {
  const lista = document.querySelector("#detalle-solicitudes");

  if (solicitudes.length === 0) {
    const mensaje = document.createElement("li");
    mensaje.textContent = "Todavía no hay solicitudes.";
    lista.appendChild(mensaje);
    return;
  }

  for (let i = 0; i < solicitudes.length; i++) {
    const solicitud = solicitudes[i];
    const elemento = document.createElement("li");

    elemento.textContent =
      solicitud.personaje +
      " · " +
      solicitud.raza +
      " " +
      solicitud.clase +
      " · " +
      solicitud.rol +
      " · nivel " +
      solicitud.nivel +
      " · Gear Score " +
      solicitud.gearScore +
      " · valoración " +
      solicitud.valoracion +
      "/5 · " +
      solicitud.estado +
      ". " +
      solicitud.mensaje;

    lista.appendChild(elemento);
  }
}
