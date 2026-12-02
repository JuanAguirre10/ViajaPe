using AutoMapper;
using ViajaPe.Catalogo.Datos.Repositorios;
using ViajaPe.Catalogo.Entidades;
using ViajaPe.Catalogo.Entidades.Dtos;

namespace ViajaPe.Catalogo.Negocio.Servicios;

public interface IBusServicio
{
    Task<List<BusDto>> ListarAsync(bool incluirInactivos);
    Task<BusDto> ObtenerAsync(int id);
    Task<BusDto> CrearAsync(BusGuardarDto dto);
    Task<BusDto> ActualizarAsync(int id, BusGuardarDto dto);
    Task DesactivarAsync(int id);
}

public class BusServicio : IBusServicio
{
    private readonly IBusRepositorio _repo;
    private readonly IMapper _mapper;

    public BusServicio(IBusRepositorio repo, IMapper mapper)
    {
        _repo = repo;
        _mapper = mapper;
    }

    public async Task<List<BusDto>> ListarAsync(bool incluirInactivos) =>
        _mapper.Map<List<BusDto>>(await _repo.ListarAsync(incluirInactivos));

    public async Task<BusDto> ObtenerAsync(int id) => _mapper.Map<BusDto>(await Buscar(id));

    public async Task<BusDto> CrearAsync(BusGuardarDto dto)
    {
        await Validar(dto, null);
        var bus = _mapper.Map<Bus>(dto);
        await _repo.AgregarAsync(bus);
        await _repo.GuardarAsync();
        return _mapper.Map<BusDto>(bus);
    }

    public async Task<BusDto> ActualizarAsync(int id, BusGuardarDto dto)
    {
        var bus = await Buscar(id);
        await Validar(dto, id);
        _mapper.Map(dto, bus);
        await _repo.GuardarAsync();
        return _mapper.Map<BusDto>(bus);
    }

    public async Task DesactivarAsync(int id)
    {
        var bus = await Buscar(id);
        if (await _repo.TieneViajesFuturosAsync(id))
            throw new ReglaNegocioException("El bus tiene viajes programados. Reasígnalos o cancélalos primero.");
        bus.Activo = false;
        await _repo.GuardarAsync();
    }

    private async Task Validar(BusGuardarDto dto, int? id)
    {
        if (dto.Pisos == 1 && dto.AsientosPiso2 > 0)
            throw new ReglaNegocioException("Un bus de un piso no puede tener asientos en el segundo piso.");
        if (dto.Pisos == 2 && (dto.AsientosPiso2 == 0 || string.IsNullOrWhiteSpace(dto.ServicioPiso2)))
            throw new ReglaNegocioException("Indica los asientos y el servicio del segundo piso.");
        if (await _repo.ExistePlacaAsync(dto.Placa.ToUpper(), id))
            throw new ReglaNegocioException("Ya existe un bus con esa placa.");
    }

    private async Task<Bus> Buscar(int id) =>
        await _repo.ObtenerAsync(id) ?? throw new NoEncontradoException("El bus no existe.");
}
