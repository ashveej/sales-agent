from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os, sys
from pathlib import Path

sys.path.append(str(Path(__file__).parent.parent))
from agent.agent import run_agent, get_daily_briefing, get_at_risk_deals, get_email_signals, get_tasks

app = FastAPI(title="Sales Productivity Agent API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

conversations = {}

@app.get("/")
def root():
    return {"status": "Sales Agent API running", "mode": "live" if os.environ.get("ANTHROPIC_API_KEY") else "mock"}

@app.get("/api/mode")
def get_mode():
    has_key = bool(os.environ.get("ANTHROPIC_API_KEY"))
    return {"mode": "live" if has_key else "mock", "message": "Connected to Claude API" if has_key else "Running in mock mode — set ANTHROPIC_API_KEY for live responses"}

@app.get("/api/briefing")
def get_briefing():
    return get_daily_briefing()

@app.get("/api/tasks")
def get_tasks_ep(status: str = "all", priority: str = "all"):
    return get_tasks(status=status, priority=priority)

@app.get("/api/emails")
def get_emails(company: str = None, signal_type: str = None):
    return get_email_signals(company=company, signal_type=signal_type)

@app.get("/api/at-risk")
def get_at_risk():
    return get_at_risk_deals()

@app.post("/api/chat")
def chat(req: dict):
    session_id = req.get("session_id", "default")
    message    = req.get("message", "")
    if not message: raise HTTPException(status_code=400, detail="message required")
    history = conversations.get(session_id, [])
    try:
        reply, updated = run_agent(message, history)
        conversations[session_id] = updated
        return {"reply": reply, "session_id": session_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/chat/{session_id}")
def clear_chat(session_id: str):
    conversations.pop(session_id, None)
    return {"status": "cleared"}
