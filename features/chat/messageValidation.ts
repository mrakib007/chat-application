export function validateMessageText(text: string): string | null {
  return text.trim().length > 0 ? null : "Write a message before sending.";
}
