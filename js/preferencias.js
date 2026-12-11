// Preferencias del navegador: recuerdan el último contacto durante unos meses.
const CLAVE = "raidfinder:preferencias";
const ID_ULTIMO_CONTACTO = "ultimo-contacto";
const DIAS_RECUERDO = 180;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

function leerTodo() {
  const guardado = localStorage.getItem(CLAVE);

  if (!guardado) {
    return [];
  }

  try {
    const datos = JSON.parse(guardado);

    if (Array.isArray(datos)) {
      return datos;
    }

    return [];
  } catch (error) {
    console.error("No se pudo leer la preferencia del contacto.", error);
    return [];
  }
}

function guardarTodo(datos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch (error) {
    console.error("No se pudo guardar la preferencia del contacto.", error);
  }
}

export function leerUltimoContacto() {
  const datos = leerTodo();

  for (let i = 0; i < datos.length; i++) {
    if (datos[i].id !== ID_ULTIMO_CONTACTO) {
      continue;
    }

    const caducidad = new Date(datos[i].expira);

    if (
      !datos[i].expira ||
      isNaN(caducidad.getTime()) ||
      caducidad.getTime() <= Date.now()
    ) {
      borrarUltimoContacto();
      return null;
    }

    return datos[i];
  }

  return null;
}

export function guardarUltimoContacto(nombre, email, telefono) {
  const datos = leerTodo();
  const nuevo = {
    id: ID_ULTIMO_CONTACTO,
    nombre: nombre,
    email: email,
    telefono: telefono,
    expira: new Date(Date.now() + DIAS_RECUERDO * MS_POR_DIA).toISOString(),
  };
  let encontrado = false;

  for (let i = 0; i < datos.length; i++) {
    if (datos[i].id === ID_ULTIMO_CONTACTO) {
      datos[i] = nuevo;
      encontrado = true;
    }
  }

  if (!encontrado) {
    datos.push(nuevo);
  }

  guardarTodo(datos);
}

export function borrarUltimoContacto() {
  const datos = leerTodo();
  const restantes = [];

  for (let i = 0; i < datos.length; i++) {
    if (datos[i].id !== ID_ULTIMO_CONTACTO) {
      restantes.push(datos[i]);
    }
  }

  guardarTodo(restantes);
}
