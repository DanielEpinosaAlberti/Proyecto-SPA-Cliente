import * as almacen from "../almacen.js";

const OPCIONES_ORDEN = {
  "fecha-asc": { campo: "fecha", orden: "asc" },
  "fecha-desc": { campo: "fecha", orden: "desc" },
  "raid-asc": { campo: "raid", orden: "asc" },
  "capacidad-desc": { campo: "capacidad", orden: "desc" },
};

// Pantalla de inicio: muestra los grupos y permite buscarlos, filtrarlos y ordenarlos.
export async function iniciarListado() {
  const contenedor = document.querySelector("#grupos");
  const estado = document.querySelector("#grupos-estado");
  const buscador = document.querySelector("#buscador");
  const filtroRaid = document.querySelector("#filtro-raid");
  const filtroIdioma = document.querySelector("#filtro-idioma");
  const filtroDesde = document.querySelector("#filtro-desde");
  const filtroHasta = document.querySelector("#filtro-hasta");
  const orden = document.querySelector("#orden");
  const totales = document.querySelector("#raids-totales");
  const filtradas = document.querySelector("#raids-filtradas");
  const ayuda = document.querySelector("#ayuda-texto");

  let temporizador = null;
  let peticion = 0;

  filtroRaid.addEventListener("change", cargarGrupos);
  filtroIdioma.addEventListener("change", cargarGrupos);
  filtroDesde.addEventListener("change", cargarGrupos);
  filtroHasta.addEventListener("change", cargarGrupos);
  orden.addEventListener("change", cargarGrupos);
  buscador.addEventListener("input", function () {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargarGrupos, 250);
  });

  await cargarCatalogo();
  await cargarGrupos();
  cargarAyuda();

  async function cargarCatalogo() {
    estado.textContent = "Cargando grupos…";
    estado.classList.remove("mensaje-error");

    try {
      const grupos = await almacen.obtenerTodos("grupos");

      totales.textContent = grupos.length;
      rellenarSelect(filtroRaid, grupos, "raid");
      rellenarSelect(filtroIdioma, grupos, "idioma");
    } catch (error) {
      console.error(error);
      totales.textContent = "—";
      estado.textContent =
        "No se pudieron cargar los grupos. Comprueba que la API está arrancada.";
      estado.classList.add("mensaje-error");
    }
  }

  async function cargarGrupos() {
    const parametros = new URLSearchParams();
    const texto = buscador.value.trim();
    const raid = filtroRaid.value;
    const idioma = filtroIdioma.value;
    const desde = filtroDesde.value;
    const hasta = filtroHasta.value;
    const opcionOrden = OPCIONES_ORDEN[orden.value];

    if (texto !== "") {
      parametros.set("q", texto);
    }

    if (raid !== "") {
      parametros.set("raid", raid);
    }

    if (idioma !== "") {
      parametros.set("idioma", idioma);
    }

    if (desde !== "") {
      parametros.set("fecha_gte", desde);
    }

    if (hasta !== "") {
      parametros.set("fecha_lte", hasta + "T23:59:59");
    }

    parametros.set("_sort", opcionOrden.campo);
    parametros.set("_order", opcionOrden.orden);

    const actual = ++peticion;

    estado.textContent = "Buscando grupos…";
    estado.classList.remove("mensaje-error");
    contenedor.setAttribute("aria-busy", "true");

    try {
      const grupos = await almacen.obtenerTodos("grupos", parametros);

      if (actual !== peticion) {
        return;
      }

      pintarGrupos(grupos);
    } catch (error) {
      if (actual !== peticion) {
        return;
      }

      console.error(error);
      contenedor.innerHTML = "";
      filtradas.textContent = "—";
      estado.textContent =
        "No se pudieron cargar los grupos. Comprueba que la API está arrancada.";
      estado.classList.add("mensaje-error");
    } finally {
      if (actual === peticion) {
        contenedor.removeAttribute("aria-busy");
      }
    }
  }

  function pintarGrupos(grupos) {
    contenedor.innerHTML = "";
    filtradas.textContent = grupos.length;
    estado.classList.remove("mensaje-error");

    if (grupos.length === 0) {
      if (hayFiltros()) {
        estado.textContent = "No hay grupos que coincidan con la búsqueda.";
      } else {
        estado.textContent = "Todavía no hay grupos publicados.";
      }

      return;
    }

    estado.textContent = "";

    for (let i = 0; i < grupos.length; i++) {
      contenedor.appendChild(crearTarjeta(grupos[i]));
    }
  }

  function hayFiltros() {
    return (
      buscador.value.trim() !== "" ||
      filtroRaid.value !== "" ||
      filtroIdioma.value !== "" ||
      filtroDesde.value !== "" ||
      filtroHasta.value !== ""
    );
  }

  function rellenarSelect(select, grupos, campo) {
    const valores = [];

    for (let i = 0; i < grupos.length; i++) {
      if (grupos[i][campo] && valores.indexOf(grupos[i][campo]) === -1) {
        valores.push(grupos[i][campo]);
      }
    }

    valores.sort();

    for (let i = 0; i < valores.length; i++) {
      const opcion = document.createElement("option");
      opcion.value = valores[i];
      opcion.textContent = valores[i];
      select.appendChild(opcion);
    }
  }

  async function cargarAyuda() {
    ayuda.textContent = "Cargando ayuda…";

    try {
      const respuesta = await fetch("ayuda.txt");

      if (!respuesta.ok) {
        throw new Error("Error " + respuesta.status + " al cargar ayuda.txt");
      }

      ayuda.textContent = await respuesta.text();
    } catch (error) {
      console.error(error);
      ayuda.textContent = "No se pudo cargar la ayuda.";
    }
  }
}

function crearTarjeta(grupo) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta-grupo";

  const titulo = document.createElement("h2");
  titulo.textContent = grupo.raid + " — " + grupo.nombre;

  const lider = document.createElement("p");
  lider.textContent = "Líder: " + grupo.lider;

  const fecha = document.createElement("p");
  fecha.textContent = grupo.fecha;

  const resumen = document.createElement("p");
  resumen.textContent =
    grupo.capacidad + " plazas · " + grupo.idioma + " · " + grupo.estado;

  const enlace = document.createElement("a");
  enlace.className = "boton";
  enlace.href = "detalle.html?id=" + encodeURIComponent(grupo.id);
  enlace.textContent = "Ver detalles";

  tarjeta.appendChild(titulo);
  tarjeta.appendChild(lider);
  tarjeta.appendChild(fecha);
  tarjeta.appendChild(resumen);
  tarjeta.appendChild(enlace);

  return tarjeta;
}
