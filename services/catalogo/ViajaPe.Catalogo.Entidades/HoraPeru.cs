namespace ViajaPe.Catalogo.Entidades;

public static class HoraPeru
{
    private static readonly TimeZoneInfo Zona =
        TimeZoneInfo.TryFindSystemTimeZoneById("America/Lima", out var iana) ? iana
        : TimeZoneInfo.TryFindSystemTimeZoneById("SA Pacific Standard Time", out var windows) ? windows
        : TimeZoneInfo.CreateCustomTimeZone("Peru", TimeSpan.FromHours(-5), "Peru", "Peru");

    public static DateTime Ahora => TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Zona);

    public static DateOnly Hoy => DateOnly.FromDateTime(Ahora);
}
