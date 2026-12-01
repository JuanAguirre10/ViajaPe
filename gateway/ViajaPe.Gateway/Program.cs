using System.Diagnostics;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Ocelot.DependencyInjection;
using Ocelot.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Configuration
    .AddJsonFile("ocelot.json", optional: false, reloadOnChange: true)
    .AddJsonFile($"ocelot.{builder.Environment.EnvironmentName}.json", optional: true, reloadOnChange: true);

var jwt = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication()
    .AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options => options.TokenValidationParameters = new TokenValidationParameters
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

var origenes = (builder.Configuration["Cors:Origenes"] ?? "http://localhost:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(options => options.AddPolicy("Frontend", policy => policy
    .WithOrigins(origenes)
    .AllowAnyHeader()
    .AllowAnyMethod()));

builder.Services.AddHttpClient("estado", c => c.Timeout = TimeSpan.FromSeconds(5));
builder.Services.AddOcelot();

var app = builder.Build();

app.UseCors("Frontend");

app.Use(async (context, next) =>
{
    if (context.Request.Path == "/" || context.Request.Path == "/estado")
    {
        var http = context.RequestServices.GetRequiredService<IHttpClientFactory>().CreateClient("estado");
        var servicios = app.Configuration.GetSection("Servicios").GetChildren();

        var resultados = await Task.WhenAll(servicios.Select(async s =>
        {
            var reloj = Stopwatch.StartNew();
            try
            {
                var respuesta = await http.GetAsync($"{s.Value!.TrimEnd('/')}/openapi/v1.json");
                return new { servicio = s.Key, activo = respuesta.IsSuccessStatusCode, milisegundos = reloj.ElapsedMilliseconds };
            }
            catch
            {
                return new { servicio = s.Key, activo = false, milisegundos = reloj.ElapsedMilliseconds };
            }
        }));

        await context.Response.WriteAsJsonAsync(new { gateway = "ViajaPe", hora = DateTime.UtcNow, servicios = resultados });
        return;
    }
    await next();
});

await app.UseOcelot();

app.Run();
