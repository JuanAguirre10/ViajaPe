using Microsoft.EntityFrameworkCore;
using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public class TerminalRepositorio : ITerminalRepositorio
{
    private readonly CatalogoContext _context;

    public TerminalRepositorio(CatalogoContext context) => _context = context;

    public Task<List<Terminal>> ListarAsync(bool incluirInactivos) =>
        _context.Terminales.AsNoTracking()
            .Where(t => incluirInactivos || t.Activo)
            .OrderBy(t => t.Ciudad).ThenBy(t => t.Nombre)
            .ToListAsync();

    public Task<Terminal?> ObtenerAsync(int id) => _context.Terminales.FirstOrDefaultAsync(t => t.Id == id);

    public Task<bool> TieneRutasActivasAsync(int id) =>
        _context.Rutas.AnyAsync(r => r.Activo && (r.OrigenId == id || r.DestinoId == id));

    public async Task AgregarAsync(Terminal terminal) => await _context.Terminales.AddAsync(terminal);

    public Task GuardarAsync() => _context.SaveChangesAsync();
}
