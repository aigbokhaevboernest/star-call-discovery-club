export type BookingStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "awaiting_payment"
  | "paid"
  | "confirmed"
  | "completed"
  | "rejected"
  | "cancelled";

export type BookingCategory =
  | "Private event"
  | "Corporate appearance"
  | "Birthday celebration"
  | "Wedding"
  | "Concert / performance"
  | "Brand endorsement"
  | "Promotional appearance"
  | "Virtual appearance"
  | "Personal appearance";

export const BOOKING_CATEGORIES: BookingCategory[] = [
  "Private event",
  "Corporate appearance",
  "Birthday celebration",
  "Wedding",
  "Concert / performance",
  "Brand endorsement",
  "Promotional appearance",
  "Virtual appearance",
  "Personal appearance",
];

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  under_review: "Under Review",
  approved: "Approved",
  awaiting_payment: "Awaiting Payment",
  paid: "Paid",
  confirmed: "Confirmed",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export type Booking = {
  id: string;
  reference: string;
  celebrityId: string;
  celebrityName: string;
  category: BookingCategory;
  eventDate: string;
  eventLocation: string;
  eventType: string;
  durationHours: number;
  budget: number;
  currency: string;
  specialRequirements: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
};

const KEY = "celebconnect.bookings";

function load(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function save(list: Booking[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

/** CC-YYYYMMDD-XXXX */
export function generateReference() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CC-${y}${m}${day}-${rand}`;
}

export function listBookings(): Booking[] {
  return load().sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function getBooking(id: string): Booking | undefined {
  return load().find((b) => b.id === id || b.reference === id);
}

export function createBooking(
  input: Omit<Booking, "id" | "reference" | "status" | "createdAt" | "updatedAt">,
): Booking {
  const now = new Date().toISOString();
  const booking: Booking = {
    ...input,
    id: crypto.randomUUID(),
    reference: generateReference(),
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  const list = [booking, ...load()];
  save(list);
  return booking;
}

export function updateBookingStatus(id: string, status: BookingStatus): Booking | undefined {
  const list = load();
  const idx = list.findIndex((b) => b.id === id);
  if (idx < 0) return undefined;
  list[idx] = { ...list[idx], status, updatedAt: new Date().toISOString() };
  save(list);
  return list[idx];
}

export function bookingStats() {
  const list = load();
  const pending = list.filter((b) =>
    ["pending", "under_review", "awaiting_payment"].includes(b.status),
  ).length;
  const confirmed = list.filter((b) =>
    ["confirmed", "paid", "approved"].includes(b.status),
  ).length;
  return { total: list.length, pending, confirmed };
}
