import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, CircleDollarSign, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../lib/api";
import { formatMoney } from "../lib/format";
import { Badge, Card } from "../components/ui";

type Summary = { incomeMinor: number; expenseMinor: number; netMinor: number; savingsRatePercent: number };

export function Dashboard() {
  const { t } = useTranslation();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/analytics/summary")
      .then(({ data }) => setSummary(data))
      .catch(() => setError("Unable to load financial summary."));
  }, []);

  const chartData = [
    { name: "Jan", income: 4200, expense: 2800 },
    { name: "Feb", income: 4500, expense: 3100 },
    { name: "Mar", income: 4350, expense: 2950 },
    { name: "Apr", income: 4900, expense: 3200 },
    { name: "May", income: 5100, expense: 3400 },
    { name: "Jun", income: 5400, expense: 3550 }
  ];

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">{t("overview")}</p><h1>{t("dashboard")}</h1></div>
        <Badge tone="positive">Live ledger</Badge>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="metric-grid">
        <Metric title={t("income")} value={summary ? formatMoney(summary.incomeMinor) : "—"} icon={<ArrowUpRight />} tone="positive" />
        <Metric title={t("expenses")} value={summary ? formatMoney(summary.expenseMinor) : "—"} icon={<ArrowDownRight />} tone="danger" />
        <Metric title={t("netCashFlow")} value={summary ? formatMoney(summary.netMinor) : "—"} icon={<CircleDollarSign />} />
        <Metric title={t("savingsRate")} value={summary ? `${summary.savingsRatePercent.toFixed(1)}%` : "—"} icon={<TrendingUp />} />
      </div>
      <div className="dashboard-grid">
        <Card className="chart-card">
          <div className="card-heading"><div><p className="eyebrow">6 month trend</p><h2>Cash flow</h2></div></div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip />
                <Area type="monotone" dataKey="income" stroke="#2563EB" fill="#DBEAFE" strokeWidth={2} />
                <Area type="monotone" dataKey="expense" stroke="#DC2626" fill="#FEE2E2" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <div className="card-heading"><div><p className="eyebrow">This month</p><h2>Spending health</h2></div></div>
          <div className="health-score"><strong>84</strong><span>/100</span></div>
          <p className="muted">Your spending is within your planned limits.</p>
          <div className="progress"><span style={{ width: "84%" }} /></div>
        </Card>
      </div>
    </div>
  );
}

function Metric({ title, value, icon, tone }: {
  title: string; value: string; icon: React.ReactNode; tone?: "positive" | "danger";
}) {
  return (
    <Card className="metric">
      <div className={`metric-icon ${tone ?? ""}`}>{icon}</div>
      <div><p>{title}</p><strong>{value}</strong></div>
    </Card>
  );
}
