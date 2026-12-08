const nav = document.querySelector(".navigation");
const paginaActiva = document.body.dataset.paginaActiva;

export const enlaces = [
    {texto: "Home", enlace: "index.html"},
    {texto: "Usuarios", enlace: "usuarios.html"},
    {texto: "Contacto", enlace: "contacto.html"},
    {texto: "Mensajes", enlace: "mensajes.html"}
]



export function crearNav(enlaces){
    nav.innerHTML = ''
    for (let i = 0; i < enlaces.length; i++){
        if(paginaActiva === enlaces[i].texto) {
            nav.innerHTML += `
        <a href = ${enlaces[i].enlace} aria-current = "page">${enlaces[i].texto}</a>
        `
        } else {
            nav.innerHTML += `
        <a href = ${enlaces[i].enlace}>${enlaces[i].texto}</a>
        `
        }
    }
}

