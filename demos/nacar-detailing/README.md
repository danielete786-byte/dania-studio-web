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
| maquetas-3d | `PhoneMockup` con el reel y la captura de la reserva hecha con `capturar.mjs` |
| fondos-web | Aurora y grano en la portada; fondo de «Visita» optimizado con `optimizar_fondo.py` y su velo |

Los originales pesados (`origen/`) no se suben: se regeneran con `scripts/generar_espuma.py`,
`scripts/generar_reel.py` y `scripts/render-svg.cjs`.
