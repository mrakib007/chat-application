export const CHAT_APPEARANCE_STORAGE_PREFIX = "relay.chat.appearance";

export const CHAT_EMOJI_OPTIONS = ["👍", "❤️", "😂", "🎉", "🔥", "👀", "🙌", "✨"] as const;

export type ChatEmoji = (typeof CHAT_EMOJI_OPTIONS)[number];

export const CHAT_THEMES = [
  {
    id: "aurora",
    name: "Aurora",
    description: "Soft forest light",
    imageUrl: "/chat-themes/aurora.webp",
  },
  {
    id: "coast",
    name: "Coast",
    description: "Open ocean blue",
    imageUrl: "/chat-themes/coast.webp",
  },
  {
    id: "desert",
    name: "Desert",
    description: "Warm evening sand",
    imageUrl: "/chat-themes/desert.webp",
  },
  {
    id: "linen",
    name: "Linen",
    description: "Quiet mountain air",
    imageUrl: "/chat-themes/linen.webp",
  },
  {
    id: "night",
    name: "Night",
    description: "Deep blue stillness",
    imageUrl: "/chat-themes/night.webp",
  },
] as const;

export type ChatThemeId = (typeof CHAT_THEMES)[number]["id"];

export const CHAT_COLORS = [
  { id: "cyan", name: "Cyan", hex: "#67e8f9", rgb: "103,232,249" },
  { id: "violet", name: "Violet", hex: "#c4b5fd", rgb: "196,181,253" },
  { id: "rose", name: "Rose", hex: "#fb7185", rgb: "251,113,133" },
  { id: "amber", name: "Amber", hex: "#fbbf24", rgb: "251,191,36" },
  { id: "emerald", name: "Emerald", hex: "#34d399", rgb: "52,211,153" },
] as const;

export type ChatColorId = (typeof CHAT_COLORS)[number]["id"];

export type ChatAppearance = {
  themeId: ChatThemeId;
  colorId: ChatColorId;
  depth: number;
  emoji: ChatEmoji;
};

export const DEFAULT_CHAT_APPEARANCE: ChatAppearance = {
  themeId: "aurora",
  colorId: "cyan",
  depth: 40,
  emoji: "✨",
};

export function getChatAppearanceStorageKey(conversationId: string): string {
  return `${CHAT_APPEARANCE_STORAGE_PREFIX}.${encodeURIComponent(conversationId)}`;
}

export function normalizeChatAppearance(value: unknown): ChatAppearance {
  if (!value || typeof value !== "object") return DEFAULT_CHAT_APPEARANCE;

  const record = value as Partial<ChatAppearance>;
  const themeId = isChatThemeId(record.themeId) ? record.themeId : DEFAULT_CHAT_APPEARANCE.themeId;
  const colorId = isChatColorId(record.colorId) ? record.colorId : DEFAULT_CHAT_APPEARANCE.colorId;
  const emoji = isChatEmoji(record.emoji) ? record.emoji : DEFAULT_CHAT_APPEARANCE.emoji;
  const depth = typeof record.depth === "number" && Number.isFinite(record.depth)
    ? Math.round(Math.min(100, Math.max(0, record.depth)))
    : DEFAULT_CHAT_APPEARANCE.depth;

  return { themeId, colorId, depth, emoji };
}

export function readChatAppearance(conversationId: string, storage?: Storage | null): ChatAppearance {
  if (!storage) return DEFAULT_CHAT_APPEARANCE;

  try {
    const savedValue = storage.getItem(getChatAppearanceStorageKey(conversationId));
    return savedValue ? normalizeChatAppearance(JSON.parse(savedValue)) : DEFAULT_CHAT_APPEARANCE;
  } catch {
    return DEFAULT_CHAT_APPEARANCE;
  }
}

export function writeChatAppearance(
  conversationId: string,
  appearance: ChatAppearance,
  storage?: Storage | null,
): void {
  if (!storage) return;

  try {
    storage.setItem(
      getChatAppearanceStorageKey(conversationId),
      JSON.stringify(normalizeChatAppearance(appearance)),
    );
  } catch {
    // Storage can be disabled or full. The in-memory preference still works.
  }
}

export function getChatTheme(themeId: ChatThemeId) {
  return CHAT_THEMES.find((theme) => theme.id === themeId) ?? CHAT_THEMES[0];
}

export function getChatColor(colorId: ChatColorId) {
  return CHAT_COLORS.find((color) => color.id === colorId) ?? CHAT_COLORS[0];
}

function isChatThemeId(value: unknown): value is ChatThemeId {
  return CHAT_THEMES.some((theme) => theme.id === value);
}

function isChatColorId(value: unknown): value is ChatColorId {
  return CHAT_COLORS.some((color) => color.id === value);
}

function isChatEmoji(value: unknown): value is ChatEmoji {
  return typeof value === "string" && CHAT_EMOJI_OPTIONS.includes(value as ChatEmoji);
}
