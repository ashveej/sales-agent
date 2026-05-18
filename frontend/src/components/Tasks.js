import React, { useState } from 'react';
import { CheckCircle, Circle, AlertCircle, Clock } from 'lucide-react';

const FILTERS = ['all','high','medium','low'];
const STATUS_FILTERS = ['all','overdue','pending','completed'];

const PRIORITY_COLOR = { high: 'var(--red)', medium: 'var(--amber)', low: 'var(--green)' };
const PRIORITY_BG    = { high: 'var(--red-dim)', medium: 'var(--amber-dim)', low: 'var(--green-dim)' };
const TYPE_LABEL     = { follow_up:'Follow-up', meeting_prep:'Meeting prep', proposal:'Proposal', admin:'Admin', email:'Email' };

const s = {
  page: { padding: '28px 32px', overflowY: 'auto', flex: 1 },
  header: { marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: 600, letterSpacing: '-0.3px' },
  filters: { display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' },
  filterBtn: (active) => ({
    padding: '5px 12px', borderRadius: 20, border: `1px solid ${active ? 'var(--amber)' : 'var(--border)'}`,
    background: active ? 'var(--amber-dim)' : 'transparent',
    color: active ? 'var(--amber)' : 'var(--text-secondary)',
    cursor: 'pointer', fontSize: 12, fontWeight: 500, fontFamily: 'var(--font-sans)',
    transition: 'all 0.15s',
  }),
  taskCard: (status) => ({
    display: 'flex', alignItems: 'flex-start', gap: 14,
    padding: '16px 20px',
    background: 'var(--bg-surface)',
    border: `1px solid ${status === 'overdue' ? 'rgba(248,81,73,0.2)' : 'var(--border)'}`,
    borderRadius: 'var(--radius-md)',
    marginBottom: 8,
    opacity: status === 'completed' ? 0.6 : 1,
    transition: 'all 0.15s',
  }),
  iconWrap: (status) => ({
    color: status === 'completed' ? 'var(--green)' : status === 'overdue' ? 'var(--red)' : 'var(--text-muted)',
    marginTop: 1, flexShrink: 0,
  }),
  taskTitle: (done) => ({
    fontSize: 14, fontWeight: 500, color: 'var(--text-primary)',
    textDecoration: done ? 'line-through' : 'none',
    marginBottom: 4,
  }),
  meta: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 4 },
  pill: (color, bg) => ({ background: bg, color, padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 500 }),
  note: { fontSize: 11, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.5 },
};

function TaskIcon({ status }) {
  if (status === 'completed') return <CheckCircle size={17} />;
  if (status === 'overdue')   return <AlertCircle size={17} />;
  return <Circle size={17} />;
}

export default function Tasks({ tasks }) {
  const [priority, setPriority] = useState('all');
  const [status,   setStatus]   = useState('all');

  const filtered = tasks.filter(t =>
    (priority === 'all' || t.priority === priority) &&
    (status   === 'all' || t.status   === status)
  );

  return (
    <div style={s.page}>
      <div style={s.header} className="fade-up">
        <div style={s.title}>Tasks</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {filtered.length} tasks
        </div>
      </div>

      <div style={s.filters} className="fade-up-1">
        <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center', marginRight: 4 }}>Priority:</span>
        {FILTERS.map(f => (
          <button key={f} style={s.filterBtn(priority === f)} onClick={() => setPriority(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center', marginLeft: 8, marginRight: 4 }}>Status:</span>
        {STATUS_FILTERS.map(f => (
          <button key={f} style={s.filterBtn(status === f)} onClick={() => setStatus(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="fade-up-2">
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 13 }}>
            No tasks match these filters
          </div>
        )}
        {filtered.map(t => (
          <div key={t.id} style={s.taskCard(t.status)}>
            <div style={s.iconWrap(t.status)}><TaskIcon status={t.status} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={s.taskTitle(t.status === 'completed')}>{t.title}</div>
              <div style={s.meta}>
                <span style={s.pill(PRIORITY_COLOR[t.priority], PRIORITY_BG[t.priority])}>
                  {t.priority}
                </span>
                <span style={s.pill('var(--text-secondary)', 'var(--bg-elevated)')}>
                  {TYPE_LABEL[t.type] || t.type}
                </span>
                {t.contact_company && (
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {t.contact_company}
                  </span>
                )}
                {t.opportunity_amount && (
                  <span style={{ fontSize: 11, color: 'var(--amber)', fontFamily: 'var(--font-mono)' }}>
                    ${(t.opportunity_amount/1000).toFixed(0)}K
                  </span>
                )}
              </div>
              {t.notes && <div style={s.note}>{t.notes}</div>}
            </div>
            <div style={{ fontSize: 11, color: t.status === 'overdue' ? 'var(--red)' : 'var(--text-muted)', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}>
              <Clock size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
              {t.due_date}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
