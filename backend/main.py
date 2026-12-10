from pathlib import Path
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.simulator import LINES, get_buses

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title="Artificialtec Transit API",
    description="API inicial para visualización de transporte urbano. MVP con GPS simulado.",
    version="0.1.0",
)

app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/api/health", tags=["Sistema"])
def health():
    return {"status": "ok", "project": "Artificialtec Transit", "version": "0.1.0"}


@app.get("/api/lines", tags=["Transporte"])
def list_lines():
    return {
        "data": [{"id": line, "name": f"Línea {line}"} for line in LINES],
        "source": "simulated",
        "is_simulated": True,
    }


@app.get("/api/buses", tags=["Transporte"])
def list_buses(line: str | None = Query(default=None, description="Número de línea")):
    if line is not None and line not in LINES:
        raise HTTPException(status_code=404, detail=f"Línea {line} no disponible en el simulador")
    buses = get_buses(line)
    return {
        "data": buses,
        "count": len(buses),
        "source": "simulated",
        "is_simulated": True,
    }
