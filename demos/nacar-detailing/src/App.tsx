import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import Hero from './Hero'
import PhoneMockup from './PhoneMockup'
import { contacto, informe, rituales } from './datos'

const Semitono = lazy(() => import('./Semitono'))
const a = (p: string) => import.meta.env.BASE_URL + p

function useMedia(q: string) {
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => { const mq = matchMedia(q), f = () => setM(mq.matches); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, [q])
  return m
}

function Cabecera() {
  const [solida, setSolida] = useState(false)
  useEffect(() => { const f = () => setSolida(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${solida ? 'cabecera-solida' : ''}`}
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <nav aria-label="Principal" className="canal mx-auto flex h-16 max-w-contenido items-center justify-between gap-6">
        <a href="#" className="ancho text-sm tracking-[0.2em]">NÁCAR</a>
        <div className="hidden gap-8 text-sm text-niebla md:flex">
          <a href="#rituales" className="hover:text-perla">Rituales</a><a href="#espuma" className="hover:text-perla">Espuma</a>
          <a href="#informe" className="hover:text-perla">Informe</a><a href="#visita" className="hover:text-perla">Visita</a>
        </div>
        <a href="#reservar" className="boton !px-5 !py-2.5">Pedir cita</a>
      </nav>
    </header>
  )
}

function Rituales() {
  return (
    <section id="rituales" className="seccion canal" aria-labelledby="t-rituales">
      <div className="mx-auto max-w-contenido">
        <p className="etiqueta">Rituales</p>
        <h2 id="t-rituales" className="ancho mt-4 max-w-[20ch] text-3xl">Cuatro servicios. Ninguno con prisa.</h2>
        <ul className="mt-14 border-t border-linea">
          {rituales.map(r => (
            <li key={r.nombre} className="ritual grid gap-3 border-b border-linea py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_5rem_9rem] md:items-baseline md:gap-8">
              <h3 className="ancho text-xl">{r.nombre}</h3>
              <p className="parrafo min-w-0 text-niebla">{r.incluye}</p>
              <div className="flex items-baseline justify-between gap-4 md:contents">
                <p className="text-sm tabular-nums text-niebla">{r.tiempo}</p>
                <p className="tabular-nums md:text-right">desde <strong className="text-xl font-semibold">{r.precio} €</strong></p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Espuma() {
  const datos = [['pH 7,0', 'neutro: respeta ceras y cerámicos'], ['5 min', 'de contacto antes de tocar'], ['0', 'pasadas en seco']]
  return (
    <section id="espuma" className="seccion canal bg-superficie" aria-labelledby="t-espuma">
      <div className="mx-auto grid max-w-contenido items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-16">
        <div className="min-w-0">
          <p className="etiqueta">La espuma</p>
          <h2 id="t-espuma" className="ancho mt-4 text-3xl">Tres colores, tres trabajos.</h2>
          <p className="parrafo mt-6 max-w-lectura text-lg text-niebla">
            La <span className="text-rosa">rosa</span> ablanda la suciedad orgánica, la <span className="text-azul">azul</span> atrapa
            el polvo de freno y la <span className="text-amarillo">amarilla</span> deja una película lubricante para que el guante no
            arrastre nada. Las tres son de pH neutro.
          </p>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-linea pt-6">
            {datos.map(([v, t]) => (
              <div key={v} className="min-w-0"><dt className="sr-only">{t}</dt>
                <dd className="ancho text-2xl tabular-nums">{v}</dd><dd className="mt-1 text-xs text-niebla">{t}</dd></div>
            ))}
          </dl>
        </div>
        <figure className="min-w-0">
          <div className="aspect-[4/3] w-full max-w-full overflow-hidden rounded-3xl border border-linea bg-grafito">
            <Suspense fallback={null}><Semitono src={a('img/espuma-semitono-1280.webp')} alt="Espuma rosa, azul y amarilla en semitono" /></Suspense>
          </div>
          <figcaption className="mt-3 text-xs text-niebla">
            <span className="hidden [@media(hover:hover)]:inline">Pasa el cursor: la espuma se hincha donde la tocas.</span>
            <span className="[@media(hover:hover)]:hidden">La espuma se mueve sola; tócala para dirigirla.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function Informe() {
  const fila = 'flex items-baseline justify-between gap-3 border-b border-dotted border-tinta/40 py-1'
  const mejora = Math.round(((informe.brillo.despues - informe.brillo.antes) / informe.brillo.antes) * 100)
  return (
    <section id="informe" className="seccion canal" aria-labelledby="t-informe">
      <div className="mx-auto grid max-w-contenido items-center gap-12 md:grid-cols-2 md:gap-16">
        <div className="min-w-0">
          <p className="etiqueta">Informe de entrega</p>
          <h2 id="t-informe" className="ancho mt-4 text-3xl">Medimos antes de tocar.</h2>
          <p className="parrafo mt-6 max-w-lectura text-lg text-niebla">
            Con un medidor de espesor sabemos cuántas micras de barniz quedan en cada panel y cuánto se puede pulir sin riesgo.
            Con el brillómetro, cuánto ha mejorado. Te llevas las dos cifras impresas.
          </p>
        </div>
        <figure className="ticket mx-auto w-full max-w-[348px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)]" style={{ fontStretch: '80%' }}>
          <div className="ticket-borde rotate-180" />
          <div className="px-6 pb-5 pt-3">
            <p className="text-center text-sm font-semibold tracking-[0.2em]">NÁCAR · INFORME Nº {informe.numero}</p>
            <p className="text-center text-xs text-[#5D5F6B]">{informe.fecha} · {informe.coche}</p>
            <img src={a('img/informe-coche.png')} width={300} height={108} alt="El coche impreso en el ticket"
              className="mx-auto my-4 block h-auto w-[300px] max-w-full" />
            <p className="text-xs font-semibold tracking-[0.14em]"><span className="uppercase">Espesor de pintura</span> (µm)</p>
            <dl className="mt-1 text-sm tabular-nums">
              {informe.espesor.map(([p, v]) => <div key={p} className={fila}><dt>{p}</dt><dd>{v}</dd></div>)}
            </dl>
            <p className="mt-4 text-xs font-semibold tracking-[0.14em]"><span className="uppercase">Brillo a 60°</span> (GU)</p>
            <dl className="mt-1 text-sm tabular-nums">
              <div className={fila}><dt>Antes</dt><dd>{informe.brillo.antes}</dd></div>
              <div className={fila}><dt>Después</dt><dd>{informe.brillo.despues} <span className="text-xs">(+{mejora} %)</span></dd></div>
            </dl>
            <p className="mt-4 text-sm">Próxima revisión: {informe.revision}</p>
            <p className="mt-4 text-center text-xs text-[#5D5F6B]">Gracias por dejarnos tu coche</p>
          </div>
          <div className="ticket-borde" />
        </figure>
      </div>
    </section>
  )
}

function EnElMovil() {
  const estrecho = useMedia('(max-width: 640px)')
  return (
    <section id="app" className="seccion canal overflow-hidden" aria-labelledby="t-app">
      <div className="mx-auto grid max-w-contenido items-center gap-14 md:grid-cols-[minmax(0,1fr)_auto] md:gap-20">
        <div className="min-w-0">
          <p className="etiqueta">En el móvil</p>
          <h2 id="t-app" className="ancho mt-4 max-w-[16ch] text-3xl">Míralo en seis segundos. Reserva en tres toques.</h2>
          <p className="parrafo mt-6 max-w-lectura text-lg text-niebla">
            Grabamos cada ritual en vertical para que veas tu coche antes de recogerlo. La cita se pide desde el móvil, sin llamadas.
          </p>
        </div>
        <div className="flex items-start justify-center gap-6 md:gap-10">
          <PhoneMockup src={a('videos/reel.mp4')} poster={a('videos/reel.jpg')} alt="Reel: la triple espuma cubre el coche y se aclara"
            ancho={estrecho ? 150 : 250} inclinacion={{ x: 6, y: -16 }} marco="#08090C" />
          <div className="mt-16">
            <PhoneMockup src={a('img/captura-reserva-600.webp')} alt="Pantalla de reserva de cita en el móvil"
              ancho={estrecho ? 138 : 220} inclinacion={{ x: 6, y: 16 }} marco="#08090C" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Reservar() {
  const [hecho, setHecho] = useState<null | { ritual: string; dia: string; coche: string; tel: string }>(null)
  const hoy = new Date().toISOString().slice(0, 10)
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setHecho({ ritual: String(f.get('ritual')), dia: String(f.get('dia')), coche: String(f.get('coche')), tel: String(f.get('tel')) })
  }
  const fecha = (d: string) => new Date(d + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <section id="reservar" className="seccion canal bg-superficie" aria-labelledby="t-reservar">
      <div className="mx-auto grid max-w-contenido gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-16">
        <div className="min-w-0">
          <p className="etiqueta">Reservar</p>
          <h2 id="t-reservar" className="ancho mt-4 text-3xl">Elige ritual y día.</h2>
          <p className="parrafo mt-6 max-w-lectura text-lg text-niebla">Te llamamos para cerrar la hora. Puedes dejar el coche la tarde antes sin coste.</p>
        </div>
        {hecho ? (
          <div className="min-w-0 rounded-3xl border border-linea bg-grafito p-8" role="status">
            <p className="etiqueta">Solicitud preparada</p>
            <p className="ancho mt-4 text-2xl">{hecho.ritual} · {fecha(hecho.dia)}</p>
            <p className="parrafo mt-4 text-niebla">Para tu {hecho.coche}. En la web real te llamaríamos al {hecho.tel} para confirmar la hora.</p>
            <p className="mt-4 text-sm text-niebla">Esto es una demo: la solicitud no se ha enviado a ningún sitio.</p>
            <button type="button" className="boton boton-fantasma mt-8" onClick={() => setHecho(null)}>Cambiar la cita</button>
          </div>
        ) : (
          <form onSubmit={enviar} className="grid min-w-0 gap-5 rounded-3xl border border-linea bg-grafito p-6 md:p-8">
            <label className="grid gap-2 text-sm font-semibold" htmlFor="ritual">Ritual
              <select id="ritual" name="ritual" className="campo" defaultValue="Signature">
                {rituales.map(r => <option key={r.nombre} value={r.nombre}>{r.nombre} · desde {r.precio} €</option>)}
              </select></label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold" htmlFor="dia">Día
                <input id="dia" name="dia" type="date" required min={hoy} className="campo" /></label>
              <label className="grid gap-2 text-sm font-semibold" htmlFor="tel">Teléfono
                <input id="tel" name="tel" type="tel" required autoComplete="tel" placeholder="600 000 000" className="campo" /></label>
            </div>
            <label className="grid gap-2 text-sm font-semibold" htmlFor="coche">Coche
              <input id="coche" name="coche" required placeholder="Marca, modelo y color" className="campo" /></label>
            <button type="submit" className="boton mt-2 justify-center">Pedir cita</button>
          </form>
        )}
      </div>
    </section>
  )
}

function Visita() {
  const srcset = (f: string) => [640, 1280, 1920, 2560].map(w => `${a(`fondos/espuma-${w}.${f}`)} ${w}w`).join(', ')
  return (
    <section id="visita" className="relative isolate overflow-hidden" aria-labelledby="t-visita">
      <picture>
        <source type="image/avif" sizes="100vw" srcSet={srcset('avif')} />
        <source type="image/webp" sizes="100vw" srcSet={srcset('webp')} />
        <img src={a('fondos/espuma-1280.jpg')} alt="" width={2560} height={1440} loading="lazy" decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ background: '#B7B0B6' }} />
      </picture>
      {/* La espuma se ve viva alrededor; el texto va en un panel esmerilado. optimizar_fondo.py pide un velo
          grafito ≥ 0.51 en esa zona para 4.5:1: el panel usa 0.62. */}
      <div className="seccion canal mx-auto max-w-contenido">
        <div className="panel-esmerilado mx-auto max-w-[46rem] rounded-[28px] px-6 py-12 text-center md:px-14 md:py-16">
          <h2 id="t-visita" className="ancho mx-auto max-w-[18ch] text-3xl">La espuma es de colores. El coche sale negro espejo.</h2>
          <p className="mt-6 text-lg">{contacto.direccion}</p>
          <p className="mt-1 tabular-nums text-perla">Teléfono {contacto.telefono} · {contacto.horario}</p>
          <a href="#reservar" className="boton mt-10">Pedir cita</a>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <Cabecera />
      <main>
        <Hero />
        <Rituales />
        <Espuma />
        <Informe />
        <EnElMovil />
        <Reservar />
        <Visita />
      </main>
      <footer className="canal border-t border-linea py-8 text-center text-xs text-niebla">
        NÁCAR es un taller ficticio: una demo para probar cinco skills de diseño web. Los precios y datos son de ejemplo.
        <span className="mt-2 block">
          Coche 3D: «Car Concept» de Eric Chadwick / Darmstadt Graphics Group (Khronos glTF Sample Assets),{' '}
          <a className="underline decoration-linea underline-offset-2 hover:text-perla" href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noreferrer">CC BY 4.0</a>,
          modificado: sin logos, otra matrícula y comprimido.
        </span>
      </footer>
    </>
  )
}
