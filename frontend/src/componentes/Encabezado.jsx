import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Ticket, UserRound, ChevronDown, Menu, X } from 'lucide-react'
import { useSesion } from '../contexto/Sesion'
import { Logo } from './Comunes'
import { iniciales } from '../formato'

export default function Encabezado() {
  const { usuario, autenticado, esPersonal, salir } = useSesion()
  const [abierto, setAbierto] = useState(false)
  const [menuMovil, setMenuMovil] = useState(false)
  const menu = useRef(null)
  const navegar = useNavigate()

  useEffect(() => {
    const cerrar = (e) => menu.current && !menu.current.contains(e.target) && setAbierto(false)
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [])

  return (
    <header className="encabezado">
      <div className="contenedor">
        <Logo />
        <nav className="nav">
          <div className={`nav-enlaces ${menuMovil ? 'abierto' : ''}`} onClick={() => setMenuMovil(false)}>
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/destinos">Destinos</NavLink>
            <NavLink to="/terminales">Terminales</NavLink>
            <NavLink to="/servicios">Servicios</NavLink>
            <NavLink to="/ayuda">Ayuda</NavLink>
          </div>
          {autenticado && !esPersonal && <NavLink to="/mis-viajes" className="ocultar-movil"><Ticket size={16} />Mis viajes</NavLink>}
          {esPersonal && <NavLink to="/panel" className="ocultar-movil"><LayoutDashboard size={16} />Panel</NavLink>}
          {!autenticado ? (
            <>
              <Link to="/ingresar" className="ocultar-movil">Ingresar</Link>
              <Link to="/registro" className="boton boton-navy boton-sm" style={{ color: '#fff' }}>Crear cuenta</Link>
            </>
          ) : (
            <div className="menu-usuario" ref={menu}>
              <button className="boton boton-fantasma boton-sm" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-haspopup="menu">
                <span className="avatar">{iniciales(usuario.nombreCompleto)}</span>
                <span className="ocultar-movil">{usuario.nombres}</span>
                <ChevronDown size={16} />
              </button>
              {abierto && (
                <div className="desplegable tarjeta" role="menu">
                  <div style={{ padding: '8px 12px 12px', borderBottom: '1px solid var(--borde)', marginBottom: 6 }}>
                    <strong>{usuario.nombreCompleto}</strong>
                    <div className="tenue">{usuario.correo}</div>
                    <span className="chip mt-8">{usuario.rol}</span>
                  </div>
                  {!esPersonal && <Link to="/mis-viajes" onClick={() => setAbierto(false)}><Ticket size={16} />Mis viajes</Link>}
                  {esPersonal && <Link to="/panel" onClick={() => setAbierto(false)}><LayoutDashboard size={16} />Panel de gestión</Link>}
                  <Link to="/" onClick={() => setAbierto(false)}><UserRound size={16} />Comprar pasajes</Link>
                  <button onClick={() => { salir(); setAbierto(false); navegar('/') }}><LogOut size={16} />Cerrar sesión</button>
                </div>
              )}
            </div>
          )}
          <button className="boton boton-fantasma boton-icono boton-sm solo-movil-flex" onClick={() => setMenuMovil(!menuMovil)} aria-label="Menú">
            {menuMovil ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </div>
    </header>
  )
}
