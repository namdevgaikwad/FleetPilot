import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { X, Send, Bot, User, Loader2 } from 'lucide-react';
import { useFleetStore } from '../../store/useFleetStore';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  loading?: boolean;
}

function getContextResponse(query: string, store: ReturnType<typeof useFleetStore.getState>, path: string): string {
  const q = query.toLowerCase();
  const { vehicles, drivers, shipments, alerts, maintenance } = store;

  const enRoute = vehicles.filter(v => v.status === 'en-route');
  const idle = vehicles.filter(v => v.status === 'idle');
  const maintenanceV = vehicles.filter(v => v.status === 'maintenance');
  const delayed = shipments.filter(s => s.status === 'delayed' || s.status === 'at-risk');
  const criticalMaint = maintenance.filter(m => m.riskLevel === 'critical' || m.riskLevel === 'high');
  const unackAlerts = alerts.filter(a => !a.acknowledged && !a.resolved);

  if (q.includes('maintenance') || q.includes('service')) {
    const critical = criticalMaint.length;
    const names = criticalMaint.slice(0, 3).map(m => {
      const v = vehicles.find(v2 => v2.id === m.vehicleId);
      return v ? `${v.registration} (${m.predictedIssue}, ${m.confidence}% confidence)` : m.vehicleId;
    });
    return `I've identified **${critical} vehicles** with high or critical maintenance risk:\n\n${names.map(n => `• ${n}`).join('\n')}\n\nI recommend scheduling service for these vehicles within the next 24–48 hours. Would you like me to show the detailed maintenance report?`;
  }

  if (q.includes('delayed') || q.includes('delay')) {
    const names = delayed.slice(0, 4).map(s => `• **${s.id}** — ${s.pickup} → ${s.destination} (${s.delayMinutes ? s.delayMinutes + ' min late' : 'at risk'})`);
    return `Currently **${delayed.length} shipments** are delayed or at risk:\n\n${names.join('\n')}\n\nThe primary causes are traffic congestion and the breakdown on V18 at Katraj Tunnel. Shall I suggest alternative routes or reassign the affected shipments?`;
  }

  if (q.includes('idle') || q.includes('available')) {
    const names = idle.slice(0, 5).map(v => {
      const d = drivers.find(dr => dr.vehicleId === v.id);
      return `• **${v.registration}** (${v.manufacturer} ${v.model}) — ${v.currentLocationName} — Driver: ${d?.name ?? 'Unassigned'}`;
    });
    return `There are **${idle.length} idle vehicles** currently:\n\n${names.join('\n')}\n\nThese vehicles are available for new shipment assignments. Would you like me to suggest the best match for a pending shipment?`;
  }

  if (q.includes('active') || q.includes('how many')) {
    return `Current fleet status:\n\n• **${enRoute.length} En Route** — actively delivering\n• **${idle.length} Idle** — available for assignment\n• **${maintenanceV.length} In Maintenance**\n• **${vehicles.filter(v => v.status === 'offline').length} Offline**\n\nFleet utilization is at **86%**. ${unackAlerts.length} unacknowledged alerts require your attention.`;
  }

  if (q.includes('alert') || q.includes('urgent')) {
    const criticalAlerts = unackAlerts.filter(a => a.category === 'critical');
    return `You have **${unackAlerts.length} unacknowledged alerts** — ${criticalAlerts.length} critical.\n\nMost urgent:\n${criticalAlerts.slice(0, 3).map(a => `• 🔴 **${a.title}** — ${a.message.slice(0, 80)}…`).join('\n')}\n\nI recommend addressing the critical alerts immediately. Shall I navigate you to the Alert Center?`;
  }

  if (q.includes('fuel') || q.includes('low fuel')) {
    const lowFuel = vehicles.filter(v => v.fuelType !== 'electric' && v.fuelPercent < 25);
    return `**${lowFuel.length} vehicles** have low fuel (< 25%):\n\n${lowFuel.map(v => `• **${v.registration}** — ${v.fuelPercent.toFixed(0)}% fuel remaining`).join('\n')}\n\nRecommended action: Dispatch refuelling for vehicles currently en route.`;
  }

  if (q.includes('summary') || q.includes('today') || q.includes('overview')) {
    return `**Fleet Operations Summary — Today**\n\n📦 **Shipments:** ${shipments.filter(s => ['in-transit','delayed','at-risk'].includes(s.status)).length} active, ${delayed.length} delayed\n🚛 **Vehicles:** ${enRoute.length} en route, ${idle.length} idle, ${maintenanceV.length} in maintenance\n⚠️ **Alerts:** ${unackAlerts.length} requiring attention\n🔧 **Maintenance:** ${criticalMaint.length} high/critical risk vehicles\n\nKey action items:\n1. Address ${alerts.filter(a => a.category === 'critical' && !a.resolved).length} critical alerts\n2. Check V09 engine temperature (currently 94°C)\n3. Reassign shipment SH018 from broken-down V18`;
  }

  if (q.includes('breakdown') || q.includes('broken')) {
    const brokenDown = vehicles.filter(v => v.status === 'maintenance');
    return `**${brokenDown.length} vehicles** are currently in maintenance:\n\n${brokenDown.map(v => `• **${v.registration}** — Health: ${v.healthScore}/100`).join('\n')}\n\nFor V18 (breakdown at Katraj), I recommend reassigning Shipment SH018 to V05 (BharatBenz 1015R — idle at Pune Depot, sufficient payload capacity). Shall I initiate the reassignment?`;
  }

  // Default contextual response
  if (path.includes('/fleet/')) {
    return `I'm looking at the vehicle details page. I can help you understand the maintenance risk, suggest driver assignments, or analyze route performance for this vehicle. What would you like to know?`;
  }

  return `I'm your FleetPilot AI Copilot. I can help you with:\n\n• **Fleet status** — "Which vehicles are idle?"\n• **Maintenance** — "Which vehicles need service?"\n• **Shipments** — "Show delayed shipments"\n• **Alerts** — "What are the urgent alerts?"\n• **Summary** — "Give me today's summary"\n\nWhat would you like to know?`;
}

export default function CopilotPanel() {
  const { copilotOpen, setCopilotOpen } = useFleetStore();
  const location = useLocation();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello Shubham! 👋 I'm your FleetPilot AI Copilot.\n\nHow can I help you manage your fleet today? Try asking:\n• "Which vehicles need maintenance?"\n• "Show me delayed shipments"\n• "Give me today's summary"`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const SUGGESTIONS = [
    "Today's summary",
    "Vehicles needing maintenance",
    "Show delayed shipments",
    "Which vehicles are idle?",
  ];

  const sendMessage = (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg, { role: 'assistant', content: '', loading: true }]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      const state = useFleetStore.getState();
      const response = getContextResponse(text, state, location.pathname);
      setMessages(prev => prev.map((m, i) => i === prev.length - 1 ? { role: 'assistant', content: response, loading: false } : m));
      setLoading(false);
    }, 800 + Math.random() * 400);
  };

  if (!copilotOpen) return null;

  return (
    <div
      className="fixed bottom-20 right-6 w-96 rounded-2xl border shadow-2xl overflow-hidden z-50 flex flex-col fade-in"
      style={{ background: 'var(--card)', borderColor: 'var(--border)', maxHeight: '70vh' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ background: 'var(--primary)', borderColor: 'rgba(255,255,255,0.1)' }}
      >
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-white" />
          <div>
            <p className="text-sm font-semibold text-white">AI Copilot</p>
            <p className="text-xs text-white/70">Your logistics assistant</p>
          </div>
        </div>
        <button onClick={() => setCopilotOpen(false)} className="p-1 rounded-lg text-white/70 hover:text-white transition-colors">
          <X size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ background: msg.role === 'user' ? 'var(--primary)' : 'var(--muted)' }}
            >
              {msg.role === 'user' ? <User size={13} className="text-white" /> : <Bot size={13} style={{ color: 'var(--primary)' }} />}
            </div>
            <div
              className="max-w-[80%] px-3 py-2 rounded-2xl text-sm"
              style={{
                background: msg.role === 'user' ? 'var(--primary)' : 'var(--muted)',
                color: msg.role === 'user' ? '#fff' : 'var(--fg)',
                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              }}
            >
              {msg.loading ? (
                <Loader2 size={14} className="animate-spin" style={{ color: 'var(--muted-fg)' }} />
              ) : (
                <div className="whitespace-pre-line leading-relaxed" dangerouslySetInnerHTML={{
                  __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                }} />
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions */}
      {messages.length <= 1 && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              className="px-2.5 py-1 rounded-full text-xs border transition-colors"
              style={{ borderColor: 'var(--border)', color: 'var(--muted-fg)', background: 'var(--muted)' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <div
          className="flex items-center gap-2 rounded-xl border px-3 py-2"
          style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
        >
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder="Ask anything about your fleet…"
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--fg)' }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="p-1.5 rounded-lg transition-colors disabled:opacity-40"
            style={{ background: 'var(--primary)', color: '#fff' }}
          >
            <Send size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
