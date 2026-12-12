"""Adaptador configurable para posiciones GPS de Red Bus, línea 8.

No contiene endpoints inventados. Solo consulta cuando REDBUS_LINE8_URL está
configurada con una URL y un formato de respuesta autorizados/documentados.
Contrato esperado: {"data": [{"id", "latitude", "longitude", "heading",
"updated_at", "branch"}]}.
"""
import os
from datetime import datetime, timezone
from typing import Any

import httpx

BRANCHES = {
    "el_bosque": "El Bosque",
    "san_cayetano": "San Cayetano (Sáenz Peña)",
}


def get_line8_positions(branch: str | None = None) -> dict[str, Any]:
    url = os.getenv("REDBUS_LINE8_URL", "").strip()
    if not url:
        return {
            "data": [],
            "count": 0,
            "source": "red_bus",
            "status": "not_configured",
            "message": "Falta configurar la URL autorizada del servicio GPS de Red Bus.",
            "is_simulated": False,
        }

    headers = {"Accept": "application/json"}
    token = os.getenv("REDBUS_API_TOKEN", "").strip()
    if token:
        headers["Authorization"] = f"Bearer {token}"

    try:
        response = httpx.get(
            url,
            params={"line": "8", **({"branch": branch} if branch else {})},
            headers=headers,
            timeout=8.0,
        )
        response.raise_for_status()
        payload = response.json()
    except (httpx.HTTPError, ValueError) as exc:
        return {
            "data": [],
            "count": 0,
            "source": "red_bus",
            "status": "source_error",
            "message": f"No se pudo consultar el servicio GPS: {type(exc).__name__}.",
            "is_simulated": False,
        }

    raw_items = payload.get("data", []) if isinstance(payload, dict) else payload
    if not isinstance(raw_items, list):
        return {
            "data": [], "count": 0, "source": "red_bus",
            "status": "invalid_response",
            "message": "La respuesta no contiene una lista de posiciones en 'data'.",
            "is_simulated": False,
        }

    positions = []
    for item in raw_items:
        if not isinstance(item, dict):
            continue
        item_branch = str(item.get("branch", "")).strip().lower().replace(" ", "_")
        if branch and item_branch and item_branch != branch:
            continue
        try:
            lat = float(item["latitude"])
            lon = float(item["longitude"])
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                continue
            heading = item.get("heading")
            heading = float(heading) % 360 if heading is not None else None
            positions.append({
                "id": str(item.get("id") or f"redbus-8-{len(positions)+1}"),
                "line": "8",
                "branch": item.get("branch") or branch or "sin_identificar",
                "latitude": lat,
                "longitude": lon,
                "heading": heading,
                "updated_at": item.get("updated_at") or datetime.now(timezone.utc).isoformat(),
                "source": "red_bus",
                "is_simulated": False,
            })
        except (KeyError, TypeError, ValueError):
            continue

    return {
        "data": positions,
        "count": len(positions),
        "source": "red_bus",
        "status": "connected" if positions else "no_positions",
        "message": None if positions else "El servicio respondió, pero no devolvió posiciones válidas para este ramal.",
        "is_simulated": False,
    }
