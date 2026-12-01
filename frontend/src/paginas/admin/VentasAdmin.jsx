import { useEffect, useState } from 'react'
import { Receipt, Search } from 'lucide-react'
import { api } from '../../api'
import { Alerta, Vacio, useTitulo } from '../../componentes/Comunes'
import Paginacion from '../../componentes/Paginacion'
import { fechaHora, fechaIso, hoyIso, soles } from '../../formato'

const chipsOrden = { Pagada: 'chip-verde', PendientePago: 'chip-ambar', Expirada: 'chip-gris', Cancelada: 'chip-rojo' }
const nombresOrden = { Pagada: 'Pagada', PendientePago: 'Pendiente', Expirada: 'Expirada', Cancelada: 'Cancelada' }

function useRetraso(valor, ms = 350) {
  const [retrasado, setRetrasado] = useState(valor)
  useEffect(() => {
    const t = setTimeout(() => setRetrasado(valor), ms)
    return () => clearTimeout(t)
  }, [valor, ms])
  return retrasado
}

export default function VentasAdmin() {
  useTitulo('Ventas')
  const [pestana, setPestana] = useState('ordenes')
  const [desde, setDesde] = useState(fechaIso(new Date(Date.now() - 6 * 86400000)))
  const [hasta, setHasta] = useState(hoyIso())
  const [estado, setEstado] = useState('')
  const [metodo, setMetodo] = useState('')
  const [texto, setTexto] = useState('')
  const buscar = useRetraso(texto)
  const [pagina, setPagina] = useState(1)
  const [tamano, setTamano] = useState(20)
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { setPagina(1) }, [pestana, desde, hasta, estado, metodo, buscar, tamano])

  useEffect(() => {
    let vigente = true
    setError('')
    setDatos(null)
    const ruta = pestana === 'ordenes' ? '/api/ordenes' : '/api/pagos'
    const consulta = pestana === 'ordenes'
      ? { desde, hasta, estado, buscar, pagina, tamano }
      : { desde, hasta, metodo, estado: estado === 'Aprobado' || estado === 'Rechazado' ? estado : '', buscar, pagina, tamano }
    api(ruta, { consulta })
      .then((d) => vigente && setDatos(d))
      .catch((e) => { if (vigente) { setError(e.message); setDatos({ items: [], total: 0, totalPaginas: 1 }) } })
    return () => { vigente = false }
  }, [pestana, desde, hasta, estado, metodo, buscar, pagina, tamano])

  const cambiarPestana = (p) => { setPestana(p); setEstado(''); setMetodo('') }

  return (
    <>
      <span className="etiqueta-seccion">Operación</span>
      <div className="fila-entre mt-8" style={{ flexWrap: 'wrap' }}>
        <h2>Ventas</h2>
        <div className="pestanas">
          <button className={pestana === 'ordenes' ? 'activa' : ''} onClick={() => cambiarPestana('ordenes')}>Órdenes</button>
          <button className={pestana === 'pagos' ? 'activa' : ''} onClick={() => cambiarPestana('pagos')}>Pagos</button>
        </div>
      </div>

      <div className="tarjeta-plana relleno-sm mt-24 barra-herramientas">
        <div className="campo buscador-tabla">
          <label>Buscar</label>
          <div className="con-icono">
            <Search size={17} />
            <input className="entrada" value={texto} onChange={(e) => setTexto(e.target.value)}
              placeholder={pestana === 'ordenes' ? 'Código, cliente, DNI, ciudad o boleto' : 'Operación, orden, comprobante, RUC o ruta'} />
          </div>
        </div>
        <div className="campo"><label>Desde</label><input type="date" className="entrada" value={desde} max={hasta} onChange={(e) => setDesde(e.target.value)} /></div>
        <div className="campo"><label>Hasta</label><input type="date" className="entrada" value={hasta} min={desde} onChange={(e) => setHasta(e.target.value)} /></div>
        <div className="campo">
          <label>Estado</label>
          <select className="entrada" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            {pestana === 'ordenes' ? (
              <>
                <option value="Pagada">Pagadas</option>
                <option value="PendientePago">Pendientes</option>
                <option value="Expirada">Expiradas</option>
                <option value="Cancelada">Canceladas</option>
              </>
            ) : (
              <>
                <option value="Aprobado">Aprobados</option>
                <option value="Rechazado">Rechazados</option>
              </>
            )}
          </select>
        </div>
        {pestana === 'pagos' && (
          <div className="campo">
            <label>Método</label>
            <select className="entrada" value={metodo} onChange={(e) => setMetodo(e.target.value)}>
              <option value="">Todos</option>
              {['Tarjeta', 'Yape', 'Plin', 'PagoEfectivo', 'Efectivo'].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
        )}
      </div>

      {datos && (
        <div className="fila mt-16" style={{ flexWrap: 'wrap', gap: 8 }}>
          {pestana === 'ordenes' ? (
            <>
              <span className="chip">{datos.total.toLocaleString('es-PE')} órdenes</span>
              <span className="chip chip-verde">{datos.pagadas?.toLocaleString('es-PE')} pagadas</span>
              <span className="chip">{datos.boletos?.toLocaleString('es-PE')} boletos</span>
              <span className="chip chip-naranja num">{soles(datos.monto)}</span>
            </>
          ) : (
            <>
              <span className="chip">{datos.total.toLocaleString('es-PE')} pagos</span>
              <span className="chip chip-verde">{datos.aprobados?.toLocaleString('es-PE')} aprobados</span>
              <span className="chip chip-rojo">{datos.rechazados?.toLocaleString('es-PE')} rechazados</span>
              <span className="chip chip-naranja num">{soles(datos.montoAprobado)}</span>
            </>
          )}
        </div>
      )}

      {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      <div className="tarjeta mt-16">
        {datos === null ? <div className="esqueleto" style={{ height: 320, margin: 16 }} />
          : datos.items.length === 0 ? <Vacio icono={Receipt} titulo={pestana === 'ordenes' ? 'Sin órdenes con estos filtros' : 'Sin pagos con estos filtros'} texto="Cambia las fechas o la búsqueda." />
          : (
            <>
              <div className="tabla-envoltura">
                {pestana === 'ordenes' ? (
                  <table className="tabla tabla-responsiva">
                    <thead><tr><th>Orden</th><th>Fecha</th><th>Cliente</th><th>Canal</th><th>Ruta</th><th>Salida</th><th>Asientos</th><th>Total</th><th>Estado</th></tr></thead>
                    <tbody>
                      {datos.items.map((o) => (
                        <tr key={o.id}>
                          <td data-etiqueta="Orden" className="num"><strong>{o.codigo}</strong></td>
                          <td data-etiqueta="Fecha" className="tenue">{fechaHora(o.fechaCreacion)}</td>
                          <td data-etiqueta="Cliente"><div>{o.compradorNombre}<div className="tenue">{o.compradorCorreo}</div></div></td>
                          <td data-etiqueta="Canal"><span className={`chip ${o.canal === 'Counter' ? 'chip-naranja' : ''}`}>{o.canal}</span></td>
                          <td data-etiqueta="Ruta">{o.origen} → {o.destino}</td>
                          <td data-etiqueta="Salida" className="tenue">{fechaHora(o.fechaSalida)}</td>
                          <td data-etiqueta="Asientos" className="num">{o.boletos.map((b) => b.asiento).join(', ')}</td>
                          <td data-etiqueta="Total" className="num"><strong>{soles(o.total)}</strong></td>
                          <td data-etiqueta="Estado"><span className={`chip ${chipsOrden[o.estado] || 'chip-gris'}`}>{nombresOrden[o.estado] || o.estado}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="tabla tabla-responsiva">
                    <thead><tr><th>Operación</th><th>Fecha</th><th>Orden</th><th>Ruta</th><th>Método</th><th>Comprobante</th><th>Monto</th><th>Estado</th></tr></thead>
                    <tbody>
                      {datos.items.map((p) => (
                        <tr key={p.id}>
                          <td data-etiqueta="Operación" className="num tenue">{p.numeroOperacion}</td>
                          <td data-etiqueta="Fecha" className="tenue">{fechaHora(p.fecha)}</td>
                          <td data-etiqueta="Orden" className="num">{p.ordenCodigo}</td>
                          <td data-etiqueta="Ruta">{p.ruta}</td>
                          <td data-etiqueta="Método"><div>{p.metodo}<div className="tenue">{p.detalle}</div></div></td>
                          <td data-etiqueta="Comprobante"><div>{p.numeroComprobante ? <span className="num">{p.numeroComprobante}</span> : <span className="tenue">—</span>}{p.ruc && <div className="tenue">RUC {p.ruc}</div>}</div></td>
                          <td data-etiqueta="Monto" className="num"><strong>{soles(p.monto)}</strong></td>
                          <td data-etiqueta="Estado">
                            {p.estado === 'Aprobado' ? <span className="chip chip-verde">Aprobado</span>
                              : <span className="chip chip-rojo" title={p.motivoRechazo || ''}>Rechazado</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <Paginacion pagina={pagina} totalPaginas={datos.totalPaginas} total={datos.total} tamano={tamano}
                onPagina={setPagina} onTamano={setTamano} nombre={pestana === 'ordenes' ? 'órdenes' : 'pagos'} tamanos={[20, 50, 100]} />
            </>
          )}
      </div>
    </>
  )
}
