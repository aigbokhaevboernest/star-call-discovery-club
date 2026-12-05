export type MeetGreetOrderStatus =
  | "pending"
  | "awaiting_payment"
  | "paid"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "rejected";

export const MG_STATUS_LABEL: Record<MeetGreetOrderStatus, string> = {
  pending: "Pending",
  awaiting_payment: "Awaiting Payment",
  paid: "Paid",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

export const MG_STATUSES: MeetGreetOrderStatus[] = [
  "pending",
  "awaiting_payment",
  "paid",
  "confirmed",
  "completed",
  "cancelled",
  "rejected",
];

export type MeetGreetOrder = {
  id: string;
  reference: string;
  packageId: string;
  packageName: string;
  celebrityId: string;
  celebrityName: string;
  selectedDate: string;
  price: number;
  currency: string;
  isVirtual: boolean;
  location: string;
  contactName: string;
  contactEmail: string;
  status: MeetGreetOrderStatus;
  createdAt: string;
};

const KEY = "celebconnect.meetgreet.orders";

function load(): MeetGreetOrder[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function save(list: MeetGreetOrder[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

function ref() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `MG-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function listMeetGreetOrders(): MeetGreetOrder[] {
  return load().sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function getMeetGreetOrder(id: string) {
  return load().find((o) => o.id === id || o.reference === id);
}

export function createMeetGreetOrder(
  input: Omit<MeetGreetOrder, "id" | "reference" | "status" | "createdAt">,
): MeetGreetOrder {
  const order: MeetGreetOrder = {
    ...input,
    id: crypto.randomUUID(),
    reference: ref(),
    status: "awaiting_payment",
    createdAt: new Date().toISOString(),
  };
  save([order, ...load()]);
  return order;
}

export function updateMeetGreetStatus(
  id: string,
  status: MeetGreetOrderStatus,
): MeetGreetOrder | undefined {
  const list = load();
  const idx = list.findIndex((o) => o.id === id);
  if (idx < 0) return undefined;
  list[idx] = { ...list[idx], status };
  save(list);
  return list[idx];
}
