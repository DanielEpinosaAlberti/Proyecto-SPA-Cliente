import * as almacen from "../almacen.js";
import { crearGestorFormulario } from "../formulario.js";
import {
  guardarUltimoContacto,
  leerUltimoContacto,
} from "../preferencias.js";
import {
  validarEmail,
  validarMensaje,
  validarMotivo,
  validarNombreContacto,
  validarTelefono,
} from "../validacion.js";

const COLECCION_MENSAJES = "mensajes";

// Pantalla de contacto: valida el formulario y guarda el mensaje en la API.
export function iniciarContacto() {
  const form = document.querySelector("#form-contacto");
  const estado = document.querySelector("#contacto-estado");
  const contador = document.querySelector("#contacto-mensaje-contador");
  const botonEnviar = form.querySelector("button[type='submit']");

  const campos = form.elements;
  const telefono = campos.telefono;
  const mensaje = campos.mensaje;
  let gestor = null;

  const reglas = {
    nombre: function (valor, campo) {
      return validarNombreContacto(valor, campo);
    },
    email: function (valor, campo) {
      return validarEmail(valor, campo);
    },
    telefono: function (valor, campo) {
      return validarTelefono(
        valor,
        campo,
        campos.prefiero_llamada.checked,
      );
    },
    motivo: function (valor, campo) {
      return validarMotivo(valor, campo);
    },
    prefiero_llamada: function () {
      return null;
    },
    mensaje: function (valor, campo) {
      return validarMensaje(valor, campo);
    },
  };

  gestor = crearGestorFormulario(form, {
    reglas: reglas,
    alEnviar: guardarMensaje,
    alCambiar: alCambiarCampo,
  });

  mensaje.addEventListener("input", actualizarContador);

  recordarUltimoContacto();
  actualizarContador();

  function alCambiarCampo(campo) {
    if (campo.name === "prefiero_llamada") {
      gestor.marcarTocado(telefono);
      gestor.validarCampo(telefono);
    }
  }

  function actualizarContador() {
    const maximo = Number(mensaje.maxLength);
    const longitud = mensaje.value.length;

    contador.textContent = longitud + " / " + maximo + " caracteres";
    contador.classList.toggle(
      "campo__contador--limite",
      maximo > 0 && longitud >= maximo,
    );
  }

  function recordarUltimoContacto() {
    const preferencia = leerUltimoContacto();

    if (preferencia === null) {
      return;
    }

    campos.nombre.value = preferencia.nombre || "";
    campos.email.value = preferencia.email || "";
    campos.telefono.value = preferencia.telefono || "";
  }

  async function guardarMensaje() {
    let motivoTexto = campos.motivo.value;
    const opcionSeleccionada = campos.motivo.selectedOptions[0];

    if (opcionSeleccionada) {
      motivoTexto = opcionSeleccionada.textContent.trim();
    }

    const datos = {
      nombre: campos.nombre.value.trim(),
      email: campos.email.value.trim(),
      telefono: campos.telefono.value.trim(),
      motivo: campos.motivo.value,
      motivoTexto: motivoTexto,
      prefieroLlamada: campos.prefiero_llamada.checked,
      mensaje: campos.mensaje.value.trim(),
      fecha: new Date().toISOString(),
    };

    botonEnviar.disabled = true;
    estado.textContent = "Enviando mensaje…";
    estado.classList.remove("formulario__estado--error");

    try {
      await almacen.crear(COLECCION_MENSAJES, datos);
      guardarUltimoContacto(datos.nombre, datos.email, datos.telefono);

      form.reset();
      gestor.reiniciar();
      actualizarContador();
      estado.textContent =
        "Mensaje enviado. Puedes consultarlo en la página «Mensajes».";
    } catch (error) {
      console.error(error);
      estado.textContent =
        "No se pudo enviar el mensaje. Comprueba que la API está arrancada.";
      estado.classList.add("formulario__estado--error");
    } finally {
      botonEnviar.disabled = false;
    }
  }
}
