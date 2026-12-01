import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alerta, Campo, useTitulo } from '../componentes/Comunes'
import { useSesion } from '../contexto/Sesion'
import { ArteAutenticacion } from './Ingresar'

const vacio = { nombres: '', apellidos: '', dni: '', correo: '', telefono: '', clave: '' }

export default function Registro() {
  useTitulo('Crear cuenta')
  const { registrar } = useSesion()
  const navegar = useNavigate()
  const { state } = useLocation()
  const [datos, setDatos] = useState(vacio)
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    setErrores({})
    try {
      await registrar({ ...datos, telefono: datos.telefono || null })
      navegar(state?.volver || '/', { replace: true })
    } catch (err) {
      setError(err.message)
      setErrores(err.errores)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="autenticacion">
      <ArteAutenticacion />
      <div className="autenticacion-formulario">
        <form onSubmit={enviar} noValidate>
          <h2>Crea tu cuenta</h2>
          <p className="suave mt-8">¿Ya tienes cuenta? <Link to="/ingresar" state={state}>Ingresa aquí</Link></p>
          <div className="col mt-24" style={{ gap: 14 }}>
            <div className="grid-2">
              <Campo etiqueta="Nombres" error={errores.nombres}><input className="entrada" value={datos.nombres} onChange={cambiar('nombres')} autoComplete="given-name" /></Campo>
              <Campo etiqueta="Apellidos" error={errores.apellidos}><input className="entrada" value={datos.apellidos} onChange={cambiar('apellidos')} autoComplete="family-name" /></Campo>
            </div>
            <div className="grid-2">
              <Campo etiqueta="DNI" error={errores.dni}><input className="entrada num" inputMode="numeric" maxLength={8} value={datos.dni} onChange={(e) => setDatos({ ...datos, dni: e.target.value.replace(/\D/g, '') })} /></Campo>
              <Campo etiqueta="Celular" error={errores.telefono}><input className="entrada num" inputMode="numeric" maxLength={9} placeholder="9XXXXXXXX" value={datos.telefono} onChange={(e) => setDatos({ ...datos, telefono: e.target.value.replace(/\D/g, '') })} /></Campo>
            </div>
            <Campo etiqueta="Correo electrónico" error={errores.correo}><input type="email" className="entrada" value={datos.correo} onChange={cambiar('correo')} autoComplete="email" /></Campo>
            <Campo etiqueta="Contraseña" error={errores.clave} ayuda="Mínimo 8 caracteres."><input type="password" className="entrada" value={datos.clave} onChange={cambiar('clave')} autoComplete="new-password" /></Campo>
            {error && <Alerta tipo="error">{error}</Alerta>}
            <button className="boton boton-primario boton-bloque" disabled={enviando}>{enviando ? 'Creando cuenta…' : 'Crear cuenta'}</button>
            <p className="tenue" style={{ textAlign: 'center' }}>Al registrarte aceptas los términos y la política de privacidad.</p>
          </div>
        </form>
      </div>
    </div>
  )
}
