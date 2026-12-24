export type ChatMessageView = {
  id: string;
  sender: "VISITOR" | "ADMIN";
  body: string;
  createdAt: string;
};

export type VisitorChatSnapshot = {
  name: string;
  messages: ChatMessageView[];
};

export type AdminChatSnapshot = {
  conversations: {
    id: string;
    name: string;
    email: string | null;
    updatedAt: string;
    latestMessage: string | null;
  }[];
  selectedConversationId: string | null;
  selectedConversation: {
    id: string;
    name: string;
    email: string | null;
  } | null;
  messages: ChatMessageView[];
};

export type ChatActionResult = {
  ok: boolean;
  error?: string;
  notificationWarning?: boolean;
};
