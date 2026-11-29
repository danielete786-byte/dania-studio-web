import { Config } from '@remotion/cli/config'
// En este contenedor se usa el Chromium headless que ya trae Playwright; en otro equipo, borra esta línea
// y Remotion descargará el suyo.
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME)
Config.setVideoImageFormat('jpeg')
Config.setChromiumOpenGlRenderer('swangle')
