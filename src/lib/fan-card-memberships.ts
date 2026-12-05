import type { FanCardTier } from "@/data/fan-cards";

export type MembershipStatus = "active" | "expired" | "cancelled" | "pending_payment";

export const MEMBERSHIP_STATUS_LABEL: Record<MembershipStatus, string> = {
  active: "Active",
  expired: "Expired",
  cancelled: "Cancelled",
  pending_payment: "Pending payment",
};

export const MEMBERSHIP_STATUSES: MembershipStatus[] = [
  "active",
  "pending_payment",
  "expired",
  "cancelled",
];

export type FanCardMembership = {
  id: string;
  membershipId: string;
  packageId: string;
  packageName: string;
  tier: FanCardTier;
  celebrityId: string;
  celebrityName: string;
  memberName: string;
  memberEmail: string;
  price: number;
  currency: string;
  purchaseDate: string;
  expiryDate: string | null;
  status: MembershipStatus;
  accent: string;
  verificationCode: string;
};

const KEY = "celebconnect.fan.memberships";

function load(): FanCardMembership[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function save(list: FanCardMembership[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

function makeMembershipId() {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FC-${part()}-${part()}`;
}

function makeVerificationCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

export function listMemberships(): FanCardMembership[] {
  return load().sort((a, b) => +new Date(b.purchaseDate) - +new Date(a.purchaseDate));
}

export function getMembership(id: string) {
  return load().find((m) => m.id === id || m.membershipId === id);
}

export function createMembership(input: {
  packageId: string;
  packageName: string;
  tier: FanCardTier;
  celebrityId: string;
  celebrityName: string;
  memberName: string;
  memberEmail: string;
  price: number;
  currency: string;
  durationMonths: number | null;
  accent: string;
}): FanCardMembership {
  const purchaseDate = new Date();
  let expiryDate: string | null = null;
  if (input.durationMonths) {
    const exp = new Date(purchaseDate);
    exp.setMonth(exp.getMonth() + input.durationMonths);
    expiryDate = exp.toISOString();
  }

  const membership: FanCardMembership = {
    id: crypto.randomUUID(),
    membershipId: makeMembershipId(),
    packageId: input.packageId,
    packageName: input.packageName,
    tier: input.tier,
    celebrityId: input.celebrityId,
    celebrityName: input.celebrityName,
    memberName: input.memberName.trim(),
    memberEmail: input.memberEmail.trim(),
    price: input.price,
    currency: input.currency,
    purchaseDate: purchaseDate.toISOString(),
    expiryDate,
    status: "active",
    accent: input.accent,
    verificationCode: makeVerificationCode(),
  };

  save([membership, ...load()]);
  return membership;
}

export function updateMembershipStatus(
  id: string,
  status: MembershipStatus,
): FanCardMembership | undefined {
  const list = load();
  const idx = list.findIndex((m) => m.id === id);
  if (idx < 0) return undefined;
  list[idx] = { ...list[idx], status };
  save(list);
  return list[idx];
}
