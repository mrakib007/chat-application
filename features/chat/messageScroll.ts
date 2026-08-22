type ScrollElement = {
  scrollHeight: number;
  scrollTop: number;
  clientHeight?: number;
  scrollTo?: (options: { top: number; behavior: ScrollBehavior }) => void;
};

export function isNearBottom(element: ScrollElement, threshold = 80): boolean {
  const clientHeight = element.clientHeight ?? 0;
  return element.scrollHeight - (element.scrollTop + clientHeight) <= threshold;
}

export function getPreservedScrollTop(
  previousTop: number,
  previousHeight: number,
  nextHeight: number,
): number {
  return previousTop + (nextHeight - previousHeight);
}

export function preserveScrollAfterPrepend(
  element: Pick<ScrollElement, "scrollHeight" | "scrollTop">,
  previousHeight: number,
  previousTop: number,
): void {
  element.scrollTop = getPreservedScrollTop(previousTop, previousHeight, element.scrollHeight);
}

export function scrollToLatest(
  element: Pick<ScrollElement, "scrollHeight" | "scrollTo">,
  behavior: ScrollBehavior = "auto",
): void {
  element.scrollTo?.({ top: element.scrollHeight, behavior });
}
