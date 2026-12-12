const map = L.map("map", { zoomControl: true }).setView([-26.8241, -65.2226], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

const markers = new Map();
let originMarker = null, destinationMarker = null, accuracyCircle = null;
let locationWatchId = null, currentOrigin = null, currentDestination = null;
let selectionMode = "destination", selectedBranch = "el_bosque", refreshTimer = null;
const busCount = document.getElementById("busCount");
const lastUpdate = document.getElementById("lastUpdate");
const providerMessage = document.getElementById("providerMessage");
const dataStatus = document.getElementById("dataStatus");
const locationStatus = document.getElementById("locationStatus");
const selectionHint = document.getElementById("selectionHint");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message; toast.style.display = "block";
  window.setTimeout(() => { toast.style.display = "none"; }, 3000);
}
function busIcon(heading = 0) {
  return L.divIcon({
    className: "",
    html: '<div class="bus-marker" style="--heading:' + heading + 'deg"><span class="bus-front"></span><span class="bus-number">8</span></div>',
    iconSize: [38, 38], iconAnchor: [19, 19], popupAnchor: [0, -18]
  });
}
function setStatus(status, message) {
  dataStatus.classList.toggle("offline", status !== "connected");
  dataStatus.innerHTML = '<span class="pulse"></span>' + message;
}
async function refreshBuses() {
  try {
    const response = await fetch('/api/buses?line=8&branch=' + encodeURIComponent(selectedBranch), {cache:'no-store'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const payload = await response.json();
    providerMessage.textContent = payload.message || (payload.count + ' unidades recibidas desde Red Bus.');
    if (payload.status === 'connected') setStatus('connected', 'GPS REAL · LÍNEA 8');
    else if (payload.status === 'not_configured') setStatus('offline', 'GPS PENDIENTE DE CONEXIÓN');
    else setStatus('offline', 'FUENTE GPS SIN POSICIONES');
    const currentIds = new Set();
    (payload.data || []).forEach(bus => {
      currentIds.add(bus.id);
      const position = [bus.latitude, bus.longitude];
      const popup = '<strong>Línea 8</strong><br>Ramal: ' + bus.branch +
        '<br>Unidad: ' + bus.id + '<br><small>Fuente: Red Bus · ' + bus.updated_at + '</small>';
      if (markers.has(bus.id)) markers.get(bus.id).setLatLng(position).setIcon(busIcon(bus.heading || 0)).setPopupContent(popup);
      else markers.set(bus.id, L.marker(position, {icon:busIcon(bus.heading || 0)}).bindPopup(popup).addTo(map));
    });
    for (const [id, marker] of markers.entries()) {
      if (!currentIds.has(id)) { map.removeLayer(marker); markers.delete(id); }
    }
    busCount.textContent = payload.count || 0;
    lastUpdate.textContent = new Date().toLocaleTimeString('es-AR');
  } catch (error) {
    setStatus('offline', 'SIN CONEXIÓN CON EL BACKEND');
    providerMessage.textContent = 'No se pudo consultar el backend. ' + error.message;
    console.error(error);
  }
}
document.querySelectorAll('.branch-chip').forEach(button => {
  button.addEventListener('click', () => {
    selectedBranch = button.dataset.branch;
    document.querySelectorAll('.branch-chip').forEach(item => item.classList.toggle('active', item === button));
    markers.forEach(marker => map.removeLayer(marker)); markers.clear();
    refreshBuses();
  });
});
function setSelectionMode(mode) {
  selectionMode = mode;
  document.getElementById('chooseOrigin').classList.toggle('selected', mode === 'origin');
  document.getElementById('chooseDestination').classList.toggle('selected', mode === 'destination');
  selectionHint.textContent = mode === 'origin' ? 'Tocá el mapa para marcar el origen.' : 'Tocá el mapa para marcar el destino.';
}
function setOrigin(lat, lng, label='Origen manual') {
  currentOrigin = [lat,lng];
  if (originMarker) map.removeLayer(originMarker);
  originMarker = L.circleMarker(currentOrigin,{radius:9,color:'#fff',weight:3,fillColor:'#2878e8',fillOpacity:1}).addTo(map).bindPopup(label);
  document.getElementById('originInfo').textContent = 'Origen: ' + lat.toFixed(5) + ', ' + lng.toFixed(5) + ' (' + label + ').';
}
function setDestination(lat,lng) {
  currentDestination=[lat,lng];
  if(destinationMarker) map.removeLayer(destinationMarker);
  destinationMarker=L.marker(currentDestination,{icon:L.divIcon({className:'destination-pin',html:'<div class="destination-pin-core">◆</div>',iconSize:[30,36],iconAnchor:[15,30]})}).addTo(map).bindPopup('Destino seleccionado').openPopup();
  document.getElementById('destinationInfo').textContent='Destino: '+lat.toFixed(5)+', '+lng.toFixed(5)+'.';
}
map.on('click', event => {
  const {lat,lng}=event.latlng;
  if(selectionMode==='origin') setOrigin(lat,lng); else setDestination(lat,lng);
  showToast(selectionMode==='origin'?'Origen marcado':'Destino marcado');
});
document.getElementById('chooseOrigin').addEventListener('click',()=>setSelectionMode('origin'));
document.getElementById('chooseDestination').addEventListener('click',()=>setSelectionMode('destination'));
document.getElementById('useMyLocation').addEventListener('click',()=>{
  if(!('geolocation' in navigator)){locationStatus.textContent='Este navegador no permite acceder al GPS.';return;}
  if(locationWatchId!==null) navigator.geolocation.clearWatch(locationWatchId);
  locationStatus.textContent='Solicitando permiso de ubicación…';
  locationWatchId=navigator.geolocation.watchPosition(position=>{
    const {latitude,longitude,accuracy}=position.coords;
    setOrigin(latitude,longitude,'Mi ubicación GPS');
    if(accuracyCircle) map.removeLayer(accuracyCircle);
    accuracyCircle=L.circle([latitude,longitude],{radius:accuracy,color:'#2878e8',weight:1,fillColor:'#2878e8',fillOpacity:.10}).addTo(map);
    locationStatus.textContent='GPS activo · precisión aproximada '+Math.round(accuracy)+' m.';
    map.setView([latitude,longitude],Math.max(map.getZoom(),15));
  },error=>{
    const messages={1:'Permiso de ubicación denegado. Habilitalo en los permisos del navegador.',2:'No se pudo determinar tu ubicación.',3:'Se agotó el tiempo para obtener la ubicación.'};
    locationStatus.textContent=messages[error.code]||'No se pudo acceder a la ubicación.';
  },{enableHighAccuracy:true,maximumAge:5000,timeout:15000});
});
document.getElementById('clearTrip').addEventListener('click',()=>{
  [originMarker,destinationMarker,accuracyCircle].forEach(layer=>{if(layer)map.removeLayer(layer);});
  originMarker=destinationMarker=accuracyCircle=null;currentOrigin=currentDestination=null;
  document.getElementById('originInfo').textContent='Origen: sin definir.';
  document.getElementById('destinationInfo').textContent='Destino: sin definir.';
  locationStatus.textContent='Tu ubicación solo se utiliza si otorgás permiso al navegador.';
  if(locationWatchId!==null){navigator.geolocation.clearWatch(locationWatchId);locationWatchId=null;}
});
async function start(){await refreshBuses();refreshTimer=window.setInterval(refreshBuses,20000);}
window.addEventListener('beforeunload',()=>{if(refreshTimer)window.clearInterval(refreshTimer);if(locationWatchId!==null)navigator.geolocation.clearWatch(locationWatchId);});
start();
