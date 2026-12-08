import * as almacen from "../almacen.js";
import * as sesion from "../sesion.js";
import { crearGestorFormulario } from "../formulario.js";
import { validarEmail, validarNombreUsuario } from "../validacion.js";

// Pantalla de acceso: comprueba usuario y correo contra la API.
export function iniciarAcceso() {
  const form = document.querySelector("#form-acceso");
  const estado = document.querySelector("#acceso-estado");
  const bloqueSesion = document.querySelector("#acceso-sesion");
  const textoSesion = document.querySelector("#acceso-sesion-texto");
  const botonSalir = document.querySelector("#acceso-salir");
  const botonEntrar = document.querySelector("#acceso-entrar");
  const campos = form.elements;

  let gestor = null;

  const reglas = {
    usuario: function (valor, campo) {
      return validarNombreUsuario(valor, campo);
    },
    email: function (valor, campo) {
      return validarEmail(valor, campo);
    },
  };

  gestor = crearGestorFormulario(form, {
    reglas: reglas,
    alEnviar: comprobarAcceso,
    alCambiar: function () {
      estado.textContent = "";
      estado.classList.remove("formulario__estado--error");
    },
  });

  botonSalir.addEventListener("click", sesion.cerrarSesion);
  document.addEventListener("sesion:cambio", pintarEstado);
  pintarEstado();

  async function comprobarAcceso() {
    const parametros = new URLSearchParams({
      usuario: campos.usuario.value.trim(),
      email: campos.email.value.trim(),
    });

    botonEntrar.disabled = true;
    estado.textContent = "Comprobando…";
    estado.classList.remove("formulario__estado--error");

    try {
      const usuarios = await almacen.obtenerTodos("usuarios", parametros);

      if (usuarios.length === 0) {
        estado.textContent =
          "El usuario y el correo no coinciden con ninguna cuenta.";
        estado.classList.add("formulario__estado--error");
        return;
      }

      sesion.iniciarSesion(usuarios[0]);
      form.reset();
      gestor.reiniciar();
    } catch (error) {
      console.error(error);
      estado.textContent =
        "No se pudo comprobar el acceso. Comprueba que la API está arrancada.";
      estado.classList.add("formulario__estado--error");
    } finally {
      botonEntrar.disabled = false;
    }
  }

  function pintarEstado() {
    const actual = sesion.leerSesion();

    if (actual === null) {
      bloqueSesion.hidden = true;
      form.hidden = false;
      estado.textContent = "";
      return;
    }

    textoSesion.textContent =
      "Has iniciado sesión como " + actual.usuario + ".";
    bloqueSesion.hidden = false;
    form.hidden = true;
    estado.textContent = "";
  }
}
