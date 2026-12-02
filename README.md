# Qualex Consultorías Sistemas de Gestión · Sitio web

Sitio estático (HTML + CSS + JS, sin compilación).

- `index.html`: página completa.
- `assets/`: logo de Qualex y logos de clientes (`assets/clientes/*.webp`).
- `robots.txt`: permite la indexación.

Publicación: GitHub Pages desde la rama `main`, carpeta `/` (sin compilación): https://lomaju-cmyk.github.io/qualex-web/. El archivo `.nojekyll` hace que GitHub sirva los archivos tal cual. Netlify (https://qualex-consultorias.netlify.app) queda como copia secundaria.

## Google Search Console

La propiedad https://qualex-consultorias.netlify.app está verificada con la etiqueta `google-site-verification` en el `<head>` de `index.html`. No la quite: si se elimina, se pierde la verificación.
