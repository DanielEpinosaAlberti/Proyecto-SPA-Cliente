// Navegación principal: crea los enlaces hash a las vistas de la SPA.
export const enlaces = [
  { texto: "Home", enlace: "#/" },
  { texto: "Usuarios", enlace: "#/usuarios" },
  { texto: "Contacto", enlace: "#/contacto" },
  { texto: "Mensajes", enlace: "#/mensajes" },
];

export function crearNav(enlacesRecibidos) {
  const nav = document.querySelector(".navigation");

  if (!nav) {
    return;
  }

  nav.innerHTML = "";

  for (let i = 0; i < enlacesRecibidos.length; i++) {
    const enlace = document.createElement("a");
    enlace.href = enlacesRecibidos[i].enlace;
    enlace.textContent = enlacesRecibidos[i].texto;
    nav.appendChild(enlace);
  }
}
