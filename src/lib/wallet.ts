/**
 * Wallet + ledger (device preview).
 *
 * RULES:
 * - Never credit balance from a frontend-only "payment success" message.
 * - Credits/debits must come from a verified server / payment webhook in production.
 * - This module stores requests and a local ledger for UI demos only.
 */

export type WalletTxnType =
  | "deposit_request"
  | "deposit_completed"
  | "withdrawal_request"
  | "withdrawal_completed"
  | "withdrawal_rejected"
  | "booking_payment"
  | "meet_greet_payment"
  | "fan_card_payment"
  | "refund";

export type WalletTxnStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled"
  | "rejected";

export type WalletTransaction = {
  id: string;
  reference: string;
  type: WalletTxnType;
  status: WalletTxnStatus;
  /** Signed amount in minor units of currency; positive = credit, negative = debit */
  amount: number;
  currency: string;
  description: string;
  createdAt: string;
  /** Only true when a server/webhook would have confirmed — never set from client "success" alone in prod */
  ledgerApplied: boolean;
};

export type WalletState = {
  /** Available balance — only changes when ledgerApplied txs are applied */
  balance: number;
  currency: string;
  transactions: WalletTransaction[];
};

const KEY = "celebconnect.wallet.v1";

export const TXN_TYPE_LABEL: Record<WalletTxnType, string> = {
  deposit_request: "Deposit request",
  deposit_completed: "Deposit",
  withdrawal_request: "Withdrawal request",
  withdrawal_completed: "Withdrawal",
  withdrawal_rejected: "Withdrawal rejected",
  booking_payment: "Booking payment",
  meet_greet_payment: "Meet & greet payment",
  fan_card_payment: "Fan card payment",
  refund: "Refund",
};

export const TXN_STATUS_LABEL: Record<WalletTxnStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

function empty(): WalletState {
  return { balance: 0, currency: "USD", transactions: [] };
}

function load(): WalletState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as WalletState;
    return {
      balance: Number(parsed.balance) || 0,
      currency: parsed.currency || "USD",
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    };
  } catch {
    return empty();
  }
}

function save(state: WalletState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function ref(prefix: string) {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `${prefix}-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function getWallet(): WalletState {
  return load();
}

export function listTransactions(): WalletTransaction[] {
  return load().transactions.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function getTransaction(id: string) {
  return load().transactions.find((t) => t.id === id || t.reference === id);
}

/**
 * Create a deposit *request*. Does NOT credit the balance.
 * In production a payment gateway + webhook would complete and then credit.
 */
export function requestDeposit(amount: number, note?: string): WalletTransaction {
  if (amount <= 0) throw new Error("Amount must be positive");
  const state = load();
  const txn: WalletTransaction = {
    id: crypto.randomUUID(),
    reference: ref("DEP"),
    type: "deposit_request",
    status: "pending",
    amount: amount, // intended credit — not applied yet
    currency: state.currency,
    description: note?.trim() || "Wallet deposit request",
    createdAt: new Date().toISOString(),
    ledgerApplied: false,
  };
  state.transactions = [txn, ...state.transactions];
  save(state);
  return txn;
}

/**
 * Create a withdrawal *request*. Does NOT debit the balance until approved.
 */
export function requestWithdrawal(amount: number, destination: string): WalletTransaction {
  if (amount <= 0) throw new Error("Amount must be positive");
  const state = load();
  if (amount > state.balance) throw new Error("Insufficient available balance");
  const txn: WalletTransaction = {
    id: crypto.randomUUID(),
    reference: ref("WDR"),
    type: "withdrawal_request",
    status: "pending",
    amount: -amount,
    currency: state.currency,
    description: `Withdrawal to ${destination.trim() || "bank account"}`,
    createdAt: new Date().toISOString(),
    ledgerApplied: false,
  };
  state.transactions = [txn, ...state.transactions];
  save(state);
  return txn;
}

/**
 * DEMO ONLY — simulates a verified gateway webhook completing a deposit.
 * Real app must call this only from a trusted server after payment confirmation.
 */
export function demoCompleteDeposit(requestId: string): WalletTransaction | undefined {
  const state = load();
  const idx = state.transactions.findIndex((t) => t.id === requestId);
  if (idx < 0) return undefined;
  const req = state.transactions[idx];
  if (req.type !== "deposit_request" || req.ledgerApplied) return req;

  const completed: WalletTransaction = {
    ...req,
    id: crypto.randomUUID(),
    type: "deposit_completed",
    status: "completed",
    ledgerApplied: true,
    description: `Deposit completed (${req.reference})`,
    createdAt: new Date().toISOString(),
  };

  state.transactions[idx] = { ...req, status: "completed" };
  state.transactions = [completed, ...state.transactions];
  state.balance = Number((state.balance + Math.abs(req.amount)).toFixed(2));
  save(state);
  return completed;
}

/** DEMO ONLY — approve withdrawal and debit. */
export function demoCompleteWithdrawal(requestId: string): WalletTransaction | undefined {
  const state = load();
  const idx = state.transactions.findIndex((t) => t.id === requestId);
  if (idx < 0) return undefined;
  const req = state.transactions[idx];
  if (req.type !== "withdrawal_request" || req.ledgerApplied) return req;
  const debit = Math.abs(req.amount);
  if (debit > state.balance) {
    state.transactions[idx] = { ...req, status: "rejected" };
    save(state);
    return state.transactions[idx];
  }

  const completed: WalletTransaction = {
    ...req,
    id: crypto.randomUUID(),
    type: "withdrawal_completed",
    status: "completed",
    ledgerApplied: true,
    description: `Withdrawal completed (${req.reference})`,
    createdAt: new Date().toISOString(),
  };

  state.transactions[idx] = { ...req, status: "completed" };
  state.transactions = [completed, ...state.transactions];
  state.balance = Number((state.balance - debit).toFixed(2));
  save(state);
  return completed;
}
