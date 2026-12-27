# Perico en Android

App para móvil y tablet (Android 6 o posterior) con el juego dentro. Funciona sin conexión y no pide permiso de Internet.

Para construirla: `CLAVE=/ruta/perico.p12 CLAVE_PASS=... ./construye.sh perico.apk`

- El juego que lleva es `public/juegos/perico-selva-veloz.html`.
- La clave de firma no está en el repositorio. Sin la misma clave no se puede actualizar la app sin desinstalarla.
- Versión actual: 1.1 (`VERSION_CODE` 2). Al actualizar, sube los dos números en `construye.sh`.
- La partida se guarda en el WebView y también en la app (`SharedPreferences`), que la escribe al momento.
