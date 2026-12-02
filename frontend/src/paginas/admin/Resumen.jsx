import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Banknote, CalendarDays, Clock, Ticket, TrendingDown, TrendingUp, Wallet, Ban, ArrowRight } from 'lucide-react'
import { useSesion } from '../../contexto/Sesion'
import { api } from '../../api'
import { Alerta, Cargando, useTitulo } from '../../componentes/Comunes'
import SalidasTabla from './SalidasTabla'
import { capitalizar, fechaLarga, hoyIso, soles, solesCorto } from '../../formato'

const COLORES = ['#0B3D5C', '#1A6A98', '#F2662F', '#3F8AA8', '#B9783F', '#2F8B72']

function Kpi({ icono: Icono, titulo, valor, detalle, color }) {
  return (
    <div className="tarjeta kpi">
      <div className="fila-entre">
        <span className="tenue" style={{ fontWeight: 600 }}>{titulo}</span>
        <span className="icono" style={color ? { background: color.fondo, color: color.texto } : undefined}><Icono size={19} /></span>
      </div>
      <div className="valor mt-8">{valor}</div>
      {detalle && <div className="mt-8">{detalle}</div>}
    </div>
  )
}

function TooltipDinero({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="tarjeta relleno-sm" style={{ fontSize: 13 }}>
      <strong>{label}</strong>
      <div>{soles(d.monto)}</div>
      {d.boletos !== undefined && <div className="tenue">{d.boletos} boletos</div>}
      {d.operaciones !== undefined && d.boletos === undefined && <div className="tenue">{d.operaciones} operaciones</div>}
    </div>
  )
}

function Salidas() {
  const [viajes, setViajes] = useState(null)
  useEffect(() => {
    const hoy = hoyIso()
    api('/api/viajes', { consulta: { desde: hoy, hasta: hoy } })
      .then((l) => setViajes(l.filter((v) => new Date(v.fechaSalida) > new Date(Date.now() - 3600000))))
      .catch(() => setViajes([]))
  }, [])
  return (
    <div className="tarjeta relleno mt-24">
      <div className="fila-entre">
        <div>
          <h3>Próximas salidas de hoy</h3>
          <p className="tenue">{viajes ? `${viajes.length} salidas` : 'Cargando…'}</p>
        </div>
        <Link to="/panel/viajes" className="boton boton-secundario boton-sm">Ver todos los viajes<ArrowRight size={15} /></Link>
      </div>
      <div className="mt-16">{viajes ? <SalidasTabla viajes={viajes.slice(0, 12)} /> : <div className="esqueleto" style={{ height: 200 }} />}</div>
    </div>
  )
}

export default function Resumen() {
  useTitulo('Resumen')
  const { esAdmin, usuario } = useSesion()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!esAdmin) return
    Promise.all([
      api('/api/reportes/resumen'),
      api('/api/boletos/resumen'),
      api('/api/reportes/ventas-por-dia'),
      api('/api/reportes/ventas-por-ruta'),
      api('/api/reportes/ventas-por-metodo')
    ])
      .then(([pagos, ventas, dias, rutas, metodos]) => setDatos({ pagos, ventas, dias, rutas, metodos }))
      .catch((e) => setError(e.message))
  }, [esAdmin])

  const encabezado = (
    <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
      <div>
        <span className="etiqueta-seccion">{capitalizar(fechaLarga(new Date()))}</span>
        <h2 className="mt-8">Hola, {usuario?.nombres}</h2>
      </div>
      <Link to="/" className="boton boton-primario"><Ticket size={17} />Vender pasaje</Link>
    </div>
  )

  if (!esAdmin) {
    return (
      <>
        {encabezado}
        <p className="suave mt-8">Revisa la ocupación de las salidas del día y vende pasajes en counter.</p>
        <Salidas />
      </>
    )
  }

  if (error) return <>{encabezado}<div className="mt-24"><Alerta tipo="error">{error}</Alerta></div></>
  if (!datos) return <>{encabezado}<Cargando texto="Cargando indicadores…" /></>

  const { pagos, ventas, dias, rutas, metodos } = datos
  const variacion = new Date().getDate() >= 10 && pagos.montoMesAnterior >= pagos.montoMes * 0.2 ? ((pagos.montoMes - pagos.montoMesAnterior) / pagos.montoMesAnterior) * 100 : null
  const serie = dias.map((d) => ({ ...d, dia: new Date(d.fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }) }))
  const topRutas = rutas.slice(0, 8)
  const totalMetodos = metodos.reduce((t, m) => t + m.monto, 0)

  return (
    <>
      {encabezado}
      <div className="grid-4 mt-24">
        <Kpi icono={Wallet} titulo="Ventas de hoy" valor={soles(pagos.montoHoy)} detalle={<span className="tenue">{ventas.boletosHoy} boletos emitidos</span>} />
        <Kpi icono={Banknote} titulo="Ventas del mes" valor={soles(pagos.montoMes)}
          color={{ fondo: 'var(--naranja-50)', texto: 'var(--naranja)' }}
          detalle={variacion === null ? <span className="tenue">{pagos.operacionesMes} operaciones</span> : (
            <span className="variacion" style={{ color: variacion >= 0 ? 'var(--verde)' : 'var(--rojo)' }}>
              {variacion >= 0 ? <TrendingUp size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> : <TrendingDown size={14} style={{ display: 'inline', verticalAlign: '-2px' }} />} {variacion.toFixed(1)}% vs. mes anterior
            </span>
          )} />
        <Kpi icono={Ticket} titulo="Boletos del mes" valor={ventas.boletosMes} detalle={<span className="tenue">Ticket promedio {soles(pagos.ticketPromedio)}</span>} />
        <Kpi icono={Clock} titulo="Reservas en curso" valor={ventas.ordenesPendientes}
          color={{ fondo: 'var(--ambar-100)', texto: 'var(--ambar)' }}
          detalle={<span className="tenue"><Ban size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> {ventas.anuladosMes} anulados · {pagos.rechazadosMes} pagos rechazados</span>} />
      </div>

      <div className="tarjeta relleno mt-24">
        <div className="fila-entre">
          <div>
            <h3>Ventas de los últimos 30 días</h3>
            <p className="tenue">Monto cobrado por día, en soles</p>
          </div>
          <span className="chip"><CalendarDays size={14} />{serie[0]?.dia} – {serie[serie.length - 1]?.dia}</span>
        </div>
        <div style={{ height: 280 }} className="mt-16">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={serie} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F2662F" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#F2662F" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#efe9e0" vertical={false} />
              <XAxis dataKey="dia" tick={{ fontSize: 12, fill: '#7a8691' }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
              <YAxis tick={{ fontSize: 12, fill: '#7a8691' }} tickLine={false} axisLine={false} tickFormatter={(v) => solesCorto(v)} width={70} />
              <Tooltip content={<TooltipDinero />} />
              <Area type="monotone" dataKey="monto" stroke="#F2662F" strokeWidth={2.5} fill="url(#gradVentas)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2 mt-24" style={{ gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)' }}>
        <div className="tarjeta relleno">
          <h3>Rutas con más ingresos</h3>
          <p className="tenue">Últimos 30 días</p>
          <div style={{ height: Math.max(220, topRutas.length * 38) }} className="mt-16">
            {topRutas.length === 0 ? <p className="suave">Aún no hay ventas en este periodo.</p> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topRutas} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke="#efe9e0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#7a8691' }} tickFormatter={(v) => solesCorto(v)} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="ruta" width={150} tick={{ fontSize: 12, fill: '#1f2328' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<TooltipDinero />} cursor={{ fill: '#f5efe6' }} />
                  <Bar dataKey="monto" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive={false}>
                    {topRutas.map((_, i) => <Cell key={i} fill={i === 0 ? '#F2662F' : '#0B3D5C'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="tarjeta relleno">
          <h3>Métodos de pago</h3>
          <p className="tenue">Participación en el monto cobrado</p>
          {metodos.length === 0 ? <p className="suave mt-16">Aún no hay pagos en este periodo.</p> : (
            <>
              <div style={{ height: 200, position: 'relative' }} className="mt-16">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={metodos} dataKey="monto" nameKey="metodo" innerRadius={60} outerRadius={88} paddingAngle={2} stroke="none" isAnimationActive={false}>
                      {metodos.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                    </Pie>
                    <Tooltip content={<TooltipDinero />} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', textAlign: 'center' }}>
                  <div><div className="num" style={{ fontWeight: 700, color: 'var(--navy)', fontSize: 18 }}>{solesCorto(totalMetodos)}</div><div className="tenue">total</div></div>
                </div>
              </div>
              <div className="col mt-16" style={{ gap: 8 }}>
                {metodos.map((m, i) => (
                  <div key={m.metodo} className="fila-entre" style={{ fontSize: 14 }}>
                    <span className="fila" style={{ gap: 8 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: COLORES[i % COLORES.length] }} />{m.metodo}</span>
                    <span className="num">{soles(m.monto)} <span className="tenue">· {totalMetodos ? Math.round((m.monto / totalMetodos) * 100) : 0}%</span></span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <Salidas />
    </>
  )
}
