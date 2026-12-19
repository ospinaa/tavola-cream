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

Sitio publicado en Cloudflare (Worker que sirve la carpeta `public/`, ver `wrangler.jsonc`). Cada cambio en `main` se publica solo. `netlify.toml` se deja por si algún día se vuelve a Netlify.

- **Código de la página:** `public/app.js` (separado del HTML para que la política de seguridad no permita código incrustado).

## Seguridad

- Sitio estático: no hay servidor, base de datos, login ni contraseñas que robar.
- HTTPS obligatorio (Cloudflare + cabecera HSTS).
- `public/_headers` limita lo que el navegador carga: solo `app.js` de esta misma página, las fuentes de Google, las fotos de Google Drive y la hoja de Google. Ningún código inyectado se ejecuta y nadie puede meter la página en un marco.
- Todo texto que llega de la hoja de Google o del carrito guardado se escapa antes de mostrarlo, y las fotos de la hoja solo se aceptan si son enlaces de Google Drive.
- El carrito guardado en el navegador se revisa al abrir la página: los precios siempre salen de la página o de la hoja, nunca de lo guardado.
- Aun así, el cliente puede editar el mensaje de WhatsApp antes de enviarlo: confirma siempre el total con la lista de precios.
- Nunca subas contraseñas ni claves a este repositorio (es público). GitHub tiene activado el escaneo de secretos.
