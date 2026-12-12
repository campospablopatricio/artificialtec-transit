# Artificialtec Transit

Seguimiento y planificación de transporte público urbano para San Miguel de Tucumán.

**Estado:** MVP 0.2 — prueba de integración para línea 8. La conexión real con Red Bus requiere una URL de servicio autorizada y su formato de respuesta documentado.

## Prueba de línea 8

La interfaz permite seleccionar los ramales El Bosque y San Cayetano (Sáenz Peña). La línea 8 no utiliza posiciones simuladas: si la fuente no está configurada, muestra el estado pendiente y no dibuja colectivos ficticios.

### Configuración del proveedor

Variables de entorno del backend:

- `REDBUS_LINE8_URL`: URL autorizada del servicio de posiciones.
- `REDBUS_API_TOKEN`: opcional, si el proveedor entrega credenciales de integración.

El adaptador espera una respuesta JSON con una lista `data` (o una lista raíz). Cada posición debe incluir `latitude` y `longitude`; se recomienda `id`, `branch`, `heading` y `updated_at`. Este contrato es interno de Artificialtec Transit, no una afirmación sobre el formato real de Red Bus.

No se incluye ningún endpoint inferido de Colectucus ni se automatiza su sitio.

## Ejecutar localmente

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

Abrir http://127.0.0.1:8000 y http://127.0.0.1:8000/docs.

## API

- `GET /api/health`
- `GET /api/lines`
- `GET /api/buses?line=8&branch=el_bosque`
- `GET /api/buses?line=8&branch=san_cayetano`

Otras líneas siguen disponibles en modo demostración y están marcadas explícitamente como simuladas.

## Stack

Python/FastAPI, HTML/CSS/JavaScript, Leaflet y OpenStreetMap. PostgreSQL/PostGIS queda para la siguiente etapa cuando incorporemos recorridos y paradas verificadas.
