using AutoMapper;
using Microsoft.EntityFrameworkCore;
using ViajaPe.Ventas.Datos.Repositorios;
using ViajaPe.Ventas.Entidades;
using ViajaPe.Ventas.Entidades.Dtos;

namespace ViajaPe.Ventas.Negocio.Servicios;

public interface IOrdenServicio
{
    Task<OrdenDto> CrearAsync(OrdenCrearDto dto, UsuarioActual usuario);
    Task<OrdenDto> RegistrarPasajerosAsync(int id, PasajerosDto dto, UsuarioActual usuario);
    Task<OrdenDto> ObtenerAsync(int id, UsuarioActual? usuario);
    Task<PaginaOrdenesDto> ListarAsync(UsuarioActual usuario, FiltroOrdenesDto filtro);
    Task CancelarAsync(int id, UsuarioActual usuario);
    Task<OrdenDto> ConfirmarPagoAsync(int id);
}

public class OrdenServicio : IOrdenServicio
{
    public const int MinutosReserva = 10;

    private readonly IOrdenRepositorio _repo;
    private readonly ICatalogoCliente _catalogo;
    private readonly IMapper _mapper;

    public OrdenServicio(IOrdenRepositorio repo, ICatalogoCliente catalogo, IMapper mapper)
    {
        _repo = repo;
        _catalogo = catalogo;
        _mapper = mapper;
    }

    public async Task<OrdenDto> CrearAsync(OrdenCrearDto dto, UsuarioActual usuario)
    {
        var viaje = await _catalogo.ObtenerViajeAsync(dto.ViajeId)
            ?? throw new NoEncontradoException("El viaje no existe.");

        var ahora = HoraPeru.Ahora;
        if (viaje.Estado != "Programado")
            throw new ReglaNegocioException("El viaje fue cancelado.");
        if (viaje.FechaSalida <= ahora.AddMinutes(30))
            throw new ReglaNegocioException("La venta de este viaje ya cerró. Se vende hasta 30 minutos antes de la salida.");
        if (dto.Asientos.Select(a => a.Asiento).Distinct().Count() != dto.Asientos.Count)
            throw new ReglaNegocioException("Hay asientos repetidos en la selección.");

        await _repo.LiberarVencidasAsync(dto.ViajeId);

        var orden = new Orden
        {
            Codigo = await NuevoCodigo("ORD", 6),
            UsuarioId = usuario.Id,
            CompradorNombre = usuario.Nombre,
            CompradorCorreo = usuario.EsPersonal ? null : usuario.Correo,
            Canal = usuario.EsPersonal ? Canales.Counter : Canales.Web,
            ViajeId = viaje.Id,
            Origen = viaje.Origen.Ciudad,
            TerminalOrigen = viaje.Origen.Nombre,
            Destino = viaje.Destino.Ciudad,
            TerminalDestino = viaje.Destino.Nombre,
            FechaSalida = viaje.FechaSalida,
            FechaLlegada = viaje.FechaLlegada,
            BusPlaca = viaje.Bus.Placa,
            FechaCreacion = ahora,
            ExpiraEn = ahora.AddMinutes(MinutosReserva)
        };

        foreach (var elegido in dto.Asientos.OrderBy(a => a.Asiento))
        {
            ValidarAsiento(elegido, viaje.Bus);
            orden.Boletos.Add(new Boleto
            {
                Codigo = await NuevoCodigo("VJP", 6),
                ViajeId = viaje.Id,
                Asiento = elegido.Asiento,
                Piso = elegido.Piso,
                Servicio = elegido.Piso == 1 ? viaje.Bus.ServicioPiso1 : viaje.Bus.ServicioPiso2!,
                Precio = elegido.Piso == 1 ? viaje.PrecioPiso1 : viaje.PrecioPiso2
            });
        }
        orden.Total = orden.Boletos.Sum(b => b.Precio);

        await _repo.AgregarAsync(orden);
        try
        {
            await _repo.GuardarAsync();
        }
        catch (DbUpdateException)
        {
            throw new ReglaNegocioException("Uno de los asientos elegidos acaba de ser tomado por otra persona. Elige otro.");
        }

        return _mapper.Map<OrdenDto>(orden);
    }

    public async Task<OrdenDto> RegistrarPasajerosAsync(int id, PasajerosDto dto, UsuarioActual usuario)
    {
        var orden = await BuscarPropia(id, usuario);
        if (orden.Estado != EstadosOrden.PendientePago || orden.ExpiraEn < HoraPeru.Ahora)
            throw new ReglaNegocioException("La reserva ya no está vigente. Vuelve a elegir tus asientos.");

        var boletos = orden.Boletos.Where(b => b.Estado == EstadosBoleto.Reservado).ToList();
        if (dto.Pasajeros.Count != boletos.Count || dto.Pasajeros.Any(p => boletos.All(b => b.Id != p.BoletoId)))
            throw new ReglaNegocioException("Registra los datos de un pasajero por cada asiento.");
        if (dto.Pasajeros.Select(p => p.NumeroDocumento.ToUpper()).Distinct().Count() != dto.Pasajeros.Count)
            throw new ReglaNegocioException("Cada pasajero debe tener un documento distinto.");

        foreach (var pasajero in dto.Pasajeros)
        {
            if (pasajero.TipoDocumento == "DNI" && (pasajero.NumeroDocumento.Length != 8 || !pasajero.NumeroDocumento.All(char.IsDigit)))
                throw new ReglaNegocioException($"El DNI {pasajero.NumeroDocumento} debe tener 8 dígitos.");
            if (pasajero.FechaNacimiento > HoraPeru.Hoy || pasajero.FechaNacimiento < HoraPeru.Hoy.AddYears(-110))
                throw new ReglaNegocioException("La fecha de nacimiento no es válida.");

            _mapper.Map(pasajero, boletos.First(b => b.Id == pasajero.BoletoId));
        }

        orden.CompradorCorreo = dto.CompradorCorreo.Trim().ToLower();
        orden.CompradorTelefono = dto.CompradorTelefono;
        await _repo.GuardarAsync();
        return _mapper.Map<OrdenDto>(orden);
    }

    public async Task<OrdenDto> ObtenerAsync(int id, UsuarioActual? usuario)
    {
        var orden = usuario == null ? await Buscar(id) : await BuscarPropia(id, usuario);
        if (orden.Estado == EstadosOrden.PendientePago && orden.ExpiraEn < HoraPeru.Ahora)
        {
            await _repo.LiberarVencidasAsync(orden.ViajeId);
            orden = await Buscar(id);
        }
        return _mapper.Map<OrdenDto>(orden);
    }

    public async Task<PaginaOrdenesDto> ListarAsync(UsuarioActual usuario, FiltroOrdenesDto filtro)
    {
        if (filtro.Desde.HasValue && filtro.Hasta.HasValue && filtro.Desde > filtro.Hasta)
            throw new ReglaNegocioException("La fecha inicial no puede ser mayor que la final.");

        var (items, total, pagadas, boletos, monto) = await _repo.PaginarAsync(usuario.EsPersonal ? null : usuario.Id,
            filtro.Desde, filtro.Hasta, filtro.Estado, filtro.Buscar, filtro.Pagina, filtro.Tamano);

        return new PaginaOrdenesDto
        {
            Items = _mapper.Map<List<OrdenDto>>(items),
            Total = total,
            Pagina = filtro.Pagina,
            Tamano = filtro.Tamano,
            TotalPaginas = (int)Math.Ceiling(total / (double)filtro.Tamano),
            Pagadas = pagadas,
            Boletos = boletos,
            Monto = monto
        };
    }

    public async Task CancelarAsync(int id, UsuarioActual usuario)
    {
        var orden = await BuscarPropia(id, usuario);
        if (orden.Estado != EstadosOrden.PendientePago)
            throw new ReglaNegocioException("Solo se puede cancelar una reserva pendiente de pago.");

        orden.Estado = EstadosOrden.Cancelada;
        foreach (var boleto in orden.Boletos)
            boleto.Estado = EstadosBoleto.Liberado;
        await _repo.GuardarAsync();
    }

    public async Task<OrdenDto> ConfirmarPagoAsync(int id)
    {
        var orden = await Buscar(id);
        if (orden.Estado == EstadosOrden.Pagada)
            return _mapper.Map<OrdenDto>(orden);
        if (orden.Estado != EstadosOrden.PendientePago || orden.ExpiraEn < HoraPeru.Ahora.AddMinutes(-1))
            throw new ReglaNegocioException("La reserva venció antes de completar el pago.");
        if (orden.Boletos.Any(b => b.Estado == EstadosBoleto.Reservado && b.NumeroDocumento == null))
            throw new ReglaNegocioException("Faltan los datos de los pasajeros.");

        orden.Estado = EstadosOrden.Pagada;
        orden.FechaPago = HoraPeru.Ahora;
        foreach (var boleto in orden.Boletos.Where(b => b.Estado == EstadosBoleto.Reservado))
            boleto.Estado = EstadosBoleto.Pagado;
        await _repo.GuardarAsync();
        return _mapper.Map<OrdenDto>(orden);
    }

    private static void ValidarAsiento(AsientoElegidoDto elegido, BusCatalogoDto bus)
    {
        var valido = elegido.Piso == 1
            ? elegido.Asiento >= 1 && elegido.Asiento <= bus.AsientosPiso1
            : bus.Pisos == 2 && elegido.Asiento > bus.AsientosPiso1 && elegido.Asiento <= bus.AsientosPiso1 + bus.AsientosPiso2;
        if (!valido)
            throw new ReglaNegocioException($"El asiento {elegido.Asiento} no existe en el piso {elegido.Piso} de este bus.");
    }

    private async Task<string> NuevoCodigo(string prefijo, int largo)
    {
        string codigo;
        do codigo = Codigos.Generar(prefijo, largo);
        while (await _repo.ExisteCodigoAsync(codigo));
        return codigo;
    }

    private async Task<Orden> Buscar(int id) =>
        await _repo.ObtenerAsync(id) ?? throw new NoEncontradoException("La orden no existe.");

    private async Task<Orden> BuscarPropia(int id, UsuarioActual usuario)
    {
        var orden = await Buscar(id);
        if (!usuario.EsPersonal && orden.UsuarioId != usuario.Id)
            throw new AccesoDenegadoException("Esta orden pertenece a otra cuenta.");
        return orden;
    }
}
