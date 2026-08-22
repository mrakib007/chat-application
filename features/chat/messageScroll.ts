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

export function shouldLoadOlderMessages(
  element: ScrollElement,
  options: { hasMore: boolean; isLoading: boolean; threshold?: number },
): boolean {
  const threshold = options.threshold ?? 96;
  const clientHeight = element.clientHeight ?? 0;

  return (
    options.hasMore &&
    !options.isLoading &&
    element.scrollHeight > clientHeight &&
    element.scrollTop <= threshold &&
    !isNearBottom(element)
  );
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
