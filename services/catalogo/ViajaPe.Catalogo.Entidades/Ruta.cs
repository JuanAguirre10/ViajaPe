using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Catalogo.Entidades;

[Table("Rutas", Schema = "catalogo")]
public class Ruta
{
    public int Id { get; set; }

    public int OrigenId { get; set; }
    public Terminal Origen { get; set; } = null!;

    public int DestinoId { get; set; }
    public Terminal Destino { get; set; } = null!;

    public int DistanciaKm { get; set; }

    public int DuracionMinutos { get; set; }

    public string? Geometria { get; set; }

    public bool Activo { get; set; } = true;

    public ICollection<Viaje> Viajes { get; set; } = new List<Viaje>();
}
