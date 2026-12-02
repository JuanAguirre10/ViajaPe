using AutoMapper;
using ViajaPe.Auth.Entidades;
using ViajaPe.Auth.Entidades.Dtos;

namespace ViajaPe.Auth.Negocio;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Usuario, UsuarioDto>()
            .ForMember(d => d.NombreCompleto, o => o.MapFrom(s => s.Nombres + " " + s.Apellidos));

        CreateMap<RegistroDto, Usuario>()
            .ForMember(d => d.ClaveHash, o => o.Ignore())
            .ForMember(d => d.Correo, o => o.MapFrom(s => s.Correo.Trim().ToLower()));

        CreateMap<UsuarioCrearDto, Usuario>()
            .IncludeBase<RegistroDto, Usuario>();

        CreateMap<UsuarioActualizarDto, Usuario>();
    }
}
