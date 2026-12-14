# Tavola Cream · Tienda web

Página de Tavola Cream (cheesecakes de autor en Cali): portada con el postre flotante que cambia de sabor, menú de vasos, tortas para compartir, promos y pedidos por WhatsApp.

## Cómo funciona

| Pieza | Dónde vive | Qué hace |
| --- | --- | --- |
| Diseño, textos, precios y fotos | Carpeta `public/` de este repositorio | Netlify publica solo esta carpeta |
| Carrito | Navegador de cada cliente (localStorage) | No se guarda en ningún servidor |
| Pedido | WhatsApp de Tavola | La página solo arma el mensaje con el total y las promos |

## Qué se cambia dónde

- **Sabores, descripciones y colores de la portada:** constante `FL` en el script de `public/index.html`.
- **Precios de vasos y promos:** constante `SZ`. **Tortas:** constante `CK`.
- **Número de WhatsApp:** busca `wa.me/57` en `public/index.html`.
- **Fotos:** carpeta `public/img/` en formato WebP. Ingredientes flotantes en `public/img/ing/` (`<sabor>0..5.webp`).

Sitio publicado: https://ospinaa.github.io/tavola-cream/

Cada cambio que se sube a la rama `main` se publica solo en GitHub Pages (`.github/workflows/pages.yml`). `netlify.toml` y `public/_headers` se dejan por si algún día se vuelve a Netlify.

## Seguridad

- Sitio estático: no hay servidor, base de datos ni contraseñas.
- HTTPS obligatorio (GitHub Pages).
- `public/_headers` limita lo que el navegador carga: solo la propia página y las fuentes de Google; nadie puede meter la página en un marco.
