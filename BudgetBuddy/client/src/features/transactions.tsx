import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Inbox } from "lucide-react";
import { api } from "../lib/api";
import { formatDate, formatMoney } from "../lib/format";
import { Badge, Button, Card } from "../components/ui";

type Transaction = {
  _id: string; type: "income" | "expense"; amountMinor: number;
  category: string; description?: string; date: string;
};

export function Transactions({ onLog }: { onLog: () => void }) {
  const [items, setItems] = useState<Transaction[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/transactions")
      .then(({ data }) => setItems(data.items))
      .catch(() => setError("Unable to load transactions."));
  }, []);

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">Ledger</p><h1>Transactions</h1></div>
        <Button onClick={onLog}>Log transaction</Button>
      </div>
      {error && <div className="alert">{error}</div>}
      <Card className="table-card">
        {items.length === 0 ? (
          <div className="empty-state"><Inbox size={32} /><h2>No transactions yet</h2><p>Add your first transaction to begin your ledger.</p><Button onClick={onLog}>Add transaction</Button></div>
        ) : (
          <table>
            <thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Amount</th></tr></thead>
            <tbody>{items.map((item) => (
              <tr key={item._id}>
                <td><span className={`transaction-icon ${item.type}`}>{item.type === "income" ? <ArrowUpRight /> : <ArrowDownLeft />}</span><strong>{item.description || item.category}</strong></td>
                <td><Badge>{item.category}</Badge></td>
                <td className="mono">{formatDate(item.date)}</td>
                <td className={`amount mono ${item.type}`}>{item.type === "income" ? "+" : "-"}{formatMoney(item.amountMinor)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
