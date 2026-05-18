import React, { useState } from 'react';
import { Mail, Zap } from 'lucide-react';

const SIGNAL_META = {
  at_risk:             { label: 'At risk',    color: 'var(--red)',    bg: 'var(--red-dim)' },
  expansion:           { label: 'Expansion',  color: 'var(--green)',  bg: 'var(--green-dim)' },
  waiting_on_rep:      { label: 'Waiting',    color: 'var(--amber)',  bg: 'var(--amber-dim)' },
  positive_engagement: { label: 'Positive',   color: 'var(--blue)',   bg: 'var(--blue-dim)' },
  technical_question:  { label: 'Technical',  color: 'var(--purple)', bg: 'var(--purple-dim)' },
};

const AVATAR_BG = ['#1e3a5f','#2a3a1e','#3a1e1e','#2a1e3a','#1e3a3a'];
const initials  = (name) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

const s = {
  page:    { padding: '28px 32px', overflowY: 'auto', flex: 1 },
  header:  { marginBottom: 20, fontSize: 18, fontWeight: 600, letterSpacing: '-0.3px' },
  filters: { display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' },
  filterBtn: (active, color, bg) => ({
    padding: '5px 12px', borderRadius: 20,
    border: `1px solid ${active ? color : 'var(--border)'}`,
    background: active ? bg : 'transparent',
    color: active ? color : 'var(--text-secondary)',
    cursor: 'pointer', fontSize: 12, fontWeight: 500, fontFamily: 'var(--font-sans)',
    transition: 'all 0.15s',
  }),
  emailCard: (expanded) => ({
    background: 'var(--bg-surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', marginBottom: 10, overflow: 'hidden',
    transition: 'border-color 0.2s',
    cursor: 'pointer',
  }),
  emailHeader: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px' },
  avatar: (i) => ({
    width: 36, height: 36, borderRadius: '50%', background: AVATAR_BG[i % AVATAR_BG.length],
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 600, color: '#8ab', flexShrink: 0,
  }),
  name:    { fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' },
  company: { fontSize: 11, color: 'var(--text-muted)', marginTop: 1 },
  subject: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 },
  signalPill: (type) => {
    const m = SIGNAL_META[type] || SIGNAL_META.at_risk;
    return { background: m.bg, color: m.color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, marginLeft: 'auto', whiteSpace: 'nowrap' };
  },
  expandedBody: {
    borderTop: '1px solid var(--border)', padding: '16px 18px',
    background: 'var(--bg-elevated)',
  },
  bodyText:   { fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 14 },
  actionBox:  { background: 'var(--amber-dim)', border: '1px solid var(--amber-border)', borderRadius: 'var(--radius-md)', padding: '10px 14px' },
  actionLabel:{ fontSize: 10, color: 'var(--amber)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 },
  actionText: { fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 },
};

export default function Emails({ emails }) {
  const [filter,   setFilter]   = useState('all');
  const [expanded, setExpanded] = useState(null);

  const filtered = filter === 'all' ? emails : emails.filter(e => e.signal === filter);

  return (
    <div style={s.page}>
      <div style={s.header} className="fade-up">Email Signals</div>

      <div style={s.filters} className="fade-up-1">
        <button style={s.filterBtn(filter === 'all', 'var(--text-primary)', 'var(--bg-elevated)')} onClick={() => setFilter('all')}>
          All ({emails.length})
        </button>
        {Object.entries(SIGNAL_META).map(([key, m]) => {
          const count = emails.filter(e => e.signal === key).length;
          if (!count) return null;
          return (
            <button key={key} style={s.filterBtn(filter === key, m.color, m.bg)} onClick={() => setFilter(key)}>
              {m.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="fade-up-2">
        {filtered.map((email, i) => {
          const isOpen = expanded === email.id;
          const meta   = SIGNAL_META[email.signal] || SIGNAL_META.at_risk;
          return (
            <div key={email.id} style={{ ...s.emailCard(isOpen), borderColor: isOpen ? meta.color + '44' : 'var(--border)' }}
              onClick={() => setExpanded(isOpen ? null : email.id)}>
              <div style={s.emailHeader}>
                <div style={s.avatar(i)}>{initials(email.from)}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={s.name}>{email.from} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>· {email.company}</span></div>
                  <div style={s.subject}>{email.subject}</div>
                </div>
                <span style={s.signalPill(email.signal)}>{meta.label}</span>
              </div>

              {isOpen && (
                <div style={s.expandedBody}>
                  <div style={s.bodyText}>{email.body_preview}</div>
                  <div style={s.actionBox}>
                    <div style={s.actionLabel}><Zap size={11} /> Suggested action</div>
                    <div style={s.actionText}>{email.suggested_action}</div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 13 }}>
            No emails with this signal
          </div>
        )}
      </div>
    </div>
  );
}
