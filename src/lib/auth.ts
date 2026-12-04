export type AuthUser = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  role?: "user" | "admin";
};

const USERS_KEY = "celebconnect.users";
const SESSION_KEY = "celebconnect.session";
const PENDING_KEY = "celebconnect.pending_signup";
const FAV_KEY = "celebconnect.favourites";
const RESET_KEY = "celebconnect.password_reset";

function loadUsers(): AuthUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users: AuthUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUserByEmail(email: string): AuthUser | undefined {
  const normalized = email.trim().toLowerCase();
  return loadUsers().find((u) => u.email === normalized);
}

export function getSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setSession(user: AuthUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("celebconnect-auth"));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("celebconnect-auth"));
}

export function signInWithEmail(
  email: string,
): { ok: true; user: AuthUser } | { ok: false; reason: "not_found" | "invalid" } {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return { ok: false, reason: "invalid" };
  const user = findUserByEmail(normalized);
  if (!user) return { ok: false, reason: "not_found" };
  setSession(user);
  return { ok: true, user };
}

export function startSignUp(
  name: string,
  email: string,
): { ok: true } | { ok: false; reason: "exists" | "invalid" } {
  const normalized = email.trim().toLowerCase();
  if (!name.trim() || !normalized.includes("@")) return { ok: false, reason: "invalid" };
  if (findUserByEmail(normalized)) return { ok: false, reason: "exists" };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  localStorage.setItem(
    PENDING_KEY,
    JSON.stringify({
      name: name.trim(),
      email: normalized,
      code,
      createdAt: Date.now(),
      attempts: 0,
    }),
  );
  if (import.meta.env.DEV) {
    console.info("[dev only] verification code generated for", normalized);
  }
  return { ok: true };
}

export function verifySignUpCode(
  code: string,
): { ok: true; user: AuthUser } | { ok: false; reason: string } {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return { ok: false, reason: "No pending signup. Start again." };
    const pending = JSON.parse(raw) as {
      name: string;
      email: string;
      code: string;
      createdAt: number;
      attempts: number;
    };
    const ageMs = Date.now() - (pending.createdAt || 0);
    if (ageMs > 15 * 60 * 1000) {
      localStorage.removeItem(PENDING_KEY);
      return { ok: false, reason: "Code expired. Please start again." };
    }
    if ((pending.attempts || 0) >= 5) {
      localStorage.removeItem(PENDING_KEY);
      return { ok: false, reason: "Too many attempts. Please start again." };
    }
    if (pending.code !== code.trim()) {
      pending.attempts = (pending.attempts || 0) + 1;
      localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
      return { ok: false, reason: "Invalid code. Check your email and try again." };
    }
    if (findUserByEmail(pending.email)) return { ok: false, reason: "Email already registered" };
    const user: AuthUser = {
      id: crypto.randomUUID(),
      email: pending.email,
      name: pending.name,
      createdAt: new Date().toISOString(),
      role: "user",
    };
    saveUsers([user, ...loadUsers()]);
    localStorage.removeItem(PENDING_KEY);
    setSession(user);
    return { ok: true, user };
  } catch {
    return { ok: false, reason: "Could not verify" };
  }
}

export function resendSignUpCode(): { ok: true } | { ok: false; reason: string } {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return { ok: false, reason: "No pending signup" };
    const pending = JSON.parse(raw) as {
      name: string;
      email: string;
      code: string;
      createdAt: number;
      lastResend?: number;
    };
    if (pending.lastResend && Date.now() - pending.lastResend < 60_000) {
      return { ok: false, reason: "Please wait a minute before resending." };
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    pending.code = code;
    pending.createdAt = Date.now();
    pending.lastResend = Date.now();
    localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    if (import.meta.env.DEV) {
      console.info("[dev only] resent verification code for", pending.email);
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "Could not resend" };
  }
}

export function requestPasswordReset(
  email: string,
): { ok: true } | { ok: false; reason: "not_found" | "invalid" } {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return { ok: false, reason: "invalid" };
  const user = findUserByEmail(normalized);
  if (!user) return { ok: false, reason: "not_found" };
  const token = crypto.randomUUID();
  localStorage.setItem(
    RESET_KEY,
    JSON.stringify({ email: normalized, token, createdAt: Date.now() }),
  );
  if (import.meta.env.DEV) {
    console.info("[dev only] password reset token for", normalized);
  }
  return { ok: true };
}

function favKey(userId: string) {
  return `${FAV_KEY}.${userId}`;
}

export function getFavourites(userId: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(favKey(userId)) || "[]");
  } catch {
    return [];
  }
}

export function toggleFavourite(userId: string, celebrityId: string): string[] {
  const current = getFavourites(userId);
  const next = current.includes(celebrityId)
    ? current.filter((id) => id !== celebrityId)
    : [...current, celebrityId];
  localStorage.setItem(favKey(userId), JSON.stringify(next));
  window.dispatchEvent(new Event("celebconnect-favourites"));
  return next;
}

export function isFavourite(userId: string, celebrityId: string): boolean {
  return getFavourites(userId).includes(celebrityId);
}

export function requireAuth(): AuthUser | null {
  return getSession();
}
