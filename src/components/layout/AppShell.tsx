import { useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useFleetStore } from '../../store/useFleetStore';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import NotificationCenter from './NotificationCenter';
import DemoPanel from '../demo/DemoPanel';
import CopilotPanel from '../copilot/CopilotPanel';
import { Bot } from 'lucide-react';

function SimulationEngine() {
  const { simulation, tickSimulation } = useFleetStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!simulation.running) return;

    const interval = Math.max(200, 1000 / simulation.speed);
    intervalRef.current = setInterval(() => {
      tickSimulation();
    }, interval);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [simulation.running, simulation.speed]);

  return null;
}

function CopilotFAB() {
  const { copilotOpen, setCopilotOpen } = useFleetStore();
  return (
    <button
      onClick={() => setCopilotOpen(!copilotOpen)}
      className="fixed bottom-6 right-6 w-12 h-12 rounded-full shadow-lg flex items-center justify-center z-50 transition-transform hover:scale-105 active:scale-95"
      style={{ background: 'var(--primary)', color: '#fff' }}
      aria-label="Open AI Copilot"
      title="AI Copilot"
    >
      <Bot size={20} />
    </button>
  );
}

export default function AppShell() {
  const { notificationCenterOpen } = useFleetStore();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <SimulationEngine />
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto" style={{ background: 'var(--bg)' }}>
          <Outlet />
        </main>
      </div>

      {/* Overlays */}
      {notificationCenterOpen && <NotificationCenter />}
      <DemoPanel />
      <CopilotPanel />
      <CopilotFAB />
    </div>
  );
}
