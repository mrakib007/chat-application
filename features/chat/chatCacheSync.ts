import type { AppDispatch } from "../../redux/store";
import { chatApi } from "../../redux/api/chatApi";
import type { Conversation, Message, MessagePage } from "../../types/domain";

export function mergeMessageIntoPage(page: MessagePage, message: Message): void {
  const existingIndex = page.messages.findIndex(({ id }) => id === message.id);
  if (existingIndex >= 0) {
    page.messages[existingIndex] = message;
    return;
  }

  page.messages.unshift(message);
}

export function mergeConversationPreview(
  conversations: Conversation[],
  message: Message,
): Conversation[] {
  const index = conversations.findIndex(({ id }) => id === message.conversationId);
  if (index < 0) return conversations;

  const updatedConversation: Conversation = {
    ...conversations[index],
    lastMessage: message,
    updatedAt: message.createdAt,
  };

  return [
    updatedConversation,
    ...conversations.slice(0, index),
    ...conversations.slice(index + 1),
  ];
}

export function syncIncomingMessage(dispatch: AppDispatch, message: Message): void {
  dispatch(
    chatApi.util.updateQueryData(
      "getMessages",
      { conversationId: message.conversationId, limit: 30 },
      (draft) => mergeMessageIntoPage(draft, message),
    ),
  );
  dispatch(
    chatApi.util.updateQueryData("getConversations", undefined, (draft) => {
      const index = draft.findIndex(({ id }) => id === message.conversationId);
      if (index < 0) return;

      const [updatedConversation] = draft.splice(index, 1);
      if (updatedConversation) {
        updatedConversation.lastMessage = message;
        updatedConversation.updatedAt = message.createdAt;
        draft.unshift(updatedConversation);
      }
    }),
  );
}

export function syncConversationUpdate(
  dispatch: AppDispatch,
  conversation: Conversation,
): void {
  dispatch(
    chatApi.util.updateQueryData("getConversations", undefined, (draft) => {
      const index = draft.findIndex(({ id }) => id === conversation.id);
      if (index >= 0) {
        draft[index] = conversation;
      } else {
        draft.unshift(conversation);
      }
    }),
  );
}
