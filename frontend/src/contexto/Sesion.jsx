import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, configurarSesion } from '../api'

const ContextoSesion = createContext(null)
const CLAVE = 'viajape.sesion'

function leer() {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE))
    if (guardada && new Date(guardada.expira) > new Date()) return guardada
  } catch {
    return null
  }
  return null
}

export function ProveedorSesion({ children }) {
  const [sesion, setSesion] = useState(leer)

  const guardar = useCallback((datos) => {
    setSesion(datos)
    try {
      if (datos) localStorage.setItem(CLAVE, JSON.stringify(datos))
      else localStorage.removeItem(CLAVE)
    } catch {
      return
    }
  }, [])

  const salir = useCallback(() => guardar(null), [guardar])

  useEffect(() => {
    configurarSesion(() => sesion?.token, salir)
  }, [sesion, salir])

  const ingresar = useCallback(async (correo, clave) => {
    const datos = await api('/api/auth/login', { metodo: 'POST', cuerpo: { correo, clave } })
    guardar(datos)
    return datos
  }, [guardar])

  const registrar = useCallback(async (formulario) => {
    const datos = await api('/api/auth/registro', { metodo: 'POST', cuerpo: formulario })
    guardar(datos)
    return datos
  }, [guardar])

  const valor = useMemo(() => {
    const usuario = sesion?.usuario || null
    return {
      usuario,
      token: sesion?.token,
      autenticado: !!usuario,
      esAdmin: usuario?.rol === 'Admin',
      esPersonal: usuario?.rol === 'Admin' || usuario?.rol === 'Vendedor',
      ingresar,
      registrar,
      salir
    }
  }, [sesion, ingresar, registrar, salir])

  configurarSesion(() => sesion?.token, salir)

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>
}

export function useSesion() {
  return useContext(ContextoSesion)
}
