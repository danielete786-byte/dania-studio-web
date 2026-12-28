# Perico en Android

App para móvil y tablet (Android 6 o posterior) con el juego dentro. Funciona sin conexión y no pide permiso de Internet.

Para construirla: `CLAVE=/ruta/perico.p12 CLAVE_PASS=... ./construye.sh perico.apk`

- El juego que lleva es `public/juegos/perico-selva-veloz.html`.
- La clave de firma no está en el repositorio. Sin la misma clave no se puede actualizar la app sin desinstalarla.
- Versión actual: 1.2 (`VERSION_CODE` 3). Al actualizar, sube los dos números en `construye.sh`.
- La partida se guarda en el WebView y también en la app (`SharedPreferences`), que la escribe al momento.
- El juego elige a cuántas veces por segundo se refresca la pantalla (`PericoApp.hercios` y `PericoApp.pantalla`) para que todas las imágenes duren lo mismo.
