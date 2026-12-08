// Capa de datos: todas las colecciones se leen y se guardan en la API.
const URL_API = "http://localhost:3000";

function construirUrl(coleccion, parametros) {
  const consulta = parametros ? parametros.toString() : "";

  return URL_API + "/" + coleccion + (consulta ? "?" + consulta : "");
}

export async function obtenerTodos(coleccion, parametros) {
  const respuesta = await fetch(construirUrl(coleccion, parametros));

  if (!respuesta.ok) {
    throw new Error(
      "Error " + respuesta.status + " al obtener " + coleccion,
    );
  }

  return respuesta.json();
}

export async function obtenerPorId(coleccion, id) {
  const respuesta = await fetch(
    URL_API + "/" + coleccion + "/" + encodeURIComponent(id),
  );

  if (respuesta.status === 404) {
    return null;
  }

  if (!respuesta.ok) {
    throw new Error(
      "Error " + respuesta.status + " al obtener " + coleccion + "/" + id,
    );
  }

  return respuesta.json();
}

export async function crear(coleccion, dato) {
  const respuesta = await fetch(URL_API + "/" + coleccion, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dato),
  });

  if (!respuesta.ok) {
    throw new Error(
      "Error " + respuesta.status + " al crear en " + coleccion,
    );
  }

  return respuesta.json();
}

export async function actualizar(coleccion, id, dato) {
  const respuesta = await fetch(
    URL_API + "/" + coleccion + "/" + encodeURIComponent(id),
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dato),
    },
  );

  if (respuesta.status === 404) {
    return null;
  }

  if (!respuesta.ok) {
    throw new Error(
      "Error " + respuesta.status + " al actualizar " + coleccion + "/" + id,
    );
  }

  return respuesta.json();
}

export async function borrar(coleccion, id) {
  const respuesta = await fetch(
    URL_API + "/" + coleccion + "/" + encodeURIComponent(id),
    { method: "DELETE" },
  );

  if (respuesta.status === 404) {
    return false;
  }

  if (!respuesta.ok) {
    throw new Error(
      "Error " + respuesta.status + " al borrar en " + coleccion,
    );
  }

  return true;
}
