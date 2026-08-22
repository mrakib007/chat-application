import type { Conversation } from "../../types/domain";

function initialsFromTitle(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "RC";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getConversationTitle(
  conversation: Conversation,
  _currentUserId: string,
): string {
  if (conversation.type === "group") {
    return conversation.name?.trim() || "Group conversation";
  }

  const participant = conversation.participant;
  if (participant && participant.id !== _currentUserId) {
    return participant.name.trim() || "Direct conversation";
  }

  return participant?.name?.trim() || "Direct conversation";
}

export function getConversationInitials(
  conversation: Conversation,
  currentUserId: string,
): string {
  if (conversation.type === "group" && !conversation.name?.trim()) {
    return "GR";
  }

  return initialsFromTitle(getConversationTitle(conversation, currentUserId));
}

export function getConversationPreview(conversation: Conversation): string {
  return conversation.lastMessage?.text?.trim() || "Start a conversation";
}
