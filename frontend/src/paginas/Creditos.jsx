import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { useTitulo } from '../componentes/Comunes'

export default function Creditos() {
  useTitulo('Créditos de fotos')
  const [creditos, setCreditos] = useState([])

  useEffect(() => {
    fetch('/img/creditos.json').then((r) => r.json()).then(setCreditos).catch(() => setCreditos([]))
  }, [])

  return (
    <div className="contenedor mt-32" style={{ maxWidth: 980 }}>
      <span className="etiqueta-seccion">Créditos</span>
      <h2 className="mt-8">Fotos y video</h2>
      <p className="suave mt-8">Las imágenes del sitio se usan bajo licencias libres. Agradecemos a sus autores.</p>
      <div className="tarjeta mt-24 tabla-envoltura">
        <table className="tabla">
          <thead><tr><th>Imagen</th><th>Autor</th><th>Licencia</th><th>Fuente</th></tr></thead>
          <tbody>
            {creditos.map((c) => (
              <tr key={c.archivo}>
                <td>
                  <div className="fila">
                    {/\.(webp|jpg|png)$/.test(c.archivo) && <img src={`/${c.archivo.replace(/^public\//, '')}`} alt="" style={{ width: 64, height: 42, objectFit: 'cover', borderRadius: 6 }} />}
                    <span>{c.titulo}</span>
                  </div>
                </td>
                <td>{c.autor}</td>
                <td><span className="chip chip-gris">{c.licencia}</span></td>
                <td><a href={c.fuente} target="_blank" rel="noreferrer" className="fila" style={{ gap: 4 }}>Ver<ExternalLink size={13} /></a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
