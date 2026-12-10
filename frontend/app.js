const map = L.map("map", { zoomControl: true }).setView([-26.8241, -65.2226], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

const markers = new Map();
const selectedLines = new Set();
let allLines = [];
let destinationMarker = null;
let refreshTimer = null;

const lineFilters = document.getElementById("lineFilters");
const busCount = document.getElementById("busCount");
const lastUpdate = document.getElementById("lastUpdate");
const destinationInfo = document.getElementById("destinationInfo");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.style.display = "block";
  window.setTimeout(() => { toast.style.display = "none"; }, 2600);
}

function busIcon(line) {
  return L.divIcon({
    className: "",
    html: `<div class="bus-marker"><span>${line}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 30],
    popupAnchor: [0, -28]
  });
}

async function loadLines() {
  const response = await fetch("/api/lines");
  if (!response.ok) throw new Error("No se pudieron cargar las líneas");
  const payload = await response.json();
  allLines = payload.data.map(item => item.id);
  allLines.forEach(line => selectedLines.add(line));
  renderLineFilters();
}

function renderLineFilters() {
  lineFilters.innerHTML = "";
  allLines.forEach(line => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `line-chip ${selectedLines.has(line) ? "active" : ""}`;
    button.textContent = line;
    button.setAttribute("aria-pressed", String(selectedLines.has(line)));
    button.addEventListener("click", () => {
      selectedLines.has(line) ? selectedLines.delete(line) : selectedLines.add(line);
      renderLineFilters();
      refreshBuses();
    });
    lineFilters.appendChild(button);
  });
}

async function refreshBuses() {
  try {
    const response = await fetch("/api/buses", { cache: "no-store" });
    if (!response.ok) throw new Error("Error consultando posiciones");
    const payload = await response.json();
    const visible = payload.data.filter(bus => selectedLines.has(bus.line));
    const currentIds = new Set();

    visible.forEach(bus => {
      currentIds.add(bus.id);
      const position = [bus.latitude, bus.longitude];
      const popup = `<strong>Línea ${bus.line}</strong><br>Unidad demo: ${bus.id}<br><small>Dato simulado · No es GPS real</small>`;
      if (markers.has(bus.id)) {
        markers.get(bus.id).setLatLng(position).setPopupContent(popup);
      } else {
        const marker = L.marker(position, { icon: busIcon(bus.line) }).bindPopup(popup).addTo(map);
        markers.set(bus.id, marker);
      }
    });

    for (const [id, marker] of markers.entries()) {
      if (!currentIds.has(id)) {
        map.removeLayer(marker);
        markers.delete(id);
      }
    }

    busCount.textContent = visible.length;
    lastUpdate.textContent = new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch (error) {
    showToast("No se pudo actualizar el mapa. Revisá la conexión con el servidor.");
    console.error(error);
  }
}

map.on("click", event => {
  const { lat, lng } = event.latlng;
  if (destinationMarker) map.removeLayer(destinationMarker);
  destinationMarker = L.marker([lat, lng]).addTo(map)
    .bindPopup("Destino seleccionado<br><small>Ubicación de demostración</small>").openPopup();
  destinationInfo.textContent = `Destino seleccionado: ${lat.toFixed(5)}, ${lng.toFixed(5)}. El cálculo de recorridos se incorporará en una próxima etapa.`;
  showToast("Destino marcado en el mapa");
});

document.getElementById("clearDestination").addEventListener("click", () => {
  if (destinationMarker) map.removeLayer(destinationMarker);
  destinationMarker = null;
  destinationInfo.textContent = "Todavía no seleccionaste un destino.";
});

document.getElementById("toggleAll").addEventListener("click", () => {
  if (selectedLines.size === allLines.length) selectedLines.clear();
  else allLines.forEach(line => selectedLines.add(line));
  renderLineFilters();
  refreshBuses();
});

async function start() {
  try {
    await loadLines();
    await refreshBuses();
    refreshTimer = window.setInterval(refreshBuses, 5000);
  } catch (error) {
    console.error(error);
    showToast("No se pudo iniciar Artificialtec Transit.");
  }
}

window.addEventListener("beforeunload", () => {
  if (refreshTimer) window.clearInterval(refreshTimer);
});

start();
