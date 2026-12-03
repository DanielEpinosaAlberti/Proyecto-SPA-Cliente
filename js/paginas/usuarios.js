import * as almacen from "../almacen.js";
import { crearGestorFormulario } from "../formulario.js";
import {
  calcularEdad,
  validarCondiciones,
  validarContrasena,
  validarEmail,
  validarFechaNacimiento,
  validarNombreUsuario,
  validarRepeticion,
} from "../validacion.js";

const COLECCION = "usuarios";
const AYUDA_CONTRASENA =
  "Mínimo 8 caracteres, una mayúscula y un número. La contraseña no se guarda en el navegador.";
const AYUDA_EDICION =
  "Deja la contraseña en blanco para no cambiarla. No se guarda en el navegador.";

// Pantalla de usuarios: formulario para crear y editar, y tabla con los registrados.
export function iniciarUsuarios() {
  const form = document.querySelector("#form-registro");
  const tabla = document.querySelector("#usuarios-tabla");
  const tablaElemento = document.querySelector("#tabla-usuarios");
  const vacio = document.querySelector("#usuarios-vacio");
  const tituloFormulario = document.querySelector("#titulo-formulario-usuario");
  const ayudaContrasena = document.querySelector("#registro-contrasena-ayuda");
  const obligatorioContrasena = document.querySelector(
    "#registro-contrasena-obligatorio",
  );
  const obligatorioRepetir = document.querySelector(
    "#registro-repetir-obligatorio",
  );
  const botonGuardar = document.querySelector("#registro-guardar");
  const botonCancelar = document.querySelector("#registro-cancelar");
  const estado = document.querySelector("#registro-estado");

  const campos = form.elements;
  campos.nacimiento.max = fechaHoyLocalISO();

  let idEditando = null;
  let gestor = null;

  const reglas = {
    usuario: function (valor, campo) {
      return validarNombreUsuario(valor, campo);
    },
    email: function (valor, campo) {
      return validarEmail(valor, campo);
    },
    contrasena: function (valor, campo) {
      return validarContrasena(valor, campo, idEditando !== null);
    },
    repetir: function (valor) {
      const esOpcional =
        idEditando !== null && campos.contrasena.value === "";

      return validarRepeticion(
        valor,
        campos.contrasena.value,
        esOpcional,
      );
    },
    nacimiento: function (valor, campo) {
      return validarFechaNacimiento(valor, campo);
    },
    condiciones: function (valor, campo) {
      return validarCondiciones(valor, campo);
    },
  };

  gestor = crearGestorFormulario(form, {
    reglas: reglas,
    alEnviar: guardarUsuario,
    alCambiar: alCambiarCampo,
  });

  tabla.addEventListener("click", alPulsarEnTabla);
  botonCancelar.addEventListener("click", alCancelarEdicion);

  renderizar();

  function alPulsarEnTabla(evento) {
    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
      return;
    }

    const accion = boton.dataset.accion;
    const id = boton.dataset.id;

    if (accion === "editar") {
      cargarParaEditar(id);
    }

    if (accion === "borrar") {
      borrarUsuario(id);
    }
  }

  function alCancelarEdicion() {
    resetearFormulario();
    estado.textContent = "";
  }

  function alCambiarCampo(campo) {
    if (campo.name === "contrasena" && gestor.estaTocado(campos.repetir)) {
      gestor.validarCampo(campos.repetir);
    }
  }

  function guardarUsuario() {
    const datos = {
      usuario: campos.usuario.value.trim(),
      email: campos.email.value.trim(),
      nacimiento: campos.nacimiento.value,
      condiciones: campos.condiciones.checked,
    };

    let mensaje;

    if (idEditando !== null) {
      const actualizado = almacen.actualizar(COLECCION, idEditando, datos);

      if (actualizado === null) {
        estado.textContent = "No se encontró el usuario que intentabas editar.";
        return;
      }

      mensaje = "Usuario actualizado correctamente.";
    } else {
      almacen.crear(COLECCION, datos);
      mensaje = "Usuario creado correctamente.";
    }

    resetearFormulario();
    estado.textContent = mensaje;
    renderizar();
  }

  function resetearFormulario() {
    form.reset();
    idEditando = null;
    campos.contrasena.required = true;
    campos.repetir.required = true;
    obligatorioContrasena.hidden = false;
    obligatorioRepetir.hidden = false;
    ayudaContrasena.textContent = AYUDA_CONTRASENA;
    tituloFormulario.textContent = "Nuevo usuario";
    botonGuardar.textContent = "Crear usuario";
    botonCancelar.hidden = true;
    gestor.reiniciar();
  }

  function cargarParaEditar(id) {
    const usuario = almacen.obtenerPorId(COLECCION, id);

    if (usuario === null) {
      return;
    }

    idEditando = id;
    gestor.reiniciar();

    campos.usuario.value = usuario.usuario || "";
    campos.email.value = usuario.email || "";
    campos.nacimiento.value = usuario.nacimiento || "";
    campos.condiciones.checked = usuario.condiciones === true;
    campos.contrasena.value = "";
    campos.repetir.value = "";
    campos.contrasena.required = false;
    campos.repetir.required = false;
    obligatorioContrasena.hidden = true;
    obligatorioRepetir.hidden = true;

    ayudaContrasena.textContent = AYUDA_EDICION;
    tituloFormulario.textContent = "Editar usuario: " + usuario.usuario;
    botonGuardar.textContent = "Guardar cambios";
    botonCancelar.hidden = false;
    estado.textContent = "";

    form.scrollIntoView();
    campos.usuario.focus();
  }

  function borrarUsuario(id) {
    const usuario = almacen.obtenerPorId(COLECCION, id);

    if (usuario === null) {
      return;
    }

    const confirmado = window.confirm(
      "¿Quieres borrar al usuario «" +
        usuario.usuario +
        "»? Esta acción no se puede deshacer.",
    );

    if (!confirmado) {
      return;
    }

    almacen.borrar(COLECCION, id);

    if (idEditando === id) {
      resetearFormulario();
    }

    estado.textContent = "Usuario borrado correctamente.";
    renderizar();
  }

  function renderizar() {
    const usuarios = almacen.obtenerTodos(COLECCION);

    usuarios.sort(function (a, b) {
      const nombreA = a.usuario || "";
      const nombreB = b.usuario || "";
      return nombreA.localeCompare(nombreB, "es");
    });

    tabla.innerHTML = "";

    const hayUsuarios = usuarios.length > 0;
    vacio.hidden = hayUsuarios;
    tablaElemento.hidden = !hayUsuarios;

    for (let i = 0; i < usuarios.length; i++) {
      const usuario = usuarios[i];
      const fila = document.createElement("tr");

      const valores = [
        usuario.usuario || "",
        usuario.email || "",
        formatearFechaNacimiento(usuario.nacimiento),
        formatearEdad(usuario.nacimiento),
      ];

      for (let j = 0; j < valores.length; j++) {
        const celda = document.createElement("td");
        celda.textContent = valores[j];
        fila.appendChild(celda);
      }

      const celdaAcciones = document.createElement("td");
      const acciones = document.createElement("div");
      acciones.className = "acciones";

      acciones.appendChild(
        crearBoton("Editar", "editar", usuario.id, "boton-neutro"),
      );
      acciones.appendChild(
        crearBoton("Borrar", "borrar", usuario.id, "boton-peligro"),
      );

      celdaAcciones.appendChild(acciones);
      fila.appendChild(celdaAcciones);
      tabla.appendChild(fila);
    }
  }
}

function fechaHoyLocalISO() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");

  return hoy.getFullYear() + "-" + mes + "-" + dia;
}

function crearBoton(texto, accion, id, clase) {
  const boton = document.createElement("button");

  boton.type = "button";
  boton.className = "boton boton-pequeno " + clase;
  boton.textContent = texto;
  boton.dataset.accion = accion;
  boton.dataset.id = id;

  return boton;
}

function formatearFechaNacimiento(valor) {
  if (!valor) {
    return "—";
  }

  const fecha = new Date(valor + "T00:00:00");

  if (isNaN(fecha.getTime())) {
    return valor;
  }

  return fecha.toLocaleDateString("es-ES");
}

function formatearEdad(valor) {
  const edad = calcularEdad(valor);

  if (edad === null || edad < 0) {
    return "—";
  }

  return edad + " años";
}
