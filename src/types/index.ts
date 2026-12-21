export type VehicleType = 'mini-truck' | 'pickup' | 'van' | 'lcv' | 'mcv' | 'heavy-truck' | 'electric';
export type VehicleStatus = 'active' | 'idle' | 'loading' | 'en-route' | 'delayed' | 'maintenance' | 'offline';
export type FuelType = 'diesel' | 'petrol' | 'cng' | 'electric';
export type ShipmentStatus = 'draft' | 'assigned' | 'loading' | 'dispatched' | 'in-transit' | 'delayed' | 'at-risk' | 'delivered' | 'cancelled';
export type DriverStatus = 'on-duty' | 'available' | 'resting' | 'off-duty' | 'unavailable';
export type AlertCategory = 'critical' | 'warning' | 'info' | 'system';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Vehicle {
  id: string;
  registration: string;
  manufacturer: string;
  model: string;
  variant: string;
  year: number;
  type: VehicleType;
  fuelType: FuelType;
  engineCC?: number;
  batteryKwh?: number;
  gvwKg: number;
  payloadKg: number;
  transmission: 'manual' | 'automatic';
  mileageKmpl?: number;
  rangeKm?: number;
  driverId: string | null;
  status: VehicleStatus;
  currentLocation: LatLng;
  currentLocationName: string;
  speed: number;
  heading: number;
  fuelPercent: number;
  batteryPercent?: number;
  engineTempC: number;
  odometerKm: number;
  healthScore: number;
  currentShipmentId: string | null;
  routeId: string | null;
  routeWaypoints: LatLng[];
  routeProgress: number;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licenseNo: string;
  licenseCategory: string;
  licenseExpiry: string;
  vehicleId: string | null;
  status: DriverStatus;
  rating: number;
  tripsCompleted: number;
  safetyScore: number;
  onTimeRate: number;
  currentLocationName: string;
  currentShipmentId: string | null;
  joinDate: string;
}

export interface Shipment {
  id: string;
  customer: string;
  cargoType: string;
  cargoWeightKg: number;
  packages: number;
  priority: Priority;
  pickup: string;
  pickupLocation: LatLng;
  destination: string;
  destinationLocation: LatLng;
  scheduledPickup: string;
  deliveryWindowStart: string;
  deliveryWindowEnd: string;
  vehicleId: string | null;
  driverId: string | null;
  status: ShipmentStatus;
  etaMinutes: number;
  estimatedDistanceKm: number;
  createdAt: string;
  updatedAt: string;
  delayMinutes?: number;
  delayReason?: string;
}

export interface Route {
  id: string;
  name: string;
  vehicleId: string;
  shipmentIds: string[];
  waypoints: LatLng[];
  waypointNames: string[];
  distanceKm: number;
  durationMinutes: number;
  status: 'planned' | 'active' | 'disrupted' | 'completed';
  optimized: boolean;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  healthScore: number;
  riskLevel: RiskLevel;
  predictedIssue: string;
  confidence: number;
  nextServiceKm: number;
  engineTempC: number;
  vibration: number;
  rpm: number;
  brakeUsagePercent: number;
  fuelEfficiency: number;
  lastServiceDate: string;
  lastServiceOdometer: number;
  status: 'open' | 'scheduled' | 'in-progress' | 'resolved';
  featureContributions: Array<{ name: string; value: number; level: RiskLevel }>;
  notes?: string;
}

export interface Alert {
  id: string;
  category: AlertCategory;
  title: string;
  message: string;
  vehicleId?: string;
  vehicleReg?: string;
  shipmentId?: string;
  routeId?: string;
  timestamp: string;
  acknowledged: boolean;
  resolved: boolean;
}

export interface AnalyticsSummary {
  totalDistanceKm: number;
  avgFuelEfficiencyKmpl: number;
  onTimeDeliveryPct: number;
  fuelCostINR: number;
  fleetUtilizationPct: number;
  maintenanceCostINR: number;
  avgVehicleHealth: number;
  totalTrips: number;
  totalDeliveries: number;
  distanceByDay: Array<{ date: string; km: number }>;
  deliveryByStatus: Array<{ name: string; value: number; color: string }>;
  fuelByVehicleType: Array<{ type: string; liters: number; cost: number }>;
  healthDistribution: Array<{ range: string; count: number }>;
  utilizationByDay: Array<{ date: string; pct: number }>;
}

export interface SimulationState {
  running: boolean;
  speed: 1 | 2 | 5;
}
