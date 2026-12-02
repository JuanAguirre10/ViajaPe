using AutoMapper;
using ViajaPe.Catalogo.Datos.Repositorios;
using ViajaPe.Catalogo.Entidades;
using ViajaPe.Catalogo.Entidades.Dtos;

namespace ViajaPe.Catalogo.Negocio.Servicios;

public interface IViajeServicio
{
    Task<List<ViajeDto>> ListarAsync(DateOnly? desde, DateOnly? hasta, int? rutaId);
    Task<List<ViajeDto>> BuscarAsync(BusquedaDto dto);
    Task<List<FechaPrecioDto>> CalendarioAsync(BusquedaDto dto);
    Task<ViajeDto> ObtenerAsync(int id);
    Task<ViajeDto> CrearAsync(ViajeGuardarDto dto);
    Task<ViajeDto> ActualizarAsync(int id, ViajeGuardarDto dto);
    Task CancelarAsync(int id);
}

public class ViajeServicio : IViajeServicio
{
    private readonly IViajeRepositorio _repo;
    private readonly IRutaRepositorio _rutas;
    private readonly IBusRepositorio _buses;
    private readonly IMapper _mapper;

    public ViajeServicio(IViajeRepositorio repo, IRutaRepositorio rutas, IBusRepositorio buses, IMapper mapper)
    {
        _repo = repo;
        _rutas = rutas;
        _buses = buses;
        _mapper = mapper;
    }

    public async Task<List<ViajeDto>> ListarAsync(DateOnly? desde, DateOnly? hasta, int? rutaId) =>
        _mapper.Map<List<ViajeDto>>(await _repo.ListarAsync(desde, hasta, rutaId));

    public async Task<List<ViajeDto>> BuscarAsync(BusquedaDto dto)
    {
        if (dto.Fecha < HoraPeru.Hoy)
            throw new ReglaNegocioException("La fecha de viaje no puede ser anterior a hoy.");
        return _mapper.Map<List<ViajeDto>>(await _repo.BuscarAsync(dto.Origen, dto.Destino, dto.Fecha));
    }

    public async Task<List<FechaPrecioDto>> CalendarioAsync(BusquedaDto dto)
    {
        var desde = dto.Fecha.AddDays(-3) < HoraPeru.Hoy ? HoraPeru.Hoy : dto.Fecha.AddDays(-3);
        var hasta = desde.AddDays(6);
        var salidas = await _repo.SalidasEntreAsync(dto.Origen, dto.Destino, desde, hasta);

        var dias = new List<FechaPrecioDto>();
        for (var dia = desde; dia <= hasta; dia = dia.AddDays(1))
        {
            var delDia = salidas.Where(v => DateOnly.FromDateTime(v.FechaSalida) == dia).ToList();
            dias.Add(new FechaPrecioDto
            {
                Fecha = dia,
                Salidas = delDia.Count,
                PrecioDesde = delDia.Count == 0 ? null : delDia.Min(v => v.PrecioPiso2 > 0 && v.PrecioPiso2 < v.PrecioPiso1 ? v.PrecioPiso2 : v.PrecioPiso1)
            });
        }
        return dias;
    }

    public async Task<ViajeDto> ObtenerAsync(int id) => _mapper.Map<ViajeDto>(await Buscar(id));

    public async Task<ViajeDto> CrearAsync(ViajeGuardarDto dto)
    {
        var viaje = _mapper.Map<Viaje>(dto);
        await Preparar(viaje, null);
        await _repo.AgregarAsync(viaje);
        await _repo.GuardarAsync();
        return _mapper.Map<ViajeDto>(await Buscar(viaje.Id));
    }

    public async Task<ViajeDto> ActualizarAsync(int id, ViajeGuardarDto dto)
    {
        var viaje = await Buscar(id);
        if (viaje.Estado == EstadosViaje.Cancelado)
            throw new ReglaNegocioException("No se puede modificar un viaje cancelado.");
        _mapper.Map(dto, viaje);
        await Preparar(viaje, id);
        await _repo.GuardarAsync();
        return _mapper.Map<ViajeDto>(await Buscar(id));
    }

    public async Task CancelarAsync(int id)
    {
        var viaje = await Buscar(id);
        if (viaje.FechaSalida <= HoraPeru.Ahora)
            throw new ReglaNegocioException("No se puede cancelar un viaje que ya salió.");
        viaje.Estado = EstadosViaje.Cancelado;
        await _repo.GuardarAsync();
    }

    private async Task Preparar(Viaje viaje, int? id)
    {
        if (viaje.FechaSalida <= HoraPeru.Ahora.AddHours(1))
            throw new ReglaNegocioException("La salida debe programarse con al menos una hora de anticipación.");

        var ruta = await _rutas.ObtenerAsync(viaje.RutaId);
        if (ruta == null || !ruta.Activo)
            throw new ReglaNegocioException("La ruta no existe o está inactiva.");

        var bus = await _buses.ObtenerAsync(viaje.BusId);
        if (bus == null || !bus.Activo)
            throw new ReglaNegocioException("El bus no existe o está inactivo.");

        if (bus.Pisos == 2 && viaje.PrecioPiso2 <= 0)
            throw new ReglaNegocioException("Indica el precio del segundo piso.");
        if (bus.Pisos == 1)
            viaje.PrecioPiso2 = 0;

        viaje.FechaLlegada = viaje.FechaSalida.AddMinutes(ruta.DuracionMinutos);

        if (await _repo.BusOcupadoAsync(viaje.BusId, viaje.FechaSalida, viaje.FechaLlegada, id))
            throw new ReglaNegocioException("El bus ya tiene un viaje asignado en ese horario.");
    }

    private async Task<Viaje> Buscar(int id) =>
        await _repo.ObtenerAsync(id) ?? throw new NoEncontradoException("El viaje no existe.");
}
