import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTitulo } from '../componentes/Comunes'
import { Baby, ChevronDown, CreditCard, Luggage, Mail, MessageCircle, Phone, Ticket, Undo2 } from 'lucide-react'

const categorias = [
  {
    id: 'compra', nombre: 'Compra de pasajes', icono: Ticket, preguntas: [
      ['¿Cómo compro un pasaje?', 'Busca tu origen, destino y fecha, elige el horario, toca los asientos libres en el mapa del bus, registra los datos de cada pasajero y paga. Recibirás tu boleto con código QR al instante.'],
      ['¿Cuántos pasajes puedo comprar a la vez?', 'Hasta 5 asientos por compra. Cada asiento necesita los datos de un pasajero distinto.'],
      ['¿Cuánto tiempo se guardan mis asientos?', 'Al reservar, los asientos quedan separados por 10 minutos para que completes los datos y el pago. Si el tiempo vence, se liberan automáticamente.'],
      ['¿Hasta cuándo puedo comprar?', 'La venta en línea cierra 30 minutos antes de la salida. Después puedes acercarte al counter del terminal si quedan asientos.']
    ]
  },
  {
    id: 'pago', nombre: 'Pagos y comprobantes', icono: CreditCard, preguntas: [
      ['¿Qué medios de pago aceptan?', 'Tarjetas Visa, Mastercard y American Express, Yape, Plin y PagoEfectivo. En el counter también aceptamos efectivo.'],
      ['¿Puedo pedir factura?', 'Sí. En el paso de pago elige Factura e ingresa el RUC y la razón social de tu empresa.'],
      ['Mi pago fue rechazado, ¿qué hago?', 'Revisa los datos de la tarjeta o el código de aprobación de tu app y vuelve a intentarlo, o elige otro medio de pago. Tus asientos siguen reservados mientras el temporizador esté activo.']
    ]
  },
  {
    id: 'cambios', nombre: 'Anulaciones', icono: Undo2, preguntas: [
      ['¿Puedo anular mi boleto?', 'Sí, desde Mis viajes hasta 6 horas antes de la salida. Pasado ese plazo, acércate al counter del terminal.'],
      ['¿Qué pasa con el asiento cuando anulo?', 'Queda libre de inmediato para otros pasajeros.']
    ]
  },
  {
    id: 'viaje', nombre: 'El día del viaje', icono: Luggage, preguntas: [
      ['¿Con cuánta anticipación debo llegar?', 'Te recomendamos llegar 45 minutos antes. La hora de embarque aparece en tu boleto.'],
      ['¿Necesito imprimir el boleto?', 'No. Muestra el código QR desde tu celular junto con tu documento de identidad.'],
      ['¿Cuánto equipaje puedo llevar?', '20 kg en bodega y 5 kg de equipaje de mano por pasajero.']
    ]
  },
  {
    id: 'menores', nombre: 'Menores de edad', icono: Baby, preguntas: [
      ['¿Los menores pagan pasaje?', 'Todo pasajero que ocupe un asiento paga pasaje. Los niños menores de 5 años pueden viajar en brazos de un adulto.'],
      ['¿Qué documentos necesita un menor?', 'Su DNI. Si viaja sin sus padres, además necesita un permiso notarial de viaje.']
    ]
  }
]

export default function Ayuda() {
  const [actual, setActual] = useState('compra')
  const categoria = categorias.find((c) => c.id === actual)
  useTitulo('Centro de ayuda')

  return (
    <>
      <section className="banner">
        <img src="/img/destinos/huaraz.webp" alt="" />
        <div className="contenedor">
          <span className="etiqueta-seccion">Centro de ayuda</span>
          <h1 className="mt-8">¿En qué te podemos ayudar?</h1>
          <p>Respuestas rápidas sobre compras, pagos, anulaciones y el día del viaje.</p>
        </div>
      </section>

      <div className="contenedor mt-32">
        <div className="ayuda-grid">
          <div className="col ayuda-categorias" style={{ gap: 10 }}>
            {categorias.map(({ id, nombre, icono: Icono, preguntas }) => (
              <button key={id} className={`categoria-ayuda ${actual === id ? 'activa' : ''}`} onClick={() => setActual(id)}>
                <div className="icono"><Icono size={20} /></div>
                <div><strong style={{ color: 'var(--navy)' }}>{nombre}</strong><div className="tenue">{preguntas.length} preguntas</div></div>
              </button>
            ))}
          </div>
          <div>
            <h2>{categoria.nombre}</h2>
            <div className="preguntas mt-16">
              {categoria.preguntas.map(([pregunta, respuesta], i) => (
                <details key={pregunta} className="pregunta" open={i === 0}>
                  <summary>{pregunta}<ChevronDown size={18} /></summary>
                  <div className="respuesta">{respuesta}</div>
                </details>
              ))}
            </div>

            <div className="grid-3 mt-32">
              <div className="tarjeta relleno"><Phone size={20} color="var(--naranja)" /><h3 className="mt-8" style={{ fontSize: 16 }}>Central telefónica</h3><p className="suave">(01) 640 2026 · todos los días de 6:00 a 23:00</p></div>
              <div className="tarjeta relleno"><MessageCircle size={20} color="var(--naranja)" /><h3 className="mt-8" style={{ fontSize: 16 }}>WhatsApp</h3><p className="suave">987 000 001 · respuesta en minutos</p></div>
              <div className="tarjeta relleno"><Mail size={20} color="var(--naranja)" /><h3 className="mt-8" style={{ fontSize: 16 }}>Correo</h3><p className="suave">hola@viajape.pe</p></div>
            </div>
            <p className="suave mt-24">¿Ya compraste? Revisa tus boletos en <Link to="/mis-viajes">Mis viajes</Link>.</p>
          </div>
        </div>
      </div>
    </>
  )
}
