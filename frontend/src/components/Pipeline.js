import React from 'react';
import { AlertTriangle, TrendingDown, Calendar, Clock } from 'lucide-react';

const fmt = (n) => `$${(n / 1000).toFixed(0)}K`;

const STAGE_PROGRESS = { Qualification: 10, Discovery: 25, Demo: 45, Proposal: 60, Negotiation: 80, 'Closed Won': 100, 'Closed Lost': 0 };
const STAGE_COLOR    = { Negotiation: 'var(--green)', Proposal: 'var(--amber)', Demo: 'var(--blue)', Discovery: 'var(--purple)', Qualification: 'var(--text-muted)' };

const s = {
  page:    { padding: '28px 32px', overflowY: 'auto', flex: 1 },
  header:  { marginBottom: 20, fontSize: 18, fontWeight: 600, letterSpacing: '-0.3px' },
  summary: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 },
  summaryCard: {
    background: 'var(--bg-surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)', padding: '14px 16px',
  },
  summaryLabel: { fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  summaryVal:   { fontSize: 22, fontWeight: 600, marginTop: 6, fontFamily: 'var(--font-mono)' },

  riskCard: {
    background: 'var(--bg-surface)',
    border: '1px solid rgba(248,81,73,0.2)',
    borderLeft: '3px solid var(--red)',
    borderRadius: 'var(--radius-lg)',
    padding: '18px 20px',
    marginBottom: 12,
  },
  topRow:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  dealName:{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 },
  company: { fontSize: 12, color: 'var(--text-muted)' },
  amt:     { fontSize: 18, fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--amber)' },
  stage:   (stage) => ({
    fontSize: 11, padding: '2px 8px', borderRadius: 20,
    background: 'var(--bg-elevated)', color: STAGE_COLOR[stage] || 'var(--text-secondary)',
    border: `1px solid ${STAGE_COLOR[stage] || 'var(--border)'}33`,
    display: 'inline-block', marginBottom: 10,
  }),
  progressWrap: { height: 4, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden', marginBottom: 12 },
  progressFill: (stage) => ({
    height: '100%', width: `${STAGE_PROGRESS[stage] || 20}%`,
    background: STAGE_COLOR[stage] || 'var(--text-muted)', borderRadius: 2,
  }),
  reasons: { display: 'flex', flexDirection: 'column', gap: 4 },
  reasonRow: {
    display: 'flex', alignItems: 'flex-start', gap: 6,
    fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5,
  },
  metaRow: { display: 'flex', gap: 16, marginTop: 10 },
  metaItem: { display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' },
};

export default function Pipeline({ atRisk }) {
  const totalAtRisk = atRisk.reduce((s, d) => s + d.amount, 0);
  const avgDaysOut  = atRisk.length ? Math.round(atRisk.reduce((s, d) => {
    const days = Math.ceil((new Date(d.close_date) - new Date()) / 86400000);
    return s + days;
  }, 0) / atRisk.length) : 0;

  return (
    <div style={s.page}>
      <div style={s.header} className="fade-up">Pipeline Risk</div>

      <div style={s.summary} className="fade-up-1">
        <div style={s.summaryCard}>
          <div style={s.summaryLabel}>At-risk value</div>
          <div style={{ ...s.summaryVal, color: 'var(--red)' }}>{fmt(totalAtRisk)}</div>
        </div>
        <div style={s.summaryCard}>
          <div style={s.summaryLabel}>Deals flagged</div>
          <div style={s.summaryVal}>{atRisk.length}</div>
        </div>
        <div style={s.summaryCard}>
          <div style={s.summaryLabel}>Avg. days to close</div>
          <div style={s.summaryVal}>{avgDaysOut}d</div>
        </div>
      </div>

      {atRisk.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--green)', padding: '40px 0', fontSize: 13 }}>
          ✓ No at-risk deals detected
        </div>
      )}

      <div className="fade-up-2">
        {atRisk.map((deal, i) => {
          const daysToClose = Math.ceil((new Date(deal.close_date) - new Date()) / 86400000);
          return (
            <div key={i} style={s.riskCard}>
              <div style={s.topRow}>
                <div>
                  <div style={s.dealName}>{deal.name}</div>
                  <div style={s.company}>{deal.company}</div>
                </div>
                <div style={s.amt}>{fmt(deal.amount)}</div>
              </div>

              <span style={s.stage(deal.stage)}>{deal.stage}</span>
              <div style={s.progressWrap}>
                <div style={s.progressFill(deal.stage)} />
              </div>

              <div style={s.reasons}>
                {deal.risk_reasons.map((r, j) => (
                  <div key={j} style={s.reasonRow}>
                    <AlertTriangle size={11} style={{ color: 'var(--red)', marginTop: 3, flexShrink: 0 }} />
                    {r}
                  </div>
                ))}
              </div>

              <div style={s.metaRow}>
                <div style={s.metaItem}>
                  <Calendar size={11} />
                  Close: {deal.close_date}
                </div>
                <div style={{ ...s.metaItem, color: daysToClose < 14 ? 'var(--red)' : 'var(--text-muted)' }}>
                  <Clock size={11} />
                  {daysToClose > 0 ? `${daysToClose}d left` : `${Math.abs(daysToClose)}d overdue`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
