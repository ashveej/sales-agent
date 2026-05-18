# 🤖 Sales Productivity Agent

An AI-powered daily briefing and chat agent for B2B sales teams — built with Claude, FastAPI, and React.

## 📋 What it does

Sales reps waste 30–45 minutes every morning piecing together their day from multiple tools — CRM, email, call recordings, and task lists. This agent brings it all into one place.

### Daily Briefing Dashboard
- **Pipeline overview** — total value, open deals, win probabilities
- **Today's tasks** — prioritized by urgency, color-coded by priority
- **Email signals** — AI-detected signals from customer emails (at-risk, expansion, waiting, positive)
- **At-risk deals** — automatically surfaced based on inactivity, competitor mentions, and signals
- **Quota tracking** — attainment progress against target

### AI Chat Agent
Ask the agent anything about your day in plain English:
- *"Which deals are at risk right now?"*
- *"Summarize my call with BrightStar"*
- *"Tell me about the Acme Corp deal"*
- *"Draft a follow-up email to TechFlow"*
- *"How am I tracking against quota?"*

The agent uses **tool use** — it decides which data to fetch, calls the right tools, and synthesizes a response. This is a real agentic loop, not a chatbot with a system prompt.

---

## 🎥 Demo

### Daily Briefing
The rep opens the app and immediately sees their full day:
- $370K pipeline across 5 deals
- 8 tasks with priority flags (1 overdue)
- 5 flagged customer emails with AI signals
- 2 at-risk deals needing immediate attention

### Email Signals
Every customer email is analyzed and tagged:
| Signal | Example |
|--------|---------|
| 🔴 At risk | Sarah Reynolds @ Acme Corp — mentions reconsidering timeline and competitor |
| 🟢 Expansion | Mike Kaplan @ TechFlow — asking to add 3 more seats |
| 🟡 Waiting | Lisa Pham @ GlobalRetail — waiting on proposal from rep |
| 🔵 Positive | David Torres @ BrightStar — enthusiastic after discovery call |
| 🟣 Technical | Sarah Reynolds @ Acme Corp — asking about ServiceNow integration |

### AI Chat
The agent has full context across all data sources and answers in plain English with specific dollar amounts, dates, and action recommendations.

---

## 🏗️ Architecture

```
sales-agent/
├── agent/
│   └── agent.py          # Claude agent core — 6 tools + agentic loop
├── api/
│   └── main.py           # FastAPI backend — REST endpoints + chat
├── data/
│   ├── crm_data.json     # Mock CRM: opportunities, tasks, contacts
│   ├── emails.json       # Mock emails with AI signals
│   └── call_transcripts.json  # Mock call transcripts with insights
├── frontend/
│   └── src/
│       ├── components/   # React UI components
│       └── hooks/        # API data fetching hooks
└── requirements.txt
```

### How the agent works

The agent uses **Claude's tool use** feature. When a rep asks a question:

1. Claude receives the question and decides which tools to call
2. Tools fetch real data (CRM, emails, transcripts)
3. Claude synthesizes the data into a plain-English answer
4. The loop repeats until Claude has enough context to respond

**6 tools available to the agent:**
| Tool | What it does |
|------|-------------|
| `get_daily_briefing` | Full morning snapshot — tasks, pipeline, emails, quota |
| `get_tasks` | Tasks filtered by status or priority |
| `get_email_signals` | Flagged emails with AI signals |
| `get_opportunity_details` | CRM data by company or stage |
| `get_call_summary` | Transcript insights and next steps |
| `get_at_risk_deals` | Risk-flagged pipeline deals |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Agent | Claude (Anthropic) with tool use |
| Backend | Python + FastAPI |
| Frontend | React + Lucide Icons |
| Data | JSON (mock CRM, emails, call transcripts) |
| Fonts | DM Sans + DM Mono |

---

## 🚀 Running locally

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1. Install backend dependencies
```bash
cd sales-agent
pip3 install -r requirements.txt
```

### 2. Start the API server
```bash
# Mock mode (no API key needed)
python3 -m uvicorn api.main:app --reload

# Live mode (with Claude API)
export ANTHROPIC_API_KEY=your_key_here
python3 -m uvicorn api.main:app --reload
```

### 3. Start the frontend
```bash
cd frontend
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

### Mock vs Live mode
The agent runs in **mock mode** by default — no API key needed. The chat responds intelligently using real data from the mock CRM, emails, and call transcripts.

Set `ANTHROPIC_API_KEY` to switch to **live mode** — the chat header shows `🟢 Live · Claude API` vs `🟡 Mock mode`.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/briefing` | Full daily briefing |
| GET | `/api/tasks` | Tasks (filter by status/priority) |
| GET | `/api/emails` | Email signals (filter by company/signal) |
| GET | `/api/at-risk` | At-risk pipeline deals |
| GET | `/api/mode` | Live or mock mode status |
| POST | `/api/chat` | Chat with the agent |

### Chat example
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"session_id": "demo", "message": "Which deals are at risk?"}'
```

---

## 🗺️ Roadmap

- [ ] Gmail OAuth integration (replace mock emails with real inbox)
- [ ] Salesforce / HubSpot API connector (replace mock CRM)
- [ ] Gong / Whisper integration (real call transcripts)
- [ ] Draft email generation tool
- [ ] Deploy to Railway / Render + Vercel
- [ ] Multi-rep support with login

---

## 💡 Why I built this

I spent years in the CRM space as a Product Manager and watched sales reps lose valuable selling time every morning switching between tools. This agent solves that — one place, one morning briefing, one AI to ask anything.

Built as a portfolio project to demonstrate AI agent development using real CRM workflows and product thinking from my time in the sales tech industry.

---

## 🤝 About

Built with Claude (Anthropic) as an AI pair programming partner.
Product design, architecture decisions, and direction by Ashveej Shivashankar.
