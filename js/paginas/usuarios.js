import * as almacen from "../almacen.js";
import * as sesion from "../sesion.js";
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
export async function iniciarUsuarios() {
  const form = document.querySelector("#form-registro");
  const tabla = document.querySelector("#usuarios-tabla");
  const tablaElemento = document.querySelector("#tabla-usuarios");
  const vacio = document.querySelector("#usuarios-vacio");
  const estadoLista = document.querySelector("#usuarios-estado");
  const avisoSesion = document.querySelector("#usuarios-aviso-sesion");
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
  const bloqueContrasena = campos.contrasena.closest(".campo");
  const bloqueRepetir = campos.repetir.closest(".campo");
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
  document.addEventListener("sesion:cambio", renderizar);

  await renderizar();

  async function alPulsarEnTabla(evento) {
    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
      return;
    }

    const accion = boton.dataset.accion;
    const id = Number(boton.dataset.id);

    if (accion === "editar") {
      await cargarParaEditar(id);
    }

    if (accion === "borrar") {
      boton.disabled = true;

      try {
        await borrarUsuario(id);
      } finally {
        boton.disabled = false;
      }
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

  async function guardarUsuario() {
    if (idEditando !== null && !sesion.esSesionDe(idEditando)) {
      estado.textContent = "Solo puedes editar tu propia cuenta.";
      estado.classList.add("formulario__estado--error");
      return;
    }

    const datos = {
      usuario: campos.usuario.value.trim(),
      email: campos.email.value.trim(),
      nacimiento: campos.nacimiento.value,
      condiciones: campos.condiciones.checked,
    };
    let mensaje;

    botonGuardar.disabled = true;
    estado.textContent = "Guardando…";
    estado.classList.remove("formulario__estado--error");

    try {
      if (idEditando !== null) {
        const actualizado = await almacen.actualizar(
          COLECCION,
          idEditando,
          datos,
        );

        if (actualizado === null) {
          estado.textContent =
            "No se encontró el usuario que intentabas editar.";
          estado.classList.add("formulario__estado--error");
          return;
        }

        if (sesion.esSesionDe(idEditando)) {
          sesion.actualizarNombre(actualizado.usuario);
        }

        mensaje = "Usuario actualizado correctamente.";
      } else {
        await almacen.crear(COLECCION, datos);
        mensaje = "Usuario creado correctamente.";
      }

      resetearFormulario();
      estado.textContent = mensaje;
      await renderizar();
    } catch (error) {
      console.error(error);
      estado.textContent =
        "No se pudo guardar el usuario. Comprueba que la API está arrancada.";
      estado.classList.add("formulario__estado--error");
    } finally {
      botonGuardar.disabled = false;
    }
  }

  function resetearFormulario() {
    form.reset();
    idEditando = null;
    campos.contrasena.required = true;
    campos.repetir.required = true;
    obligatorioContrasena.hidden = false;
    obligatorioRepetir.hidden = false;
    bloqueContrasena.hidden = false;
    bloqueRepetir.hidden = false;
    ayudaContrasena.textContent = AYUDA_CONTRASENA;
    tituloFormulario.textContent = "Nuevo usuario";
    botonGuardar.textContent = "Crear usuario";
    botonCancelar.hidden = true;
    estado.classList.remove("formulario__estado--error");
    gestor.reiniciar();
  }

  async function cargarParaEditar(id) {
    if (!sesion.esSesionDe(id)) {
      estado.textContent = "Solo puedes editar tu propia cuenta.";
      estado.classList.add("formulario__estado--error");
      return;
    }

    estado.textContent = "Cargando usuario…";
    estado.classList.remove("formulario__estado--error");

    try {
      const usuario = await almacen.obtenerPorId(COLECCION, id);

      if (usuario === null) {
        estado.textContent = "No se encontró el usuario.";
        estado.classList.add("formulario__estado--error");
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
      bloqueContrasena.hidden = true;
      bloqueRepetir.hidden = true;

      ayudaContrasena.textContent = AYUDA_EDICION;
      tituloFormulario.textContent = "Editar usuario: " + usuario.usuario;
      botonGuardar.textContent = "Guardar cambios";
      botonCancelar.hidden = false;
      estado.textContent = "";

      form.scrollIntoView();
      campos.usuario.focus();
    } catch (error) {
      console.error(error);
      estado.textContent =
        "No se pudo cargar el usuario. Comprueba que la API está arrancada.";
      estado.classList.add("formulario__estado--error");
    }
  }

  async function borrarUsuario(id) {
    if (!sesion.esSesionDe(id)) {
      estado.textContent = "Solo puedes borrar tu propia cuenta.";
      estado.classList.add("formulario__estado--error");
      return;
    }

    try {
      const usuario = await almacen.obtenerPorId(COLECCION, id);

      if (usuario === null) {
        estado.textContent = "No se encontró el usuario.";
        estado.classList.add("formulario__estado--error");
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

      estado.textContent = "Borrando usuario…";
      estado.classList.remove("formulario__estado--error");
      const borrado = await almacen.borrar(COLECCION, id);

      if (!borrado) {
        estado.textContent = "No se pudo borrar el usuario.";
        estado.classList.add("formulario__estado--error");
        return;
      }

      if (idEditando === id) {
        resetearFormulario();
      }

      estado.textContent = "Usuario borrado correctamente.";
      estado.classList.remove("formulario__estado--error");
      sesion.cerrarSesion();
    } catch (error) {
      console.error(error);
      estado.textContent =
        "No se pudo borrar el usuario. Comprueba que la API está arrancada.";
      estado.classList.add("formulario__estado--error");
    }
  }

  async function renderizar() {
    if (sesion.leerSesion() === null) {
      avisoSesion.textContent =
        "Inicia sesión para editar o borrar tu cuenta.";
    } else {
      avisoSesion.textContent =
        "Solo puedes editar o borrar tu propia cuenta.";
    }

    estadoLista.textContent = "Cargando usuarios…";
    estadoLista.classList.remove("mensaje-error");

    try {
      const usuarios = await almacen.obtenerTodos(COLECCION);

      usuarios.sort(function (a, b) {
        const nombreA = a.usuario || "";
        const nombreB = b.usuario || "";
        return nombreA.localeCompare(nombreB, "es");
      });

      tabla.innerHTML = "";

      const hayUsuarios = usuarios.length > 0;
      vacio.hidden = hayUsuarios;
      tablaElemento.hidden = !hayUsuarios;
      estadoLista.textContent = "";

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

        if (sesion.esSesionDe(usuario.id)) {
          const acciones = document.createElement("div");
          acciones.className = "acciones";

          acciones.appendChild(
            crearBoton("Editar", "editar", usuario.id, "boton-neutro"),
          );
          acciones.appendChild(
            crearBoton("Borrar", "borrar", usuario.id, "boton-peligro"),
          );

          celdaAcciones.appendChild(acciones);
        } else {
          celdaAcciones.textContent = "—";
        }

        fila.appendChild(celdaAcciones);
        tabla.appendChild(fila);
      }
    } catch (error) {
      console.error(error);
      tabla.innerHTML = "";
      tablaElemento.hidden = true;
      vacio.hidden = true;
      estadoLista.textContent =
        "No se pudieron cargar los usuarios. Comprueba que la API está arrancada.";
      estadoLista.classList.add("mensaje-error");
    }
  }

  return renderizar;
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
