/**
 * Local demo store used when Supabase is not configured.
 * Uses localStorage + BroadcastChannel so multiple tabs feel real-time.
 */
import type { ChatConversation, ChatMessage } from "./chat-types";

const CONV_KEY = "celebconnect.chat.conversations";
const MSG_KEY = "celebconnect.chat.messages";
const CHANNEL = "celebconnect-chat";

function uid() {
  return crypto.randomUUID();
}

function loadConversations(): ChatConversation[] {
  try {
    return JSON.parse(localStorage.getItem(CONV_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveConversations(list: ChatConversation[]) {
  localStorage.setItem(CONV_KEY, JSON.stringify(list));
}

function loadMessages(): ChatMessage[] {
  try {
    return JSON.parse(localStorage.getItem(MSG_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveMessages(list: ChatMessage[]) {
  localStorage.setItem(MSG_KEY, JSON.stringify(list));
}

function broadcast(type: string, payload: unknown) {
  try {
    const ch = new BroadcastChannel(CHANNEL);
    ch.postMessage({ type, payload });
    ch.close();
  } catch {
    /* ignore */
  }
}

export function ensureDemoSeed(userId: string, userName: string) {
  const convs = loadConversations();
  if (convs.length > 0) return;

  const now = new Date().toISOString();
  const c1: ChatConversation = {
    id: uid(),
    celebrityId: "amara-vale",
    celebrityName: "Amara Vale",
    subject: "Management team",
    updatedAt: now,
    unread: 1,
    lastMessage: "Thanks for reaching out — how can we help with your booking?",
    online: true,
  };
  const c2: ChatConversation = {
    id: uid(),
    celebrityId: "leo-martin",
    celebrityName: "Leo Martin",
    subject: "Booking support",
    updatedAt: now,
    unread: 0,
    lastMessage: "We received your enquiry.",
    online: false,
  };

  const messages: ChatMessage[] = [
    {
      id: uid(),
      conversationId: c1.id,
      senderId: "mgr-amara",
      senderName: "Amara Team",
      body: "Welcome to Amara Vale’s management chat. Ask us about bookings, meet & greets, or fan cards.",
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      status: "read",
    },
    {
      id: uid(),
      conversationId: c1.id,
      senderId: "mgr-amara",
      senderName: "Amara Team",
      body: "Thanks for reaching out — how can we help with your booking?",
      createdAt: now,
      status: "delivered",
    },
    {
      id: uid(),
      conversationId: c2.id,
      senderId: "mgr-leo",
      senderName: "Leo Team",
      body: "We received your enquiry.",
      createdAt: now,
      status: "read",
    },
  ];

  saveConversations([c1, c2]);
  saveMessages(messages);
  void userId;
  void userName;
}

export function demoListConversations(): ChatConversation[] {
  return loadConversations().sort(
    (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt),
  );
}

export function demoListMessages(conversationId: string): ChatMessage[] {
  return loadMessages()
    .filter((m) => m.conversationId === conversationId && !m.deletedAt)
    .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
}

export function demoSendMessage(input: {
  conversationId: string;
  senderId: string;
  senderName: string;
  body: string;
  replyTo?: string | null;
}): ChatMessage {
  const msg: ChatMessage = {
    id: uid(),
    conversationId: input.conversationId,
    senderId: input.senderId,
    senderName: input.senderName,
    body: input.body.trim(),
    replyTo: input.replyTo ?? null,
    createdAt: new Date().toISOString(),
    status: "sent",
  };
  const messages = loadMessages();
  messages.push(msg);
  saveMessages(messages);

  const convs = loadConversations().map((c) =>
    c.id === input.conversationId
      ? { ...c, updatedAt: msg.createdAt, lastMessage: msg.body, unread: 0 }
      : c,
  );
  saveConversations(convs);
  broadcast("message", msg);

  // Simulated team reply
  window.setTimeout(() => {
    const reply: ChatMessage = {
      id: uid(),
      conversationId: input.conversationId,
      senderId: "mgr-auto",
      senderName: "Management Team",
      body: "Got it — a coordinator will follow up shortly with availability and next steps.",
      createdAt: new Date().toISOString(),
      status: "delivered",
    };
    const next = loadMessages();
    next.push(reply);
    saveMessages(next);
    const updated = loadConversations().map((c) =>
      c.id === input.conversationId
        ? {
            ...c,
            updatedAt: reply.createdAt,
            lastMessage: reply.body,
            unread: (c.unread || 0) + 1,
            online: true,
          }
        : c,
    );
    saveConversations(updated);
    broadcast("message", reply);
  }, 1200);

  return msg;
}

export function demoMarkRead(conversationId: string) {
  const convs = loadConversations().map((c) =>
    c.id === conversationId ? { ...c, unread: 0 } : c,
  );
  saveConversations(convs);
  broadcast("conversations", convs);
}

export function demoStartConversation(celebrityName: string, celebrityId?: string) {
  const existing = loadConversations().find(
    (c) => c.celebrityId === celebrityId || c.celebrityName === celebrityName,
  );
  if (existing) return existing;

  const conv: ChatConversation = {
    id: uid(),
    celebrityId: celebrityId ?? null,
    celebrityName,
    subject: "Management team",
    updatedAt: new Date().toISOString(),
    unread: 0,
    lastMessage: "",
    online: true,
  };
  const list = [conv, ...loadConversations()];
  saveConversations(list);
  broadcast("conversations", list);
  return conv;
}

export function subscribeDemo(onEvent: (type: string, payload: unknown) => void) {
  try {
    const ch = new BroadcastChannel(CHANNEL);
    ch.onmessage = (e) => {
      if (e.data?.type) onEvent(e.data.type, e.data.payload);
    };
    return () => ch.close();
  } catch {
    return () => {};
  }
}
