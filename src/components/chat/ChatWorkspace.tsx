import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  MessageCircle,
  Paperclip,
  Reply,
  Search,
  Send,
  Smile,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChat } from "@/hooks/useChat";
import type { ChatMessage } from "@/lib/chat-types";
import { cn } from "@/lib/utils";

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function StatusTicks({ status }: { status?: ChatMessage["status"] }) {
  if (status === "read") return <CheckCheck className="size-3.5 text-sky-500" />;
  if (status === "delivered") return <CheckCheck className="size-3.5 text-muted-foreground" />;
  return <Check className="size-3.5 text-muted-foreground" />;
}

export function ChatWorkspace(props?: {
  initialCelebrityName?: string;
  initialCelebrityId?: string;
}) {
  const {
    mode,
    loading,
    conversations,
    activeId,
    setActiveId,
    messages,
    typing,
    sendMessage,
    signalTyping,
    openOrStart,
    currentUserId,
  } = useChat();

  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (props?.initialCelebrityName) {
      openOrStart(props.initialCelebrityName, props.initialCelebrityId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props?.initialCelebrityName, props?.initialCelebrityId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.celebrityName.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        (c.lastMessage || "").toLowerCase().includes(q),
    );
  }, [conversations, query]);

  const active = conversations.find((c) => c.id === activeId) || null;

  const onSend = async () => {
    if (!draft.trim()) return;
    await sendMessage(draft, replyTo?.id);
    setDraft("");
    setReplyTo(null);
  };

  return (
    <div className="flex h-[calc(100svh-4.25rem)] min-h-[520px] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Conversation list */}
      <aside className="flex w-full max-w-[340px] flex-col border-r border-border bg-background/60 max-md:max-w-full max-md:data-[hidden=true]:hidden" data-hidden={Boolean(activeId)}>
        <div className="border-b border-border p-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-xl font-semibold">Messages</h1>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {mode === "demo" ? "Demo realtime" : "Live"}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Private chat with celebrity management teams
          </p>
          <label className="relative mt-3 block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations"
              className="h-10 rounded-full pl-9"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="p-4 text-sm text-muted-foreground">Loading…</p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <MessageCircle className="size-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">No conversations yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Open a celebrity profile and message their management team.
              </p>
            </div>
          ) : (
            <ul>
              {filtered.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(c.id)}
                    className={cn(
                      "flex w-full items-start gap-3 border-b border-border/60 px-4 py-3 text-left transition hover:bg-muted/50",
                      activeId === c.id && "bg-muted/70",
                    )}
                  >
                    <span className="relative mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-sm font-semibold text-black">
                      {c.celebrityName.slice(0, 1)}
                      <span
                        className={cn(
                          "absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-background",
                          c.online ? "bg-emerald-500" : "bg-muted-foreground/40",
                        )}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{c.celebrityName}</span>
                        {c.unread > 0 && (
                          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                            {c.unread}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {c.lastMessage || c.subject}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* Thread */}
      <section
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          !activeId && "max-md:hidden",
        )}
      >
        {!active ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <MessageCircle className="size-10 text-muted-foreground" />
            <p className="mt-3 font-medium">Select a conversation</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Message a celebrity’s management team about bookings, meet & greets, or fan cards.
            </p>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setActiveId(null)}
              >
                Back
              </Button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{active.celebrityName}</p>
                <p className="text-xs text-muted-foreground">
                  {active.online ? (
                    <span className="text-emerald-600">Online · Management team</span>
                  ) : (
                    <span>Offline · Management team</span>
                  )}
                  {typing && <span className="ml-2 animate-pulse">typing…</span>}
                </p>
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m) => {
                const mine = m.senderId === currentUserId;
                const replied = m.replyTo
                  ? messages.find((x) => x.id === m.replyTo)
                  : null;
                return (
                  <div
                    key={m.id}
                    className={cn("flex", mine ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm sm:max-w-[70%]",
                        mine
                          ? "rounded-br-md bg-primary text-primary-foreground"
                          : "rounded-bl-md border border-border bg-muted/40",
                      )}
                    >
                      {!mine && (
                        <p className="mb-1 text-[11px] font-semibold opacity-80">
                          {m.senderName}
                        </p>
                      )}
                      {replied && (
                        <div
                          className={cn(
                            "mb-2 rounded-lg border-l-2 px-2 py-1 text-xs opacity-80",
                            mine ? "border-primary-foreground/40 bg-black/10" : "border-primary/40 bg-background/60",
                          )}
                        >
                          <p className="font-medium">{replied.senderName}</p>
                          <p className="line-clamp-2">{replied.body}</p>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap break-words">{m.body}</p>
                      <div
                        className={cn(
                          "mt-1 flex items-center justify-end gap-1.5 text-[10px]",
                          mine ? "text-primary-foreground/70" : "text-muted-foreground",
                        )}
                      >
                        <button
                          type="button"
                          className="opacity-70 hover:opacity-100"
                          onClick={() => setReplyTo(m)}
                          aria-label="Reply"
                        >
                          <Reply className="size-3" />
                        </button>
                        <span>{formatTime(m.createdAt)}</span>
                        {mine && <StatusTicks status={m.status} />}
                      </div>
                    </div>
                  </div>
                );
              })}
              {typing && (
                <p className="text-xs text-muted-foreground animate-pulse">Team is typing…</p>
              )}
              <div ref={bottomRef} />
            </div>

            <footer className="border-t border-border p-3">
              {replyTo && (
                <div className="mb-2 flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium">Replying to {replyTo.senderName}</p>
                    <p className="truncate text-muted-foreground">{replyTo.body}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setReplyTo(null)}>
                    Cancel
                  </Button>
                </div>
              )}
              <div className="flex items-end gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                  onChange={() => {
                    /* Wire to storage when Supabase storage bucket is ready */
                  }}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="shrink-0"
                  onClick={() => fileRef.current?.click()}
                  aria-label="Attach file"
                >
                  <Paperclip className="size-4" />
                </Button>
                <Button type="button" size="icon" variant="ghost" className="shrink-0" aria-label="Emoji">
                  <Smile className="size-4" />
                </Button>
                <Input
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    void signalTyping();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void onSend();
                    }
                  }}
                  placeholder="Message the management team…"
                  className="min-h-11 flex-1 rounded-2xl"
                />
                <Button
                  type="button"
                  size="icon"
                  className="size-11 shrink-0 rounded-full"
                  onClick={() => void onSend()}
                  disabled={!draft.trim()}
                  aria-label="Send"
                >
                  <Send className="size-4" />
                </Button>
              </div>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}
