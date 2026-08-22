export type User = {
  id: string;
  name: string;
  phone: string;
  createdAt?: string;
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
};

export type MessagePreview = {
  id?: string;
  conversationId?: string;
  senderId?: string;
  text: string;
  createdAt?: string;
};

export type Conversation = {
  id: string;
  type: "direct" | "group";
  name?: string;
  participantIds?: string[];
  participant?: User;
  participants?: User[];
  lastMessage?: MessagePreview | null;
  createdBy?: string;
  adminIds?: string[];
  createdAt?: string;
  updatedAt?: string;
};

export type ConversationList = Conversation[];

export type MessagePage = {
  messages: Message[];
  hasMore: boolean;
  before?: string;
};
