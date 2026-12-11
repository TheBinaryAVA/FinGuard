import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { api } from "../lib/api";
import { Button } from "../components/ui";

export function TransactionDialog({ open, onOpenChange, onSaved }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api.post("/transactions", {
        type: form.get("type"),
        amountMinor: Math.round(Number(form.get("amount")) * 100),
        currency: "USD",
        category: form.get("category"),
        description: form.get("description"),
        date: new Date(String(form.get("date"))).toISOString()
      });
      onSaved();
      onOpenChange(false);
    } catch {
      setError("Unable to save transaction.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="dialog-header">
            <div><p className="eyebrow">Ledger entry</p><Dialog.Title>Log transaction</Dialog.Title></div>
            <Dialog.Close asChild><button className="icon-button" aria-label="Close"><X size={18} /></button></Dialog.Close>
          </div>
          <Dialog.Description className="muted">Record income or an expense with deterministic minor-unit storage.</Dialog.Description>
          <form onSubmit={submit} className="form-grid">
            <label>Type<select name="type" required><option value="expense">Expense</option><option value="income">Income</option></select></label>
            <label>Amount<input name="amount" type="number" step="0.01" min="0.01" required /></label>
            <label>Category<input name="category" required maxLength={60} /></label>
            <label>Date<input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></label>
            <label className="full">Description<input name="description" maxLength={300} /></label>
            {error && <div className="alert full">{error}</div>}
            <div className="dialog-actions full"><Dialog.Close asChild><Button type="button" variant="secondary">Cancel</Button></Dialog.Close><Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save transaction"}</Button></div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
