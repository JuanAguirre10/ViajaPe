import { Link } from 'react-router-dom'
import { MapPinOff } from 'lucide-react'
import { Vacio, useTitulo } from '../componentes/Comunes'

export default function NoEncontrado() {
  useTitulo('Página no encontrada')
  return (
    <div className="contenedor mt-32">
      <Vacio icono={MapPinOff} titulo="Esta ruta no existe" texto="La página que buscas no está disponible o cambió de dirección.">
        <Link to="/" className="boton boton-primario">Volver al inicio</Link>
      </Vacio>
    </div>
  )
}
