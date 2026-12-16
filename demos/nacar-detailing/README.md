# NÁCAR · demo de las skills de diseño

Web de un taller **ficticio** de detailing de lujo con triple espuma de colores. Sirve para probar las cinco skills de `.claude/skills`.

    npx vite --config demos/nacar-detailing/vite.config.ts          # desarrollo (desde la raíz del repo)
    npx vite build --config demos/nacar-detailing/vite.config.ts    # genera dist/
    python3 demos/nacar-detailing/scripts/artefacto.py              # dist/ → artifact/ (página publicable)

| Skill | Dónde se usa |
|---|---|
| diseno-interfaces | Tokens en `tailwind.config.js` y `src/estilos.css`; contraste y auditoría verificados |
| animar-disenos | Historia de scroll de la portada (`src/Hero.tsx`); reel pasado por `video_web.sh` |
| efectos-dither | Semitono interactivo (`src/Semitono.tsx`) e impresión del ticket con `dither.py --gamma 0.45` |
| maquetas-3d | `PhoneMockup` con el reel y la captura de la reserva hecha con `capturar.mjs`; coche 3D de la portada (`src/coche3d/`) |
| fondos-web | Aurora y grano en la portada; fondo de «Visita» optimizado con `optimizar_fondo.py` y su velo |

Los originales pesados (`origen/`) no se suben: se regeneran con `scripts/generar_espuma.py`,
`scripts/generar_reel.py` y `scripts/render-svg.cjs`.

## Coche 3D de la portada

El coche SVG de la portada se sustituye por un coche 3D en tiempo real (three.js) que vive la misma historia de scroll:
polvo → triple espuma (rosa, azul, amarilla) → aclarado de izquierda a derecha → brillo de espejo con faros encendidos.
Al final se puede girar arrastrando y elegir entre cuatro pinturas. El SVG se queda mientras carga y como respaldo
(sin WebGL2, con movimiento reducido o si falla la carga).

    bash demos/nacar-detailing/scripts/descargar_coche.sh          # baja el modelo a origen/ y genera public/modelos/coche-concepto.glb
    node --test demos/nacar-detailing/pruebas/*.test.ts            # pruebas (línea de tiempo, encuadre, shaders, modelo…)
    node demos/nacar-detailing/scripts/capturar_coche3d.mjs        # capturas en escritorio y móvil (necesita dist/)

- Parámetros: `?calidad=alta|media|baja|svg`, `?modelo=roto` (fuerza el respaldo) y `?depurar` (expone `window.__coche3d`).
- Modelo: «Car Concept» de Eric Chadwick / Darmstadt Graphics Group (Khronos glTF Sample Assets), CC BY 4.0,
  modificado: sin logos, otra matrícula y comprimido. Crédito en el pie de la web y en `public/modelos/LEEME.txt`.
- Al publicar como artefacto, `artefacto.py` convierte el `.glb` en `.gltf.json` con el buffer incrustado (los artefactos
  no sirven `.glb`), y el cargador convierte los `data:` en `blob:` porque la CSP del visor bloquea `fetch('data:…')`.
- Lo aprendido está en la skill: `.claude/skills/maquetas-3d/references/coche-threejs.md`.
