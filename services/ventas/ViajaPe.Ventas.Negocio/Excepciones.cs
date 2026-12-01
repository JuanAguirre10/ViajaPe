namespace ViajaPe.Ventas.Negocio;

public class ReglaNegocioException : Exception
{
    public ReglaNegocioException(string mensaje) : base(mensaje) { }
}

public class NoEncontradoException : Exception
{
    public NoEncontradoException(string mensaje) : base(mensaje) { }
}

public class AccesoDenegadoException : Exception
{
    public AccesoDenegadoException(string mensaje) : base(mensaje) { }
}

public class ServicioNoDisponibleException : Exception
{
    public ServicioNoDisponibleException(string mensaje) : base(mensaje) { }
}
