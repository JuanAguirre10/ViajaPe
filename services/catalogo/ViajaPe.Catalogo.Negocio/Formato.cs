namespace ViajaPe.Catalogo.Negocio;

public static class Formato
{
    public static string Duracion(int minutos)
    {
        var horas = minutos / 60;
        var resto = minutos % 60;
        if (horas == 0) return $"{resto} min";
        return resto == 0 ? $"{horas} h" : $"{horas} h {resto} min";
    }
}
