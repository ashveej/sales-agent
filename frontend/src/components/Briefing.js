import React from 'react';
import { AlertTriangle, TrendingUp, Mail, CheckSquare, Clock, ArrowRight } from 'lucide-react';

const s = {
  page: { padding: '28px 32px', overflowY: 'auto', flex: 1 },
  greeting: { marginBottom: 28 },
  greetingText: { fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.4px' },
  greetingSub: { fontSize: 13, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-mono)' },

  metrics: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 },
  metricCard: (accent) => ({
    background: 'var(--bg-surface)',
    border: `1px solid ${accent ? accent + '33' : 'var(--border)'}`,
    borderRadius: 'var(--radius-lg)',
    padding: '16px 18px',
    borderTop: accent ? `2px solid ${accent}` : '2px solid transparent',
  }),
  metricLabel: { fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', fontWeight: 500 },
  metricVal:   { fontSize: 26, fontWeight: 600, marginTop: 6, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' },
  metricSub:   { fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 },

  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 },
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 18px', borderBottom: '1px solid var(--border)',
  },
  cardTitle: { fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 7, textTransform: 'uppercase', letterSpacing: '0.5px' },
  cardBody:  { padding: '10px 0' },

  taskRow: {
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '9px 18px', cursor: 'pointer', transition: 'background 0.1s',
  },
  dot: (color) => ({ width: 7, height: 7, borderRadius: '50%', background: color, marginTop: 6, flexShrink: 0 }),
  taskText: { fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.4 },
  taskMeta: { fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'var(--font-mono)' },

  badge: (type) => {
    const map = {
      overdue:  { bg: 'var(--red-dim)',    color: 'var(--red)',   label: 'Overdue' },
      pending:  { bg: 'var(--blue-dim)',   color: 'var(--blue)',  label: 'Due today' },
      completed:{ bg: 'var(--green-dim)',  color: 'var(--green)', label: 'Done' },
    };
    const t = map[type] || map.pending;
    return { background: t.bg, color: t.color, padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 500, whiteSpace: 'nowrap' };
  },

  emailRow: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 18px', borderBottom: '1px solid var(--border)',
  },
  avatar: (color) => ({
    width: 30, height: 30, borderRadius: '50%',
    background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 600, flexShrink: 0,
  }),
  signalPill: (type) => {
    const map = {
      at_risk:            { bg: 'var(--red-dim)',    color: 'var(--red)',    label: 'At risk' },
      expansion:          { bg: 'var(--green-dim)',  color: 'var(--green)',  label: 'Expansion' },
      waiting_on_rep:     { bg: 'var(--amber-dim)',  color: 'var(--amber)', label: 'Waiting' },
      positive_engagement:{ bg: 'var(--blue-dim)',   color: 'var(--blue)',   label: 'Positive' },
      technical_question: { bg: 'var(--purple-dim)', color: 'var(--purple)',label: 'Technical' },
    };
    const t = map[type] || { bg: 'var(--blue-dim)', color: 'var(--blue)', label: type };
    return { background: t.bg, color: t.color, padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 500, whiteSpace: 'nowrap', label: t.label };
  },

  riskCard: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--red-dim)',
    borderLeft: '3px solid var(--red)',
    borderRadius: 'var(--radius-lg)',
    padding: '16px 20px',
  },
  riskTitle: { fontSize: 12, fontWeight: 600, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 },
  riskRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  riskName: { fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' },
  riskReason: { fontSize: 11, color: 'var(--text-muted)', marginTop: 2 },
  riskAmt: { fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--amber)', fontWeight: 500 },
};

const PRIORITY_COLOR = { high: 'var(--red)', medium: 'var(--amber)', low: 'var(--text-muted)' };
const AVATAR_COLORS  = ['#1e3a5f', '#2a3a1e', '#3a1e1e', '#2a1e3a', '#1e3a3a'];
const initials = (name) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

function fmt(n) { return n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n}`; }

export default function Briefing({ briefing, emails, tasks }) {
  if (!briefing) return (
    <div style={s.page}>
      {[...Array(4)].map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 80, marginBottom: 12, borderRadius: 14 }} />
      ))}
    </div>
  );

  const topTasks  = tasks.filter(t => t.status !== 'completed').slice(0, 4);
  const topEmails = emails.slice(0, 4);
  const atRisk    = briefing.pipeline?.at_risk_deals || [];
  const pipeline  = briefing.pipeline;
  const taskStats = briefing.tasks;

  return (
    <div style={s.page}>
      <div style={s.greeting} className="fade-up">
        <div style={s.greetingText}>Good morning, {briefing.rep_name?.split(' ')[0]} 👋</div>
        <div style={s.greetingSub}>{new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })} · {taskStats?.total} tasks today</div>
      </div>

      <div style={s.metrics}>
        {[
          { label: 'Pipeline', val: fmt(pipeline?.total_value || 0), sub: `${pipeline?.opportunity_count} open deals`, accent: 'var(--amber)' },
          { label: 'Tasks today', val: taskStats?.total || 0, sub: `${taskStats?.overdue?.length || 0} overdue`, accent: taskStats?.overdue?.length ? 'var(--red)' : null },
          { label: 'Emails flagged', val: taskStats ? briefing.emails?.flagged_count : 0, sub: `${briefing.emails?.flagged?.filter(e => e.signal === 'at_risk').length || 0} at-risk signal`, accent: 'var(--blue)' },
          { label: 'At-risk deals', val: pipeline?.at_risk_count || 0, sub: 'Need attention', accent: pipeline?.at_risk_count ? 'var(--red)' : null },
        ].map(({ label, val, sub, accent }, i) => (
          <div key={i} style={s.metricCard(accent)} className={`fade-up-${i + 1}`}>
            <div style={s.metricLabel}>{label}</div>
            <div style={s.metricVal}>{val}</div>
            <div style={s.metricSub}>{sub}</div>
          </div>
        ))}
      </div>

      <div style={s.grid} className="fade-up-2">
        {/* Tasks */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <span style={s.cardTitle}><CheckSquare size={13} /> Today's tasks</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{topTasks.length} shown</span>
          </div>
          <div style={s.cardBody}>
            {topTasks.map((t, i) => (
              <div key={t.id} style={{ ...s.taskRow, background: 'transparent' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div style={s.dot(PRIORITY_COLOR[t.priority])} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={s.taskText}>{t.title}</div>
                  <div style={s.taskMeta}>{t.contact_company || 'Internal'} · {t.type}</div>
                </div>
                <span style={s.badge(t.status)}>{t.status === 'overdue' ? 'Overdue' : t.status === 'completed' ? 'Done' : 'Today'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Emails */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <span style={s.cardTitle}><Mail size={13} /> Email signals</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{topEmails.length} flagged</span>
          </div>
          <div style={s.cardBody}>
            {topEmails.map((e, i) => {
              const pill = s.signalPill(e.signal);
              return (
                <div key={e.id} style={s.emailRow}>
                  <div style={s.avatar(AVATAR_COLORS[i % AVATAR_COLORS.length])}>
                    <span style={{ color: '#aac', fontSize: 10 }}>{initials(e.from)}</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>{e.from} · <span style={{ color: 'var(--text-muted)' }}>{e.company}</span></div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.subject}</div>
                  </div>
                  <span style={pill}>{pill.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* At risk */}
      {atRisk.length > 0 && (
        <div style={s.riskCard} className="fade-up-3">
          <div style={s.riskTitle}><AlertTriangle size={13} /> At-risk deals</div>
          {atRisk.map((d, i) => (
            <div key={i} style={s.riskRow}>
              <div>
                <div style={s.riskName}>{d.name}</div>
                <div style={s.riskReason}>{d.reason}</div>
              </div>
              <div style={s.riskAmt}>{fmt(d.amount)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
