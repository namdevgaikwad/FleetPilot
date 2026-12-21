import { useEffect, useRef, memo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useFleetStore } from '../../store/useFleetStore';
import type { Vehicle } from '../../types';

// Fix default Leaflet icon path issue in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const STATUS_COLORS: Record<string, string> = {
  'en-route': '#10b981',
  'active': '#3b82f6',
  'idle': '#94a3b8',
  'loading': '#f59e0b',
  'delayed': '#ef4444',
  'maintenance': '#ec4899',
  'offline': '#6b7280',
};

const TYPE_EMOJIS: Record<string, string> = {
  'mini-truck': '🚛',
  'pickup': '🛻',
  'van': '🚐',
  'lcv': '🚚',
  'mcv': '🚚',
  'heavy-truck': '🚛',
  'electric': '⚡',
};

function createVehicleIcon(vehicle: Vehicle, selected: boolean) {
  const color = STATUS_COLORS[vehicle.status] ?? '#94a3b8';
  const emoji = TYPE_EMOJIS[vehicle.type] ?? '🚛';
  const size = selected ? 44 : 36;
  const borderWidth = selected ? 3 : 2;

  const html = `
    <div style="
      width:${size}px;height:${size}px;
      background:${color};
      border:${borderWidth}px solid ${selected ? '#fff' : 'rgba(255,255,255,0.8)'};
      border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      font-size:${selected ? 18 : 15}px;
      box-shadow:0 2px 8px rgba(0,0,0,0.3);
      cursor:pointer;
      transition:transform 0.15s ease;
      ${selected ? 'box-shadow:0 0 0 3px rgba(255,255,255,0.5),0 4px 12px rgba(0,0,0,0.4);' : ''}
    ">${emoji}</div>
  `;

  return L.divIcon({
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
    className: 'vehicle-marker-wrapper',
  });
}

function createDepotIcon() {
  return L.divIcon({
    html: `<div style="
      width:32px;height:32px;background:#f97316;
      border:2px solid #fff;border-radius:8px;
      display:flex;align-items:center;justify-content:center;
      font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,0.3);
    ">🏭</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    className: 'vehicle-marker-wrapper',
  });
}

// Component to auto-fit bounds when vehicles change
function MapAutoFit({ vehicles }: { vehicles: Vehicle[] }) {
  const map = useMap();
  useEffect(() => {
    const moving = vehicles.filter(v => v.status === 'en-route' || v.status === 'active');
    if (moving.length === 0) return;
    try {
      const bounds = L.latLngBounds(moving.map(v => [v.currentLocation.lat, v.currentLocation.lng]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
      }
    } catch {}
  }, []);
  return null;
}

// Single vehicle marker — memoized so only updates when this vehicle changes
const VehicleMarkerItem = memo(function VehicleMarkerItem({
  vehicle,
  selected,
  onClick,
}: {
  vehicle: Vehicle;
  selected: boolean;
  onClick: (id: string) => void;
}) {
  const icon = createVehicleIcon(vehicle, selected);
  const driver = useFleetStore(s => s.drivers.find(d => d.id === vehicle.driverId));
  const shipment = useFleetStore(s => s.shipments.find(sh => sh.id === vehicle.currentShipmentId));

  return (
    <Marker
      key={vehicle.id}
      position={[vehicle.currentLocation.lat, vehicle.currentLocation.lng]}
      icon={icon}
      eventHandlers={{ click: () => onClick(vehicle.id) }}
    >
      <Popup>
        <div style={{ minWidth: 200, fontFamily: 'Inter, sans-serif', fontSize: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{vehicle.registration}</div>
          <div style={{ color: '#64748b', marginBottom: 6 }}>{vehicle.manufacturer} {vehicle.model}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
            <div><span style={{ color: '#64748b' }}>Status:</span> <strong>{vehicle.status}</strong></div>
            <div><span style={{ color: '#64748b' }}>Speed:</span> <strong>{vehicle.speed} km/h</strong></div>
            {vehicle.fuelType !== 'electric' ? (
              <div><span style={{ color: '#64748b' }}>Fuel:</span> <strong>{vehicle.fuelPercent.toFixed(0)}%</strong></div>
            ) : (
              <div><span style={{ color: '#64748b' }}>Battery:</span> <strong>{(vehicle.batteryPercent ?? 0).toFixed(0)}%</strong></div>
            )}
            <div><span style={{ color: '#64748b' }}>Health:</span> <strong>{vehicle.healthScore}/100</strong></div>
          </div>
          {driver && <div style={{ marginTop: 6, color: '#64748b' }}>Driver: <strong>{driver.name}</strong></div>}
          {shipment && <div style={{ color: '#64748b' }}>Shipment: <strong>{shipment.id}</strong></div>}
          <div style={{ marginTop: 6, color: '#64748b' }}>📍 {vehicle.currentLocationName}</div>
        </div>
      </Popup>
    </Marker>
  );
});

interface FleetMapProps {
  height?: number | string;
  showRoutes?: boolean;
  filterStatus?: string;
  onVehicleClick?: (vehicleId: string) => void;
}

export default function FleetMap({
  height = '100%',
  showRoutes = true,
  filterStatus,
  onVehicleClick,
}: FleetMapProps) {
  const vehicles = useFleetStore(s => s.vehicles);
  const routes = useFleetStore(s => s.routes);
  const selectedVehicleId = useFleetStore(s => s.selectedVehicleId);
  const setSelectedVehicle = useFleetStore(s => s.setSelectedVehicle);

  const filtered = filterStatus && filterStatus !== 'all'
    ? vehicles.filter(v => v.status === filterStatus)
    : vehicles;

  const handleVehicleClick = (id: string) => {
    setSelectedVehicle(id === selectedVehicleId ? null : id);
    onVehicleClick?.(id);
  };

  const activeRoutes = routes.filter(r => r.status === 'active');
  const depotPos: [number, number] = [18.5204, 73.8567];

  return (
    <MapContainer
      center={[18.5204, 73.8567]}
      zoom={11}
      style={{ height, width: '100%', borderRadius: 'inherit' }}
      zoomControl={true}
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        maxZoom={19}
      />

      {/* Depot marker */}
      <Marker position={depotPos} icon={createDepotIcon()}>
        <Popup>
          <strong>FleetPilot Main Depot</strong><br />
          <span style={{ color: '#64748b' }}>Pune, Maharashtra</span>
        </Popup>
      </Marker>

      {/* Route polylines */}
      {showRoutes && activeRoutes.map(route => {
        const vehicle = vehicles.find(v => v.id === route.vehicleId);
        const isSelected = vehicle?.id === selectedVehicleId;
        return (
          <Polyline
            key={route.id}
            positions={route.waypoints.map(wp => [wp.lat, wp.lng])}
            pathOptions={{
              color: isSelected ? '#f59e0b' : '#3b82f6',
              weight: isSelected ? 4 : 2,
              opacity: isSelected ? 0.9 : 0.35,
              dashArray: vehicle?.status === 'delayed' ? '8 6' : undefined,
            }}
          />
        );
      })}

      {/* Vehicle markers */}
      {filtered.map(vehicle => (
        <VehicleMarkerItem
          key={vehicle.id}
          vehicle={vehicle}
          selected={vehicle.id === selectedVehicleId}
          onClick={handleVehicleClick}
        />
      ))}

      <MapAutoFit vehicles={filtered} />
    </MapContainer>
  );
}
