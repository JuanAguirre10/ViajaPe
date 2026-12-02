import { Bath, CircleDot, Footprints, Tv } from 'lucide-react'
import { soles } from '../formato'

export function construirPiso(bus, piso) {
  const dobles = bus.pisos === 2
  const cantidad = piso === 1 ? bus.asientosPiso1 : bus.asientosPiso2
  const inicio = piso === 1 ? 1 : bus.asientosPiso1 + 1
  const columnas = (dobles && piso === 1) || (!dobles && cantidad <= 33) ? 3 : 4
  const conEscalera = dobles && piso === 2

  const filas = []
  let numero = inicio
  let restantes = cantidad
  let indice = 0
  while (restantes > 0) {
    const fila = []
    const enEscalera = conEscalera && indice === 3
    const porFila = enEscalera ? 2 : columnas
    for (let c = 0; c < porFila && restantes > 0; c++) {
      fila.push(numero++)
      restantes--
    }
    filas.push({ asientos: fila, escalera: enEscalera, columnas })
    indice++
  }
  return filas
}

function posicion(indice, columnas) {
  if (indice === 0) return 'Ventana'
  if (indice === columnas - 1) return 'Ventana'
  return 'Pasillo'
}

function Asiento({ numero, piso, estado, grande, precio, lugar, onClick }) {
  const deshabilitado = estado === 'ocupado' || estado === 'reservado'
  const etiqueta = `Asiento ${numero}, piso ${piso}, ${lugar.toLowerCase()}, ${
    estado === 'ocupado' ? 'ocupado' : estado === 'reservado' ? 'en proceso de compra' : estado === 'seleccionado' ? 'seleccionado' : 'libre'
  }, ${soles(precio)}`
  return (
    <button
      type="button"
      className={`asiento ${grande ? 'grande' : ''} ${estado}`}
      disabled={deshabilitado}
      onClick={onClick}
      aria-pressed={estado === 'seleccionado'}
      aria-label={etiqueta}
      title={`Asiento ${numero} · Piso ${piso} · ${lugar} · ${soles(precio)}`}
    >
      <svg viewBox="0 0 46 50" aria-hidden="true">
        <path className="forma" d="M8 4 h30 a5 5 0 0 1 5 5 v30 a7 7 0 0 1 -7 7 h-26 a7 7 0 0 1 -7 -7 v-30 a5 5 0 0 1 5 -5 z" />
        <path className="forma" d="M10 4 h26 v8 a3 3 0 0 1 -3 3 h-20 a3 3 0 0 1 -3 -3 z" style={{ strokeWidth: 1 }} />
      </svg>
      <span>{numero}</span>
    </button>
  )
}

function Piso({ bus, piso, ocupados, seleccionados, precio, servicio, onAlternar }) {
  const filas = construirPiso(bus, piso)
  const grande = bus.pisos === 2 && piso === 1
  const anchoFila = filas[0]?.columnas === 3 ? (grande ? 56 : 46) * 3 + 8 * 3 + 22 : 46 * 4 + 8 * 4 + 22

  const estado = (n) => {
    if (seleccionados.some((s) => s.asiento === n)) return 'seleccionado'
    const o = ocupados.get(n)
    if (!o) return 'libre'
    return o === 'Reservado' ? 'reservado' : 'ocupado'
  }

  return (
    <div className="bus" style={{ width: anchoFila + 40 }}>
      <div className="bus-titulo">
        <strong>{bus.pisos === 2 ? `Piso ${piso}` : 'Bus de un piso'}</strong>
        <span className="tenue">{servicio} · {soles(precio)}</span>
      </div>
      <div className="bus-frente">
        {piso === 1 ? (
          <>
            <span className="fila" style={{ gap: 6 }}><CircleDot size={16} />Conductor</span>
            {bus.pisos === 2 && <span className="fila" style={{ gap: 6 }}><Footprints size={15} />Escalera</span>}
          </>
        ) : (
          <>
            <span>Vista panorámica</span>
            <span className="fila" style={{ gap: 6 }}><Tv size={15} />TV</span>
          </>
        )}
      </div>
      {filas.map((fila, i) => {
        const izquierda = fila.asientos.slice(0, 2)
        const derecha = fila.asientos.slice(2)
        const alto = grande ? 60 : 50
        return (
          <div className="bus-fila" key={i}>
            {izquierda.map((n, j) => (
              <Asiento key={n} numero={n} piso={piso} estado={estado(n)} grande={grande} precio={precio}
                lugar={posicion(j, fila.columnas)} onClick={() => onAlternar(n, piso)} />
            ))}
            <div className="pasillo" />
            {fila.escalera ? (
              <div className="bloque" style={{ width: 46 * 2 + 8, height: alto }}><Footprints size={16} />Escalera</div>
            ) : (
              derecha.map((n, j) => (
                <Asiento key={n} numero={n} piso={piso} estado={estado(n)} grande={grande} precio={precio}
                  lugar={posicion(j + 2, fila.columnas)} onClick={() => onAlternar(n, piso)} />
              ))
            )}
            {!fila.escalera && derecha.length < fila.columnas - 2 &&
              Array.from({ length: fila.columnas - 2 - derecha.length }).map((_, k) => <div key={k} style={{ width: grande ? 56 : 46 }} />)}
          </div>
        )
      })}
      <div className="bus-fondo">
        <div className="bloque" style={{ width: 110, height: 40 }}><Bath size={16} />SS.HH.</div>
      </div>
    </div>
  )
}

export default function MapaAsientos({ viaje, ocupados, seleccionados, onAlternar, pisoVisible }) {
  const bus = viaje.bus
  const mapa = new Map(ocupados.map((o) => [o.asiento, o.estado]))
  const pisos = bus.pisos === 2 ? [1, 2] : [1]
  const visibles = pisoVisible ? pisos.filter((p) => p === pisoVisible) : pisos

  return (
    <div>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <pattern id="rayado" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="#f5efe6" />
            <rect width="2" height="6" fill="#e8dcc6" />
          </pattern>
        </defs>
      </svg>
      <div className="pisos">
        {visibles.map((p) => (
          <Piso key={p} bus={bus} piso={p} ocupados={mapa} seleccionados={seleccionados}
            precio={p === 1 ? viaje.precioPiso1 : viaje.precioPiso2}
            servicio={p === 1 ? bus.servicioPiso1 : bus.servicioPiso2}
            onAlternar={onAlternar} />
        ))}
      </div>
      <div className="leyenda mt-24">
        <span><i className="muestra" />Libre</span>
        <span><i className="muestra sel" />Tu selección</span>
        <span><i className="muestra ocu" />Ocupado</span>
        <span><i className="muestra res" />En proceso de compra</span>
      </div>
    </div>
  )
}
