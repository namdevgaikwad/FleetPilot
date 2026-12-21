import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, MapPin, Truck, Package, Route,
  Users, Wrench, BarChart3, Bell, Settings, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useFleetStore } from '../../store/useFleetStore';
import { cn } from '../../lib/utils';
import BrandLogo from '../ui/BrandLogo';

const NAV_MAIN = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/live-tracking', icon: MapPin, label: 'Live Tracking' },
  { to: '/fleet', icon: Truck, label: 'Fleet' },
  { to: '/shipments', icon: Package, label: 'Shipments' },
  { to: '/routes', icon: Route, label: 'Route Optimization' },
];

const NAV_OPERATIONS = [
  { to: '/drivers', icon: Users, label: 'Drivers' },
  { to: '/maintenance', icon: Wrench, label: 'Maintenance' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/alerts', icon: Bell, label: 'Alerts', badge: true },
];

const NAV_SYSTEM = [
  { to: '/settings', icon: Settings, label: 'Settings' },
];

function NavItem({
  to, icon: Icon, label, badge, collapsed, count,
}: {
  to: string; icon: React.ElementType; label: string;
  badge?: boolean; collapsed: boolean; count?: number;
}) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors relative',
          'focus-visible:outline-2 focus-visible:outline-offset-2',
          isActive
            ? 'text-white'
            : 'hover:text-white',
          collapsed ? 'justify-center' : '',
        )
      }
      style={({ isActive }) => ({
        background: isActive ? 'var(--sidebar-active)' : 'transparent',
        color: isActive ? '#fff' : 'var(--sidebar-fg)',
      })}
    >
      {({ isActive }) => (
        <>
          <span
            className="transition-colors"
            style={{ color: isActive ? '#fff' : 'var(--sidebar-fg)' }}
          >
            <Icon size={18} />
          </span>
          {!collapsed && <span className="truncate flex-1">{label}</span>}
          {badge && count && count > 0 && (
            <span
              className={cn('text-xs font-semibold rounded-full px-1.5 py-0.5 min-w-5 text-center leading-none', collapsed ? 'absolute top-1 right-1' : '')}
              style={{ background: '#ef4444', color: '#fff', fontSize: '10px' }}
            >
              {count > 9 ? '9+' : count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) return <div className="h-px mx-2 my-2" style={{ background: 'var(--sidebar-hover)' }} />;
  return (
    <p className="px-3 text-xs font-semibold uppercase tracking-widest mt-4 mb-1" style={{ color: '#475569' }}>
      {label}
    </p>
  );
}

export default function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, getUnacknowledgedCount } = useFleetStore();
  const unread = getUnacknowledgedCount();

  useEffect(() => {
    if (window.matchMedia('(max-width: 1024px)').matches && !sidebarCollapsed) {
      setSidebarCollapsed(true);
    }
  }, []);

  return (
    <aside
      className="sidebar-width flex flex-col h-full border-r overflow-hidden flex-shrink-0"
      style={{
        width: sidebarCollapsed ? 72 : 248,
        background: 'var(--sidebar)',
        borderColor: 'rgba(255,255,255,0.05)',
      }}
    >
      {/* Logo */}
      <div
        className={cn(
          'flex items-center justify-center border-b flex-shrink-0 px-3',
        )}
        style={{ borderColor: 'rgba(255,255,255,0.06)', height: 'var(--header-h)' }}
      >
        <BrandLogo
          compact={sidebarCollapsed}
          className={cn(
            'rounded-lg',
            sidebarCollapsed ? 'h-11 w-11' : 'h-12 max-w-full',
          )}
        />
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <SectionLabel label="Main" collapsed={sidebarCollapsed} />
        <div className="space-y-0.5">
          {NAV_MAIN.map(item => (
            <NavItem key={item.to} {...item} collapsed={sidebarCollapsed} />
          ))}
        </div>

        <SectionLabel label="Operations" collapsed={sidebarCollapsed} />
        <div className="space-y-0.5">
          {NAV_OPERATIONS.map(item => (
            <NavItem key={item.to} {...item} collapsed={sidebarCollapsed} count={item.badge ? unread : undefined} />
          ))}
        </div>

        <SectionLabel label="System" collapsed={sidebarCollapsed} />
        <div className="space-y-0.5">
          {NAV_SYSTEM.map(item => (
            <NavItem key={item.to} {...item} collapsed={sidebarCollapsed} />
          ))}
        </div>
      </nav>

      {/* Collapse button */}
      <div className="p-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm"
          style={{ color: 'var(--sidebar-fg)', background: 'transparent' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--sidebar-hover)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed
            ? <ChevronRight size={16} />
            : <>
                <ChevronLeft size={16} />
                <span>Collapse</span>
              </>
          }
        </button>
      </div>
    </aside>
  );
}
