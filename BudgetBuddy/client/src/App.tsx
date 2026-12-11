import { useEffect, useState, type FormEvent } from "react";
import { Landmark } from "lucide-react";
import { AppShell } from "./layouts/AppShell";
import { Dashboard } from "./features/dashboard";
import { Transactions } from "./features/transactions";
import { Budgets, Coach, Goals, Learn, Settings } from "./features/others";
import { TransactionDialog } from "./features/transaction-dialog";
import { api, setAccessToken } from "./lib/api";
import { Button, Card } from "./components/ui";

type Page = "dashboard" | "transactions" | "budgets" | "goals" | "coach" | "learn" | "settings";

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [page, setPage] = useState<Page>("dashboard");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(true);

  useEffect(() => {
    api.post("/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        setAuthenticated(true);
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setRefreshing(false));
  }, []);

  if (refreshing) return <div className="loading-screen">Loading BudgetBuddy…</div>;
  if (!authenticated) return <AuthScreen onAuthenticated={() => setAuthenticated(true)} />;

  const content = {
    dashboard: <Dashboard />,
    transactions: <Transactions onLog={() => setDialogOpen(true)} />,
    budgets: <Budgets />,
    goals: <Goals />,
    coach: <Coach />,
    learn: <Learn />,
    settings: <Settings />
  }[page];

  return (
    <AppShell page={page} setPage={setPage} onLogTransaction={() => setDialogOpen(true)}>
      {content}
      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} onSaved={() => setPage("transactions")} />
    </AppShell>
  );
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const { data } = await api.post(`/auth/${mode}`, {
        email: form.get("email"),
        password: form.get("password"),
        displayName: form.get("displayName") || undefined
      });
      setAccessToken(data.accessToken);
      onAuthenticated();
    } catch {
      setError("Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand"><Landmark /><strong>BudgetBuddy</strong></div>
      <Card className="auth-card">
        <p className="eyebrow">Secure personal finance</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">{mode === "login" ? "Sign in to continue to your private ledger." : "Start with a secure, user-isolated workspace."}</p>
        <form onSubmit={submit} className="form-grid">
          {mode === "signup" && <label className="full">Name<input name="displayName" required maxLength={80} /></label>}
          <label className="full">Email<input name="email" type="email" required /></label>
          <label className="full">Password<input name="password" type="password" minLength={12} required /></label>
          {error && <div className="alert full">{error}</div>}
          <Button type="submit" disabled={loading} className="full">{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</Button>
        </form>
        <button className="mode-toggle" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "New to BudgetBuddy? Create an account" : "Already registered? Sign in"}
        </button>
      </Card>
    </div>
  );
}
