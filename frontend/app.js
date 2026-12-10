const map = L.map("map", { zoomControl: true }).setView([-26.8241, -65.2226], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

const markers = new Map();
const previousPositions = new Map();
const selectedLines = new Set();
let allLines = [];
let originMarker = null;
let destinationMarker = null;
let accuracyCircle = null;
let locationWatchId = null;
let currentOrigin = null;
let currentDestination = null;
let selectionMode = "destination";
let refreshTimer = null;

const lineFilters = document.getElementById("lineFilters");
const busCount = document.getElementById("busCount");
const lastUpdate = document.getElementById("lastUpdate");
const originInfo = document.getElementById("originInfo");
const destinationInfo = document.getElementById("destinationInfo");
const locationStatus = document.getElementById("locationStatus");
const selectionHint = document.getElementById("selectionHint");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.style.display = "block";
  window.setTimeout(() => { toast.style.display = "none"; }, 3000);
}

function busIcon(line, heading = 0) {
  return L.divIcon({
    className: "",
    html: `<div class="bus-marker" style="--heading:${heading}deg" title="Línea ${line}">
      <span class="bus-front"></span><span class="bus-number">${line}</span>
    </div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -18]
  });
}

function bearingBetween(a, b) {
  const toRad = value => value * Math.PI / 180;
  const toDeg = value => value * 180 / Math.PI;
  const lat1 = toRad(a[0]), lat2 = toRad(b[0]);
  const dLon = toRad(b[1] - a[1]);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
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
      const previous = previousPositions.get(bus.id);
      const heading = Number.isFinite(bus.heading)
        ? bus.heading
        : (previous ? bearingBetween(previous, position) : 0);
      const popup = `<strong>Línea ${bus.line}</strong><br>Unidad: ${bus.id}<br><small>${bus.is_simulated ? "Posición simulada · No es GPS real" : "Posición GPS · Fuente: " + bus.source}</small>`;
      if (markers.has(bus.id)) {
        markers.get(bus.id).setLatLng(position).setIcon(busIcon(bus.line, heading)).setPopupContent(popup);
      } else {
        const marker = L.marker(position, { icon: busIcon(bus.line, heading) }).bindPopup(popup).addTo(map);
        markers.set(bus.id, marker);
      }
      previousPositions.set(bus.id, position);
    });

    for (const [id, marker] of markers.entries()) {
      if (!currentIds.has(id)) {
        map.removeLayer(marker);
        markers.delete(id);
        previousPositions.delete(id);
      }
    }

    busCount.textContent = visible.length;
    lastUpdate.textContent = new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch (error) {
    showToast("No se pudo actualizar el mapa. Revisá la conexión con el servidor.");
    console.error(error);
  }
}

function setSelectionMode(mode) {
  selectionMode = mode;
  document.getElementById("chooseOrigin").classList.toggle("selected", mode === "origin");
  document.getElementById("chooseDestination").classList.toggle("selected", mode === "destination");
  selectionHint.textContent = mode === "origin"
    ? "Tocá el mapa para marcar el origen."
    : "Tocá el mapa para marcar el destino.";
}

function setOrigin(lat, lng, label = "Origen manual") {
  currentOrigin = [lat, lng];
  if (originMarker) map.removeLayer(originMarker);
  originMarker = L.circleMarker(currentOrigin, {
    radius: 9, color: "#fff", weight: 3, fillColor: "#2878e8", fillOpacity: 1
  }).addTo(map).bindPopup(label);
  originInfo.textContent = `Origen: ${lat.toFixed(5)}, ${lng.toFixed(5)} (${label}).`;
}

function setDestination(lat, lng) {
  currentDestination = [lat, lng];
  if (destinationMarker) map.removeLayer(destinationMarker);
  destinationMarker = L.marker(currentDestination, {
    icon: L.divIcon({
      className: "destination-pin",
      html: '<div class="destination-pin-core">◆</div>',
      iconSize: [30, 36], iconAnchor: [15, 30]
    })
  }).addTo(map).bindPopup("Destino seleccionado").openPopup();
  destinationInfo.textContent = `Destino: ${lat.toFixed(5)}, ${lng.toFixed(5)}.`;
}

map.on("click", event => {
  const { lat, lng } = event.latlng;
  if (selectionMode === "origin") setOrigin(lat, lng);
  else setDestination(lat, lng);
  showToast(selectionMode === "origin" ? "Origen marcado" : "Destino marcado");
});

document.getElementById("chooseOrigin").addEventListener("click", () => setSelectionMode("origin"));
document.getElementById("chooseDestination").addEventListener("click", () => setSelectionMode("destination"));

document.getElementById("useMyLocation").addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    locationStatus.textContent = "Este navegador no permite acceder al GPS.";
    return;
  }
  if (locationWatchId !== null) navigator.geolocation.clearWatch(locationWatchId);
  locationStatus.textContent = "Solicitando permiso de ubicación…";
  locationWatchId = navigator.geolocation.watchPosition(position => {
    const { latitude, longitude, accuracy } = position.coords;
    setOrigin(latitude, longitude, "Mi ubicación GPS");
    if (accuracyCircle) map.removeLayer(accuracyCircle);
    accuracyCircle = L.circle([latitude, longitude], {
      radius: accuracy, color: "#2878e8", weight: 1, fillColor: "#2878e8", fillOpacity: 0.10
    }).addTo(map);
    locationStatus.textContent = `GPS activo · precisión aproximada ${Math.round(accuracy)} m.`;
    map.setView([latitude, longitude], Math.max(map.getZoom(), 15));
  }, error => {
    const messages = {
      1: "Permiso de ubicación denegado. Habilitalo en los permisos del navegador.",
      2: "No se pudo determinar tu ubicación. Revisá el GPS del dispositivo.",
      3: "Se agotó el tiempo para obtener la ubicación. Intentá nuevamente."
    };
    locationStatus.textContent = messages[error.code] || "No se pudo acceder a la ubicación.";
  }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
});

document.getElementById("clearTrip").addEventListener("click", () => {
  if (originMarker) map.removeLayer(originMarker);
  if (destinationMarker) map.removeLayer(destinationMarker);
  if (accuracyCircle) map.removeLayer(accuracyCircle);
  originMarker = destinationMarker = accuracyCircle = null;
  currentOrigin = currentDestination = null;
  originInfo.textContent = "Origen: sin definir.";
  destinationInfo.textContent = "Destino: sin definir.";
  locationStatus.textContent = "Tu ubicación solo se utiliza si otorgás permiso desde el navegador.";
  if (locationWatchId !== null) {
    navigator.geolocation.clearWatch(locationWatchId);
    locationWatchId = null;
  }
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
  if (locationWatchId !== null) navigator.geolocation.clearWatch(locationWatchId);
});

start();
