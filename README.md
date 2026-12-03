# DanIA Studio · Web
Vite + React + TypeScript + Tailwind + GSAP ScrollTrigger + Lenis + three.js.

    npm install
    npm run dev      # desarrollo
    npm run build    # genera dist/

Todos los textos, cifras, email y enlaces se editan en `src/content.ts` (busca `TODO`).
Se publica en GitHub Pages desde la rama `gh-pages` (contenido de `dist/`).
Si cambias el nombre del repo, ajusta `base` en `vite.config.ts`.

## NIMBO · `/nimbo/`
Web de una constructora (ficticia) de rascacielos: la Torre Hélice en 3D en tiempo real
(three.js) que se enciende, gira y te deja entrar a una oficina de la planta 87 mientras haces scroll.

- Código: `nimbo/index.html` y `src/nimbo/` (`world.ts` escena, `tower.ts` geometría, `shaders.ts`,
  `interior.ts` oficina, `main.ts` guion del scroll).
- Imágenes: `public/nimbo/img/`, renderizadas con Blender Cycles; los scripts están en `tools/nimbo-render/`.
- El email de contacto (`hola@nimbo.example`) es de ejemplo.
