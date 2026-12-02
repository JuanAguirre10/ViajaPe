export const destinos = [
  { ciudad: 'Lima', slug: 'lima', region: 'Costa', departamento: 'Lima', lema: 'La capital frente al Pacífico', texto: 'Malecones de Miraflores, el Centro Histórico y la mejor cocina del país. Punto de partida de casi todas nuestras rutas.', imperdibles: ['Malecón de Miraflores', 'Centro Histórico', 'Barranco'] },
  { ciudad: 'Arequipa', slug: 'arequipa', region: 'Sierra', departamento: 'Arequipa', lema: 'La Ciudad Blanca', texto: 'Casonas de sillar al pie del Misti, el Monasterio de Santa Catalina y la puerta de entrada al Cañón del Colca.', imperdibles: ['Monasterio de Santa Catalina', 'Mirador de Yanahuara', 'Cañón del Colca'] },
  { ciudad: 'Cusco', slug: 'cusco', region: 'Sierra', departamento: 'Cusco', lema: 'El ombligo del mundo', texto: 'La antigua capital inca, el Valle Sagrado y el camino hacia Machu Picchu en un solo destino.', imperdibles: ['Plaza de Armas', 'Sacsayhuamán', 'Valle Sagrado'] },
  { ciudad: 'Puno', slug: 'puno', region: 'Sierra', departamento: 'Puno', lema: 'A orillas del Titicaca', texto: 'Islas flotantes de los Uros, Taquile y la fiesta de la Candelaria en el lago navegable más alto del mundo.', imperdibles: ['Islas de los Uros', 'Isla Taquile', 'Sillustani'] },
  { ciudad: 'Tacna', slug: 'tacna', region: 'Costa', departamento: 'Tacna', lema: 'La Ciudad Heroica', texto: 'Comercio, buena comida y el paso de frontera hacia Chile en el extremo sur del país.', imperdibles: ['Arco Parabólico', 'Alto de la Alianza', 'Pocollay'] },
  { ciudad: 'Trujillo', slug: 'trujillo', region: 'Costa', departamento: 'La Libertad', lema: 'La Ciudad de la Eterna Primavera', texto: 'Chan Chan, las Huacas del Sol y de la Luna, la marinera y los caballitos de totora de Huanchaco.', imperdibles: ['Chan Chan', 'Huaca de la Luna', 'Huanchaco'] },
  { ciudad: 'Chiclayo', slug: 'chiclayo', region: 'Costa', departamento: 'Lambayeque', lema: 'La Capital de la Amistad', texto: 'El Señor de Sipán, las pirámides de Túcume y una de las cocinas más sabrosas del norte.', imperdibles: ['Museo Tumbas Reales', 'Túcume', 'Pimentel'] },
  { ciudad: 'Piura', slug: 'piura', region: 'Costa', departamento: 'Piura', lema: 'Sol todo el año', texto: 'Ceviche de mero, artesanía de Catacaos y playas como Colán y Vichayito a pocas horas.', imperdibles: ['Catacaos', 'Playa Colán', 'Plaza de Armas'] },
  { ciudad: 'Ica', slug: 'ica', region: 'Costa', departamento: 'Ica', lema: 'Dunas, viñedos y pisco', texto: 'El oasis de Huacachina, paseos en tubulares por el desierto y las bodegas de pisco del valle.', imperdibles: ['Huacachina', 'Bodegas de pisco', 'Paracas'] },
  { ciudad: 'Nasca', slug: 'nasca', region: 'Costa', departamento: 'Ica', lema: 'Los misterios del desierto', texto: 'Sobrevuela las Líneas de Nasca y recorre los acueductos de Cantalloc y el cementerio de Chauchilla.', imperdibles: ['Líneas de Nasca', 'Acueductos de Cantalloc', 'Chauchilla'] },
  { ciudad: 'Huancayo', slug: 'huancayo', region: 'Sierra', departamento: 'Junín', lema: 'Corazón del valle del Mantaro', texto: 'Ferias dominicales, el Torre Torre y pueblos artesanos en uno de los valles más productivos de los Andes.', imperdibles: ['Torre Torre', 'Feria dominical', 'Laguna de Paca'] },
  { ciudad: 'Ayacucho', slug: 'ayacucho', region: 'Sierra', departamento: 'Ayacucho', lema: 'La ciudad de las 33 iglesias', texto: 'Arte popular, retablos, la Pampa de la Quinua y la Semana Santa más famosa del Perú.', imperdibles: ['Plaza Mayor de Huamanga', 'Pampa de la Quinua', 'Wari'] },
  { ciudad: 'Huaraz', slug: 'huaraz', region: 'Sierra', departamento: 'Áncash', lema: 'Capital del andinismo', texto: 'La Cordillera Blanca, lagunas turquesas como la 69 y el nevado Huascarán, el más alto del país.', imperdibles: ['Laguna 69', 'Parque Huascarán', 'Chavín de Huántar'] },
  { ciudad: 'Máncora', slug: 'mancora', region: 'Costa', departamento: 'Piura', lema: 'Playa, surf y atardeceres', texto: 'Arena dorada, olas para surfear y el mar más cálido de la costa peruana todo el año.', imperdibles: ['Playa Máncora', 'Las Pocitas', 'Los Órganos'] }
]

export const imagenDestino = (ciudad) => {
  const d = destinos.find((x) => x.ciudad === ciudad)
  return d ? `/img/destinos/${d.slug}.webp` : '/img/heroe.webp'
}

export const servicios = [
  { id: 'vip', nombre: 'VIP 180°', imagen: '/img/servicios/vip.webp', resumen: 'Asiento que se convierte en cama completa, en el primer piso.', detalles: ['Reclinación total de 180°', 'Fila de 3 asientos, más espacio por pasajero', 'Manta, almohada y cortina individual', 'Pantalla personal y cargador USB', 'Cena y desayuno en viajes nocturnos'] },
  { id: 'cama', nombre: 'Cama 160°', imagen: '/img/servicios/cama.webp', resumen: 'El equilibrio ideal entre descanso y precio.', detalles: ['Reclinación de 160° y apoyapiernas', 'Primer piso en buses Zeus 5, segundo piso en Paradiso G8', 'Manta y almohada', 'Cargador USB y wifi a bordo', 'Snack y bebida'] },
  { id: 'semicama', nombre: 'Semicama 140°', imagen: '/img/servicios/semicama.webp', resumen: 'La opción más económica, cómoda para viajes cortos y medios.', detalles: ['Reclinación de 140°', 'Segundo piso con vista panorámica', 'Fila de 4 asientos', 'Wifi a bordo', 'Ideal para trayectos de hasta 8 horas'] }
]

export const flota = [
  { modelo: 'Marcopolo Paradiso G8 1800 DD', tipo: 'Dos pisos', asientos: 54, distribucion: '12 VIP 180° · 42 Cama 160°', rutas: 'Lima, Arequipa, Cusco, Tacna y el norte' },
  { modelo: 'Modasa Zeus 5', tipo: 'Dos pisos', asientos: 54, distribucion: '12 Cama 160° · 42 Semicama 140°', rutas: 'Rutas de la costa y la sierra central' },
  { modelo: 'Irizar i6S', tipo: 'Un piso', asientos: 30, distribucion: '30 Cama 160°', rutas: 'Rutas cortas del norte y sur' },
  { modelo: 'Irizar i8', tipo: 'Un piso', asientos: 40, distribucion: '40 Semicama 140°', rutas: 'Lima - Ica y conexiones regionales' }
]
