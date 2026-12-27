# Perico en Android

App para móvil y tablet (Android 6 o posterior) con el juego dentro. Funciona sin conexión y no pide permiso de Internet.

Para construirla: `CLAVE=/ruta/perico.p12 CLAVE_PASS=... ./construye.sh perico.apk`

- El juego que lleva es `public/juegos/perico-selva-veloz.html`.
- La clave de firma no está en el repositorio. Sin la misma clave no se puede actualizar la app sin desinstalarla.
- Al actualizar, sube `VERSION_CODE`.
