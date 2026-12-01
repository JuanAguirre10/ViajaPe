namespace ViajaPe.Ventas.Negocio;

public record UsuarioActual(int Id, string Nombre, string Correo, string Rol)
{
    public bool EsPersonal => Rol is "Admin" or "Vendedor";
}
