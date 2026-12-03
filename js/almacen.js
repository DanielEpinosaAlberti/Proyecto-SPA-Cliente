// Capa de datos: todas las colecciones se guardan en localStorage.
const PREFIJO = "raidfinder:";

function obtenerClave(coleccion) {
  return PREFIJO + coleccion;
}

function leer(coleccion) {
  const guardado = localStorage.getItem(obtenerClave(coleccion));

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
    console.error("No se pudo leer la colección " + coleccion + ".", error);
    return [];
  }
}

function guardar(coleccion, datos) {
  try {
    localStorage.setItem(obtenerClave(coleccion), JSON.stringify(datos));
  } catch (error) {
    console.error("No se pudo guardar la colección " + coleccion + ".", error);
  }
}

function generarId() {
  return "id-" + Date.now() + "-" + Math.floor(Math.random() * 100000);
}

export function obtenerTodos(coleccion) {
  return leer(coleccion);
}

export function obtenerPorId(coleccion, id) {
  const datos = leer(coleccion);

  for (let i = 0; i < datos.length; i++) {
    if (datos[i].id === id) {
      return datos[i];
    }
  }

  return null;
}

export function crear(coleccion, dato) {
  const datos = leer(coleccion);
  const nuevo = Object.assign({}, dato);
  const ahora = new Date().toISOString();

  if (!nuevo.id) {
    nuevo.id = generarId();
  }

  if (!nuevo.creadoEn) {
    nuevo.creadoEn = ahora;
  }

  nuevo.actualizadoEn = ahora;

  datos.push(nuevo);
  guardar(coleccion, datos);

  return nuevo;
}

export function actualizar(coleccion, id, dato) {
  const datos = leer(coleccion);

  for (let i = 0; i < datos.length; i++) {
    if (datos[i].id === id) {
      const actualizado = Object.assign({}, datos[i], dato);

      actualizado.id = id;
      actualizado.actualizadoEn = new Date().toISOString();

      datos[i] = actualizado;
      guardar(coleccion, datos);

      return actualizado;
    }
  }

  return null;
}

export function borrar(coleccion, id) {
  const datos = leer(coleccion);

  for (let i = 0; i < datos.length; i++) {
    if (datos[i].id === id) {
      datos.splice(i, 1);
      guardar(coleccion, datos);
      return true;
    }
  }

  return false;
}
