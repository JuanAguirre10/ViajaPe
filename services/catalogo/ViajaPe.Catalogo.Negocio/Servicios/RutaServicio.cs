using System.Text.Json;
using AutoMapper;
using ViajaPe.Catalogo.Datos.Repositorios;
using ViajaPe.Catalogo.Entidades;
using ViajaPe.Catalogo.Entidades.Dtos;

namespace ViajaPe.Catalogo.Negocio.Servicios;

public interface IRutaServicio
{
    Task<List<RutaDto>> ListarAsync(bool incluirInactivos);
    Task<RutaDto> ObtenerAsync(int id);
    Task<RutaMapaDto> MapaAsync(int id);
    Task<RutaDto> CrearAsync(RutaGuardarDto dto);
    Task<RutaDto> ActualizarAsync(int id, RutaGuardarDto dto);
    Task DesactivarAsync(int id);
}

public class RutaServicio : IRutaServicio
{
    private readonly IRutaRepositorio _repo;
    private readonly ITerminalRepositorio _terminales;
    private readonly IMapper _mapper;

    public RutaServicio(IRutaRepositorio repo, ITerminalRepositorio terminales, IMapper mapper)
    {
        _repo = repo;
        _terminales = terminales;
        _mapper = mapper;
    }

    public async Task<List<RutaDto>> ListarAsync(bool incluirInactivos)
    {
        var rutas = _mapper.Map<List<RutaDto>>(await _repo.ListarAsync(incluirInactivos));
        var precios = await _repo.PreciosDesdeAsync();
        foreach (var ruta in rutas)
            ruta.PrecioDesde = precios.TryGetValue(ruta.Id, out var precio) ? precio : null;
        return rutas;
    }

    public async Task<RutaDto> ObtenerAsync(int id) => _mapper.Map<RutaDto>(await Buscar(id));

    public async Task<RutaMapaDto> MapaAsync(int id)
    {
        var ruta = await Buscar(id);
        var coordenadas = string.IsNullOrEmpty(ruta.Geometria)
            ? new List<decimal[]> { new[] { ruta.Origen.Longitud, ruta.Origen.Latitud }, new[] { ruta.Destino.Longitud, ruta.Destino.Latitud } }
            : JsonSerializer.Deserialize<List<decimal[]>>(ruta.Geometria)!;

        return new RutaMapaDto
        {
            Id = ruta.Id,
            Origen = _mapper.Map<TerminalDto>(ruta.Origen),
            Destino = _mapper.Map<TerminalDto>(ruta.Destino),
            DistanciaKm = ruta.DistanciaKm,
            DuracionTexto = Formato.Duracion(ruta.DuracionMinutos),
            Coordenadas = coordenadas
        };
    }

    public async Task<RutaDto> CrearAsync(RutaGuardarDto dto)
    {
        await Validar(dto, null);
        var ruta = _mapper.Map<Ruta>(dto);
        await _repo.AgregarAsync(ruta);
        await _repo.GuardarAsync();
        return _mapper.Map<RutaDto>(await Buscar(ruta.Id));
    }

    public async Task<RutaDto> ActualizarAsync(int id, RutaGuardarDto dto)
    {
        var ruta = await Buscar(id);
        await Validar(dto, id);
        if (ruta.OrigenId != dto.OrigenId || ruta.DestinoId != dto.DestinoId)
            ruta.Geometria = null;
        _mapper.Map(dto, ruta);
        await _repo.GuardarAsync();
        return _mapper.Map<RutaDto>(await Buscar(id));
    }

    public async Task DesactivarAsync(int id)
    {
        var ruta = await Buscar(id);
        ruta.Activo = false;
        await _repo.GuardarAsync();
    }

    private async Task Validar(RutaGuardarDto dto, int? id)
    {
        if (dto.OrigenId == dto.DestinoId)
            throw new ReglaNegocioException("El origen y el destino deben ser distintos.");

        var origen = await _terminales.ObtenerAsync(dto.OrigenId);
        var destino = await _terminales.ObtenerAsync(dto.DestinoId);
        if (origen == null || !origen.Activo || destino == null || !destino.Activo)
            throw new ReglaNegocioException("El origen y el destino deben ser terminales activos.");
        if (origen.Ciudad == destino.Ciudad)
            throw new ReglaNegocioException("La ruta debe unir dos ciudades distintas.");
        if (await _repo.ExisteAsync(dto.OrigenId, dto.DestinoId, id))
            throw new ReglaNegocioException("Ya existe una ruta con ese origen y destino.");
    }

    private async Task<Ruta> Buscar(int id) =>
        await _repo.ObtenerAsync(id) ?? throw new NoEncontradoException("La ruta no existe.");
}
