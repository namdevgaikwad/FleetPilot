import { useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Fuel, Truck, Package } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import { formatINR } from '../lib/utils';

const TOOLTIP_STYLE = { background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--fg)', borderRadius: 8, fontSize: 12 };

export default function Analytics() {
  const { analytics, vehicles, shipments } = useFleetStore();

  const kpis = useMemo(() => [
    { label: 'Total Distance', value: `${analytics.totalDistanceKm.toLocaleString('en-IN')} km`, icon: Truck, color: '#3b82f6' },
    { label: 'Fuel Cost (Month)', value: formatINR(analytics.fuelCostINR), icon: Fuel, color: '#f59e0b' },
    { label: 'On-Time Delivery', value: `${analytics.onTimeDeliveryPct.toFixed(1)}%`, icon: Package, color: '#10b981' },
    { label: 'Fleet Utilization', value: `${analytics.fleetUtilizationPct.toFixed(1)}%`, icon: TrendingUp, color: '#6366f1' },
    { label: 'Avg Fuel Efficiency', value: `${analytics.avgFuelEfficiencyKmpl.toFixed(1)} km/L`, icon: Fuel, color: '#f97316' },
    { label: 'Avg Vehicle Health', value: `${analytics.avgVehicleHealth.toFixed(0)}/100`, icon: Truck, color: analytics.avgVehicleHealth >= 75 ? '#10b981' : '#f59e0b' },
    { label: 'Total Deliveries', value: analytics.totalDeliveries.toLocaleString('en-IN'), icon: Package, color: '#3b82f6' },
    { label: 'Maintenance Cost', value: formatINR(analytics.maintenanceCostINR), icon: Truck, color: '#ef4444' },
  ], [analytics]);

  return (
    <div className="p-4 space-y-5">
      <div>
        <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Fleet Analytics</h1>
        <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Operational performance · Last 30 days</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{k.label}</p>
              <k.icon size={14} style={{ color: k.color }} />
            </div>
            <p className="text-lg font-bold" style={{ color: k.color }}>{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Distance by Day */}
        <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--fg)' }}>Daily Distance (km)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={analytics.distanceByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--muted-fg)' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--muted-fg)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="km" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Utilization by Day */}
        <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--fg)' }}>Fleet Utilization (%)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics.utilizationByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--muted-fg)' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--muted-fg)' }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`${v}%`, 'Utilization']} />
              <Bar dataKey="pct" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Delivery by Status */}
        <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--fg)' }}>Shipments by Status</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={analytics.deliveryByStatus} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3} dataKey="value">
                  {analytics.deliveryByStatus.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1.5">
              {analytics.deliveryByStatus.map(d => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    <span className="text-xs capitalize" style={{ color: 'var(--muted-fg)' }}>{d.name}</span>
                  </div>
                  <span className="text-xs font-semibold" style={{ color: 'var(--fg)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fuel by Vehicle Type */}
        <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--fg)' }}>Fuel Consumption by Type</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics.fuelByVehicleType} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--muted-fg)' }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="type" tick={{ fontSize: 10, fill: 'var(--muted-fg)' }} tickLine={false} axisLine={false} width={70} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`${v} L`, 'Fuel']} />
              <Bar dataKey="liters" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Health Distribution */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--fg)' }}>Vehicle Health Distribution</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {analytics.healthDistribution.map((h, i) => {
            const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];
            const pct = Math.round((h.count / vehicles.length) * 100);
            return (
              <div key={h.range} className="text-center p-4 rounded-xl" style={{ background: 'var(--muted)' }}>
                <div className="text-3xl font-black mb-1" style={{ color: colors[i] }}>{h.count}</div>
                <div className="text-xs font-medium" style={{ color: 'var(--fg)' }}>{h.range}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--muted-fg)' }}>{pct}% of fleet</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
