import React, { useState } from 'react';
import Sidebar   from './components/Sidebar';
import Briefing  from './components/Briefing';
import Tasks     from './components/Tasks';
import Emails    from './components/Emails';
import Pipeline  from './components/Pipeline';
import ChatPanel from './components/ChatPanel';
import { useBriefing, useEmails, useTasks, useAtRisk } from './hooks/useApi';

const PAGE_TITLES = { briefing: 'Daily Briefing', tasks: 'Tasks', emails: 'Email Signals', pipeline: 'Pipeline Risk' };

export default function App() {
  const [page, setPage]         = useState('briefing');
  const [chatOpen, setChatOpen] = useState(false);
  const { data: briefing } = useBriefing();
  const { data: emails }   = useEmails();
  const { data: tasks }    = useTasks();
  const { data: atRisk }   = useAtRisk();

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      <Sidebar active={page} onNav={setPage} onChat={() => setChatOpen(true)} briefing={briefing} />
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <div style={{ height:48, borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', padding:'0 24px', background:'var(--bg-surface)', gap:8, flexShrink:0 }}>
          <span style={{ fontSize:13, fontWeight:500 }}>{PAGE_TITLES[page]}</span>
          <span style={{ fontSize:12, color:'var(--text-muted)' }}>·</span>
          <span style={{ fontSize:12, color:'var(--text-muted)' }}>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</span>
          <div style={{ width:6, height:6, borderRadius:'50%', background:'var(--green)', marginLeft:'auto' }} />
          <span style={{ fontSize:11, color:'var(--text-muted)' }}>Live</span>
        </div>
        <div style={{ flex:1, display:'flex', overflow:'hidden' }}>
          {page === 'briefing' && <Briefing briefing={briefing} emails={emails} tasks={tasks} />}
          {page === 'tasks'    && <Tasks tasks={tasks} />}
          {page === 'emails'   && <Emails emails={emails} />}
          {page === 'pipeline' && <Pipeline atRisk={atRisk} />}
        </div>
      </div>
      {chatOpen && <ChatPanel onClose={() => setChatOpen(false)} />}
    </div>
  );
}
