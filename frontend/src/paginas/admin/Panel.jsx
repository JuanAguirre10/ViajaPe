import { NavLink, Outlet, Link } from 'react-router-dom'
import { BusFront, ClipboardList, LayoutDashboard, UserRound, Receipt, Route, ScanLine, Ticket, Users, Building2 } from 'lucide-react'
import { useSesion } from '../../contexto/Sesion'

export default function Panel() {
  const { esAdmin, usuario } = useSesion()

  return (
    <div className="panel">
      <aside className="panel-lateral">
        <div className="grupo">Operación</div>
        <NavLink to="/panel" end><LayoutDashboard size={17} />{esAdmin ? 'Resumen' : 'Salidas de hoy'}</NavLink>
        <NavLink to="/panel/viajes"><ClipboardList size={17} />Viajes</NavLink>
        <NavLink to="/panel/ventas"><Receipt size={17} />Ventas</NavLink>
        <NavLink to="/panel/embarque"><ScanLine size={17} />Embarque</NavLink>
        <Link to="/"><Ticket size={17} />Vender pasaje</Link>
        {esAdmin && (
          <>
            <div className="grupo">Configuración</div>
            <NavLink to="/panel/rutas"><Route size={17} />Rutas</NavLink>
            <NavLink to="/panel/buses"><BusFront size={17} />Buses</NavLink>
            <NavLink to="/panel/terminales"><Building2 size={17} />Terminales</NavLink>
            <NavLink to="/panel/usuarios"><Users size={17} />Usuarios</NavLink>
          </>
        )}
        <div className="grupo">Sesión</div>
        <div className="tenue sesion-panel" style={{ padding: '4px 12px' }}>
          <UserRound size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
          {usuario?.nombreCompleto} · {usuario?.rol}
        </div>
      </aside>
      <section className="panel-contenido">
        <Outlet />
      </section>
    </div>
  )
}
