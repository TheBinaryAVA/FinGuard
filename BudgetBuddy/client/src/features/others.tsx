import { useEffect, useState } from "react";
import { Bot, CheckCircle2, Target } from "lucide-react";
import { api } from "../lib/api";
import { formatMoney } from "../lib/format";
import { Badge, Button, Card } from "../components/ui";

export function Budgets() {
  const [items, setItems] = useState<Array<{ _id: string; category: string; limitMinor: number; spentMinor: number; burnPercent: number; alert: boolean }>>([]);
  useEffect(() => { api.get("/budgets").then(({ data }) => setItems(data.items)).catch(() => setItems([])); }, []);
  return (
    <div className="page"><div className="page-heading"><div><p className="eyebrow">Monthly limits</p><h1>Budgets</h1></div></div>
      <div className="feature-grid">{items.length ? items.map((item) => (
        <Card key={item._id}><div className="card-heading"><h2>{item.category}</h2><Badge tone={item.alert ? "danger" : "positive"}>{item.alert ? "At limit" : "Healthy"}</Badge></div>
          <p className="muted">{formatMoney(item.spentMinor)} of {formatMoney(item.limitMinor)}</p><div className="progress"><span style={{ width: `${Math.min(100, item.burnPercent)}%` }} /></div><strong className="mono">{item.burnPercent.toFixed(1)}%</strong></Card>
      )) : <Card className="empty-card"><p>No budgets configured.</p><Button>Create budget</Button></Card>}</div>
    </div>
  );
}

export function Goals() {
  const [items, setItems] = useState<Array<{ _id: string; name: string; targetMinor: number; savedMinor: number; progressPercent: number; monthlyProjectionMinor: number }>>([]);
  useEffect(() => { api.get("/goals").then(({ data }) => setItems(data.items)).catch(() => setItems([])); }, []);
  return (
    <div className="page"><div className="page-heading"><div><p className="eyebrow">Savings plan</p><h1>Goals</h1></div></div>
      <div className="feature-grid">{items.length ? items.map((item) => (
        <Card key={item._id}><div className="goal-icon"><Target /></div><h2>{item.name}</h2><p className="muted">{formatMoney(item.savedMinor)} saved of {formatMoney(item.targetMinor)}</p><div className="progress"><span style={{ width: `${item.progressPercent}%` }} /></div><p className="projection">Monthly target: <strong className="mono">{formatMoney(item.monthlyProjectionMinor)}</strong></p></Card>
      )) : <Card className="empty-card"><p>No savings goals yet.</p><Button>Create goal</Button></Card>}</div>
    </div>
  );
}

export function Coach() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const ask = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/ai-coach/stream", { prompt: "Review my financial habits" });
      setMessage(data);
    } catch {
      setMessage("The coach is unavailable. Your ledger and analytics remain available.");
    } finally { setLoading(false); }
  };
  return <div className="page"><div className="page-heading"><div><p className="eyebrow">Privacy-preserving insights</p><h1>AI Coach</h1></div></div>
    <Card className="coach-card"><div className="coach-icon"><Bot /></div><h2>Ask about your financial patterns</h2><p className="muted">Only anonymized aggregate metrics are sent to the advisor.</p><Button onClick={ask} disabled={loading}>{loading ? "Analyzing…" : "Generate insight"}</Button>{message && <div className="coach-response">{message}</div>}</Card>
  </div>;
}

export function Learn() {
  const [modules, setModules] = useState<Array<{ id: string; title: string }>>([]);
  useEffect(() => { api.get("/learn/modules").then(({ data }) => setModules(data.items)).catch(() => setModules([])); }, []);
  return <div className="page"><div className="page-heading"><div><p className="eyebrow">Financial literacy</p><h1>Learn</h1></div></div>
    <div className="feature-grid">{modules.map((module) => <Card key={module.id}><CheckCircle2 /><h2>{module.title}</h2><p className="muted">Short lesson with a practical quiz.</p><Button variant="secondary">Start lesson</Button></Card>)}</div>
  </div>;
}

export function Settings() {
  return <div className="page"><div className="page-heading"><div><p className="eyebrow">Preferences</p><h1>Settings</h1></div></div><Card><h2>Security</h2><p className="muted">Configure MFA and session controls from your account security menu.</p><Button>Set up two-factor authentication</Button></Card></div>;
}
