using System.Security.Cryptography;

namespace ViajaPe.Ventas.Negocio;

public static class Codigos
{
    private const string Caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    public static string Generar(string prefijo, int largo)
    {
        var letras = new char[largo];
        for (var i = 0; i < largo; i++)
            letras[i] = Caracteres[RandomNumberGenerator.GetInt32(Caracteres.Length)];
        return $"{prefijo}-{new string(letras)}";
    }
}
