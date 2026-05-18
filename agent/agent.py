"""
Sales Productivity Agent - Core
"""
import json
import os
from datetime import date
from pathlib import Path

try:
    import anthropic
except ImportError:
    anthropic = None

DATA_DIR = Path(__file__).parent.parent / "data"
TODAY = date.today().isoformat()

def _load(filename):
    with open(DATA_DIR / filename) as f:
        return json.load(f)

CRM    = _load("crm_data.json")
EMAILS = _load("emails.json")
CALLS  = _load("call_transcripts.json")

def get_daily_briefing():
    tasks = CRM["tasks"]
    opps  = CRM["opportunities"]
    rep   = CRM["rep"]
    overdue   = [t for t in tasks if t["status"] == "overdue"]
    pending   = [t for t in tasks if t["status"] == "pending"]
    completed = [t for t in tasks if t["status"] == "completed"]
    total_pipeline = sum(o["amount"] for o in opps)
    at_risk = [o for o in opps if "competitor_mentioned" in o.get("signals",[]) or "gone_quiet" in o.get("signals",[]) or o["days_since_activity"] > 4]
    flagged_emails = [e for e in EMAILS if e["requires_action"]]
    return {
        "rep_name": rep["name"],
        "today": TODAY,
        "tasks": {"overdue": overdue, "pending": pending, "completed": completed, "total": len(tasks)},
        "pipeline": {"total_value": total_pipeline, "opportunity_count": len(opps), "at_risk_count": len(at_risk), "at_risk_deals": [{"name": o["name"], "amount": o["amount"], "reason": o["notes"][:80]} for o in at_risk]},
        "emails": {"flagged_count": len(flagged_emails), "flagged": [{"from": e["from_name"], "company": e["company"], "signal": e["signal"], "subject": e["subject"]} for e in flagged_emails]},
        "quota": {"target": rep["quota"], "attained": rep["quota_attained"], "percent": round(rep["quota_attained"] / rep["quota"] * 100, 1)}
    }

def get_tasks(status="all", priority="all"):
    tasks = CRM["tasks"]
    if status != "all": tasks = [t for t in tasks if t["status"] == status]
    if priority != "all": tasks = [t for t in tasks if t["priority"] == priority]
    contacts = {c["id"]: c for c in CRM["contacts"]}
    opps     = {o["id"]: o for o in CRM["opportunities"]}
    enriched = []
    for t in tasks:
        entry = dict(t)
        if t.get("contact_id") and t["contact_id"] in contacts:
            c = contacts[t["contact_id"]]
            entry["contact_name"] = c["name"]
            entry["contact_company"] = c["company"]
        if t.get("opportunity_id") and t["opportunity_id"] in opps:
            o = opps[t["opportunity_id"]]
            entry["opportunity_amount"] = o["amount"]
            entry["opportunity_stage"] = o["stage"]
        enriched.append(entry)
    return enriched

def get_email_signals(company=None, signal_type=None):
    emails = EMAILS
    if company: emails = [e for e in emails if company.lower() in e["company"].lower()]
    if signal_type: emails = [e for e in emails if e["signal"] == signal_type]
    return [{"id": e["id"], "from": e["from_name"], "company": e["company"], "subject": e["subject"], "received": e["received_at"], "signal": e["signal"], "signal_reason": e["signal_reason"], "sentiment": e["sentiment"], "body_preview": e["body"][:300] + "..." if len(e["body"]) > 300 else e["body"], "suggested_action": e["suggested_action"]} for e in emails]

def get_opportunity_details(company=None, stage=None):
    opps = CRM["opportunities"]
    contacts = {c["id"]: c for c in CRM["contacts"]}
    if company: opps = [o for o in opps if company.lower() in o["company"].lower()]
    if stage:   opps = [o for o in opps if o["stage"].lower() == stage.lower()]
    enriched = []
    for o in opps:
        entry = dict(o)
        if o["contact_id"] in contacts:
            c = contacts[o["contact_id"]]
            entry["primary_contact"] = c["name"]
            entry["contact_title"]   = c["title"]
            entry["contact_email"]   = c["email"]
        enriched.append(entry)
    return enriched

def get_call_summary(company=None, call_id=None):
    calls = CALLS
    if call_id: calls = [c for c in calls if c["id"] == call_id]
    elif company: calls = [c for c in calls if company.lower() in c["company"].lower()]
    return [{"id": c["id"], "company": c["company"], "contact": c["contact_name"], "date": c["call_date"], "duration_minutes": c["duration_minutes"], "call_type": c["call_type"], "key_insights": c["key_insights"], "next_steps": c["next_steps"], "sentiment": c["sentiment"], "deal_risk": c["deal_risk"]} for c in calls]

def get_at_risk_deals():
    opps = CRM["opportunities"]
    risk_signals = {"competitor_mentioned", "gone_quiet", "no_response"}
    at_risk = []
    for o in opps:
        signals = set(o.get("signals", []))
        reasons = []
        if signals & risk_signals: reasons.append(f"Risk signals: {', '.join(signals & risk_signals)}")
        if o["days_since_activity"] > 4: reasons.append(f"No activity in {o['days_since_activity']} days")
        if reasons:
            at_risk.append({"name": o["name"], "company": o["company"], "stage": o["stage"], "amount": o["amount"], "close_date": o["close_date"], "risk_reasons": reasons, "notes": o["notes"]})
    return sorted(at_risk, key=lambda x: x["amount"], reverse=True)

TOOLS = [
    {"name": "get_daily_briefing", "description": "Get full daily briefing: tasks, pipeline, emails, quota.", "input_schema": {"type": "object", "properties": {}, "required": []}},
    {"name": "get_tasks", "description": "Get tasks filtered by status or priority.", "input_schema": {"type": "object", "properties": {"status": {"type": "string", "enum": ["all","overdue","pending","completed"]}, "priority": {"type": "string", "enum": ["all","high","medium","low"]}}, "required": []}},
    {"name": "get_email_signals", "description": "Get flagged emails with signals. Filter by company or signal_type.", "input_schema": {"type": "object", "properties": {"company": {"type": "string"}, "signal_type": {"type": "string", "enum": ["at_risk","expansion","waiting_on_rep","positive_engagement","technical_question"]}}, "required": []}},
    {"name": "get_opportunity_details", "description": "Get CRM opportunity details. Filter by company or stage.", "input_schema": {"type": "object", "properties": {"company": {"type": "string"}, "stage": {"type": "string"}}, "required": []}},
    {"name": "get_call_summary", "description": "Get call transcript summaries. Filter by company or call_id.", "input_schema": {"type": "object", "properties": {"company": {"type": "string"}, "call_id": {"type": "string"}}, "required": []}},
    {"name": "get_at_risk_deals", "description": "Get at-risk pipeline deals.", "input_schema": {"type": "object", "properties": {}, "required": []}}
]

def run_tool(name, inputs):
    dispatch = {"get_daily_briefing": get_daily_briefing, "get_tasks": get_tasks, "get_email_signals": get_email_signals, "get_opportunity_details": get_opportunity_details, "get_call_summary": get_call_summary, "get_at_risk_deals": get_at_risk_deals}
    fn = dispatch.get(name)
    if not fn: return json.dumps({"error": f"Unknown tool: {name}"})
    return json.dumps(fn(**inputs), indent=2)

SYSTEM_PROMPT = f"""You are a smart sales productivity assistant for a B2B SaaS company.
Help Account Executives start their day with clarity, surface risks early, and stay on top of their pipeline.
Be concise and action-oriented. Lead with the most urgent item. Use $ amounts and dates.
Today's date is {TODAY}"""

def _mock_response(user_message):
    msg = user_message.lower()
    briefing = get_daily_briefing()
    tasks    = get_tasks()
    emails   = get_email_signals()
    at_risk  = get_at_risk_deals()

    if any(k in msg for k in ["today","morning","briefing","start","urgent","prioritize","priority"]):
        overdue = [t for t in tasks if t["status"] == "overdue"]
        high    = [t for t in tasks if t["priority"] == "high" and t["status"] == "pending"]
        lines = [f"Good morning! Here's your day at a glance:\n",
                 f"📋 Tasks: {briefing['tasks']['total']} total — {len(overdue)} overdue, {len(high)} high-priority pending\n"]
        if overdue: lines.append(f"🔴 Most urgent (overdue): {overdue[0]['title']}")
        if high:
            lines.append(f"\n⚡ High priority today:")
            for t in high[:2]: lines.append(f"   • {t['title']}")
        risk_emails = [e for e in emails if e["signal"] == "at_risk"]
        if risk_emails: lines.append(f"\n⚠️ Email alert: {risk_emails[0]['from']} at {risk_emails[0]['company']} — {risk_emails[0]['signal_reason']}")
        lines.append(f"\n💰 Pipeline: ${briefing['pipeline']['total_value']:,} across {briefing['pipeline']['opportunity_count']} open deals")
        if at_risk: lines.append(f"   {len(at_risk)} deals showing risk signals.")
        return "\n".join(lines)

    if any(k in msg for k in ["risk","at risk","risky","danger","losing"]):
        if not at_risk: return "Good news — no deals are currently showing risk signals. Pipeline looks healthy!"
        lines = [f"⚠️ {len(at_risk)} deal(s) need your attention:\n"]
        for d in at_risk:
            lines.append(f"**{d['name']}** — ${d['amount']:,} ({d['stage']})")
            for r in d["risk_reasons"]: lines.append(f"   → {r}")
            lines.append(f"   Close date: {d['close_date']}\n")
        lines.append("💡 Start with the highest-value deal — book a call today.")
        return "\n".join(lines)

    if "acme" in msg:
        opps  = get_opportunity_details(company="Acme")
        calls = get_call_summary(company="Acme")
        acme_emails = get_email_signals(company="Acme")
        o = opps[0] if opps else {}
        lines = [f"**Acme Corp — {o.get('name','Enterprise CRM')}**\n",
                 f"💰 ${o.get('amount',95000):,}  |  Stage: {o.get('stage','Negotiation')}  |  Close: {o.get('close_date','Jun 2')}",
                 f"📊 Win probability: {o.get('probability',80)}%\n",
                 f"🚨 Risk signals: {', '.join(o.get('signals',['competitor_mentioned','no_response']))}\n"]
        if acme_emails:
            e = acme_emails[0]
            lines.append(f"📧 Latest: \"{e['subject']}\" — {e['signal_reason']}\n")
        if calls:
            c = calls[0]
            lines.append(f"📞 Last call ({c['date']}, {c['duration_minutes']}min):")
            for ins in c["key_insights"][:3]: lines.append(f"   • {ins}")
        lines.append(f"\n💡 Action: Call Sarah Reynolds today — address the competitor concern.")
        return "\n".join(lines)

    if "brightstar" in msg or "bright star" in msg:
        calls = get_call_summary(company="BrightStar")
        opps  = get_opportunity_details(company="BrightStar")
        o = opps[0] if opps else {}
        c = calls[0] if calls else {}
        lines = [f"**BrightStar Solutions — {o.get('name','Starter Package')}**\n",
                 f"💰 ${o.get('amount',42000):,}  |  Stage: {o.get('stage','Discovery')}  |  Close: {o.get('close_date','Jul 15')}"]
        if c:
            lines.append(f"\n📞 Discovery call on {c.get('date')} — sentiment: {c.get('sentiment')}")
            lines.append("\nKey insights:")
            for ins in c.get("key_insights",[])[:4]: lines.append(f"   • {ins}")
            lines.append("\nNext steps:")
            for ns in c.get("next_steps",[]): lines.append(f"   • {ns}")
        lines.append("\n💡 Send the ROI 1-pager today — don't let momentum stall.")
        return "\n".join(lines)

    if any(k in msg for k in ["email","inbox","signal"]):
        lines = [f"📧 You have {len(emails)} flagged customer emails:\n"]
        labels = {"at_risk":"🔴 At risk","expansion":"🟢 Expansion","waiting_on_rep":"🟡 Waiting on you","positive_engagement":"🔵 Positive","technical_question":"🟣 Technical"}
        for e in emails:
            label = labels.get(e["signal"], e["signal"])
            lines.append(f"{label} — {e['from']} ({e['company']})")
            lines.append(f"   \"{e['subject']}\"")
            lines.append(f"   → {e['suggested_action'][:100]}...\n")
        lines.append("💡 Start with Sarah Reynolds at Acme Corp — most urgent risk signal.")
        return "\n".join(lines)

    if any(k in msg for k in ["task","todo","due","overdue"]):
        overdue = [t for t in tasks if t["status"] == "overdue"]
        pending = [t for t in tasks if t["status"] == "pending"]
        lines = [f"✅ You have {len(tasks)} tasks today:\n"]
        if overdue:
            lines.append("🔴 Overdue:")
            for t in overdue: lines.append(f"   • {t['title']}")
        lines.append("\n⏳ Pending (high priority first):")
        high = [t for t in pending if t["priority"] == "high"]
        rest = [t for t in pending if t["priority"] != "high"]
        for t in (high + rest)[:4]:
            emoji = "🔴" if t["priority"] == "high" else "🟡" if t["priority"] == "medium" else "🟢"
            lines.append(f"   {emoji} {t['title']}")
        return "\n".join(lines)

    if any(k in msg for k in ["pipeline","deal","opportunity","forecast"]):
        opps  = get_opportunity_details()
        total = sum(o["amount"] for o in opps)
        lines = [f"💰 Pipeline: ${total:,} across {len(opps)} deals\n"]
        for o in sorted(opps, key=lambda x: x["amount"], reverse=True):
            lines.append(f"{o['company']} — ${o['amount']:,} | {o['stage']} | Close: {o['close_date']}")
            if "competitor_mentioned" in o.get("signals",[]): lines.append("   ⚠️ Competitor mentioned")
            elif "gone_quiet" in o.get("signals",[]): lines.append("   ⚠️ Gone quiet")
        return "\n".join(lines)

    if any(k in msg for k in ["draft","write","compose","follow-up","follow up"]):
        company = next((c for c in ["Acme","TechFlow","GlobalRetail","BrightStar","NovaTech"] if c.lower() in msg), None)
        if company:
            opps = get_opportunity_details(company=company)
            o    = opps[0] if opps else {}
            contact = o.get("primary_contact", "there")
            first   = contact.split()[0] if contact != "there" else "there"
            return (f"Here's a draft follow-up for {company}:\n\n"
                    f"Subject: Re: {o.get('name', company + ' next steps')}\n\n"
                    f"Hi {first},\n\nI wanted to follow up on our recent conversation. "
                    f"I believe we're well-positioned to help {company} achieve your goals.\n\n"
                    f"I'd love to schedule 20 minutes this week to address any remaining questions "
                    f"before your {o.get('close_date','upcoming')} deadline.\n\nWould Thursday or Friday work?\n\nBest,\nAlex")
        return "Tell me which company — e.g. \"Draft a follow-up to Acme Corp\""

    if any(k in msg for k in ["quota","attainment","target","revenue"]):
        q = briefing["quota"]
        lines = [f"📊 Quota Attainment: {q['percent']}%\n",
                 f"   Attained:  ${q['attained']:,}", f"   Target:    ${q['target']:,}",
                 f"   Remaining: ${q['target']-q['attained']:,}\n",
                 f"💡 Closing Acme ($95K) + GlobalRetail ($120K) alone puts you past quota."]
        return "\n".join(lines)

    return ("I can help you with:\n\n"
            "   • \"What do I need to do today?\"\n"
            "   • \"Which deals are at risk?\"\n"
            "   • \"Summarize my email signals\"\n"
            "   • \"Tell me about the Acme Corp deal\"\n"
            "   • \"Summarize my call with BrightStar\"\n"
            "   • \"Draft a follow-up to TechFlow\"\n"
            "   • \"Show me my pipeline\"\n"
            "   • \"How am I tracking against quota?\"\n\n"
            "*(Mock mode — set ANTHROPIC_API_KEY for live Claude responses)*")

def run_agent(user_message, conversation_history=None):
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key or anthropic is None:
        history = (conversation_history or []) + [
            {"role": "user",      "content": user_message},
            {"role": "assistant", "content": _mock_response(user_message)},
        ]
        return _mock_response(user_message), history

    client   = anthropic.Anthropic(api_key=api_key)
    messages = (conversation_history or []) + [{"role": "user", "content": user_message}]
    while True:
        response = client.messages.create(model="claude-sonnet-4-20250514", max_tokens=1500, system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)
        tool_uses   = [b for b in response.content if b.type == "tool_use"]
        text_blocks = [b for b in response.content if b.type == "text"]
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason == "end_turn" or not tool_uses:
            return " ".join(b.text for b in text_blocks), messages
        tool_results = [{"type": "tool_result", "tool_use_id": tu.id, "content": run_tool(tu.name, tu.input)} for tu in tool_uses]
        messages.append({"role": "user", "content": tool_results})

if __name__ == "__main__":
    mode = "LIVE" if os.environ.get("ANTHROPIC_API_KEY") else "MOCK"
    print(f"Sales Agent ({mode} mode). Type 'quit' to exit.\n")
    history = []
    while True:
        user_input = input("You: ").strip()
        if user_input.lower() in ("quit","exit"): break
        if not user_input: continue
        reply, history = run_agent(user_input, history)
        print(f"Agent: {reply}\n")
