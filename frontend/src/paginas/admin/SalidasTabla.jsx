import { useEffect, useState } from 'react'
import { api } from '../../api'
import { hora, solesCorto } from '../../formato'
import { Vacio } from '../../componentes/Comunes'
import { BusFront } from 'lucide-react'
import Paginacion, { usePaginacion } from '../../componentes/Paginacion'

export function useOcupacion(viajes) {
  const [ocupacion, setOcupacion] = useState({})
  useEffect(() => {
    if (!viajes?.length) { setOcupacion({}); return }
    const ids = viajes.slice(0, 100).map((v) => v.id).join(',')
    api('/api/asientos/ocupacion', { consulta: { ids } })
      .then((o) => setOcupacion(Object.fromEntries(o.map((x) => [x.viajeId, x.ocupados]))))
      .catch(() => {})
  }, [viajes])
  return ocupacion
}

export function BarraOcupacion({ ocupados = 0, total }) {
  const pct = total ? Math.round((ocupados / total) * 100) : 0
  const color = pct >= 85 ? 'var(--naranja)' : pct >= 50 ? 'var(--navy-600)' : '#3f8aa8'
  return (
    <div className="fila" style={{ gap: 10 }}>
      <div className="barra" style={{ flex: 1 }}><div style={{ width: `${pct}%`, background: color }} /></div>
      <span className="tenue num" style={{ minWidth: 70 }}>{ocupados}/{total} · {pct}%</span>
    </div>
  )
}

export default function SalidasTabla({ viajes, acciones, paginar = false }) {
  const pag = usePaginacion(viajes, paginar ? 15 : Math.max(viajes.length, 1), [viajes])
  const ocupacion = useOcupacion(pag.items)
  if (!viajes.length) return <Vacio icono={BusFront} titulo="No hay salidas en este rango" texto="Cambia las fechas o programa un nuevo viaje." />
  return (
    <div className="tabla-envoltura">
      <table className="tabla tabla-responsiva">
        <thead>
          <tr>
            <th>Salida</th><th>Ruta</th><th>Bus</th><th>Precio</th><th style={{ minWidth: 190 }}>Ocupación</th><th>Estado</th>{acciones && <th />}
          </tr>
        </thead>
        <tbody>
          {pag.items.map((v) => (
            <tr key={v.id}>
              <td data-etiqueta="Salida">
                <strong className="num">{hora(v.fechaSalida)}</strong>
                <div className="tenue">{new Date(v.fechaSalida).toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' })}</div>
              </td>
              <td data-etiqueta="Ruta">
                <strong>{v.origen.ciudad} → {v.destino.ciudad}</strong>
                <div className="tenue">{v.origen.nombre}</div>
              </td>
              <td data-etiqueta="Bus"><span className="num">{v.bus.placa}</span><div className="tenue">{v.bus.modelo}</div></td>
              <td data-etiqueta="Precio" className="num">{solesCorto(v.precioDesde)}{v.bus.pisos === 2 && <div className="tenue">P1 {solesCorto(v.precioPiso1)}</div>}</td>
              <td data-etiqueta="Ocupación"><BarraOcupacion ocupados={ocupacion[v.id]} total={v.bus.totalAsientos} /></td>
              <td data-etiqueta="Estado">
                {v.estado === 'Cancelado' ? <span className="chip chip-rojo">Cancelado</span>
                  : new Date(v.fechaSalida) < new Date() ? <span className="chip chip-gris">En ruta</span>
                  : <span className="chip chip-verde">Programado</span>}
              </td>
              {acciones && <td style={{ whiteSpace: 'nowrap' }}>{acciones(v)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {paginar && <Paginacion pagina={pag.pagina} totalPaginas={pag.totalPaginas} total={pag.total} tamano={pag.tamano} onPagina={pag.setPagina} onTamano={pag.setTamano} nombre="salidas" tamanos={[15, 30, 60]} />}
    </div>
  )
}
