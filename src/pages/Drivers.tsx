import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Star } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';

export default function Drivers() {
  const navigate = useNavigate();
  const { drivers, vehicles, shipments } = useFleetStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const STATUS_OPTS = ['all', 'on-duty', 'available', 'resting', 'off-duty', 'unavailable'];

  const filtered = useMemo(() => {
    let list = [...drivers];
    if (statusFilter !== 'all') list = list.filter(d => d.status === statusFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q) || d.phone.includes(q));
    }
    return list;
  }, [drivers, statusFilter, search]);

  const thStyle = { color: 'var(--muted-fg)', padding: '8px 12px', textAlign: 'left' as const, fontWeight: 500, fontSize: 11, textTransform: 'uppercase' as const, letterSpacing: '0.05em' };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Driver Management</h1>
          <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Manage your {drivers.length} Pune-based drivers</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold" style={{ background: 'var(--primary)', color: '#fff' }}>
          <Plus size={15} /> Add Driver
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-fg)' }} />
          <input
            type="text"
            placeholder="Search drivers…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 pr-3 py-2 rounded-xl border text-sm outline-none"
            style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)', width: 200 }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border text-sm outline-none"
          style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' }}
        >
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s === 'all' ? 'All Status' : s.replace('-', ' ')}</option>)}
        </select>
        <p className="text-xs ml-auto self-center" style={{ color: 'var(--muted-fg)' }}>{filtered.length} drivers</p>
      </div>

      <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--muted)' }}>
              <tr>
                <th style={thStyle}>Driver</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Vehicle</th>
                <th style={thStyle}>Location</th>
                <th style={thStyle}>Rating</th>
                <th style={thStyle}>Trips</th>
                <th style={thStyle}>Safety</th>
                <th style={thStyle}>On-Time</th>
                <th style={thStyle}>License Expiry</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(driver => {
                const vehicle = vehicles.find(v => v.id === driver.vehicleId);
                const isExpiringSoon = new Date(driver.licenseExpiry) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
                return (
                  <tr
                    key={driver.id}
                    onClick={() => navigate(`/drivers/${driver.id}`)}
                    className="border-t cursor-pointer transition-colors"
                    style={{ borderColor: 'var(--border)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '10px 12px' }}>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: 'var(--primary)', color: '#fff' }}>
                          {driver.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{driver.name}</p>
                          <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{driver.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}><StatusBadge status={driver.status} size="xs" /></td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs font-mono" style={{ color: vehicle ? 'var(--primary)' : 'var(--muted-fg)' }}>
                        {vehicle?.registration ?? '—'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs" style={{ color: 'var(--muted-fg)' }}>{driver.currentLocationName}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <div className="flex items-center gap-1">
                        <Star size={12} fill="#f59e0b" style={{ color: '#f59e0b' }} />
                        <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{driver.rating}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{driver.tripsCompleted}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-sm font-semibold" style={{ color: driver.safetyScore >= 85 ? '#10b981' : driver.safetyScore >= 70 ? '#f59e0b' : '#ef4444' }}>
                        {driver.safetyScore}%
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-sm font-semibold" style={{ color: driver.onTimeRate >= 90 ? '#10b981' : '#f59e0b' }}>
                        {driver.onTimeRate}%
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className="text-xs" style={{ color: isExpiringSoon ? '#ef4444' : 'var(--muted-fg)' }}>
                        {isExpiringSoon ? '⚠️ ' : ''}{driver.licenseExpiry}
                      </span>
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
