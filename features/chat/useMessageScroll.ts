"use client";

import { useEffect, useRef } from "react";
import {
  getMessageScrollDecision,
  isNearBottom,
  scrollToLatest as scrollToLatestElement,
} from "./messageScroll";

type UseMessageScrollOptions = {
  conversationKey: string;
  messageCount: number;
  isLoading: boolean;
};

export function useMessageScroll({
  conversationKey,
  messageCount,
  isLoading,
}: UseMessageScrollOptions) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const previousConversationRef = useRef(conversationKey);
  const previousMessageCountRef = useRef(messageCount);
  const shouldFollowLatestRef = useRef(true);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const currentElement: HTMLDivElement = element;

    function handleScroll() {
      shouldFollowLatestRef.current = isNearBottom(currentElement);
    }

    currentElement.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => currentElement.removeEventListener("scroll", handleScroll);
  }, [conversationKey]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element || isLoading) return;

    const isNewConversation = previousConversationRef.current !== conversationKey;
    const messageCountIncreased = messageCount > previousMessageCountRef.current;

    if (
      getMessageScrollDecision({
        isNewConversation,
        messageCountIncreased,
        shouldFollowLatest: shouldFollowLatestRef.current,
      }) === "latest"
    ) {
      requestAnimationFrame(() => {
        if (scrollRef.current === element) scrollToLatestElement(element);
      });
      shouldFollowLatestRef.current = true;
    }

    previousConversationRef.current = conversationKey;
    previousMessageCountRef.current = messageCount;
  }, [conversationKey, isLoading, messageCount]);

  function isAtBottom() {
    const element = scrollRef.current;
    return !element || isNearBottom(element);
  }

  function scrollToLatest(behavior: ScrollBehavior = "smooth") {
    const element = scrollRef.current;
    if (!element) return;

    scrollToLatestElement(element, behavior);
    shouldFollowLatestRef.current = true;

    // A send can resolve before RTK Query has committed the new bubble. Run
    // once after that render so the target includes the message just sent.
    requestAnimationFrame(() => {
      if (scrollRef.current === element) {
        scrollToLatestElement(element, behavior);
      }
    });
  }

  return { scrollRef, isAtBottom, scrollToLatest };
}
