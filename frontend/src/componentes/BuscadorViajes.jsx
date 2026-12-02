import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftRight, CalendarDays, MapPin, Search, ShieldCheck, Armchair, Smartphone } from 'lucide-react'
import { api } from '../api'
import { hoyIso } from '../formato'

let ciudadesCache = null

function CampoCiudad({ etiqueta, valor, onCambiar, ciudades, excluir, icono: Icono }) {
  const [texto, setTexto] = useState(valor)
  const [abierto, setAbierto] = useState(false)
  const [activa, setActiva] = useState(0)
  const caja = useRef(null)

  useEffect(() => { setTexto(valor) }, [valor])

  useEffect(() => {
    const cerrar = (e) => caja.current && !caja.current.contains(e.target) && setAbierto(false)
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [])

  const normal = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const opciones = ciudades
    .filter((c) => c.ciudad !== excluir)
    .filter((c) => !texto || texto === valor || normal(c.ciudad + ' ' + c.departamento).includes(normal(texto)))

  const elegir = (c) => {
    onCambiar(c.ciudad)
    setTexto(c.ciudad)
    setAbierto(false)
  }

  return (
    <div className="campo" ref={caja} style={{ position: 'relative' }}>
      <label>{etiqueta}</label>
      <div className="con-icono">
        <Icono size={18} />
        <input
          className="entrada"
          value={texto}
          placeholder="Ciudad"
          onFocus={(e) => { setAbierto(true); e.target.select() }}
          onChange={(e) => { setTexto(e.target.value); setAbierto(true); setActiva(0) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActiva((a) => Math.min(a + 1, opciones.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActiva((a) => Math.max(a - 1, 0)) }
            if (e.key === 'Enter' && abierto && opciones[activa]) { e.preventDefault(); elegir(opciones[activa]) }
          }}
          aria-autocomplete="list"
          aria-expanded={abierto}
        />
      </div>
      {abierto && opciones.length > 0 && (
        <div className="sugerencias tarjeta" role="listbox">
          {opciones.map((c, i) => (
            <button type="button" key={c.ciudad} className={i === activa ? 'activa' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => elegir(c)} role="option" aria-selected={i === activa}>
              <MapPin size={16} color="var(--naranja)" />
              <div>
                <strong>{c.ciudad}</strong>
                <div className="tenue">{c.departamento} · {c.terminales} {c.terminales === 1 ? 'terminal' : 'terminales'}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function BuscadorViajes({ inicial = {}, compacto = false }) {
  const [ciudades, setCiudades] = useState(ciudadesCache || [])
  const [origen, setOrigen] = useState(inicial.origen || 'Lima')
  const [destino, setDestino] = useState(inicial.destino || 'Arequipa')
  const [fecha, setFecha] = useState(inicial.fecha || hoyIso())
  const navegar = useNavigate()

  useEffect(() => {
    if (ciudadesCache) return
    api('/api/terminales/ciudades').then((c) => { ciudadesCache = c; setCiudades(c) }).catch(() => {})
  }, [])

  useEffect(() => {
    setOrigen(inicial.origen || 'Lima')
    setDestino(inicial.destino || 'Arequipa')
    setFecha(inicial.fecha || hoyIso())
  }, [inicial.origen, inicial.destino, inicial.fecha])

  const buscar = (e) => {
    e.preventDefault()
    if (!origen || !destino || origen === destino) return
    navegar(`/viajes?origen=${encodeURIComponent(origen)}&destino=${encodeURIComponent(destino)}&fecha=${fecha}`)
  }

  return (
    <form className={compacto ? '' : 'buscador tarjeta'} onSubmit={buscar}>
      <div className="buscador-campos">
        <CampoCiudad etiqueta="Origen" valor={origen} onCambiar={setOrigen} ciudades={ciudades} excluir={destino} icono={MapPin} />
        <button type="button" className="boton-intercambio" onClick={() => { setOrigen(destino); setDestino(origen) }} aria-label="Intercambiar origen y destino">
          <ArrowLeftRight size={18} />
        </button>
        <CampoCiudad etiqueta="Destino" valor={destino} onCambiar={setDestino} ciudades={ciudades} excluir={origen} icono={MapPin} />
        <div className="campo">
          <label>Fecha de viaje</label>
          <div className="con-icono">
            <CalendarDays size={18} />
            <input type="date" className="entrada" value={fecha} min={hoyIso()} onChange={(e) => setFecha(e.target.value)} required />
          </div>
        </div>
        <button className="boton boton-primario" type="submit" disabled={!origen || !destino || origen === destino}>
          <Search size={18} />Buscar
        </button>
      </div>
      {!compacto && (
        <div className="confianza">
          <span><ShieldCheck size={16} color="var(--verde)" />Pago seguro con tarjeta, Yape o Plin</span>
          <span><Armchair size={16} color="var(--naranja)" />Elige tu asiento en el mapa del bus</span>
          <span><Smartphone size={16} color="var(--navy)" />Boleto digital con código QR</span>
        </div>
      )}
    </form>
  )
}
