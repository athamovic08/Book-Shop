import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';

// Emoji pin via divIcon (avoids Vite/Leaflet default-marker asset issues)
export const bookIcon = L.divIcon({
  html: `<div style="font-size:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))">📚</div>`,
  className: '', iconSize: [30, 30], iconAnchor: [15, 28], popupAnchor: [0, -26],
});

export default function MiniMap({ lat, lng, zoom = 13, height = 'h-64', approximate = true, markers }) {
  const points = markers || [{ lat, lng }];
  return (
    <div className={`${height} rounded-2xl overflow-hidden`}>
      <MapContainer center={[lat, lng]} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((p, i) => (
          <div key={i}>
            {approximate && <Circle center={[p.lat, p.lng]} radius={700} pathOptions={{ color: '#F59E0B', fillColor: '#F59E0B', fillOpacity: 0.15 }} />}
            <Marker position={[p.lat, p.lng]} icon={bookIcon}>
              {p.label && <Popup>{p.label}</Popup>}
            </Marker>
          </div>
        ))}
      </MapContainer>
    </div>
  );
}
