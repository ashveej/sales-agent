import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Zap, RotateCcw } from 'lucide-react';
import { sendChatMessage } from '../hooks/useApi';

const SESSION_ID = 'rep_' + Math.random().toString(36).slice(2, 8);

async function fetchMode() {
  try {
    const res = await fetch('/api/mode');
    return await res.json();
  } catch { return { mode: 'mock', message: 'API server not reachable — run: uvicorn api.main:app --reload' }; }
}

const QUICK_PROMPTS = [
  "What are my most urgent tasks today?",
  "Which deals are at risk right now?",
  "Summarize my email signals",
  "Tell me about the Acme Corp deal",
  "Summarize my call with BrightStar",
  "What should I prioritize this morning?",
];

const s = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    zIndex: 100, display: 'flex', justifyContent: 'flex-end',
  },
  panel: {
    width: 400, height: '100vh', background: 'var(--bg-surface)',
    borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
    animation: 'slideIn 0.25s ease',
  },
  header: {
    padding: '16px 20px', borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', gap: 10,
  },
  headerIcon: {
    width: 30, height: 30, borderRadius: 8, background: 'var(--amber)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', flexShrink: 0,
  },
  headerTitle: { fontSize: 14, fontWeight: 600, flex: 1 },
  headerSub:   { fontSize: 11, color: 'var(--text-muted)', marginTop: 1 },
  closeBtn: {
    padding: 6, border: '1px solid var(--border)', borderRadius: 6,
    background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer',
  },

  messages: { flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 },

  bubble: (role) => ({
    maxWidth: '88%',
    alignSelf: role === 'user' ? 'flex-end' : 'flex-start',
    background: role === 'user' ? 'var(--amber-dim)' : 'var(--bg-elevated)',
    border: `1px solid ${role === 'user' ? 'var(--amber-border)' : 'var(--border)'}`,
    borderRadius: role === 'user' ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
    padding: '10px 14px',
    fontSize: 13,
    color: role === 'user' ? 'var(--amber)' : 'var(--text-primary)',
    lineHeight: 1.6,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  }),
  agentLabel: { fontSize: 10, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 },

  typing: {
    alignSelf: 'flex-start', display: 'flex', gap: 4, padding: '10px 14px',
    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    borderRadius: '4px 14px 14px 14px',
  },
  dot: (delay) => ({
    width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)',
    animation: `pulse-dot 1.2s ${delay}s infinite`,
  }),

  quickSection: { padding: '12px 20px', borderTop: '1px solid var(--border)' },
  quickLabel:   { fontSize: 10, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' },
  quickGrid:    { display: 'flex', flexWrap: 'wrap', gap: 5 },
  quickBtn: {
    fontSize: 11, padding: '4px 10px', borderRadius: 20,
    border: '1px solid var(--border)', background: 'transparent',
    color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'var(--font-sans)',
    transition: 'all 0.15s',
  },

  inputRow: {
    padding: '12px 20px 16px', borderTop: '1px solid var(--border)',
    display: 'flex', gap: 8,
  },
  input: {
    flex: 1, padding: '10px 14px', borderRadius: 10,
    border: '1px solid var(--border)', background: 'var(--bg-elevated)',
    color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: 13,
    outline: 'none', resize: 'none',
  },
  sendBtn: (disabled) => ({
    padding: '10px 14px', borderRadius: 10,
    border: '1px solid var(--amber-border)',
    background: disabled ? 'var(--bg-elevated)' : 'var(--amber-dim)',
    color: disabled ? 'var(--text-muted)' : 'var(--amber)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 500,
    transition: 'all 0.15s',
    flexShrink: 0,
  }),
};

const WELCOME = {
  role: 'agent',
  content: "Hi! I'm your Sales Agent. I have full context on your pipeline, tasks, emails, and call transcripts.\n\nAsk me anything — \"What's most urgent today?\", \"Which deals are at risk?\", or \"Draft a follow-up to Acme Corp\"."
};

export default function ChatPanel({ onClose }) {
  const [messages,   setMessages]  = useState([WELCOME]);
  const [input,      setInput]     = useState('');
  const [loading,    setLoading]   = useState(false);
  const [agentMode,  setAgentMode] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => { fetchMode().then(setAgentMode); }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);
    try {
      const res = await sendChatMessage(SESSION_ID, msg);
      setMessages(prev => [...prev, { role: 'agent', content: res.reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'agent', content: '⚠️ Could not reach the agent. Make sure the API server is running at localhost:8000.' }]);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setMessages([WELCOME]);
    setInput('');
  };

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <style>{`@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }`}</style>
      <div style={s.panel}>
        <div style={s.header}>
          <div style={s.headerIcon}><Zap size={14} strokeWidth={2.5} /></div>
          <div style={{ flex: 1 }}>
            <div style={s.headerTitle}>Sales Agent</div>
            <div style={s.headerSub}>
              {agentMode?.mode === 'live' ? '🟢 Live · Claude API' : '🟡 Mock mode · no API key'}
            </div>
          </div>
          <button style={s.closeBtn} onClick={reset} title="Reset conversation"><RotateCcw size={13} /></button>
          <button style={{ ...s.closeBtn, marginLeft: 4 }} onClick={onClose}><X size={14} /></button>
        </div>

        <div style={s.messages}>
          {messages.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '88%' }}>
              {m.role === 'agent' && (
                <div style={s.agentLabel}><Zap size={9} color="var(--amber)" /> Agent</div>
              )}
              <div style={s.bubble(m.role)}>{m.content}</div>
            </div>
          ))}
          {loading && (
            <div>
              <div style={s.agentLabel}><Zap size={9} color="var(--amber)" /> Agent is thinking…</div>
              <div style={s.typing}>
                <div style={s.dot(0)} /><div style={s.dot(0.2)} /><div style={s.dot(0.4)} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div style={s.quickSection}>
          <div style={s.quickLabel}>Quick prompts</div>
          <div style={s.quickGrid}>
            {QUICK_PROMPTS.map((p, i) => (
              <button key={i} style={s.quickBtn} onClick={() => send(p)}
                onMouseEnter={e => { e.target.style.background = 'var(--bg-elevated)'; e.target.style.color = 'var(--text-primary)'; }}
                onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--text-secondary)'; }}>
                {p.length > 30 ? p.slice(0, 30) + '…' : p}
              </button>
            ))}
          </div>
        </div>

        <div style={s.inputRow}>
          <textarea
            style={s.input}
            rows={1}
            placeholder="Ask anything about your day…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          />
          <button style={s.sendBtn(!input.trim() || loading)} onClick={() => send()}>
            <Send size={14} /> Send
          </button>
        </div>
      </div>
    </div>
  );
}
