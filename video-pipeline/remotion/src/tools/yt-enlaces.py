"""ENLACES OFICIALES DE UN CANAL DE YOUTUBE: lista lo que el propio canal publica en su ficha «Acerca de» (web, X, TikTok…).
Sirve para comprobar la cuenta de TikTok de una marca o de un medio antes de mencionarla (src/data/tiktok-handles.json).

Uso (desde remotion/):  python3 src/tools/yt-enlaces.py vandal SonyPicturesSpain Engadget
Hace la misma petición que la página al abrir «…y 6 enlaces más». Comprueba que el canal es el de la marca: su web tiene
que salir en la lista o ser el canal que publicó el vídeo oficial.
"""
import json
import re
import sys
import urllib.parse
import urllib.request

UA = {"User-Agent": "Mozilla/5.0", "Accept-Language": "es"}


def get(url, data=None):
    r = urllib.request.Request(url, data=data, headers={**UA, **({"Content-Type": "application/json"} if data else {})})
    return urllib.request.urlopen(r, timeout=25).read().decode("utf-8", "ignore")


def links(channel):
    html = get("https://www.youtube.com/@" + urllib.parse.quote(channel.lstrip("@")))
    title = (re.search(r"<title>(.*?)</title>", html) or [None, "?"])[1]
    key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', html)
    ver = re.search(r'"INNERTUBE_CLIENT_VERSION":"([^"]+)"', html)
    found = []

    def walk(o):
        if isinstance(o, dict):
            v = o.get("channelExternalLinkViewModel")
            if v:
                found.append((v.get("title", {}).get("content"), v.get("link", {}).get("content")))
            for x in o.values():
                walk(x)
        elif isinstance(o, list):
            for x in o:
                walk(x)

    for t in re.findall(r'"continuationCommand":\{"token":"([^"]+)","request":"CONTINUATION_REQUEST_TYPE_BROWSE"', html)[:12] if key and ver else []:
        body = {"context": {"client": {"clientName": "WEB", "clientVersion": ver[1], "hl": "es", "gl": "ES"}}, "continuation": urllib.parse.unquote(t)}
        walk(json.loads(get(f"https://www.youtube.com/youtubei/v1/browse?key={key[1]}", json.dumps(body).encode())))
        if found:
            break
    return title, found


if __name__ == "__main__":
    for c in sys.argv[1:]:
        try:
            title, found = links(c)
        except Exception as e:  # noqa: BLE001
            print(f"== {c}: no se pudo leer ({str(e)[:80]})")
            continue
        print(f"== {c} · {title}")
        for name, url in found or [("(no publica enlaces)", "")]:
            print(f"   {name}: {url}")
