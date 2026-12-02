# Qualex Consultorías Sistemas de Gestión · Sitio web

Sitio estático (HTML + CSS + JS, sin compilación).

- `index.html`: página completa.
- `assets/`: logo de Qualex y logos de clientes (`assets/clientes/*.webp`).
- `robots.txt`: permite la indexación.

Publicación: Netlify o Cloudflare Pages, conectados a este repositorio (rama `main`, sin comando de compilación, carpeta de publicación `/`).

## Google Search Console

La propiedad https://qualex-consultorias.netlify.app está verificada con la etiqueta `google-site-verification` en el `<head>` de `index.html`. No la quite: si se elimina, se pierde la verificación.
