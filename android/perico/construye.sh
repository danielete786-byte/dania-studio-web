#!/bin/bash
# Construye el APK de Perico con el juego que haya en public/juegos/.
# Necesita: JDK 8+, aapt2, dalvik-exchange (dx), zipalign, apksigner (en Ubuntu: apt install aapt dalvik-exchange zipalign apksigner).
# Uso:  CLAVE=/ruta/perico.p12 CLAVE_PASS=... [VERSION_CODE=2 VERSION_NAME=1.1] ./construye.sh [salida.apk]
# La clave firma la app: con otra distinta, Android no deja actualizar sin desinstalar (y se pierde la partida). No la subas al repositorio.
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
SALIDA=$(realpath -m "${1:-perico.apk}")
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
JAR=${ANDROID_JAR:-}
if [ -z "$JAR" ]; then
  JAR=$T/android.jar
  curl -sSfL -o "$JAR" https://repo1.maven.org/maven2/org/robolectric/android-all/14-robolectric-10818077/android-all-14-robolectric-10818077.jar
fi
mkdir -p "$T/assets" "$T/clases" "$T/dex"
cp "$AQUI/../../public/juegos/perico-selva-veloz.html" "$T/assets/juego.html"
javac --release 8 -encoding utf-8 -Xlint:-options -cp "$JAR" -d "$T/clases" "$AQUI"/src/studio/dania/perico/*.java
dalvik-exchange --dex --min-sdk-version=23 --output="$T/dex/classes.dex" "$T/clases"
aapt2 compile --dir "$AQUI/res" -o "$T/res.zip"
aapt2 link -o "$T/sin.apk" -I "$JAR" --manifest "$AQUI/AndroidManifest.xml" --min-sdk-version 23 --target-sdk-version 35 \
  --version-code "${VERSION_CODE:-1}" --version-name "${VERSION_NAME:-1.0}" -A "$T/assets" "$T/res.zip"
(cd "$T/dex" && zip -q -j "$T/sin.apk" classes.dex)
zipalign -p -f 4 "$T/sin.apk" "$T/alineado.apk"
apksigner sign --ks "$CLAVE" --ks-type pkcs12 --ks-pass env:CLAVE_PASS --v4-signing-enabled false --out "$SALIDA" "$T/alineado.apk"
apksigner verify "$SALIDA"
echo "APK listo: $SALIDA"
