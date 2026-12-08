// Sesión simulada: guarda el usuario en sessionStorage y pinta la cabecera.
const CLAVE = "raidfinder:sesion";

export function leerSesion() {
  const guardado = sessionStorage.getItem(CLAVE);

  if (!guardado) {
    return null;
  }

  try {
    const sesion = JSON.parse(guardado);

    if (sesion && sesion.id !== undefined && sesion.usuario) {
      return sesion;
    }

    return null;
  } catch (error) {
    console.error("No se pudo leer la sesión.", error);
    return null;
  }
}

export function iniciarSesion(usuario) {
  const sesion = {
    id: usuario.id,
    usuario: usuario.usuario,
  };

  sessionStorage.setItem(CLAVE, JSON.stringify(sesion));
  pintarCuenta();
  document.dispatchEvent(new CustomEvent("sesion:cambio"));
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE);
  pintarCuenta();
  document.dispatchEvent(new CustomEvent("sesion:cambio"));
}

export function esSesionDe(id) {
  const sesion = leerSesion();

  return sesion !== null && String(sesion.id) === String(id);
}

export function actualizarNombre(nombre) {
  const sesion = leerSesion();

  if (sesion === null) {
    return;
  }

  sesion.usuario = nombre;
  sessionStorage.setItem(CLAVE, JSON.stringify(sesion));
  pintarCuenta();
}

export function pintarCuenta() {
  const contenedor = document.querySelector(".account");

  if (!contenedor) {
    return;
  }

  contenedor.innerHTML = "";

  const sesion = leerSesion();
  const texto = document.createElement("span");
  texto.className = "account__name";

  if (sesion === null) {
    texto.textContent = "Invitado";

    const enlace = document.createElement("a");
    enlace.className = "account__logout";
    enlace.href = "acceso.html";
    enlace.textContent = "Entrar";

    contenedor.appendChild(texto);
    contenedor.appendChild(enlace);
    return;
  }

  texto.textContent = sesion.usuario;

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "account__logout";
  boton.textContent = "Salir";
  boton.addEventListener("click", cerrarSesion);

  contenedor.appendChild(texto);
  contenedor.appendChild(boton);
}
