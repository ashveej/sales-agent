import React from 'react';
import { LayoutDashboard, CheckSquare, Mail, TrendingDown, MessageSquare, Zap } from 'lucide-react';
const NAV = [
  { id: 'briefing', label: 'Today',    Icon: LayoutDashboard },
  { id: 'tasks',    label: 'Tasks',    Icon: CheckSquare },
  { id: 'emails',   label: 'Emails',   Icon: Mail },
  { id: 'pipeline', label: 'Pipeline', Icon: TrendingDown },
];
export default function Sidebar({ active, onNav, onChat, briefing }) {
  const rep = briefing?.rep_name || 'Alex Johnson';
  const quota = briefing?.quota;
  return (
    <div style={{ width:'var(--sidebar-w)', background:'var(--bg-surface)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', flexShrink:0 }}>
      <div style={{ padding:'20px 20px 16px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ width:30, height:30, borderRadius:8, background:'var(--amber)', display:'flex', alignItems:'center', justifyContent:'center', color:'#000' }}><Zap size={14} strokeWidth={2.5} /></div>
        <div><div style={{ fontSize:14, fontWeight:600 }}>SalesAgent</div><div style={{ fontSize:11, color:'var(--text-muted)' }}>AI Productivity</div></div>
      </div>
      <nav style={{ padding:'12px 10px', flex:1 }}>
        {NAV.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => onNav(id)} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:'var(--radius-sm)', cursor:'pointer', marginBottom:2, background:active===id?'var(--bg-hover)':'transparent', color:active===id?'var(--text-primary)':'var(--text-secondary)', border:'none', width:'100%', textAlign:'left', fontFamily:'var(--font-sans)', fontSize:13, fontWeight:active===id?500:400, borderLeft:active===id?'2px solid var(--amber)':'2px solid transparent' }}>
            <Icon size={15} strokeWidth={1.8} />{label}
          </button>
        ))}
      </nav>
      <button onClick={onChat} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', margin:'0 10px 16px', borderRadius:'var(--radius-sm)', background:'var(--amber-dim)', border:'1px solid var(--amber-border)', color:'var(--amber)', cursor:'pointer', fontSize:13, fontWeight:500, fontFamily:'var(--font-sans)', width:'calc(100% - 20px)' }}>
        <MessageSquare size={15} strokeWidth={1.8} />Ask the Agent
      </button>
      {quota && (
        <div style={{ margin:'0 10px 16px', padding:'10px 12px', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', border:'1px solid var(--border)' }}>
          <div style={{ fontSize:12, fontWeight:500 }}>{rep}</div>
          <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:1 }}>Account Executive</div>
          <div style={{ marginTop:8, height:3, background:'var(--border)', borderRadius:2, overflow:'hidden' }}><div style={{ height:'100%', width:`${quota.percent}%`, background:'var(--amber)', borderRadius:2 }} /></div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:4, fontSize:10, color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}><span>Quota {quota.percent}%</span><span>${(quota.attained/1000).toFixed(0)}K / ${(quota.target/1000).toFixed(0)}K</span></div>
        </div>
      )}
    </div>
  );
}