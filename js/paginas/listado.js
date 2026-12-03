import * as almacen from "../almacen.js";

// Pantalla de inicio: muestra los grupos y permite filtrarlos por raid.
export function iniciarListado() {
  const contenedor = document.querySelector("#grupos");
  const filtro = document.querySelector("#filtro-raid");
  const totales = document.querySelector("#raids-totales");
  const filtradas = document.querySelector("#raids-filtradas");
  const todosLosGrupos = almacen.obtenerTodos("grupos");

  rellenarFiltro(filtro, todosLosGrupos);
  filtro.addEventListener("change", mostrarGrupos);

  mostrarGrupos();

  function mostrarGrupos() {
    const raidSeleccionada = filtro.value;
    const gruposVisibles = [];

    for (let i = 0; i < todosLosGrupos.length; i++) {
      const grupo = todosLosGrupos[i];

      if (raidSeleccionada === "" || grupo.raid === raidSeleccionada) {
        gruposVisibles.push(grupo);
      }
    }

    contenedor.innerHTML = "";

    if (gruposVisibles.length === 0) {
      const mensaje = document.createElement("p");
      mensaje.className = "mensaje-vacio";
      mensaje.textContent = "No hay grupos disponibles para esta raid.";
      contenedor.appendChild(mensaje);
    } else {
      for (let i = 0; i < gruposVisibles.length; i++) {
        contenedor.appendChild(crearTarjeta(gruposVisibles[i]));
      }
    }

    totales.textContent = todosLosGrupos.length;
    filtradas.textContent = gruposVisibles.length;
  }
}

function rellenarFiltro(filtro, grupos) {
  const raids = [];

  for (let i = 0; i < grupos.length; i++) {
    if (raids.indexOf(grupos[i].raid) === -1) {
      raids.push(grupos[i].raid);
    }
  }

  raids.sort();

  for (let i = 0; i < raids.length; i++) {
    const opcion = document.createElement("option");
    opcion.value = raids[i];
    opcion.textContent = raids[i];
    filtro.appendChild(opcion);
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
