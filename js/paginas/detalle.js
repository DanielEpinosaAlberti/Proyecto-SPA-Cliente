import * as almacen from "../almacen.js";

// Pantalla de detalle: lee el id de la URL y muestra ese grupo.
export function iniciarDetalle() {
  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get("id");
  const grupo = id ? almacen.obtenerPorId("grupos", id) : null;

  if (grupo === null) {
    document.querySelector("#detalle-no-encontrado").hidden = false;
    return;
  }

  mostrarGrupo(grupo);
}

function mostrarGrupo(grupo) {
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

  mostrarSolicitudes(grupo.id);

  document.querySelector("#detalle").hidden = false;
}

function escribirTexto(selector, texto) {
  document.querySelector(selector).textContent = texto;
}

function mostrarSolicitudes(grupoId) {
  const lista = document.querySelector("#detalle-solicitudes");
  const solicitudes = almacen.obtenerTodos("solicitudes");
  let encontradas = 0;

  for (let i = 0; i < solicitudes.length; i++) {
    const solicitud = solicitudes[i];

    if (solicitud.grupoId === grupoId) {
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
      encontradas = encontradas + 1;
    }
  }

  if (encontradas === 0) {
    const mensaje = document.createElement("li");
    mensaje.textContent = "Todavía no hay solicitudes.";
    lista.appendChild(mensaje);
  }
}
