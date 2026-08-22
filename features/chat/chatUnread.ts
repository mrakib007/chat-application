export type UnreadCounts = Record<string, number>;

export function incrementUnreadCount(
  counts: UnreadCounts,
  conversationId: string,
): UnreadCounts {
  return {
    ...counts,
    [conversationId]: (counts[conversationId] ?? 0) + 1,
  };
}

export function clearUnreadCount(
  counts: UnreadCounts,
  conversationId: string,
): UnreadCounts {
  const nextCounts = { ...counts };
  delete nextCounts[conversationId];
  return nextCounts;
}
