const storageKey = "wdd131-student-budget-transactions";

export function loadTransactions() {
  const raw = localStorage.getItem(storageKey);
  if (raw === null) return [];
  const transactions = JSON.parse(raw);
  if (!Array.isArray(transactions)) throw new Error("Invalid saved transactions");
  return transactions.filter((entry) =>
    entry && typeof entry.id === "string" && typeof entry.description === "string" &&
    typeof entry.category === "string" && Number.isSafeInteger(entry.cents) &&
    entry.cents > 0 && ["income", "expense"].includes(entry.type)
  );
}

export function saveTransactions(transactions) {
  localStorage.setItem(storageKey, JSON.stringify(transactions));
}
