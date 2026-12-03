// Reglas de validación de los formularios.
// Cada función devuelve un mensaje de error o null si el valor es correcto.

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RE_USUARIO = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9_]+$/;
const RE_MAYUSCULA = /[A-Z]/;
const RE_NUMERO = /\d/;

function texto(valor) {
  if (valor === null || valor === undefined) {
    return "";
  }

  return String(valor);
}

function validarLongitud(valor, campo, etiqueta) {
  const minimo = campo.minLength;
  const maximo = campo.maxLength;

  if (minimo > 0 && valor.length < minimo) {
    return etiqueta + " debe tener al menos " + minimo + " caracteres.";
  }

  if (maximo > 0 && valor.length > maximo) {
    return etiqueta + " no puede superar los " + maximo + " caracteres.";
  }

  return null;
}

export function validarNombreUsuario(valor, campo) {
  const contenido = texto(valor).trim();

  if (contenido === "") {
    if (campo.required) {
      return "El nombre de usuario es obligatorio.";
    }

    return null;
  }

  const errorLongitud = validarLongitud(
    contenido,
    campo,
    "El nombre de usuario",
  );

  if (errorLongitud !== null) {
    return errorLongitud;
  }

  if (!RE_USUARIO.test(contenido)) {
    return "El nombre de usuario solo puede contener letras, números y guiones bajos.";
  }

  return null;
}

export function validarEmail(valor, campo) {
  const contenido = texto(valor).trim();

  if (contenido === "") {
    if (campo.required) {
      return "El correo electrónico es obligatorio.";
    }

    return null;
  }

  const errorLongitud = validarLongitud(
    contenido,
    campo,
    "El correo electrónico",
  );

  if (errorLongitud !== null) {
    return errorLongitud;
  }

  if (!RE_EMAIL.test(contenido)) {
    return "El correo electrónico no tiene un formato válido.";
  }

  return null;
}

export function validarContrasena(valor, campo, esOpcional) {
  const contenido = texto(valor);

  if (esOpcional && contenido === "") {
    return null;
  }

  if (contenido === "") {
    return "La contraseña es obligatoria.";
  }

  const errorLongitud = validarLongitud(contenido, campo, "La contraseña");

  if (errorLongitud !== null) {
    return errorLongitud;
  }

  if (!RE_MAYUSCULA.test(contenido)) {
    return "La contraseña debe incluir al menos una letra mayúscula.";
  }

  if (!RE_NUMERO.test(contenido)) {
    return "La contraseña debe incluir al menos un número.";
  }

  return null;
}

export function validarRepeticion(valor, contrasena, esOpcional) {
  const contenido = texto(valor);
  const clave = texto(contrasena);

  if (esOpcional && contenido === "") {
    return null;
  }

  if (contenido === "") {
    return "Debes repetir la contraseña.";
  }

  if (contenido !== clave) {
    return "Las contraseñas no coinciden.";
  }

  return null;
}

export function calcularEdad(fechaISO) {
  const fecha = new Date(fechaISO + "T00:00:00");

  if (isNaN(fecha.getTime())) {
    return null;
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  let edad = hoy.getFullYear() - fecha.getFullYear();
  const diferenciaMes = hoy.getMonth() - fecha.getMonth();

  if (
    diferenciaMes < 0 ||
    (diferenciaMes === 0 && hoy.getDate() < fecha.getDate())
  ) {
    edad = edad - 1;
  }

  return edad;
}

export function validarFechaNacimiento(valor, campo) {
  const contenido = texto(valor);

  if (contenido === "") {
    if (campo.required) {
      return "La fecha de nacimiento es obligatoria.";
    }

    return null;
  }

  const fecha = new Date(contenido + "T00:00:00");

  if (isNaN(fecha.getTime())) {
    return "La fecha de nacimiento no es válida.";
  }

  if (campo.min && contenido < campo.min) {
    return "La fecha de nacimiento no es válida.";
  }

  if (campo.max && contenido > campo.max) {
    return "La fecha de nacimiento no puede ser futura.";
  }

  const edad = calcularEdad(contenido);
  let edadMinima = 0;

  if (campo.dataset && campo.dataset.edadMinima) {
    edadMinima = Number(campo.dataset.edadMinima);
  }

  if (edadMinima > 0 && edad < edadMinima) {
    return "Debes tener al menos " + edadMinima + " años para registrarte.";
  }

  return null;
}

export function validarCondiciones(aceptado, campo) {
  if (!campo.required) {
    return null;
  }

  if (aceptado) {
    return null;
  }

  return "Debes aceptar las condiciones para registrarte.";
}

export function validarNombreContacto(valor, campo) {
  const contenido = texto(valor).trim();

  if (contenido === "") {
    if (campo.required) {
      return "El nombre es obligatorio.";
    }

    return null;
  }

  return validarLongitud(contenido, campo, "El nombre");
}

export function validarTelefono(valor, campo, esObligatorio) {
  const contenido = texto(valor).trim();

  if (contenido === "") {
    if (esObligatorio) {
      return "El teléfono es obligatorio si prefieres que te llamemos.";
    }

    return null;
  }

  const errorLongitud = validarLongitud(contenido, campo, "El teléfono");

  if (errorLongitud !== null) {
    return errorLongitud;
  }

  if (campo.pattern) {
    try {
      const patron = new RegExp(campo.pattern);

      if (!patron.test(contenido)) {
        return "El teléfono no tiene un formato válido.";
      }
    } catch (error) {
      console.error("El patrón del teléfono no es válido.", error);
    }
  }

  return null;
}

export function validarMotivo(valor, campo) {
  if (texto(valor).trim() === "") {
    if (campo.required) {
      return "Selecciona un motivo de contacto.";
    }
  }

  return null;
}

export function validarMensaje(valor, campo) {
  const contenido = texto(valor);

  if (contenido.trim() === "") {
    if (campo.required) {
      return "El mensaje es obligatorio.";
    }

    return null;
  }

  return validarLongitud(contenido, campo, "El mensaje");
}
