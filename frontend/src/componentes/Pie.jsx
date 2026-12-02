import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Logo } from './Comunes'

const destinos = [
  ['Lima', 'Arequipa'], ['Lima', 'Cusco'], ['Lima', 'Trujillo'], ['Lima', 'Piura'], ['Arequipa', 'Puno'], ['Lima', 'Ica']
]

export default function Pie() {
  const manana = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  return (
    <footer className="pie">
      <div className="contenedor">
        <div className="pie-grid">
          <div>
            <Logo blanco />
            <p className="mt-16" style={{ maxWidth: 300 }}>Compra tus pasajes de bus interprovincial, elige tu asiento y viaja por todo el Perú.</p>
          </div>
          <div>
            <h4>Rutas populares</h4>
            {destinos.map(([o, d]) => (
              <Link key={o + d} to={`/viajes?origen=${o}&destino=${d}&fecha=${manana}`}>{o} a {d}</Link>
            ))}
          </div>
          <div>
            <h4>Tu viaje</h4>
            <Link to="/destinos">Destinos</Link>
            <Link to="/terminales">Terminales</Link>
            <Link to="/servicios">Servicios y flota</Link>
            <Link to="/ayuda">Centro de ayuda</Link>
            <Link to="/mis-viajes">Mis viajes</Link>
            <Link to="/registro">Crear cuenta</Link>
            <Link to="/ingresar">Ingresar</Link>
          </div>
          <div>
            <h4>Contacto</h4>
            <span className="fila" style={{ gap: 8, padding: '3px 0' }}><Phone size={15} />(01) 640 2026</span>
            <span className="fila" style={{ gap: 8, padding: '3px 0' }}><Mail size={15} />hola@viajape.pe</span>
            <span className="fila" style={{ gap: 8, padding: '3px 0' }}><MapPin size={15} />Av. Javier Prado Este 1108, Lima</span>
          </div>
        </div>
        <div className="pie-legal">
          <span>© {new Date().getFullYear()} ViajaPe. Tu asiento, tu ruta, tu Perú.</span>
          <span>Libro de reclamaciones · Términos y condiciones · Privacidad · <Link to="/creditos">Créditos de fotos</Link></span>
        </div>
      </div>
    </footer>
  )
}
