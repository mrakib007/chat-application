"use client";

import { MessageCirclePlus, RefreshCw, Search, Users } from "lucide-react";
import type { Conversation } from "../../types/domain";
import { getApiErrorMessage } from "../../lib/apiError";
import {
  getConversationInitials,
  getConversationPreview,
  getConversationTitle,
} from "./chatPresentation";

type ConversationSidebarProps = {
  conversations: Conversation[];
  currentUserId: string;
  selectedConversationId: string | null;
  unreadCounts: Record<string, number>;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
  onSelect: (conversationId: string) => void;
  onRetry: () => void;
  onNewConversation: () => void;
};

export function ConversationSidebar({
  conversations,
  currentUserId,
  selectedConversationId,
  unreadCounts,
  isLoading,
  isError,
  error,
  isFetching,
  onSelect,
  onRetry,
  onNewConversation,
}: ConversationSidebarProps) {
  return (
    <aside className="flex min-h-0 min-w-0 flex-1 flex-col border-b border-white/10 bg-[#0a1728]/70 lg:w-[22rem] lg:flex-none lg:border-b-0 lg:border-r">
      <div className="flex min-h-16 items-center justify-between border-b border-white/10 px-5 py-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-white">Conversations</p>
            {isFetching && !isLoading ? (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" aria-label="Refreshing conversations" />
            ) : null}
          </div>
          <p className="mt-1 text-xs text-slate-500">Keep the good threads close.</p>
        </div>
        <button
          type="button"
          onClick={onNewConversation}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-cyan-300 px-3 text-xs font-bold text-[#07111f] transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
        >
          <MessageCirclePlus size={16} />
          <span className="hidden sm:inline">New chat</span>
          <span className="sm:hidden">New</span>
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {isLoading ? <ConversationListSkeleton /> : null}

        {isError ? (
          <div className="m-2 rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] p-4">
            <p className="text-sm font-medium text-rose-100">Could not load conversations.</p>
            <p className="mt-1 text-xs leading-5 text-rose-100/60">
              {getApiErrorMessage(error, "The chat service did not respond.")}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-rose-100 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-rose-200/40"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        ) : null}

        {!isLoading && !isError && conversations.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-200">
              <Search size={20} />
            </span>
            <p className="mt-4 text-sm font-medium text-white">Your list is quiet.</p>
            <p className="mt-1 max-w-[14rem] text-xs leading-5 text-slate-500">
              Search for someone and start the first conversation.
            </p>
          </div>
        ) : null}

        {!isLoading && !isError
          ? conversations.map((conversation) => {
              const isSelected = conversation.id === selectedConversationId;
              const unreadCount = unreadCounts[conversation.id] ?? 0;
              return (
                <button
                  type="button"
                  key={conversation.id}
                  aria-pressed={isSelected}
                  aria-label={`${getConversationTitle(conversation, currentUserId)}${unreadCount > 0 ? `, ${unreadCount} unread message${unreadCount === 1 ? "" : "s"}` : ""}`}
                  onClick={() => onSelect(conversation.id)}
                  className={`mb-1 flex w-full items-center gap-3 rounded-2xl p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-300/40 ${
                    isSelected
                      ? "bg-cyan-300/[0.12] text-white ring-1 ring-cyan-200/20"
                      : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-cyan-200 to-blue-400 text-sm font-black text-[#07111f]">
                    {getConversationInitials(conversation, currentUserId)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {getConversationTitle(conversation, currentUserId)}
                      </span>
                      {conversation.type === "group" ? (
                        <Users size={13} className="shrink-0 text-cyan-200/60" aria-label="Group conversation" />
                      ) : null}
                      {unreadCount > 0 ? (
                        <span className="grid min-h-5 min-w-5 shrink-0 place-items-center rounded-full bg-cyan-300 px-1.5 text-[10px] font-black text-[#07111f]">
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block truncate text-xs text-slate-500">
                      {getConversationPreview(conversation)}
                    </span>
                  </span>
                </button>
              );
            })
          : null}
      </div>
    </aside>
  );
}

function ConversationListSkeleton() {
  return (
    <div className="space-y-2 p-1" aria-label="Loading conversations">
      {["one", "two", "three"].map((item) => (
        <div key={item} className="flex items-center gap-3 rounded-2xl p-3">
          <div className="h-11 w-11 animate-pulse rounded-2xl bg-white/10" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-2/3 animate-pulse rounded bg-white/10" />
            <div className="h-2.5 w-full animate-pulse rounded bg-white/[0.06]" />
          </div>
        </div>
      ))}
    </div>
  );
}
