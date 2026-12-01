using Microsoft.EntityFrameworkCore;
using ViajaPe.Auth.Entidades;

namespace ViajaPe.Auth.Datos.Repositorios;

public class UsuarioRepositorio : IUsuarioRepositorio
{
    private readonly AuthContext _context;

    public UsuarioRepositorio(AuthContext context) => _context = context;

    public async Task<List<Usuario>> ListarAsync(string? rol, string? buscar)
    {
        var consulta = _context.Usuarios.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(rol))
            consulta = consulta.Where(u => u.Rol == rol);

        if (!string.IsNullOrWhiteSpace(buscar))
            consulta = consulta.Where(u => u.Nombres.Contains(buscar) || u.Apellidos.Contains(buscar)
                || u.Correo.Contains(buscar) || u.Dni.Contains(buscar));

        return await consulta.OrderBy(u => u.Rol).ThenBy(u => u.Apellidos).ToListAsync();
    }

    public Task<Usuario?> ObtenerAsync(int id) => _context.Usuarios.FirstOrDefaultAsync(u => u.Id == id);

    public Task<Usuario?> ObtenerPorCorreoAsync(string correo) =>
        _context.Usuarios.FirstOrDefaultAsync(u => u.Correo == correo);

    public Task<bool> ExisteDniAsync(string dni) => _context.Usuarios.AnyAsync(u => u.Dni == dni);

    public Task<Dictionary<string, int>> ContarPorRolAsync() =>
        _context.Usuarios.Where(u => u.Activo).GroupBy(u => u.Rol)
            .ToDictionaryAsync(g => g.Key, g => g.Count());

    public async Task AgregarAsync(Usuario usuario) => await _context.Usuarios.AddAsync(usuario);

    public Task GuardarAsync() => _context.SaveChangesAsync();
}
