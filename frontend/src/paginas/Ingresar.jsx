import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Lock, Mail, ShieldCheck, Ticket, Armchair } from 'lucide-react'
import { Alerta, Campo, useTitulo } from '../componentes/Comunes'
import { useSesion } from '../contexto/Sesion'

const demo = [
  ['Cliente', 'maria.fernandez@gmail.com', 'Cliente2026*'],
  ['Vendedor', 'ventas.lima@viajape.pe', 'Vendedor2026*'],
  ['Administrador', 'admin@viajape.pe', 'Admin2026*']
]

export function ArteAutenticacion() {
  return (
    <div className="autenticacion-arte">
      <div className="logo" style={{ color: '#fff' }}>
        <img src="/isotipo-blanco.svg" alt="" style={{ width: 40 }} />
        <div>Viaja<span>Pe</span></div>
      </div>
      <div>
        <h2>Tu asiento, tu ruta, tu Perú.</h2>
        <div className="col mt-24" style={{ gap: 14, color: 'rgba(255,255,255,.85)' }}>
          <span className="fila"><Armchair size={18} />Elige tu asiento en el mapa del bus</span>
          <span className="fila"><ShieldCheck size={18} />Paga con tarjeta, Yape o Plin</span>
          <span className="fila"><Ticket size={18} />Recibe tu boleto digital al instante</span>
        </div>
      </div>
      <svg viewBox="0 0 400 120" style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', opacity: .18 }} aria-hidden="true">
        <path d="M0 90 L60 50 L110 75 L170 30 L230 70 L300 40 L400 80 L400 120 L0 120 Z" fill="#fff" />
      </svg>
      <span style={{ fontSize: 13, opacity: .7 }}>Más de 40 rutas entre 14 ciudades del Perú</span>
    </div>
  )
}

export default function Ingresar() {
  useTitulo('Ingresar')
  const { ingresar } = useSesion()
  const navegar = useNavigate()
  const { state } = useLocation()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      const datos = await ingresar(correo, clave)
      const personal = ['Admin', 'Vendedor'].includes(datos.usuario.rol)
      navegar(state?.volver || (personal ? '/panel' : '/'), { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="autenticacion">
      <ArteAutenticacion />
      <div className="autenticacion-formulario">
        <form onSubmit={enviar}>
          <h2>Ingresa a tu cuenta</h2>
          <p className="suave mt-8">¿Aún no tienes cuenta? <Link to="/registro" state={state}>Regístrate gratis</Link></p>
          {state?.mensaje && <div className="mt-16"><Alerta tipo="info">{state.mensaje}</Alerta></div>}
          <div className="col mt-24" style={{ gap: 14 }}>
            <Campo etiqueta="Correo electrónico">
              <div className="con-icono"><Mail size={18} /><input type="email" className="entrada" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" required /></div>
            </Campo>
            <Campo etiqueta="Contraseña">
              <div className="con-icono"><Lock size={18} /><input type="password" className="entrada" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" required /></div>
            </Campo>
            {error && <Alerta tipo="error">{error}</Alerta>}
            <button className="boton boton-primario boton-bloque" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
          </div>
          <div className="mt-32">
            <span className="tenue">Cuentas de prueba</span>
            <div className="cuentas-demo mt-8">
              {demo.map(([rol, c, k]) => (
                <button type="button" key={rol} onClick={() => { setCorreo(c); setClave(k) }}>
                  <span><strong>{rol}</strong> <span className="tenue">{c}</span></span>
                  <span className="chip chip-gris">Usar</span>
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
