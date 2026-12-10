"""Generador determinista de posiciones ficticias para el MVP.

ATENCIÓN: estos datos NO representan colectivos reales ni recorridos oficiales.
Las coordenadas son puntos de demostración en el área de San Miguel de Tucumán.
"""
from datetime import datetime, timezone
import time

# Centro aproximado de San Miguel de Tucumán.
# Trazas esquemáticas inventadas para probar el movimiento de marcadores.
DEMO_PATHS = {
    "1": [(-26.8240, -65.2220), (-26.8170, -65.2180), (-26.8100, -65.2140), (-26.8030, -65.2100)],
    "3": [(-26.8350, -65.2300), (-26.8260, -65.2250), (-26.8170, -65.2200), (-26.8080, -65.2150)],
    "4": [(-26.8000, -65.2350), (-26.8080, -65.2280), (-26.8160, -65.2210), (-26.8240, -65.2140)],
    "5": [(-26.7900, -65.2200), (-26.8000, -65.2200), (-26.8100, -65.2200), (-26.8200, -65.2200)],
    "6": [(-26.8250, -65.2450), (-26.8210, -65.2350), (-26.8170, -65.2250), (-26.8130, -65.2150)],
    "7": [(-26.8050, -65.2450), (-26.8100, -65.2350), (-26.8150, -65.2250), (-26.8200, -65.2150)],
    "8": [(-26.8400, -65.2150), (-26.8300, -65.2150), (-26.8200, -65.2150), (-26.8100, -65.2150)],
    "9": [(-26.7950, -65.2300), (-26.8050, -65.2250), (-26.8150, -65.2200), (-26.8250, -65.2150)],
    "10": [(-26.8300, -65.2400), (-26.8250, -65.2300), (-26.8200, -65.2200), (-26.8150, -65.2100)],
    "11": [(-26.8000, -65.2050), (-26.8080, -65.2100), (-26.8160, -65.2150), (-26.8240, -65.2200)],
    "12": [(-26.8400, -65.2300), (-26.8320, -65.2250), (-26.8240, -65.2200), (-26.8160, -65.2150)],
    "17": [(-26.7900, -65.2100), (-26.8000, -65.2150), (-26.8100, -65.2200), (-26.8200, -65.2250)],
    "18": [(-26.8350, -65.2050), (-26.8280, -65.2100), (-26.8210, -65.2150), (-26.8140, -65.2200)],
    "19": [(-26.8050, -65.2050), (-26.8120, -65.2120), (-26.8190, -65.2190), (-26.8260, -65.2260)],
}
LINES = sorted(DEMO_PATHS, key=lambda x: int(x))


def _interpolate(path, progress):
    """Interpola entre puntos de una polilínea esquemática."""
    segment_count = len(path) - 1
    position = progress * segment_count
    index = min(int(position), segment_count - 1)
    fraction = position - index
    a, b = path[index], path[index + 1]
    return (
        a[0] + (b[0] - a[0]) * fraction,
        a[1] + (b[1] - a[1]) * fraction,
    )


def get_buses(line: str | None = None):
    """Devuelve dos vehículos simulados por línea."""
    now = time.time()
    results = []
    for line_id, path in DEMO_PATHS.items():
        if line and line_id != line:
            continue
        for vehicle_index in range(2):
            # Ciclo de movimiento de demostración, independiente por unidad.
            cycle_seconds = 240
            phase = ((now / cycle_seconds) + vehicle_index * 0.47 + int(line_id) * 0.037) % 1
            # La segunda unidad recorre la traza en sentido inverso para probar ambos rumbos.
            directed_phase = phase if vehicle_index == 0 else (1 - phase) % 1
            lat, lon = _interpolate(path, directed_phase)
            next_phase = (directed_phase + (0.002 if vehicle_index == 0 else -0.002)) % 1
            next_lat, next_lon = _interpolate(path, next_phase)
            # Rumbo geográfico en grados: 0=norte, 90=este.
            lat1, lat2 = __import__("math").radians(lat), __import__("math").radians(next_lat)
            dlon = __import__("math").radians(next_lon - lon)
            y = __import__("math").sin(dlon) * __import__("math").cos(lat2)
            x = (__import__("math").cos(lat1) * __import__("math").sin(lat2)
                 - __import__("math").sin(lat1) * __import__("math").cos(lat2) * __import__("math").cos(dlon))
            heading = ( __import__("math").degrees(__import__("math").atan2(y, x)) + 360) % 360
            # Pequeño desplazamiento perpendicular visual para separar unidades.
            offset = (vehicle_index - 0.5) * 0.00045
            lat += offset
            results.append({
                "id": f"SIM-{line_id}-{vehicle_index + 1}",
                "line": line_id,
                "branch": "Demo",
                "latitude": round(lat, 6),
                "longitude": round(lon, 6),
                "heading": round(heading, 1),
                "updated_at": datetime.now(timezone.utc).isoformat(),
                "source": "simulated",
                "is_simulated": True,
            })
    return results
