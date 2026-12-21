import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Package, ArrowRight } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';
import { formatDateTime, formatETA } from '../lib/utils';

const STATUS_OPTS = ['all', 'in-transit', 'delayed', 'at-risk', 'loading', 'dispatched', 'assigned', 'delivered', 'cancelled', 'draft'];
const PRIORITY_COLORS = { low: '#94a3b8', normal: '#3b82f6', high: '#f59e0b', urgent: '#ef4444' };

export default function Shipments() {
  const navigate = useNavigate();
  const { shipments, vehicles, drivers, shipmentStatusFilter, setShipmentStatusFilter } = useFleetStore();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = [...shipments];
    if (shipmentStatusFilter !== 'all') list = list.filter(s => s.status === shipmentStatusFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.id.toLowerCase().includes(q) ||
        s.customer.toLowerCase().includes(q) ||
        s.pickup.toLowerCase().includes(q) ||
        s.destination.toLowerCase().includes(q) ||
        s.cargoType.toLowerCase().includes(q)
      );
    }
    return list;
  }, [shipments, shipmentStatusFilter, search]);

  const counts = useMemo(() => ({
    active: shipments.filter(s => ['in-transit', 'dispatched', 'loading'].includes(s.status)).length,
    delayed: shipments.filter(s => s.status === 'delayed' || s.status === 'at-risk').length,
    delivered: shipments.filter(s => s.status === 'delivered').length,
  }), [shipments]);

  const thStyle = { color: 'var(--muted-fg)', padding: '8px 12px', textAlign: 'left' as const, fontWeight: 500, fontSize: 11, textTransform: 'uppercase' as const, letterSpacing: '0.05em' };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Shipments</h1>
          <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>
            {counts.active} active · {counts.delayed} delayed · {counts.delivered} delivered
          </p>
        </div>
        <button
          onClick={() => navigate('/shipments/new')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
          style={{ background: 'var(--primary)', color: '#fff' }}
        >
          <Plus size={15} /> New Shipment
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-fg)' }} />
          <input
            type="text"
            placeholder="Search shipments…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 pr-3 py-2 rounded-xl border text-sm outline-none"
            style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)', width: 220 }}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {STATUS_OPTS.map(s => (
            <button
              key={s}
              onClick={() => setShipmentStatusFilter(s)}
              className="px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
              style={{
                background: shipmentStatusFilter === s ? 'var(--primary)' : 'var(--muted)',
                color: shipmentStatusFilter === s ? '#fff' : 'var(--muted-fg)',
              }}
            >
              {s === 'all' ? `All (${shipments.length})` : s.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--muted)' }}>
              <tr>
                <th style={thStyle}>Shipment ID</th>
                <th style={thStyle}>Customer</th>
                <th style={thStyle}>Route</th>
                <th style={thStyle}>Cargo</th>
                <th style={thStyle}>Priority</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Vehicle</th>
                <th style={thStyle}>ETA</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-sm" style={{ color: 'var(--muted-fg)' }}>
                    <Package size={28} className="mx-auto mb-2" style={{ color: 'var(--border)' }} />
                    No shipments found
                  </td>
                </tr>
              ) : filtered.map(s => {
                const vehicle = vehicles.find(v => v.id === s.vehicleId);
                const driver = drivers.find(d => d.id === s.driverId);
                return (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/shipments/${s.id}`)}
                    className="border-t cursor-pointer transition-colors"
                    style={{ borderColor: 'var(--border)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '10px 12px' }}>
                      <p className="font-mono font-semibold text-sm" style={{ color: 'var(--fg)' }}>{s.id}</p>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <p className="text-sm truncate max-w-32" style={{ color: 'var(--fg)' }}>{s.customer}</p>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--muted-fg)' }}>
                        <span className="truncate max-w-20">{s.pickup}</span>
                        <ArrowRight size={11} />
                        <span className="truncate max-w-20">{s.destination}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <p className="text-xs" style={{ color: 'var(--fg)' }}>{s.cargoType}</p>
                      <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{(s.cargoWeightKg / 1000).toFixed(1)}T · {s.packages} pkg</p>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs font-semibold uppercase" style={{ color: PRIORITY_COLORS[s.priority] }}>{s.priority}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}><StatusBadge status={s.status} size="xs" /></td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs font-mono" style={{ color: vehicle ? 'var(--primary)' : 'var(--muted-fg)' }}>
                        {vehicle?.registration ?? '—'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-sm" style={{ color: s.status === 'delayed' || s.status === 'at-risk' ? '#ef4444' : 'var(--fg)' }}>
                        {s.status === 'delivered' ? 'Delivered' : s.status === 'cancelled' ? '—' : s.etaMinutes > 0 ? formatETA(s.etaMinutes) : '—'}
                      </span>
                      {s.delayMinutes && (
                        <p className="text-xs" style={{ color: '#ef4444' }}>+{s.delayMinutes}m delay</p>
                      )}
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <button
                        onClick={e => { e.stopPropagation(); navigate(`/shipments/${s.id}`); }}
                        className="text-xs px-2 py-1 rounded-lg transition-colors"
                        style={{ color: 'var(--primary)', background: 'rgba(37,99,235,0.08)' }}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
