// Gestor común de formularios.
// Recibe las reglas de cada campo y pinta los errores junto al input.

export function crearGestorFormulario(form, opciones) {
  const reglas = opciones.reglas;
  const alEnviar = opciones.alEnviar;
  const alCambiar = opciones.alCambiar;
  const campos = [];
  let tocados = {};

  for (let i = 0; i < form.elements.length; i++) {
    const campo = form.elements[i];

    if (campo.name && reglas[campo.name]) {
      campos.push(campo);
    }
  }

  for (let i = 0; i < campos.length; i++) {
    const campo = campos[i];
    const esEleccion = campo.type === "checkbox" || campo.tagName === "SELECT";

    campo.addEventListener("blur", function () {
      tocados[campo.name] = true;
      validarCampo(campo);
    });

    campo.addEventListener(esEleccion ? "change" : "input", function () {
      if (esEleccion) {
        tocados[campo.name] = true;
      }

      if (tocados[campo.name]) {
        validarCampo(campo);
      }

      if (alCambiar) {
        alCambiar(campo);
      }
    });
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (validarTodo()) {
      alEnviar();
    }
  });

  function obtenerMensaje(campo) {
    let valor = campo.value;

    if (campo.type === "checkbox") {
      valor = campo.checked;
    }

    return reglas[campo.name](valor, campo) || null;
  }

  function pintarError(campo, mensaje) {
    const error = document.getElementById(campo.id + "-error");

    if (mensaje) {
      campo.setAttribute("aria-invalid", "true");

      if (error) {
        error.textContent = mensaje;
      }
    } else {
      campo.setAttribute("aria-invalid", "false");

      if (error) {
        error.textContent = "";
      }
    }
  }

  function validarCampo(campo) {
    const mensaje = obtenerMensaje(campo);
    pintarError(campo, mensaje);
    return mensaje === null;
  }

  function validarTodo() {
    let primeroConError = null;

    for (let i = 0; i < campos.length; i++) {
      const campo = campos[i];
      tocados[campo.name] = true;

      if (!validarCampo(campo) && primeroConError === null) {
        primeroConError = campo;
      }
    }

    if (primeroConError !== null) {
      primeroConError.focus();
      return false;
    }

    return true;
  }

  return {
    validarCampo: validarCampo,
    validarTodo: validarTodo,
    marcarTocado: function (campo) {
      tocados[campo.name] = true;
    },
    estaTocado: function (campo) {
      return tocados[campo.name] === true;
    },
    reiniciar: function () {
      tocados = {};

      for (let i = 0; i < campos.length; i++) {
        pintarError(campos[i], null);
      }
    },
  };
}
