import { loadTransactions, saveTransactions } from "./storage.js";

const form = document.querySelector("#transaction-form");
const type = document.querySelector("#type");
const category = document.querySelector("#category");
const filter = document.querySelector("#filter");
const status = document.querySelector("#status");
const list = document.querySelector("#transactions");
const empty = document.querySelector("#empty");
const income = document.querySelector("#income");
const expenses = document.querySelector("#expenses");
const balance = document.querySelector("#balance");
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const categories = {
  expense: ["Rent", "Groceries", "Textbooks", "Transportation", "Other"],
  income: ["Paycheck", "Scholarship", "Gift", "Other"],
};

let transactions = [];
try {
  transactions = loadTransactions();
} catch {
  status.textContent = "Saved transactions could not be loaded.";
}

function updateCategories() {
  category.replaceChildren(...categories[type.value].map((label) => new Option(label)));
}

function updateTotals() {
  const totals = transactions.reduce((sum, entry) => {
    sum[entry.type] += entry.cents;
    return sum;
  }, { income: 0, expense: 0 });
  const difference = totals.income - totals.expense;
  income.textContent = dollars.format(totals.income / 100);
  expenses.textContent = dollars.format(totals.expense / 100);
  balance.textContent = dollars.format(difference / 100);
  balance.classList.toggle("negative", difference < 0);
}

function renderTransactions() {
  const selectedType = filter.value;
  const visible = transactions.filter((entry) => selectedType === "all" || entry.type === selectedType);
  list.replaceChildren();
  empty.hidden = visible.length > 0;
  empty.textContent = transactions.length ? "No transactions match this filter." : "No transactions yet. Add one using the form.";

  visible.forEach((entry) => {
    const item = document.createElement("li");
    const details = document.createElement("div");
    const label = document.createElement("strong");
    const metadata = document.createElement("small");
    const amount = document.createElement("span");
    const remove = document.createElement("button");

    details.className = "transaction-details";
    label.textContent = entry.description;
    metadata.textContent = entry.category;
    details.append(label, metadata);
    amount.textContent = dollars.format((entry.type === "expense" ? -entry.cents : entry.cents) / 100);
    remove.type = "button";
    remove.className = "delete";
    remove.dataset.id = entry.id;
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${entry.description}`);
    item.append(details, amount, remove);
    list.append(item);
  });
}

function updateBudget(message) {
  try {
    saveTransactions(transactions);
    status.textContent = message;
  } catch {
    status.textContent = `${message} Browser storage was unavailable. Changes last until you leave or reload this page.`;
  }
  updateTotals();
  renderTransactions();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const description = data.get("description").trim();
  const amount = data.get("amount");
  const entryType = data.get("type");
  const entryCategory = data.get("category");
  if (!description || !/^\d+(?:\.\d{1,2})?$/.test(amount) || Number(amount) <= 0 ||
      Number(amount) > 999999.99 || !categories[entryType]?.includes(entryCategory)) {
    status.textContent = "Enter a description, a positive dollar amount with up to two decimals, and a category.";
    return;
  }

  transactions.unshift({
    id: crypto.randomUUID(),
    description,
    cents: Math.round(Number(amount) * 100),
    type: entryType,
    category: entryCategory,
  });
  updateBudget("Transaction added.");
  form.reset();
  updateCategories();
  form.elements.description.focus();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;
  const buttons = Array.from(list.querySelectorAll("button"));
  const index = buttons.indexOf(button);
  transactions = transactions.filter((entry) => entry.id !== button.dataset.id);
  updateBudget("Transaction deleted.");
  const remaining = list.querySelectorAll("button");
  (remaining[index] || remaining[index - 1] || filter).focus();
});

type.addEventListener("change", updateCategories);
filter.addEventListener("change", renderTransactions);
updateCategories();
updateTotals();
renderTransactions();
