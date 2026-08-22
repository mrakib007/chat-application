export type MobileChatView = "list" | "thread";

export function getInitialConversationId(
  conversations: readonly { id: string }[],
): string | null {
  return conversations[0]?.id ?? null;
}

export function getMobileViewAfterSelection(): MobileChatView {
  return "thread";
}

export function getMobileViewAfterBack(): MobileChatView {
  return "list";
}
