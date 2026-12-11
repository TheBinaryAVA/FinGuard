export type MoneySummary = {
  incomeMinor: number;
  expenseMinor: number;
  netMinor: number;
};

export function summarizeMinor(values: Array<{ type: "income" | "expense"; amountMinor: number }>): MoneySummary {
  const incomeMinor = values
    .filter((entry) => entry.type === "income")
    .reduce((sum, entry) => sum + entry.amountMinor, 0);
  const expenseMinor = values
    .filter((entry) => entry.type === "expense")
    .reduce((sum, entry) => sum + entry.amountMinor, 0);
  return { incomeMinor, expenseMinor, netMinor: incomeMinor - expenseMinor };
}

export function percentOfMinor(amountMinor: number, totalMinor: number): number {
  if (totalMinor <= 0) return 0;
  return Math.round((amountMinor / totalMinor) * 10_000) / 100;
}
