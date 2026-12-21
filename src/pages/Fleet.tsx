import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Truck, ChevronUp, ChevronDown } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';
import { formatKm } from '../lib/utils';
import type { Vehicle } from '../types';

const STATUS_OPTS = ['all', 'en-route', 'active', 'idle', 'loading', 'delayed', 'maintenance', 'offline'];
const TYPE_OPTS = ['all', 'mini-truck', 'pickup', 'van', 'lcv', 'mcv', 'heavy-truck', 'electric'];

function HealthBar({ value }: { value: number }) {
  const color = value >= 80 ? '#10b981' : value >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
        <div style={{ width: `${value}%`, background: color, height: '100%', borderRadius: 99 }} />
      </div>
      <span className="text-xs font-mono w-8 text-right" style={{ color }}>{value}</span>
    </div>
  );
}

function FuelBar({ pct, isEV }: { pct: number; isEV: boolean }) {
  const color = pct < 20 ? '#ef4444' : pct < 40 ? '#f59e0b' : '#10b981';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
        <div style={{ width: `${pct}%`, background: color, height: '100%', borderRadius: 99 }} />
      </div>
      <span className="text-xs font-mono w-8 text-right" style={{ color }}>{pct.toFixed(0)}%</span>
    </div>
  );
}

type SortKey = 'registration' | 'status' | 'speed' | 'fuelPercent' | 'healthScore';

export default function Fleet() {
  const navigate = useNavigate();
  const { vehicles, drivers, shipments, fleetStatusFilter, setFleetStatusFilter } = useFleetStore();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('registration');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = [...vehicles];
    if (fleetStatusFilter !== 'all') list = list.filter(v => v.status === fleetStatusFilter);
    if (typeFilter !== 'all') list = list.filter(v => v.type === typeFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(v =>
        v.registration.toLowerCase().includes(q) ||
        v.manufacturer.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.currentLocationName.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let av: any = a[sortKey as keyof Vehicle];
      let bv: any = b[sortKey as keyof Vehicle];
      if (typeof av === 'string') av = av.toLowerCase();
      if (typeof bv === 'string') bv = bv.toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [vehicles, fleetStatusFilter, typeFilter, search, sortKey, sortDir]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k ? (sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />) : null;

  const thStyle = { color: 'var(--muted-fg)', padding: '8px 12px', textAlign: 'left' as const, fontWeight: 500, fontSize: 11, textTransform: 'uppercase' as const, letterSpacing: '0.05em', cursor: 'pointer', whiteSpace: 'nowrap' as const };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Fleet Management</h1>
          <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Monitor and manage your {vehicles.length} vehicles</p>
        </div>
        <button
          onClick={() => navigate('/fleet/new')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
          style={{ background: 'var(--primary)', color: '#fff' }}
        >
          <Plus size={15} /> Add Vehicle
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-fg)' }} />
          <input
            type="text"
            placeholder="Search vehicles…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-8 pr-3 py-2 rounded-xl border text-sm outline-none"
            style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)', width: 200 }}
          />
        </div>

        <select
          value={fleetStatusFilter}
          onChange={e => { setFleetStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-xl border text-sm outline-none"
          style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' }}
        >
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s === 'all' ? 'All Status' : s.replace('-', ' ')}</option>)}
        </select>

        <select
          value={typeFilter}
          onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-xl border text-sm outline-none"
          style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' }}
        >
          {TYPE_OPTS.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t}</option>)}
        </select>

        <p className="text-xs ml-auto" style={{ color: 'var(--muted-fg)' }}>{filtered.length} vehicle{filtered.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--muted)' }}>
              <tr>
                <th style={thStyle} onClick={() => handleSort('registration')}>Vehicle <SortIcon k="registration" /></th>
                <th style={thStyle}>Type</th>
                <th style={thStyle}>Driver</th>
                <th style={thStyle}>Location</th>
                <th style={thStyle} onClick={() => handleSort('status')}>Status <SortIcon k="status" /></th>
                <th style={thStyle} onClick={() => handleSort('speed')}>Speed <SortIcon k="speed" /></th>
                <th style={thStyle} onClick={() => handleSort('fuelPercent')}>Fuel/Bat <SortIcon k="fuelPercent" /></th>
                <th style={thStyle} onClick={() => handleSort('healthScore')}>Health <SortIcon k="healthScore" /></th>
                <th style={thStyle}>Shipment</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-sm" style={{ color: 'var(--muted-fg)' }}>
                    <Truck size={28} className="mx-auto mb-2" style={{ color: 'var(--border)' }} />
                    No vehicles found
                  </td>
                </tr>
              ) : paged.map((v, i) => {
                const driver = drivers.find(d => d.id === v.driverId);
                const shipment = shipments.find(s => s.id === v.currentShipmentId);
                const fuel = v.fuelType === 'electric' ? (v.batteryPercent ?? 0) : v.fuelPercent;
                return (
                  <tr
                    key={v.id}
                    onClick={() => navigate(`/fleet/${v.id}`)}
                    className="border-t cursor-pointer transition-colors"
                    style={{ borderColor: 'var(--border)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '10px 12px' }}>
                      <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{v.registration}</p>
                      <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{v.manufacturer} {v.model}</p>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs capitalize" style={{ color: 'var(--muted-fg)' }}>{v.type.replace('-', ' ')}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs" style={{ color: 'var(--fg)' }}>{driver?.name ?? '—'}</span>
                    </td>
                    <td style={{ padding: '10px 12px', maxWidth: 140 }}>
                      <span className="text-xs truncate block" style={{ color: 'var(--muted-fg)' }}>{v.currentLocationName}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <StatusBadge status={v.status} size="xs" />
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs font-mono" style={{ color: v.speed > 0 ? 'var(--fg)' : 'var(--muted-fg)' }}>
                        {v.speed > 0 ? `${v.speed} km/h` : '—'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', minWidth: 100 }}>
                      <FuelBar pct={fuel} isEV={v.fuelType === 'electric'} />
                    </td>
                    <td style={{ padding: '10px 12px', minWidth: 100 }}>
                      <HealthBar value={v.healthScore} />
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs font-mono" style={{ color: shipment ? 'var(--primary)' : 'var(--muted-fg)' }}>
                        {shipment?.id ?? '—'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <span className="text-xs" style={{ color: 'var(--muted-fg)' }}>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-1">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 rounded-lg text-xs border disabled:opacity-40 transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--fg)', background: 'var(--muted)' }}>
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className="px-3 py-1.5 rounded-lg text-xs transition-colors"
                  style={{ background: p === page ? 'var(--primary)' : 'var(--muted)', color: p === page ? '#fff' : 'var(--fg)' }}>
                  {p}
                </button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 rounded-lg text-xs border disabled:opacity-40 transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--fg)', background: 'var(--muted)' }}>
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
