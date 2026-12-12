from pathlib import Path
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.simulator import LINES, get_buses
from backend.providers.redbus import BRANCHES, get_line8_positions

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title="Artificialtec Transit API",
    description="API de transporte urbano. Línea 8 preparada para integrar GPS de Red Bus.",
    version="0.2.0",
)

app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/api/health", tags=["Sistema"])
def health():
    return {"status": "ok", "project": "Artificialtec Transit", "version": "0.2.0"}


@app.get("/api/lines", tags=["Transporte"])
def list_lines():
    return {
        "data": [{"id": line, "name": f"Línea {line}"} for line in LINES],
        "source": "mixed",
        "is_simulated": True,
        "gps_lines": ["8"],
    }


@app.get("/api/buses", tags=["Transporte"])
def list_buses(
    line: str | None = Query(default=None, description="Número de línea"),
    branch: str | None = Query(default=None, description="Ramal: el_bosque o san_cayetano"),
):
    if line is not None and line not in LINES:
        raise HTTPException(status_code=404, detail=f"Línea {line} no disponible")

    if branch is not None and branch not in BRANCHES:
        raise HTTPException(status_code=400, detail="Ramal inválido. Usá el_bosque o san_cayetano.")

    if line == "8":
        return get_line8_positions(branch)

    if line is None:
        demo = [bus for bus in get_buses() if bus["line"] != "8"]
    else:
        demo = get_buses(line)

    return {
        "data": demo,
        "count": len(demo),
        "source": "simulated",
        "status": "demo",
        "is_simulated": True,
        "message": "Estas posiciones son ficticias y no representan colectivos reales.",
    }
