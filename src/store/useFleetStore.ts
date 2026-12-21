import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Vehicle, Driver, Shipment, Route, MaintenanceRecord, Alert,
  AnalyticsSummary, SimulationState, RiskLevel
} from '../types';
import {
  SEED_VEHICLES, SEED_DRIVERS, SEED_SHIPMENTS,
  SEED_ROUTES, SEED_MAINTENANCE, SEED_ALERTS, SEED_ANALYTICS
} from '../data/seed';
import { interpolatePosition, calculateHeading, generateId } from '../lib/utils';

interface FleetState {
  // Data
  vehicles: Vehicle[];
  drivers: Driver[];
  shipments: Shipment[];
  routes: Route[];
  maintenance: MaintenanceRecord[];
  alerts: Alert[];
  analytics: AnalyticsSummary;

  // UI
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  copilotOpen: boolean;
  demoPanelOpen: boolean;
  notificationCenterOpen: boolean;
  selectedVehicleId: string | null;
  fleetStatusFilter: string;
  shipmentStatusFilter: string;
  maintenanceRiskFilter: string;

  // Simulation
  simulation: SimulationState;

  // Computed helpers
  getVehicle: (id: string) => Vehicle | undefined;
  getDriver: (id: string) => Driver | undefined;
  getShipment: (id: string) => Shipment | undefined;
  getMaintenance: (vehicleId: string) => MaintenanceRecord | undefined;
  getVehicleDriver: (vehicleId: string) => Driver | undefined;
  getActiveAlerts: () => Alert[];
  getUnacknowledgedCount: () => number;

  // Vehicle actions
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;
  addVehicle: (vehicle: Vehicle) => void;
  deleteVehicle: (id: string) => void;

  // Driver actions
  updateDriver: (id: string, updates: Partial<Driver>) => void;
  addDriver: (driver: Driver) => void;

  // Shipment actions
  addShipment: (shipment: Shipment) => void;
  updateShipment: (id: string, updates: Partial<Shipment>) => void;
  deleteShipment: (id: string) => void;
  deliverShipment: (id: string) => void;
  cancelShipment: (id: string) => void;

  // Maintenance actions
  updateMaintenance: (id: string, updates: Partial<MaintenanceRecord>) => void;

  // Alert actions
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp' | 'acknowledged' | 'resolved'>) => void;
  acknowledgeAlert: (id: string) => void;
  resolveAlert: (id: string) => void;

  // Simulation actions
  tickSimulation: () => void;
  setSimulationSpeed: (speed: 1 | 2 | 5) => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;

  // Demo event actions
  simulateBreakdown: (vehicleId?: string) => void;
  simulateDelay: (vehicleId?: string) => void;
  simulateLowFuel: (vehicleId?: string) => void;
  simulateMaintenanceAlert: (vehicleId?: string) => void;
  resetDemoData: () => void;

  // UI actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setSidebarCollapsed: (v: boolean) => void;
  setCopilotOpen: (v: boolean) => void;
  setDemoPanelOpen: (v: boolean) => void;
  setNotificationCenterOpen: (v: boolean) => void;
  setSelectedVehicle: (id: string | null) => void;
  setFleetStatusFilter: (v: string) => void;
  setShipmentStatusFilter: (v: string) => void;
  setMaintenanceRiskFilter: (v: string) => void;
}

const PROGRESS_PER_TICK_1X = 0.003; // full route in ~333 ticks (5.5 min at 1x)

export const useFleetStore = create<FleetState>()(
  persist(
    (set, get) => ({
      vehicles: SEED_VEHICLES,
      drivers: SEED_DRIVERS,
      shipments: SEED_SHIPMENTS,
      routes: SEED_ROUTES,
      maintenance: SEED_MAINTENANCE,
      alerts: SEED_ALERTS,
      analytics: SEED_ANALYTICS,

      theme: 'light',
      sidebarCollapsed: false,
      copilotOpen: false,
      demoPanelOpen: false,
      notificationCenterOpen: false,
      selectedVehicleId: null,
      fleetStatusFilter: 'all',
      shipmentStatusFilter: 'all',
      maintenanceRiskFilter: 'all',

      simulation: { running: true, speed: 1 },

      // Computed helpers
      getVehicle: (id) => get().vehicles.find(v => v.id === id),
      getDriver: (id) => get().drivers.find(d => d.id === id),
      getShipment: (id) => get().shipments.find(s => s.id === id),
      getMaintenance: (vehicleId) => get().maintenance.find(m => m.vehicleId === vehicleId),
      getVehicleDriver: (vehicleId) => {
        const v = get().vehicles.find(v => v.id === vehicleId);
        return v?.driverId ? get().drivers.find(d => d.id === v.driverId) : undefined;
      },
      getActiveAlerts: () => get().alerts.filter(a => !a.resolved),
      getUnacknowledgedCount: () => get().alerts.filter(a => !a.acknowledged && !a.resolved).length,

      // Vehicle actions
      updateVehicle: (id, updates) =>
        set(s => ({ vehicles: s.vehicles.map(v => v.id === id ? { ...v, ...updates } : v) })),

      addVehicle: (vehicle) =>
        set(s => ({ vehicles: [...s.vehicles, vehicle] })),

      deleteVehicle: (id) =>
        set(s => ({ vehicles: s.vehicles.filter(v => v.id !== id) })),

      // Driver actions
      updateDriver: (id, updates) =>
        set(s => ({ drivers: s.drivers.map(d => d.id === id ? { ...d, ...updates } : d) })),

      addDriver: (driver) =>
        set(s => ({ drivers: [...s.drivers, driver] })),

      // Shipment actions
      addShipment: (shipment) =>
        set(s => ({ shipments: [...s.shipments, shipment] })),

      updateShipment: (id, updates) =>
        set(s => ({ shipments: s.shipments.map(sh => sh.id === id ? { ...sh, ...updates, updatedAt: new Date().toISOString() } : sh) })),

      deleteShipment: (id) =>
        set(s => ({ shipments: s.shipments.filter(sh => sh.id !== id) })),

      deliverShipment: (id) => {
        const { shipments, vehicles, drivers } = get();
        const shipment = shipments.find(s => s.id === id);
        if (!shipment) return;
        set(s => ({
          shipments: s.shipments.map(sh => sh.id === id
            ? { ...sh, status: 'delivered', updatedAt: new Date().toISOString() }
            : sh
          ),
          vehicles: s.vehicles.map(v => v.id === shipment.vehicleId
            ? { ...v, status: 'idle', currentShipmentId: null, routeId: null, speed: 0, routeProgress: 0 }
            : v
          ),
          drivers: s.drivers.map(d => d.id === shipment.driverId
            ? { ...d, status: 'available', currentShipmentId: null, tripsCompleted: d.tripsCompleted + 1 }
            : d
          ),
          analytics: {
            ...s.analytics,
            totalDeliveries: s.analytics.totalDeliveries + 1,
            onTimeDeliveryPct: Math.min(100, s.analytics.onTimeDeliveryPct + 0.1),
          },
        }));
      },

      cancelShipment: (id) => {
        const shipment = get().shipments.find(s => s.id === id);
        if (!shipment) return;
        set(s => ({
          shipments: s.shipments.map(sh => sh.id === id
            ? { ...sh, status: 'cancelled', updatedAt: new Date().toISOString() }
            : sh
          ),
          vehicles: s.vehicles.map(v => v.id === shipment.vehicleId
            ? { ...v, status: 'idle', currentShipmentId: null, routeId: null, speed: 0 }
            : v
          ),
          drivers: s.drivers.map(d => d.id === shipment.driverId
            ? { ...d, status: 'available', currentShipmentId: null }
            : d
          ),
        }));
      },

      // Maintenance actions
      updateMaintenance: (id, updates) =>
        set(s => ({ maintenance: s.maintenance.map(m => m.id === id ? { ...m, ...updates } : m) })),

      // Alert actions
      addAlert: (alert) =>
        set(s => ({
          alerts: [{
            ...alert,
            id: generateId('AL'),
            timestamp: new Date().toISOString(),
            acknowledged: false,
            resolved: false,
          }, ...s.alerts],
        })),

      acknowledgeAlert: (id) =>
        set(s => ({ alerts: s.alerts.map(a => a.id === id ? { ...a, acknowledged: true } : a) })),

      resolveAlert: (id) =>
        set(s => ({ alerts: s.alerts.map(a => a.id === id ? { ...a, acknowledged: true, resolved: true } : a) })),

      // Simulation tick
      tickSimulation: () => {
        const { simulation, vehicles } = get();
        if (!simulation.running) return;

        const progressIncrement = PROGRESS_PER_TICK_1X * simulation.speed;

        const updatedVehicles = vehicles.map(v => {
          if (!['en-route', 'active'].includes(v.status)) return v;
          if (v.routeWaypoints.length < 2) return v;

          const newProgress = Math.min(1, v.routeProgress + progressIncrement);
          const newPos = interpolatePosition(v.routeWaypoints, newProgress);

          // Calculate heading from current to next position
          const nextProgress = Math.min(1, newProgress + 0.01);
          const nextPos = interpolatePosition(v.routeWaypoints, nextProgress);
          const newHeading = calculateHeading(newPos, nextPos);

          // Realistic speed variation (deterministic)
          const seed = Math.floor(newProgress * 1000) + parseInt(v.id.slice(1));
          const speedVariation = Math.sin(seed * 0.3) * 8;
          const baseSpeed = v.type === 'heavy-truck' ? 55 : v.type === 'electric' ? 38 : 52;
          const newSpeed = Math.max(20, Math.min(80, baseSpeed + speedVariation));

          // Fuel consumption (deterministic)
          const fuelConsumptionPerTick = v.fuelType === 'electric'
            ? 0 : (progressIncrement * 0.12);
          const newFuel = v.fuelType === 'electric' ? v.fuelPercent : Math.max(0, v.fuelPercent - fuelConsumptionPerTick);
          const newBattery = v.fuelType === 'electric'
            ? Math.max(0, (v.batteryPercent ?? 100) - progressIncrement * 0.08)
            : v.batteryPercent;

          // Engine temp variation
          const tempVariation = Math.sin(seed * 0.7) * 3;
          const newTemp = v.fuelType === 'electric'
            ? Math.max(35, Math.min(55, v.engineTempC + tempVariation * 0.1))
            : Math.max(75, Math.min(102, v.engineTempC + tempVariation * 0.15));

          // Complete route
          if (newProgress >= 1) {
            return {
              ...v, status: 'idle' as const, speed: 0, routeProgress: 1,
              currentLocation: v.routeWaypoints[v.routeWaypoints.length - 1],
              currentLocationName: 'Destination reached',
              heading: newHeading,
            };
          }

          return {
            ...v,
            routeProgress: newProgress,
            currentLocation: newPos,
            heading: newHeading,
            speed: Math.round(newSpeed),
            fuelPercent: Math.round(newFuel * 10) / 10,
            batteryPercent: newBattery !== undefined ? Math.round(newBattery * 10) / 10 : undefined,
            engineTempC: Math.round(newTemp * 10) / 10,
            odometerKm: v.odometerKm + (progressIncrement * 50),
          };
        });

        set({ vehicles: updatedVehicles });
      },

      setSimulationSpeed: (speed) =>
        set(s => ({ simulation: { ...s.simulation, speed } })),

      pauseSimulation: () =>
        set(s => ({ simulation: { ...s.simulation, running: false } })),

      resumeSimulation: () =>
        set(s => ({ simulation: { ...s.simulation, running: true } })),

      // Demo events
      simulateBreakdown: (vehicleId) => {
        const vehicles = get().vehicles;
        const target = vehicleId
          ? vehicles.find(v => v.id === vehicleId)
          : vehicles.find(v => v.status === 'en-route');
        if (!target) return;

        set(s => ({
          vehicles: s.vehicles.map(v => v.id === target.id
            ? { ...v, status: 'maintenance', speed: 0, engineTempC: Math.min(110, v.engineTempC + 15) }
            : v
          ),
          shipments: s.shipments.map(sh => sh.id === target.currentShipmentId
            ? { ...sh, status: 'at-risk', updatedAt: new Date().toISOString(), delayReason: 'Vehicle breakdown' }
            : sh
          ),
          maintenance: s.maintenance.map(m => m.vehicleId === target.id
            ? { ...m, status: 'in-progress', healthScore: Math.max(20, m.healthScore - 20), riskLevel: 'critical' as RiskLevel }
            : m
          ),
        }));

        get().addAlert({
          category: 'critical',
          title: 'Vehicle Breakdown',
          message: `Vehicle ${target.registration} stopped unexpectedly. Engine overheat detected. ${target.currentShipmentId ? 'Active shipment is now at risk.' : ''}`,
          vehicleId: target.id,
          vehicleReg: target.registration,
          shipmentId: target.currentShipmentId ?? undefined,
        });
      },

      simulateDelay: (vehicleId) => {
        const vehicles = get().vehicles;
        const target = vehicleId
          ? vehicles.find(v => v.id === vehicleId)
          : vehicles.find(v => v.status === 'en-route');
        if (!target) return;

        set(s => ({
          vehicles: s.vehicles.map(v => v.id === target.id
            ? { ...v, status: 'delayed', speed: Math.max(0, v.speed - 30) }
            : v
          ),
          shipments: s.shipments.map(sh => sh.id === target.currentShipmentId
            ? { ...sh, status: 'delayed', delayMinutes: 45, delayReason: 'Road congestion detected', updatedAt: new Date().toISOString() }
            : sh
          ),
        }));

        get().addAlert({
          category: 'warning',
          title: 'Route Delay Detected',
          message: `Vehicle ${target.registration} delayed by ~45 minutes due to road congestion on current route.`,
          vehicleId: target.id,
          vehicleReg: target.registration,
          shipmentId: target.currentShipmentId ?? undefined,
        });
      },

      simulateLowFuel: (vehicleId) => {
        const vehicles = get().vehicles;
        const target = vehicleId
          ? vehicles.find(v => v.id === vehicleId)
          : vehicles.find(v => v.status === 'en-route' && v.fuelType !== 'electric');
        if (!target) return;

        set(s => ({
          vehicles: s.vehicles.map(v => v.id === target.id
            ? { ...v, fuelPercent: 12 }
            : v
          ),
        }));

        get().addAlert({
          category: 'warning',
          title: 'Critical Low Fuel',
          message: `Vehicle ${target.registration} fuel level dropped to 12%. Nearest fuel station: 4.2 km ahead.`,
          vehicleId: target.id,
          vehicleReg: target.registration,
        });
      },

      simulateMaintenanceAlert: (vehicleId) => {
        const vehicles = get().vehicles;
        const target = vehicleId
          ? vehicles.find(v => v.id === vehicleId)
          : vehicles.find(v => v.status === 'en-route');
        if (!target) return;

        set(s => ({
          maintenance: s.maintenance.map(m => m.vehicleId === target.id
            ? { ...m, engineTempC: Math.min(108, m.engineTempC + 12), riskLevel: 'high' as RiskLevel, healthScore: Math.max(30, m.healthScore - 15) }
            : m
          ),
        }));

        get().addAlert({
          category: 'warning',
          title: 'Predictive Maintenance Alert',
          message: `AI model predicts brake system failure risk for ${target.registration} within next 500 km. Schedule maintenance.`,
          vehicleId: target.id,
          vehicleReg: target.registration,
        });
      },

      resetDemoData: () => {
        set({
          vehicles: SEED_VEHICLES,
          drivers: SEED_DRIVERS,
          shipments: SEED_SHIPMENTS,
          routes: SEED_ROUTES,
          maintenance: SEED_MAINTENANCE,
          alerts: SEED_ALERTS,
          analytics: SEED_ANALYTICS,
          selectedVehicleId: null,
          fleetStatusFilter: 'all',
          shipmentStatusFilter: 'all',
          maintenanceRiskFilter: 'all',
          simulation: { running: true, speed: 1 },
        });
      },

      // UI actions
      setTheme: (theme) => {
        set({ theme });
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else if (theme === 'light') root.classList.remove('dark');
        else {
          const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          systemDark ? root.classList.add('dark') : root.classList.remove('dark');
        }
      },
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      setCopilotOpen: (v) => set({ copilotOpen: v }),
      setDemoPanelOpen: (v) => set({ demoPanelOpen: v }),
      setNotificationCenterOpen: (v) => set({ notificationCenterOpen: v }),
      setSelectedVehicle: (id) => set({ selectedVehicleId: id }),
      setFleetStatusFilter: (v) => set({ fleetStatusFilter: v }),
      setShipmentStatusFilter: (v) => set({ shipmentStatusFilter: v }),
      setMaintenanceRiskFilter: (v) => set({ maintenanceRiskFilter: v }),
    }),
    {
      name: 'fleetpilot-store-v1',
      partialize: (state) => ({
        vehicles: state.vehicles,
        drivers: state.drivers,
        shipments: state.shipments,
        routes: state.routes,
        maintenance: state.maintenance,
        alerts: state.alerts,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        simulation: state.simulation,
      }),
    }
  )
);
