import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Encabezado from './componentes/Encabezado'
import Pie from './componentes/Pie'
import { useSesion } from './contexto/Sesion'
import Inicio from './paginas/Inicio'
import Resultados from './paginas/Resultados'
import Asientos from './paginas/Asientos'
import Pasajeros from './paginas/Pasajeros'
import Pago from './paginas/Pago'
import Confirmacion from './paginas/Confirmacion'
import MisViajes from './paginas/MisViajes'
import Ingresar from './paginas/Ingresar'
import Registro from './paginas/Registro'
import NoEncontrado from './paginas/NoEncontrado'
import Destinos from './paginas/Destinos'
import Terminales from './paginas/Terminales'
import Servicios from './paginas/Servicios'
import Ayuda from './paginas/Ayuda'
import Creditos from './paginas/Creditos'
import Panel from './paginas/admin/Panel'
import Resumen from './paginas/admin/Resumen'
import ViajesAdmin from './paginas/admin/ViajesAdmin'
import RutasAdmin from './paginas/admin/RutasAdmin'
import BusesAdmin from './paginas/admin/BusesAdmin'
import TerminalesAdmin from './paginas/admin/TerminalesAdmin'
import UsuariosAdmin from './paginas/admin/UsuariosAdmin'
import VentasAdmin from './paginas/admin/VentasAdmin'
import Embarque from './paginas/admin/Embarque'

function Protegida({ children, roles }) {
  const { autenticado, usuario } = useSesion()
  const ubicacion = useLocation()
  if (!autenticado) return <Navigate to="/ingresar" replace state={{ volver: ubicacion.pathname + ubicacion.search }} />
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace />
  return children
}

function SubirAlCambiar() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  const enPanel = pathname.startsWith('/panel')

  return (
    <div className="app">
      <SubirAlCambiar />
      <Encabezado />
      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/viajes" element={<Resultados />} />
          <Route path="/destinos" element={<Destinos />} />
          <Route path="/terminales" element={<Terminales />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/ayuda" element={<Ayuda />} />
          <Route path="/creditos" element={<Creditos />} />
          <Route path="/viajes/:id/asientos" element={<Asientos />} />
          <Route path="/compra/:ordenId/pasajeros" element={<Protegida><Pasajeros /></Protegida>} />
          <Route path="/compra/:ordenId/pago" element={<Protegida><Pago /></Protegida>} />
          <Route path="/compra/:ordenId/listo" element={<Protegida><Confirmacion /></Protegida>} />
          <Route path="/mis-viajes" element={<Protegida><MisViajes /></Protegida>} />
          <Route path="/ingresar" element={<Ingresar />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/panel" element={<Protegida roles={['Admin', 'Vendedor']}><Panel /></Protegida>}>
            <Route index element={<Resumen />} />
            <Route path="viajes" element={<ViajesAdmin />} />
            <Route path="ventas" element={<VentasAdmin />} />
            <Route path="embarque" element={<Embarque />} />
            <Route path="rutas" element={<RutasAdmin />} />
            <Route path="buses" element={<BusesAdmin />} />
            <Route path="terminales" element={<TerminalesAdmin />} />
            <Route path="usuarios" element={<UsuariosAdmin />} />
          </Route>
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>
      {!enPanel && <Pie />}
    </div>
  )
}
