export type ChatRole = "fan" | "manager" | "admin";

export type AttachmentType = "image" | "video" | "pdf" | "audio" | "file";

export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  body: string;
  replyTo?: string | null;
  attachmentUrl?: string | null;
  attachmentType?: AttachmentType | null;
  attachmentName?: string | null;
  editedAt?: string | null;
  deletedAt?: string | null;
  pinned?: boolean;
  createdAt: string;
  status?: "sending" | "sent" | "delivered" | "read";
  reactions?: { emoji: string; userIds: string[] }[];
};

export type ChatConversation = {
  id: string;
  celebrityId?: string | null;
  celebrityName: string;
  subject: string;
  updatedAt: string;
  unread: number;
  lastMessage?: string;
  online?: boolean;
};

export type ChatParticipant = {
  userId: string;
  displayName: string;
  role: ChatRole;
  lastReadAt?: string | null;
};
