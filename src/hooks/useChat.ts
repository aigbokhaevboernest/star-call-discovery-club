import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { ChatConversation, ChatMessage } from "@/lib/chat-types";
import {
  demoListConversations,
  demoListMessages,
  demoMarkRead,
  demoSendMessage,
  demoStartConversation,
  ensureDemoSeed,
  subscribeDemo,
} from "@/lib/chat-demo-store";

const DEMO_USER = {
  id: "demo-fan",
  name: "You",
};

export function useChat() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mode] = useState<"demo" | "live">(isSupabaseConfigured ? "live" : "demo");
  const typingTimeout = useRef<number | null>(null);

  const refreshConversations = useCallback(async () => {
    if (mode === "demo") {
      ensureDemoSeed(DEMO_USER.id, DEMO_USER.name);
      setConversations(demoListConversations());
      setLoading(false);
      return;
    }
    const sb = getSupabase();
    if (!sb) return;
    const { data } = await sb
      .from("chat_conversations")
      .select("*")
      .order("updated_at", { ascending: false });
    setConversations(
      (data || []).map((row: any) => ({
        id: row.id,
        celebrityId: row.celebrity_id,
        celebrityName: row.celebrity_name,
        subject: row.subject || "Management team",
        updatedAt: row.updated_at,
        unread: 0,
        lastMessage: "",
      })),
    );
    setLoading(false);
  }, [mode]);

  const loadMessages = useCallback(
    async (conversationId: string) => {
      if (mode === "demo") {
        setMessages(demoListMessages(conversationId));
        demoMarkRead(conversationId);
        setConversations(demoListConversations());
        return;
      }
      const sb = getSupabase();
      if (!sb) return;
      const { data } = await sb
        .from("chat_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .is("deleted_at", null)
        .order("created_at", { ascending: true });
      setMessages(
        (data || []).map((row: any) => ({
          id: row.id,
          conversationId: row.conversation_id,
          senderId: row.sender_id,
          senderName: row.sender_name,
          body: row.body,
          replyTo: row.reply_to,
          attachmentUrl: row.attachment_url,
          attachmentType: row.attachment_type,
          attachmentName: row.attachment_name,
          editedAt: row.edited_at,
          pinned: row.pinned,
          createdAt: row.created_at,
          status: "delivered",
        })),
      );
    },
    [mode],
  );

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    loadMessages(activeId);
  }, [activeId, loadMessages]);

  // Demo realtime across tabs
  useEffect(() => {
    if (mode !== "demo") return;
    return subscribeDemo((type, payload) => {
      if (type === "message") {
        const msg = payload as ChatMessage;
        setConversations(demoListConversations());
        if (msg.conversationId === activeId) {
          setMessages(demoListMessages(activeId));
        }
      }
      if (type === "conversations") {
        setConversations(demoListConversations());
      }
    });
  }, [mode, activeId]);

  // Supabase realtime
  useEffect(() => {
    if (mode !== "live" || !activeId) return;
    const sb = getSupabase();
    if (!sb) return;

    const channel = sb
      .channel(`chat:${activeId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${activeId}`,
        },
        (payload) => {
          const row = payload.new as any;
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id,
                conversationId: row.conversation_id,
                senderId: row.sender_id,
                senderName: row.sender_name,
                body: row.body,
                replyTo: row.reply_to,
                attachmentUrl: row.attachment_url,
                attachmentType: row.attachment_type,
                attachmentName: row.attachment_name,
                createdAt: row.created_at,
                status: "delivered",
              },
            ];
          });
        },
      )
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        if (payload?.userId !== DEMO_USER.id) {
          setTyping(true);
          if (typingTimeout.current) window.clearTimeout(typingTimeout.current);
          typingTimeout.current = window.setTimeout(() => setTyping(false), 2000);
        }
      })
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [mode, activeId]);

  const sendMessage = async (body: string, replyTo?: string | null) => {
    if (!activeId || !body.trim()) return;

    if (mode === "demo") {
      const msg = demoSendMessage({
        conversationId: activeId,
        senderId: DEMO_USER.id,
        senderName: DEMO_USER.name,
        body,
        replyTo,
      });
      setMessages((prev) => [...prev, msg]);
      setConversations(demoListConversations());
      setTyping(true);
      window.setTimeout(() => setTyping(false), 1400);
      return;
    }

    const sb = getSupabase();
    if (!sb) return;
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    await sb.from("chat_messages").insert({
      conversation_id: activeId,
      sender_id: user.id,
      sender_name: user.email?.split("@")[0] || "You",
      body: body.trim(),
      reply_to: replyTo || null,
    });
  };

  const signalTyping = async () => {
    if (mode !== "live" || !activeId) return;
    const sb = getSupabase();
    if (!sb) return;
    const channel = sb.channel(`chat:${activeId}`);
    await channel.send({
      type: "broadcast",
      event: "typing",
      payload: { userId: DEMO_USER.id },
    });
  };

  const openOrStart = (celebrityName: string, celebrityId?: string) => {
    if (mode === "demo") {
      const conv = demoStartConversation(celebrityName, celebrityId);
      setConversations(demoListConversations());
      setActiveId(conv.id);
      return;
    }
    // Live path: create conversation via API when auth is wired
    setActiveId(null);
  };

  return {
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
    currentUserId: DEMO_USER.id,
  };
}
