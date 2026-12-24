import "server-only";

import { getPrisma } from "@/lib/prisma";
import type {
  AdminChatSnapshot,
  ChatMessageView,
  VisitorChatSnapshot,
} from "./types";

export async function loadVisitorChatSnapshot(
  visitorTokenHash: string,
): Promise<VisitorChatSnapshot | null> {
  const conversation = await getPrisma().chatConversation.findUnique({
    where: { visitorTokenHash },
    select: {
      name: true,
      id: true,
    },
  });
  if (!conversation) return null;

  const descendingMessages = await getPrisma().chatMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, sender: true, body: true, createdAt: true },
  });

  return {
    name: conversation.name,
    messages: descendingMessages.reverse().map(toMessageView),
  };
}

export async function loadAdminChatSnapshot(
  requestedConversationId?: string,
): Promise<AdminChatSnapshot> {
  const conversations = await getPrisma().chatConversation.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      updatedAt: true,
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { body: true },
      },
    },
  });

  const selected =
    conversations.find(({ id }) => id === requestedConversationId) ??
    conversations[0] ??
    null;
  const descendingMessages = selected
    ? await getPrisma().chatMessage.findMany({
        where: { conversationId: selected.id },
        orderBy: { createdAt: "desc" },
        take: 100,
        select: { id: true, sender: true, body: true, createdAt: true },
      })
    : [];

  return {
    conversations: conversations.map((conversation) => ({
      id: conversation.id,
      name: conversation.name,
      email: conversation.email,
      updatedAt: conversation.updatedAt.toISOString(),
      latestMessage: conversation.messages[0]?.body ?? null,
    })),
    selectedConversationId: selected?.id ?? null,
    selectedConversation: selected
      ? {
          id: selected.id,
          name: selected.name,
          email: selected.email,
        }
      : null,
    messages: descendingMessages.reverse().map(toMessageView),
  };
}

function toMessageView(message: {
  id: string;
  sender: "VISITOR" | "ADMIN";
  body: string;
  createdAt: Date;
}): ChatMessageView {
  return {
    id: message.id,
    sender: message.sender,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
  };
}
