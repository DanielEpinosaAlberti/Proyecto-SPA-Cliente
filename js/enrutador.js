// Enrutador propio por hash: según window.location.hash muestra una vista y arranca su función.
import { iniciarListado } from "./paginas/listado.js";
import { iniciarDetalle } from "./paginas/detalle.js";
import { iniciarUsuarios } from "./paginas/usuarios.js";
import { iniciarContacto } from "./paginas/contacto.js";
import { iniciarMensajes } from "./paginas/mensajes.js";
import { iniciarAcceso } from "./paginas/acceso.js";

const TITULOS = {
  listado: "Raidfinder Classic · Grupos disponibles",
  detalle: "Raidfinder Classic · Detalle del grupo",
  usuarios: "Raidfinder Classic · Usuarios",
  contacto: "Raidfinder Classic · Contacto",
  mensajes: "Raidfinder Classic · Mensajes enviados",
  acceso: "Raidfinder Classic · Iniciar sesión",
  "no-encontrado": "Raidfinder Classic · Página no encontrada",
};

const iniciadas = {};
const alEntrar = {};

export function iniciarEnrutador() {
  window.addEventListener("hashchange", mostrarRutaDesdeHash);
  mostrarRutaDesdeHash();
}

function mostrarRutaDesdeHash() {
  mostrarRuta(obtenerSegmentos());
}

function obtenerSegmentos() {
  let ruta = window.location.hash;

  if (!ruta || ruta === "#" || ruta === "#/") {
    return [];
  }

  if (ruta.charAt(0) === "#") {
    ruta = ruta.slice(1);
  }

  const partes = ruta.split("/");
  const segmentos = [];

  for (let i = 0; i < partes.length; i++) {
    if (partes[i] !== "") {
      segmentos.push(decodificarSegmento(partes[i]));
    }
  }

  return segmentos;
}

function decodificarSegmento(segmento) {
  try {
    return decodeURIComponent(segmento);
  } catch (_error) {
    return segmento;
  }
}

function mostrarRuta(segmentos) {
  if (segmentos.length === 0) {
    mostrarVista("listado");
    entrarVista("listado");
    return;
  }

  const vista = segmentos[0];

  if (vista === "detalle") {
    mostrarVista("detalle");
    if (segmentos.length === 2) {
      iniciarDetalle(segmentos[1]);
    } else {
      iniciarDetalle("");
    }
    return;
  }

  if (
    segmentos.length === 1 &&
    (vista === "usuarios" ||
      vista === "contacto" ||
      vista === "mensajes" ||
      vista === "acceso")
  ) {
    mostrarVista(vista);
    entrarVista(vista);
    return;
  }

  mostrarVista("no-encontrado");
}

async function entrarVista(vista) {
  if (iniciadas[vista]) {
    if (alEntrar[vista]) {
      alEntrar[vista]();
    }
    return;
  }

  iniciadas[vista] = true;

  let devuelta = null;

  if (vista === "listado") {
    devuelta = await iniciarListado();
  } else if (vista === "usuarios") {
    devuelta = await iniciarUsuarios();
  } else if (vista === "contacto") {
    devuelta = await iniciarContacto();
  } else if (vista === "mensajes") {
    devuelta = await iniciarMensajes();
  } else if (vista === "acceso") {
    devuelta = await iniciarAcceso();
  }

  if (typeof devuelta === "function") {
    alEntrar[vista] = devuelta;
  }
}

function mostrarVista(nombreVista) {
  const secciones = document.querySelectorAll("[data-vista]");

  for (let i = 0; i < secciones.length; i++) {
    secciones[i].hidden = secciones[i].dataset.vista !== nombreVista;
  }

  document.title = TITULOS[nombreVista] || TITULOS["no-encontrado"];
  actualizarNavegacion(nombreVista);
}

function actualizarNavegacion(vistaActiva) {
  const enlaces = document.querySelectorAll(".navigation a");
  const rutaActiva = vistaActiva === "listado" ? "#/" : "#/" + vistaActiva;

  for (let i = 0; i < enlaces.length; i++) {
    if (enlaces[i].getAttribute("href") === rutaActiva) {
      enlaces[i].setAttribute("aria-current", "page");
    } else {
      enlaces[i].removeAttribute("aria-current");
    }
  }
}
