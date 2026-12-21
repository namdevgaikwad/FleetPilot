import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Sun, Moon, Monitor, ChevronDown, Search, User,
  Truck, Package, Users, Wrench, X
} from 'lucide-react';
import { useFleetStore } from '../../store/useFleetStore';
import { cn } from '../../lib/utils';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Command Center',
  '/live-tracking': 'Live Tracking',
  '/fleet': 'Fleet Management',
  '/drivers': 'Driver Management',
  '/shipments': 'Shipments',
  '/shipments/new': 'New Shipment',
  '/routes': 'Route Optimization',
  '/maintenance': 'Predictive Maintenance',
  '/analytics': 'Fleet Analytics',
  '/alerts': 'Alert Center',
  '/settings': 'Settings',
};

function ThemeToggle() {
  const { theme, setTheme } = useFleetStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const icons = { light: Sun, dark: Moon, system: Monitor };
  const Icon = icons[theme];

  return (
    <div className="relative hidden sm:block" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-lg transition-colors"
        style={{ color: 'var(--muted-fg)' }}
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        title="Toggle theme"
        aria-label="Toggle theme"
      >
        <Icon size={18} />
      </button>
      {open && (
        <div
          className="absolute right-0 top-full mt-1 rounded-xl border shadow-xl py-1 z-50 w-36 fade-in"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          {(['light', 'dark', 'system'] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTheme(t); setOpen(false); }}
              className={cn('w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors', theme === t ? 'font-medium' : '')}
              style={{
                color: theme === t ? 'var(--primary)' : 'var(--fg)',
                background: theme === t ? 'var(--muted)' : 'transparent',
              }}
            >
              {t === 'light' && <Sun size={14} />}
              {t === 'dark' && <Moon size={14} />}
              {t === 'system' && <Monitor size={14} />}
              <span className="capitalize">{t}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CommandSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const { vehicles, drivers, shipments } = useFleetStore();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === 'Escape') { setOpen(false); setQuery(''); inputRef.current?.blur(); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); } };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const q = query.toLowerCase().trim();
  const results = q.length < 2 ? [] : [
    ...vehicles.filter(v => v.registration.toLowerCase().includes(q) || v.model.toLowerCase().includes(q) || v.manufacturer.toLowerCase().includes(q)).slice(0, 4).map(v => ({
      type: 'vehicle' as const, id: v.id, label: v.registration, sub: `${v.manufacturer} ${v.model}`, to: `/fleet/${v.id}`,
    })),
    ...drivers.filter(d => d.name.toLowerCase().includes(q)).slice(0, 3).map(d => ({
      type: 'driver' as const, id: d.id, label: d.name, sub: `Driver · ${d.currentLocationName}`, to: `/drivers/${d.id}`,
    })),
    ...shipments.filter(s => s.id.toLowerCase().includes(q) || s.customer.toLowerCase().includes(q)).slice(0, 3).map(s => ({
      type: 'shipment' as const, id: s.id, label: s.id, sub: `${s.pickup} → ${s.destination}`, to: `/shipments/${s.id}`,
    })),
  ];

  // Special queries
  if (q === 'maintenance' && results.length === 0) {
    results.push({ type: 'shipment', id: 'nav-maintenance', label: 'Maintenance', sub: 'Go to Predictive Maintenance', to: '/maintenance' });
  }

  const handleSelect = (to: string) => {
    navigate(to);
    setOpen(false);
    setQuery('');
  };

  const icons = { vehicle: Truck, driver: Users, shipment: Package };

  return (
    <div className="relative w-full max-w-sm min-w-0" ref={ref}>
      <div
        className="flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors"
        style={{
          background: focused ? 'var(--card)' : 'var(--muted)',
          borderColor: focused ? 'var(--primary)' : 'var(--border)',
        }}
      >
        <Search size={15} style={{ color: 'var(--muted-fg)' }} />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search vehicles, drivers, shipments…"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => { setFocused(true); setOpen(true); }}
          onBlur={() => setFocused(false)}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          style={{ color: 'var(--fg)' }}
          aria-label="Global search"
        />
        {query ? (
          <button onClick={() => { setQuery(''); setOpen(false); }} style={{ color: 'var(--muted-fg)' }}>
            <X size={14} />
          </button>
        ) : (
          <kbd className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 text-xs rounded border font-mono" style={{ color: 'var(--muted-fg)', borderColor: 'var(--border)', background: 'var(--bg)' }}>
            ⌘K
          </kbd>
        )}
      </div>

      {open && results.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 mt-1 rounded-xl border shadow-xl z-50 overflow-hidden fade-in"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          {results.map(r => {
            const Icon = icons[r.type];
            return (
              <button
                key={r.id}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[var(--muted)]"
                onClick={() => handleSelect(r.to)}
              >
                <span className="p-1.5 rounded-lg" style={{ background: 'var(--muted)' }}>
                  <Icon size={14} style={{ color: 'var(--primary)' }} />
                </span>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{r.label}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{r.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NotificationBell() {
  const { getUnacknowledgedCount, setNotificationCenterOpen, notificationCenterOpen } = useFleetStore();
  const count = getUnacknowledgedCount();
  return (
    <button
      onClick={() => setNotificationCenterOpen(!notificationCenterOpen)}
      className="relative p-2 rounded-lg transition-colors"
      style={{ color: 'var(--muted-fg)' }}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      aria-label={`Notifications (${count} unread)`}
    >
      <Bell size={18} />
      {count > 0 && (
        <span
          className="absolute top-1 right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold leading-none"
          style={{ background: '#ef4444', color: '#fff', fontSize: '9px' }}
        >
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  );
}

function DemoBadge() {
  const { setDemoPanelOpen, demoPanelOpen } = useFleetStore();
  return (
    <button
      onClick={() => setDemoPanelOpen(!demoPanelOpen)}
      className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors"
      style={{
        background: 'rgba(37,99,235,0.08)',
        color: 'var(--primary)',
        borderColor: 'rgba(37,99,235,0.2)',
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
      DEMO
    </button>
  );
}

function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-colors"
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'var(--primary)', color: '#fff' }}>
          SG
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-medium leading-none" style={{ color: 'var(--fg)' }}>Shubham Gaikwad</p>
          <p className="text-xs leading-none mt-0.5" style={{ color: 'var(--muted-fg)' }}>Fleet Manager</p>
        </div>
        <ChevronDown className="hidden sm:block" size={14} style={{ color: 'var(--muted-fg)' }} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 rounded-xl border shadow-xl py-1 z-50 fade-in" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <button className="w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors" style={{ color: 'var(--fg)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            onClick={() => { navigate('/settings'); setOpen(false); }}>
            <User size={14} /> Profile & Settings
          </button>
          <div className="h-px my-1" style={{ background: 'var(--border)' }} />
          <button className="w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors" style={{ color: '#ef4444' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            onClick={() => { navigate('/login'); setOpen(false); }}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Topbar() {
  const location = useLocation();
  const path = location.pathname;
  const title = PATH_MATCH(path);

  return (
    <header
      className="flex items-center gap-2 sm:gap-4 px-3 sm:px-4 py-3 border-b flex-shrink-0"
      style={{ background: 'var(--bg)', borderColor: 'var(--border)', height: 'var(--header-h)' }}
    >
      {/* Page title */}
      <div className="flex-1 sm:flex-none min-w-0">
        <h1 className="text-base font-semibold truncate" style={{ color: 'var(--fg)' }}>{title}</h1>
      </div>

      {/* Search — center */}
      <div className="hidden sm:flex flex-1 justify-center min-w-0">
        <CommandSearch />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <DemoBadge />
        <ThemeToggle />
        <NotificationBell />
        <div className="w-px h-5 mx-1" style={{ background: 'var(--border)' }} />
        <ProfileMenu />
      </div>
    </header>
  );
}

function PATH_MATCH(path: string): string {
  if (path.startsWith('/fleet/')) return 'Vehicle Details';
  if (path.startsWith('/drivers/')) return 'Driver Details';
  if (path.startsWith('/shipments/new')) return 'New Shipment';
  if (path.startsWith('/shipments/')) return 'Shipment Details';
  return PAGE_TITLES[path] ?? 'FleetPilot';
}
