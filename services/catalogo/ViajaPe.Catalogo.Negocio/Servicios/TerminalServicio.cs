using AutoMapper;
using ViajaPe.Catalogo.Datos.Repositorios;
using ViajaPe.Catalogo.Entidades;
using ViajaPe.Catalogo.Entidades.Dtos;

namespace ViajaPe.Catalogo.Negocio.Servicios;

public interface ITerminalServicio
{
    Task<List<TerminalDto>> ListarAsync(bool incluirInactivos);
    Task<List<CiudadDto>> CiudadesAsync();
    Task<TerminalDto> ObtenerAsync(int id);
    Task<TerminalDto> CrearAsync(TerminalGuardarDto dto);
    Task<TerminalDto> ActualizarAsync(int id, TerminalGuardarDto dto);
    Task DesactivarAsync(int id);
}

public class TerminalServicio : ITerminalServicio
{
    private readonly ITerminalRepositorio _repo;
    private readonly IMapper _mapper;

    public TerminalServicio(ITerminalRepositorio repo, IMapper mapper)
    {
        _repo = repo;
        _mapper = mapper;
    }

    public async Task<List<TerminalDto>> ListarAsync(bool incluirInactivos) =>
        _mapper.Map<List<TerminalDto>>(await _repo.ListarAsync(incluirInactivos));

    public async Task<List<CiudadDto>> CiudadesAsync() =>
        (await _repo.ListarAsync(false))
            .GroupBy(t => new { t.Ciudad, t.Departamento })
            .Select(g => new CiudadDto { Ciudad = g.Key.Ciudad, Departamento = g.Key.Departamento, Terminales = g.Count() })
            .OrderBy(c => c.Ciudad)
            .ToList();

    public async Task<TerminalDto> ObtenerAsync(int id) => _mapper.Map<TerminalDto>(await Buscar(id));

    public async Task<TerminalDto> CrearAsync(TerminalGuardarDto dto)
    {
        var terminal = _mapper.Map<Terminal>(dto);
        await _repo.AgregarAsync(terminal);
        await _repo.GuardarAsync();
        return _mapper.Map<TerminalDto>(terminal);
    }

    public async Task<TerminalDto> ActualizarAsync(int id, TerminalGuardarDto dto)
    {
        var terminal = await Buscar(id);
        _mapper.Map(dto, terminal);
        await _repo.GuardarAsync();
        return _mapper.Map<TerminalDto>(terminal);
    }

    public async Task DesactivarAsync(int id)
    {
        var terminal = await Buscar(id);
        if (await _repo.TieneRutasActivasAsync(id))
            throw new ReglaNegocioException("El terminal tiene rutas activas. Desactiva primero esas rutas.");
        terminal.Activo = false;
        await _repo.GuardarAsync();
    }

    private async Task<Terminal> Buscar(int id) =>
        await _repo.ObtenerAsync(id) ?? throw new NoEncontradoException("El terminal no existe.");
}
