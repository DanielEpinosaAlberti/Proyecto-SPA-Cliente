import * as almacen from "../almacen.js";
import { crearGestorFormulario } from "../formulario.js";
import {
  validarEmail,
  validarMensaje,
  validarMotivo,
  validarNombreContacto,
  validarTelefono,
} from "../validacion.js";

const COLECCION_MENSAJES = "mensajes";
const COLECCION_PREFERENCIAS = "preferencias";
const ID_ULTIMO_CONTACTO = "ultimo-contacto";
const DIAS_RECUERDO = 180;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Pantalla de contacto: valida el formulario y guarda el mensaje en localStorage.
export function iniciarContacto() {
  const form = document.querySelector("#form-contacto");
  const estado = document.querySelector("#contacto-estado");
  const contador = document.querySelector("#contacto-mensaje-contador");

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

  function leerUltimoContacto() {
    const preferencia = almacen.obtenerPorId(
      COLECCION_PREFERENCIAS,
      ID_ULTIMO_CONTACTO,
    );

    if (preferencia === null) {
      return null;
    }

    const caducidad = new Date(preferencia.expira);

    if (
      !preferencia.expira ||
      isNaN(caducidad.getTime()) ||
      caducidad.getTime() <= Date.now()
    ) {
      almacen.borrar(COLECCION_PREFERENCIAS, ID_ULTIMO_CONTACTO);
      return null;
    }

    return preferencia;
  }

  function guardarUltimoContacto(nombre, email) {
    const datos = {
      id: ID_ULTIMO_CONTACTO,
      nombre: nombre,
      email: email,
      expira: new Date(Date.now() + DIAS_RECUERDO * MS_POR_DIA).toISOString(),
    };

    const existente = almacen.obtenerPorId(
      COLECCION_PREFERENCIAS,
      ID_ULTIMO_CONTACTO,
    );

    if (existente === null) {
      almacen.crear(COLECCION_PREFERENCIAS, datos);
    } else {
      almacen.actualizar(COLECCION_PREFERENCIAS, ID_ULTIMO_CONTACTO, datos);
    }
  }

  function recordarUltimoContacto() {
    const preferencia = leerUltimoContacto();

    if (preferencia === null) {
      return;
    }

    campos.nombre.value = preferencia.nombre || "";
    campos.email.value = preferencia.email || "";
  }

  function guardarMensaje() {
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

    almacen.crear(COLECCION_MENSAJES, datos);
    guardarUltimoContacto(datos.nombre, datos.email);

    form.reset();
    gestor.reiniciar();
    actualizarContador();
    estado.textContent =
      "Mensaje enviado. Puedes consultarlo en la página «Mensajes».";
  }
}
