import * as almacen from "../almacen.js";

const COLECCION = "mensajes";

// Pantalla de mensajes: muestra los mensajes guardados y permite borrarlos.
export function iniciarMensajes() {
  const lista = document.querySelector("#mensajes-lista");
  const vacio = document.querySelector("#mensajes-vacio");

  lista.addEventListener("click", alPulsarLista);
  renderizarMensajes();

  function alPulsarLista(evento) {
    const boton = evento.target.closest("button[data-accion='borrar']");

    if (!boton) {
      return;
    }

    const enviado = almacen.obtenerPorId(COLECCION, boton.dataset.id);

    if (enviado === null) {
      return;
    }

    const confirmado = window.confirm(
      "¿Quieres borrar el mensaje de «" +
        enviado.nombre +
        "»? Esta acción no se puede deshacer.",
    );

    if (!confirmado) {
      return;
    }

    almacen.borrar(COLECCION, boton.dataset.id);
    renderizarMensajes();
  }

  function renderizarMensajes() {
    const enviados = almacen.obtenerTodos(COLECCION);

    enviados.sort(function (a, b) {
      return new Date(b.fecha) - new Date(a.fecha);
    });

    lista.innerHTML = "";

    const hayMensajes = enviados.length > 0;
    vacio.hidden = hayMensajes;

    for (let i = 0; i < enviados.length; i++) {
      const enviado = enviados[i];

      const articulo = document.createElement("article");
      articulo.className = "mensaje-enviado";

      const cabecera = document.createElement("header");
      cabecera.className = "mensaje-enviado__cabecera";

      const titulo = document.createElement("h2");
      titulo.textContent =
        (enviado.nombre || "Sin nombre") +
        " · " +
        (enviado.motivoTexto || enviado.motivo || "Sin motivo");

      const botonBorrar = document.createElement("button");
      botonBorrar.type = "button";
      botonBorrar.className = "boton boton-peligro boton-pequeno";
      botonBorrar.textContent = "Borrar";
      botonBorrar.dataset.accion = "borrar";
      botonBorrar.dataset.id = enviado.id;

      cabecera.appendChild(titulo);
      cabecera.appendChild(botonBorrar);

      const meta = document.createElement("p");
      meta.className = "mensaje-enviado__meta";

      const partes = [formatearFecha(enviado.fecha), enviado.email];

      if (enviado.telefono) {
        partes.push(enviado.telefono);
      }

      if (enviado.prefieroLlamada) {
        partes.push("Prefiere que le llamen");
      }

      meta.textContent = partes.join(" · ");

      const texto = document.createElement("p");
      texto.className = "mensaje-enviado__texto";
      texto.textContent = enviado.mensaje || "";

      articulo.appendChild(cabecera);
      articulo.appendChild(meta);
      articulo.appendChild(texto);
      lista.appendChild(articulo);
    }
  }
}

function formatearFecha(valor) {
  if (!valor) {
    return "Sin fecha";
  }

  const fecha = new Date(valor);

  if (isNaN(fecha.getTime())) {
    return valor;
  }

  return fecha.toLocaleString("es-ES");
}
