using AutoMapper;
using ViajaPe.Auth.Datos.Repositorios;
using ViajaPe.Auth.Entidades;
using ViajaPe.Auth.Entidades.Dtos;

namespace ViajaPe.Auth.Negocio.Servicios;

public class UsuarioServicio : IUsuarioServicio
{
    private readonly IUsuarioRepositorio _repo;
    private readonly IMapper _mapper;

    public UsuarioServicio(IUsuarioRepositorio repo, IMapper mapper)
    {
        _repo = repo;
        _mapper = mapper;
    }

    public async Task<List<UsuarioDto>> ListarAsync(string? rol, string? buscar) =>
        _mapper.Map<List<UsuarioDto>>(await _repo.ListarAsync(rol, buscar));

    public async Task<UsuarioDto> ObtenerAsync(int id) =>
        _mapper.Map<UsuarioDto>(await Buscar(id));

    public async Task<UsuarioDto> CrearAsync(UsuarioCrearDto dto)
    {
        if (await _repo.ObtenerPorCorreoAsync(dto.Correo.Trim().ToLower()) != null)
            throw new ReglaNegocioException("Ya existe una cuenta con ese correo.");

        if (await _repo.ExisteDniAsync(dto.Dni))
            throw new ReglaNegocioException("Ya existe una cuenta con ese DNI.");

        var usuario = _mapper.Map<Usuario>(dto);
        usuario.ClaveHash = BCrypt.Net.BCrypt.HashPassword(dto.Clave);

        await _repo.AgregarAsync(usuario);
        await _repo.GuardarAsync();
        return _mapper.Map<UsuarioDto>(usuario);
    }

    public async Task<UsuarioDto> ActualizarAsync(int id, UsuarioActualizarDto dto)
    {
        var usuario = await Buscar(id);
        _mapper.Map(dto, usuario);
        await _repo.GuardarAsync();
        return _mapper.Map<UsuarioDto>(usuario);
    }

    public async Task DesactivarAsync(int id, int idActual)
    {
        if (id == idActual)
            throw new ReglaNegocioException("No puedes desactivar tu propia cuenta.");

        var usuario = await Buscar(id);
        usuario.Activo = false;
        await _repo.GuardarAsync();
    }

    public Task<Dictionary<string, int>> ResumenAsync() => _repo.ContarPorRolAsync();

    private async Task<Usuario> Buscar(int id) =>
        await _repo.ObtenerAsync(id) ?? throw new NoEncontradoException("El usuario no existe.");
}
