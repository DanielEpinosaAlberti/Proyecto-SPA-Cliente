2026-12-14 · SPA con enrutador propio
Elegí rutas hash con segmento, como `#/detalle/123`, porque la ruta queda más limpia y al recargar el navegador pide `GET /` y recibe `index.html`, mientras que con rutas limpias el servidor estático daría 404. Consideré `#/detalle?id=123`, que reutilizaba `URLSearchParams`, pero obligaba a separar ruta y query dentro del hash.
Ayuda de la IA: comparó las alternativas y sus costes con el servidor actual.
