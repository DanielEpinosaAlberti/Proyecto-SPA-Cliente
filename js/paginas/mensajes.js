import * as almacen from "../almacen.js";
import * as sesion from "../sesion.js";

const COLECCION = "mensajes";

// Pantalla de mensajes: muestra los mensajes guardados y permite borrarlos.
export async function iniciarMensajes() {
  const lista = document.querySelector("#mensajes-lista");
  const vacio = document.querySelector("#mensajes-vacio");
  const estado = document.querySelector("#mensajes-estado");
  const aviso = document.querySelector("#mensajes-aviso-sesion");

  lista.addEventListener("click", alPulsarLista);
  document.addEventListener("sesion:cambio", renderizarMensajes);

  await renderizarMensajes();

  async function alPulsarLista(evento) {
    const boton = evento.target.closest("button[data-accion='borrar']");

    if (!boton) {
      return;
    }

    if (sesion.leerSesion() === null) {
      return;
    }

    const id = Number(boton.dataset.id);
    boton.disabled = true;

    try {
      const enviado = await almacen.obtenerPorId(COLECCION, id);

      if (enviado === null) {
        estado.textContent = "No se encontró el mensaje.";
        estado.classList.add("mensaje-error");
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

      estado.textContent = "Borrando mensaje…";
      estado.classList.remove("mensaje-error");
      const borrado = await almacen.borrar(COLECCION, id);

      if (!borrado) {
        estado.textContent = "No se pudo borrar el mensaje.";
        estado.classList.add("mensaje-error");
        return;
      }

      await renderizarMensajes();
    } catch (error) {
      console.error(error);
      estado.textContent =
        "No se pudo borrar el mensaje. Comprueba que la API está arrancada.";
      estado.classList.add("mensaje-error");
    } finally {
      boton.disabled = false;
    }
  }

  async function renderizarMensajes() {
    estado.textContent = "Cargando mensajes…";
    estado.classList.remove("mensaje-error");

    try {
      const enviados = await almacen.obtenerTodos(
        COLECCION,
        new URLSearchParams({ _sort: "fecha", _order: "desc" }),
      );

      lista.innerHTML = "";

      const hayMensajes = enviados.length > 0;
      vacio.hidden = hayMensajes;
      estado.textContent = "";

      if (sesion.leerSesion() === null) {
        aviso.textContent = "Inicia sesión para borrar mensajes.";
      } else {
        aviso.textContent = "";
      }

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

        cabecera.appendChild(titulo);

        if (sesion.leerSesion() !== null) {
          const botonBorrar = document.createElement("button");
          botonBorrar.type = "button";
          botonBorrar.className = "boton boton-peligro boton-pequeno";
          botonBorrar.textContent = "Borrar";
          botonBorrar.dataset.accion = "borrar";
          botonBorrar.dataset.id = enviado.id;
          cabecera.appendChild(botonBorrar);
        }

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
    } catch (error) {
      console.error(error);
      lista.innerHTML = "";
      vacio.hidden = true;
      estado.textContent =
        "No se pudieron cargar los mensajes. Comprueba que la API está arrancada.";
      estado.classList.add("mensaje-error");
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
