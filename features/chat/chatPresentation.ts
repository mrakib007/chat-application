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

function getMessageDate(value: string): Date | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isSameCalendarDay(firstValue: string, secondValue: string): boolean {
  const first = getMessageDate(firstValue);
  const second = getMessageDate(secondValue);

  if (!first || !second) return false;

  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

export function formatMessageDate(value: string): string {
  const date = getMessageDate(value);
  if (!date) return "Unknown date";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatMessageDateTime(value: string): string {
  const date = getMessageDate(value);
  if (!date) return "Unknown date and time";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
