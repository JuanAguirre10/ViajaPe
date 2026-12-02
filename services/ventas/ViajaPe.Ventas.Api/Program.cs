using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using ViajaPe.Ventas.Api;
using ViajaPe.Ventas.Datos;
using ViajaPe.Ventas.Datos.Repositorios;
using ViajaPe.Ventas.Negocio;
using ViajaPe.Ventas.Negocio.Servicios;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ManejadorErrores>();
builder.Services.AddOpenApi(options =>
    options.AddDocumentTransformer((document, context, ct) =>
    {
        document.Info.Title = "ViajaPe Ventas";
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
        {
            ["Bearer"] = new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT" }
        };
        document.Security = [new OpenApiSecurityRequirement { [new OpenApiSecuritySchemeReference("Bearer", document)] = [] }];
        return Task.CompletedTask;
    }));

builder.Services.AddDbContext<VentasContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("ViajaPe"),
        sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "ventas")));

builder.Services.AddScoped<IOrdenRepositorio, OrdenRepositorio>();
builder.Services.AddScoped<IBoletoRepositorio, BoletoRepositorio>();
builder.Services.AddScoped<IOrdenServicio, OrdenServicio>();
builder.Services.AddScoped<IBoletoServicio, BoletoServicio>();
builder.Services.AddHttpClient<ICatalogoCliente, CatalogoCliente>(c =>
{
    c.BaseAddress = new Uri(builder.Configuration["Servicios:CatalogoUrl"]
        ?? throw new InvalidOperationException("Falta la URL del servicio de catálogo."));
    c.Timeout = TimeSpan.FromSeconds(15);
});
builder.Services.AddAutoMapper(cfg => cfg.AddProfile<MappingProfile>());

var jwt = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwt["Emisor"],
        ValidateAudience = true,
        ValidAudience = jwt["Audiencia"],
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Clave"]
            ?? throw new InvalidOperationException("Falta la clave Jwt.")))
    });
builder.Services.AddAuthorization();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<VentasContext>();
    await db.Database.MigrateAsync();
}

app.UseExceptionHandler();
app.MapOpenApi();
app.UseSwaggerUI(options => options.SwaggerEndpoint("/openapi/v1.json", "ViajaPe Ventas"));

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
