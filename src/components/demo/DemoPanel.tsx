import { useRef, useEffect } from 'react';
import { X, Play, Pause, Zap, AlertTriangle, Fuel, Wrench, RotateCcw } from 'lucide-react';
import { useFleetStore } from '../../store/useFleetStore';
import { cn } from '../../lib/utils';

export default function DemoPanel() {
  const {
    demoPanelOpen, setDemoPanelOpen,
    simulation, setSimulationSpeed, pauseSimulation, resumeSimulation,
    simulateBreakdown, simulateDelay, simulateLowFuel, simulateMaintenanceAlert, resetDemoData,
  } = useFleetStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        const badge = document.querySelector('[data-demo-badge]');
        if (badge && badge.contains(e.target as Node)) return;
        setDemoPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!demoPanelOpen) return null;

  return (
    <div
      ref={ref}
      className="fixed top-14 right-4 w-80 z-50 rounded-2xl border shadow-2xl overflow-hidden fade-in"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h2 className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Demo Controls</h2>
          <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>Simulated telemetry</p>
        </div>
        <button
          onClick={() => setDemoPanelOpen(false)}
          className="p-1.5 rounded-lg transition-colors"
          style={{ color: 'var(--muted-fg)' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <X size={15} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Simulation control */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted-fg)' }}>Simulation</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => simulation.running ? pauseSimulation() : resumeSimulation()}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{ background: simulation.running ? '#10b981' : 'var(--muted)', color: simulation.running ? '#fff' : 'var(--fg)' }}
            >
              {simulation.running ? <><Play size={14} /> Running</> : <><Pause size={14} /> Paused</>}
            </button>
            <div className="flex gap-1">
              {([1, 2, 5] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setSimulationSpeed(s)}
                  className={cn('px-3 py-2 rounded-xl text-sm font-semibold transition-colors')}
                  style={{
                    background: simulation.speed === s ? 'var(--primary)' : 'var(--muted)',
                    color: simulation.speed === s ? '#fff' : 'var(--fg)',
                  }}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Demo events */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted-fg)' }}>Simulate Events</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => { simulateBreakdown(); setDemoPanelOpen(false); }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-sm transition-colors border"
              style={{ background: 'rgba(239,68,68,0.06)', borderColor: 'rgba(239,68,68,0.2)', color: '#ef4444' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.06)')}
            >
              <Zap size={14} />
              <span>Breakdown</span>
            </button>
            <button
              onClick={() => { simulateDelay(); setDemoPanelOpen(false); }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-sm transition-colors border"
              style={{ background: 'rgba(245,158,11,0.06)', borderColor: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(245,158,11,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(245,158,11,0.06)')}
            >
              <AlertTriangle size={14} />
              <span>Delay</span>
            </button>
            <button
              onClick={() => { simulateLowFuel(); setDemoPanelOpen(false); }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-sm transition-colors border"
              style={{ background: 'rgba(249,115,22,0.06)', borderColor: 'rgba(249,115,22,0.2)', color: '#f97316' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(249,115,22,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(249,115,22,0.06)')}
            >
              <Fuel size={14} />
              <span>Low Fuel</span>
            </button>
            <button
              onClick={() => { simulateMaintenanceAlert(); setDemoPanelOpen(false); }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-sm transition-colors border"
              style={{ background: 'rgba(99,102,241,0.06)', borderColor: 'rgba(99,102,241,0.2)', color: '#6366f1' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(99,102,241,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(99,102,241,0.06)')}
            >
              <Wrench size={14} />
              <span>Maintenance</span>
            </button>
          </div>
        </div>

        {/* Reset */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            onClick={() => {
              if (confirm('Reset all demo data to the original seed state? This cannot be undone.')) {
                resetDemoData();
                setDemoPanelOpen(false);
              }
            }}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium border transition-colors"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-fg)', background: 'transparent' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <RotateCcw size={14} />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
