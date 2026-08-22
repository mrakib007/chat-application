export type ApiUser = {
  _id: string;
  name: string;
  phone: string;
  createdAt?: string;
};

export type ApiMessage = {
  _id: string;
  conversation: string;
  sender: string;
  text: string;
  createdAt: string;
};

export type ApiMessagePreview = {
  _id?: string;
  id?: string;
  conversation?: string;
  conversationId?: string;
  sender?: string;
  senderId?: string;
  text?: string;
  createdAt?: string;
};

export type ApiMessagePageResponse = {
  messages: ApiMessage[];
  hasMore: boolean;
  before?: string;
};

export type ApiConversationListItem = {
  _id: string;
  type: "direct" | "group";
  name?: string;
  lastMessage?: ApiMessage | ApiMessagePreview | Record<string, never>;
  updatedAt?: string;
  participant?: ApiUser;
  participants?: ApiUser[];
  createdBy?: string;
  admins?: string[];
  createdAt?: string;
};

export type ApiDirectConversation = {
  _id: string;
  participants: string[];
  createdAt?: string;
};

export type ApiGroupConversation = {
  _id: string;
  type: "group";
  name: string;
  createdBy: string;
  admins: string[];
  participants: ApiUser[];
  createdAt?: string;
  updatedAt?: string;
};

export type ApiConversationListResponse = {
  data: ApiConversationListItem[];
};

export type StartConversationRequest = {
  userId: string;
};

export type CreateGroupRequest = {
  name: string;
  participantIds: string[];
};

export type SearchUsersRequest = {
  q: string;
};

export type GetMessagesRequest = {
  conversationId: string;
  limit?: number;
  before?: string;
};

export type SendMessageRequest = {
  conversationId: string;
  text: string;
};
