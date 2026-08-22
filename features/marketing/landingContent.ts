export type LandingFeatureCard = {
  eyebrow: string;
  title: string;
  description: string;
  accent: "cyan" | "lime" | "rose";
};

export const landingFeatureCards: LandingFeatureCard[] = [
  {
    eyebrow: "01 / Direct rooms",
    title: "Find the right person fast.",
    description: "Search by name or number, open a direct room, and let the conversation get out of the way.",
    accent: "cyan",
  },
  {
    eyebrow: "02 / Group energy",
    title: "Make space for the whole room.",
    description: "Bring a few people together in a group room without losing the clarity of a one-to-one thread.",
    accent: "lime",
  },
  {
    eyebrow: "03 / Live signal",
    title: "Real-time, without the scramble.",
    description: "New messages arrive as they happen, while your scroll position stays yours.",
    accent: "rose",
  },
];

export const previewMessages = [
  { sender: "Maya", text: "The room feels calmer already.", side: "left" as const },
  { sender: "You", text: "That is the point. Keep the signal.", side: "right" as const },
  { sender: "Maya", text: "Sending the launch notes now.", side: "left" as const },
];

export function getPreviewMotionClass(isPaused: boolean): string {
  return isPaused
    ? "[animation-play-state:paused]"
    : "animate-[relay-float_8s_ease-in-out_infinite]";
}

export type ReadingDemoState = {
  isReadingOlder: boolean;
  unreadCount: number;
};

export type ReadingDemoAction = "read-earlier" | "receive" | "jump";

export function getNextReadingDemoState(
  state: ReadingDemoState,
  action: ReadingDemoAction,
): ReadingDemoState {
  switch (action) {
    case "read-earlier":
      return { ...state, isReadingOlder: true };
    case "receive":
      return {
        isReadingOlder: state.isReadingOlder,
        unreadCount: state.isReadingOlder ? state.unreadCount + 1 : 0,
      };
    case "jump":
      return { isReadingOlder: false, unreadCount: 0 };
  }
}

export function getReadingDemoAnnouncement(state: ReadingDemoState): string {
  if (state.unreadCount === 1) return "1 new message while reading earlier content.";
  if (state.unreadCount > 1) return `${state.unreadCount} new messages while reading earlier content.`;
  return state.isReadingOlder ? "Reading earlier messages." : "At the latest message.";
}
