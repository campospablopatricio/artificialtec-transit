# Artificialtec Transit

Aplicación de seguimiento y planificación de transporte público urbano para San Miguel de Tucumán.

**Estado:** MVP 0.1 — prototipo con posiciones GPS simuladas.

## Objetivos del MVP

- Mostrar unidades de distintas líneas en un mapa.
- Filtrar unidades por línea.
- Actualizar posiciones periódicamente.
- Consultar la última actualización y el origen de los datos.
- Permitir seleccionar un destino haciendo clic en el mapa (prototipo visual).

> Los vehículos y recorridos de esta versión son ficticios y sirven exclusivamente para probar la interfaz. No representan servicios, frecuencias ni ubicaciones reales.

## Arquitectura inicial

- Backend: Python 3.11+ y FastAPI.
- Frontend: HTML, CSS y JavaScript.
- Mapa: Leaflet y OpenStreetMap.
- API: REST.
- Próxima evolución: PostgreSQL/PostGIS y cliente Flutter para Android.

## Requisitos

- Python 3.11 o superior.
- Navegador moderno.
- Conexión a Internet para cargar los mapas de OpenStreetMap y Leaflet desde CDN.

## Ejecutar en Windows

Abrir PowerShell en la carpeta del proyecto:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

Abrir:

- Aplicación: http://127.0.0.1:8000
- Documentación de API: http://127.0.0.1:8000/docs
- Estado: http://127.0.0.1:8000/api/health

Si PowerShell bloquea la activación del entorno, ejecutar:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio |
| GET | `/api/lines` | Líneas disponibles en el simulador |
| GET | `/api/buses` | Posiciones simuladas |
| GET | `/api/buses?line=1` | Filtrar por línea |

## Estructura

```text
artificialtec-transit/
├── backend/
│   ├── __init__.py
│   ├── main.py
│   └── simulator.py
├── frontend/
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── docs/
│   ├── architecture.md
│   └── data-sources.md
├── tests/
│   └── test_api.py
├── .gitignore
├── requirements.txt
└── README.md
```

## Próximos hitos

1. Validar el mapa y la API con datos simulados.
2. Incorporar geometrías reales de recorridos y paradas.
3. Investigar y documentar una fuente autorizada de posiciones GPS.
4. Incorporar persistencia y recepción de posiciones reales.
5. Desarrollar el planificador de viajes.
6. Crear el cliente Android con Flutter.
