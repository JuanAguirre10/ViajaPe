# ViajaPe: diseño técnico

## 1. Arquitectura

![Arquitectura de ViajaPe](arquitectura.png)

ViajaPe está dividido en piezas independientes que se comunican por HTTP:

- **Cliente web.** Aplicación React + Vite publicada en Vercel. Solo conoce una dirección: la del gateway.
- **API Gateway (Ocelot, puerto 5000).** Es el único punto de entrada. Revisa el token JWT antes de reenviar la solicitud, aplica CORS para el frontend y envía cada ruta al microservicio que corresponde.
- **Cuatro microservicios .NET 10.**
  - **Auth (5101):** usuarios, login y roles.
  - **Catálogo (5102):** terminales, rutas, buses y viajes.
  - **Ventas (5103):** asientos, órdenes y boletos.
  - **Pagos (5104):** pagos y reportes.
- **Capas de cada microservicio.** Todos tienen la misma estructura de cuatro proyectos: `Api`, `Negocio`, `Datos` y `Entidades`.
- **SQL Server.** Una sola base de datos, `ViajaPeDB`, con un esquema por servicio: `auth`, `catalogo`, `ventas` y `pagos`. Cada servicio tiene su propio `DbContext` y solo toca las tablas de su esquema.

Dividimos el sistema por dominio porque cada parte cambia por razones distintas. Un ejemplo: el catálogo de rutas lo mantiene el administrador, mientras que las ventas y los pagos se mueven todo el día. Al estar separados, cada servicio se compila, se prueba y se despliega por su cuenta, y la falla de uno no tumba a los demás. Por ejemplo, si Pagos se cae, igual se pueden buscar viajes.

Cuando un servicio necesita un dato de otro, se lo pide por HTTP y nunca lee su tabla directamente:

- **Ventas → Catálogo:** `GET /api/viajes/{id}` para validar el viaje, los precios y la capacidad del bus.
- **Pagos → Ventas:** pide la orden y, si el pago se aprueba, la confirma con `PUT /api/ordenes/{id}/confirmar`. Esta llamada va protegida con la cabecera `X-Clave-Interna`.

## 2. Justificación tecnológica

**API + frontend en lugar de MVC.**
- La misma API puede atender al sitio web, al counter de venta y, más adelante, a una app móvil, sin cambiar el backend.
- El frontend y cada servicio se despliegan por separado.
- La compra necesita una interfaz que reaccione al instante: el mapa de asientos se actualiza cada 15 segundos, el temporizador de reserva corre en pantalla y los filtros funcionan sin recargar. Esto se resuelve mejor con una SPA que con vistas generadas en el servidor.
- Con API, la división en microservicios por dominio sale de forma natural.

**Tecnologías elegidas:**

| Tecnología | Por qué |
|---|---|
| .NET 10 Web API | Controladores con `[ApiController]`, validación automática del modelo, inyección de dependencias y OpenAPI incluidos. |
| EF Core Code First con migraciones | El esquema sale de las clases. Cada cambio queda versionado en una migración y se aplica solo al iniciar el servicio (`MigrateAsync`). Los datos iniciales se cargan al arrancar. |
| DTOs + AutoMapper | La API nunca expone las entidades. Se reciben DTOs de creación y se devuelven DTOs de lectura; AutoMapper hace la conversión en la capa de Negocio y calcula campos como `NombreCompleto`, `DuracionTexto`, `EsMenor` o `HoraEmbarque`. |
| Data Annotations | Validan en las entidades y en los DTOs, con mensajes en español: DNI de 8 dígitos, celular que empieza con 9, placa `ABC-123`, coordenadas dentro del Perú, RUC de 11 dígitos, formato de tarjeta. |
| JWT con roles | Tres roles: Admin, Vendedor y Cliente. El token lo emite Auth y lo validan el gateway y cada servicio con la misma clave. |
| Ocelot | Gateway nativo de .NET, configurado con un archivo `ocelot.json`, sin código extra. |
| SQL Server con un esquema por servicio | Mantiene separados los datos de cada servicio y permite desplegar todo con una sola base de datos en la nube. |
| React + Vite | Arranque rápido y build liviano. Librerías: React Router, Lucide (íconos), Recharts (gráficos) y qrcode.react (boleto con QR). |
| MapLibre + OpenFreeMap | Mapa vectorial claro sin API key ni tarjeta de crédito. Google Maps exige activar facturación. |

**Temas del curso que se usaron y los que no:**

| Semana | Tema | Uso en ViajaPe |
|---|---|---|
| S01 | POO en C# | Clases, interfaces por repositorio y servicio, herencia de DTOs (`UsuarioCrearDto : RegistroDto`). |
| S04 y S05 | Procedimientos almacenados y eliminación lógica | Cuatro procedimientos de reportes en Pagos; eliminación lógica con `Activo` y boletos anulados. |
| S06 y S07 | Librerías de clases y arquitectura en capas | Cada servicio tiene cuatro proyectos: Entidades, Datos, Negocio y Api. |
| S09 | Middleware | Manejo global de errores, CORS, autenticación y el endpoint `/estado` del gateway. |
| S11 | EF Core Code First | Migraciones y datos iniciales en los cuatro servicios. |
| S12 a S15 | Web API, DTOs, AutoMapper, JWT y Ocelot | Base de toda la solución. |
| S02 | WPF | No se usó: el sistema es web para que clientes y counters compren desde cualquier dispositivo. Una app de escritorio obligaría a instalarla en cada equipo. |
| S03 | ADO.NET con `SqlConnection` y `SqlCommand` | No se usó directamente. EF Core trabaja sobre ADO.NET y ya administra conexiones, parámetros y transacciones. Escribir SQL a mano en cada repositorio duplicaría el mapeo que EF hace con las entidades y las migraciones. Los procedimientos de reportes se ejecutan con `Database.SqlQuery`, que sigue siendo una llamada parametrizada a SQL Server. |
| S08 | MVC con Dapper | No se usó MVC porque se eligió API + frontend (ver arriba). Dapper es útil para consultas de solo lectura muy optimizadas, pero aquí EF Core cubre las consultas con `AsNoTracking`, proyecciones y paginación en el servidor. Mezclar dos mecanismos de acceso a datos en el mismo servicio complicaría el mantenimiento sin una ganancia real con este volumen de datos. |
| S10 | EF Core Database First | Se partió de cero, así que Code First es lo adecuado: el esquema se versiona con migraciones junto al código y cada servicio crea sus propias tablas al desplegarse. Database First conviene cuando ya existe una base de datos heredada. |

## 3. Flujo cliente-servidor de una compra

Todas las llamadas pasan por el gateway (`http://localhost:5000` en local).

1. **Buscar.** `GET /api/viajes/buscar?origen=Lima&destino=Arequipa&fecha=2026-12-02` responde 200 con la lista de viajes. Es público y lo atiende Catálogo. En paralelo se llama a `GET /api/viajes/calendario` (precios de ±3 días) y a `GET /api/asientos/ocupacion?ids=...`, que Ventas usa para mostrar "Quedan N".
2. **Ver asientos.** `GET /api/viajes/{id}` trae el bus y los precios por piso. `GET /api/asientos/{viajeId}` devuelve los asientos vendidos y los que están en proceso. El frontend dibuja el bus de dos pisos con esos datos.
3. **Reservar.** `POST /api/ordenes` con `{ viajeId, asientos }` y el token. Respuestas posibles:
   - **201:** la orden queda `PendientePago` con 10 minutos de vigencia. Ventas consulta el viaje en Catálogo, valida que cada asiento exista en el bus y guarda una copia del viaje en la orden.
   - **401:** la solicitud llegó sin token; el gateway la corta.
   - **409:** otro usuario tomó el asiento.
4. **Pasajeros.** `PUT /api/ordenes/{id}/pasajeros` con los datos de cada pasajero y del comprador. Responde 200, o 400 con los errores de cada campo si fallan las Data Annotations.
5. **Pagar.** `POST /api/pagos`. Pagos pide la orden a Ventas, valida el método y simula el cobro:
   - **201:** pago aprobado. Pagos confirma en Ventas, que marca la orden como `Pagada` y los boletos como `Pagado`, y emite el comprobante B001 o F001.
   - **422:** pago rechazado. Queda registrado en la tabla `Pagos` y la reserva sigue vigente para volver a intentar.
   - **403:** la orden es de otra cuenta.
6. **Boleto.** `GET /api/ordenes/{id}` y `GET /api/boletos/mis-boletos` devuelven los boletos con código `VJP-XXXXXX` y QR. En el terminal, el vendedor registra el embarque con `PUT /api/boletos/{codigo}/embarque`.

## 4. Seguridad

- **Contraseñas:** se guardan con hash BCrypt, nunca en texto plano.
- **Token:** el JWT dura 240 minutos y lleva `sub`, `email`, `name`, `dni` y `role`.
- **Roles por endpoint:** se aplican con `[Authorize(Roles = "...")]`. Por ejemplo, los reportes y la gestión de usuarios son solo para Admin, el manifiesto y el embarque son para Admin y Vendedor, y un Cliente solo ve y anula sus propios boletos.
- **Doble validación del token:** primero en el gateway, con `AuthenticationOptions` por ruta, y otra vez en cada servicio.
- **Llamadas internas:** los endpoints que solo usan otros servicios piden la cabecera `X-Clave-Interna` y no aparecen en Swagger.
- **CORS:** solo acepta los orígenes configurados en `Cors__Origenes`.
- **Secretos fuera del código:** solo se leen de variables de entorno (`ConnectionStrings__ViajaPe`, `Jwt__Clave`, `ClaveInterna`, `Servicios__*Url`). En el repositorio solo hay valores locales de desarrollo y la plantilla `.env.example`.

## 5. Modelo de datos

![Modelo entidad-relación](modelo-er.png)

- **auth:** la tabla `Usuarios` tiene el correo y el DNI únicos, el rol y la columna `Activo` para desactivar cuentas sin borrarlas.
- **catalogo:**
  - `Terminales` guarda las coordenadas reales de cada terminal.
  - `Rutas` une un terminal de origen con uno de destino. Tiene un índice único por par y guarda en `Geometria` el trazo por carretera.
  - `Buses` registra cuántos asientos tiene cada piso y qué servicio ofrece (VIP 180°, Cama 160°, Semicama 140°).
  - `Viajes` une una ruta, un bus, un horario y un precio por piso.
- **ventas:**
  - `Ordenes` agrupa la compra: comprador, total, estado y vencimiento de la reserva. También guarda una copia del viaje (origen, destino, horario, placa).
  - `Boletos` tiene un registro por asiento con los datos del pasajero.
  - El índice único filtrado `UX_Boletos_AsientoActivo` sobre `(ViajeId, Asiento) WHERE Estado IN ('Reservado', 'Pagado')` hace que SQL Server rechace una segunda venta del mismo asiento. Un boleto anulado o liberado ya no bloquea el asiento.
- **pagos:** `Pagos` guarda cada intento de pago (aprobado o rechazado) con método, comprobante y número de operación. Los reportes salen de cuatro procedimientos almacenados creados en una migración: `usp_VentasPorDia`, `usp_VentasPorRuta`, `usp_VentasPorMetodo` y `usp_ResumenPagos`. Se ejecutan con `Database.SqlQuery` de EF Core.

## 6. Desafíos y soluciones

1. **Dos personas comprando el mismo asiento.**
   - *Problema:* revisar en el código si un asiento está libre no basta cuando dos compras llegan al mismo tiempo.
   - *Solución:* el índice único filtrado hace que SQL Server rechace la segunda compra y la API responde 409 con un mensaje claro. Además, la reserva dura 10 minutos; si vence, `LiberarVencidasAsync` libera los asientos y marca la orden como expirada.
2. **Mantener la consistencia entre microservicios sin transacciones distribuidas.**
   - *Problema:* la compra pasa por tres servicios (Catálogo, Ventas y Pagos) y no hay una transacción que los abarque a todos.
   - *Solución:* la orden guarda una copia del viaje al momento de la compra, así "Mis viajes" y el boleto no dependen de que Catálogo responda. Pagos solo confirma en Ventas cuando el pago se aprueba, y la confirmación es idempotente: si la orden ya está pagada, no hace nada.
3. **La zona horaria.**
   - *Problema:* el servidor en la nube trabaja en UTC y los horarios de bus son de Perú.
   - *Solución:* cada servicio tiene un helper `HoraPeru` que usa la zona `America/Lima` para validar salidas, reservas y reportes.
4. **El mapa de la ruta sin pagar Google Maps.**
   - *Problema:* Google Maps pide facturación y llamar a un servicio de rutas en cada visita es lento y frágil.
   - *Solución:* calculamos una sola vez el trazo real por carretera con OSRM y lo simplificamos con el algoritmo Douglas-Peucker (de miles de puntos a unos cientos). Lo guardamos en `Rutas.Geometria`, así el mapa se dibuja con MapLibre sin depender de ningún servicio externo durante la demo.
5. **Tildes y caracteres especiales.**
   - *Problema:* los nombres con tilde llegaban mal porque la consola de Windows enviaba el JSON en otra codificación.
   - *Solución:* todo se envía y guarda en UTF-8, y las columnas de texto son `nvarchar`.
6. **El token no era aceptado por los otros servicios.**
   - *Problema:* al copiar la configuración entre proyectos, el emisor del JWT quedó distinto en cada uno y los servicios respondían 401 aunque el token era válido.
   - *Solución:* emisor, audiencia y clave son iguales en todos los servicios y la clave viene de una sola variable de entorno.
7. **Pagos de prueba realistas.**
   - *Problema:* hacía falta mostrar pagos aprobados y rechazados sin cobrar dinero real.
   - *Solución:* las tarjetas se validan con el algoritmo de Luhn y la fecha de vencimiento. La tarjeta `4000 0000 0000 0002` se rechaza por fondos insuficientes y el código de Yape o Plin `000000` se rechaza por vencido. Así se puede mostrar en vivo un pago rechazado y uno aprobado.
