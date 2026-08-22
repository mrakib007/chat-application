"use client";

import { ArrowLeft, LoaderCircle, MessageCircle, Palette, Users } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGetConversationsQuery } from "../../redux/api/chatApi";
import type { Conversation, Message } from "../../types/domain";
import type { ChatConnectionStatus } from "../../hooks/useChatSocket";
import { ConversationSidebar } from "./ConversationSidebar";
import { ChatAppearancePanel } from "./ChatAppearancePanel";
import { clearUnreadCount, incrementUnreadCount, type UnreadCounts } from "./chatUnread";
import {
  getInitialConversationId,
  getMobileViewAfterBack,
  getMobileViewAfterSelection,
  isAppearancePanelOpen,
  type MobileChatView,
} from "./chatWorkspaceState";
import { getConversationInitials, getConversationTitle } from "./chatPresentation";
import { MessagePanel } from "./MessagePanel";
import { NewConversationDialog } from "./NewConversationDialog";
import { useChatAppearance } from "./useChatAppearance";

type ChatWorkspaceProps = {
  currentUserId: string;
  incomingMessage: Message | null;
  connectionStatus: ChatConnectionStatus;
};

export default function ChatWorkspace({ currentUserId, incomingMessage, connectionStatus }: ChatWorkspaceProps) {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<MobileChatView>("list");
  const [unreadCounts, setUnreadCounts] = useState<UnreadCounts>({});
  const [isNarrowScreen, setIsNarrowScreen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [appearancePanelConversationId, setAppearancePanelConversationId] = useState<string | null>(null);
  const appearanceButtonRef = useRef<HTMLButtonElement>(null);
  const lastCountedIncomingMessageIdRef = useRef<string | null>(null);
  const {
    data: conversations = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetConversationsQuery();

  const effectiveSelectedConversationId =
    selectedConversationId && conversations.some(({ id }) => id === selectedConversationId)
      ? selectedConversationId
      : getInitialConversationId(conversations);
  const selectedConversation =
    conversations.find(({ id }) => id === effectiveSelectedConversationId) ?? null;
  const {
    appearance,
    isHydrated: isAppearanceHydrated,
    updateAppearance,
  } = useChatAppearance(effectiveSelectedConversationId);
  const appearancePanelOpen = isAppearancePanelOpen(
    appearancePanelConversationId,
    effectiveSelectedConversationId,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1023px)");
    const updateScreenSize = () => setIsNarrowScreen(mediaQuery.matches);

    updateScreenSize();
    mediaQuery.addEventListener("change", updateScreenSize);
    return () => mediaQuery.removeEventListener("change", updateScreenSize);
  }, []);

  useEffect(() => {
    if (!incomingMessage || incomingMessage.senderId === currentUserId) return;
    if (!conversations.some(({ id }) => id === incomingMessage.conversationId)) return;
    if (lastCountedIncomingMessageIdRef.current === incomingMessage.id) return;

    lastCountedIncomingMessageIdRef.current = incomingMessage.id;
    const isAnotherConversation = incomingMessage.conversationId !== effectiveSelectedConversationId;
    const isListViewOnNarrowScreen = isNarrowScreen && mobileView === "list";

    if (isAnotherConversation || isListViewOnNarrowScreen) {
      const timeoutId = window.setTimeout(() => {
        setUnreadCounts((counts) => incrementUnreadCount(counts, incomingMessage.conversationId));
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [conversations, currentUserId, effectiveSelectedConversationId, incomingMessage, isNarrowScreen, mobileView]);

  function handleConversationSelect(conversationId: string) {
    setSelectedConversationId(conversationId);
    setMobileView(getMobileViewAfterSelection());
    setUnreadCounts((counts) => clearUnreadCount(counts, conversationId));
  }

  function handleConversationCreated(conversation: Conversation) {
    setSelectedConversationId(conversation.id);
    setMobileView(getMobileViewAfterSelection());
    setUnreadCounts((counts) => clearUnreadCount(counts, conversation.id));
    setDialogOpen(false);
    void refetch();
  }

  const closeAppearancePanel = useCallback(() => setAppearancePanelConversationId(null), []);

  return (
    <>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        <div className={`${mobileView === "thread" ? "hidden" : "flex"} min-h-0 min-w-0 flex-1 lg:flex lg:flex-none`}>
          <ConversationSidebar
            conversations={conversations}
            currentUserId={currentUserId}
            selectedConversationId={effectiveSelectedConversationId}
            unreadCounts={unreadCounts}
            isLoading={isLoading}
            isError={isError}
            error={error}
            isFetching={isFetching}
            onSelect={handleConversationSelect}
            onRetry={() => void refetch()}
            onNewConversation={() => setDialogOpen(true)}
          />
        </div>

        <section
          data-chat-appearance-ready={isAppearanceHydrated}
          className={`${mobileView === "list" ? "hidden" : "flex"} min-h-0 min-w-0 flex-1 flex-col bg-[#07111f]/70 lg:flex`}
        >
          {selectedConversation ? (
            <>
              <header className="flex min-h-16 items-center gap-3 border-b border-white/10 px-4 py-2.5 sm:px-8">
                <button
                  type="button"
                  onClick={() => setMobileView(getMobileViewAfterBack())}
                  aria-label="Back to conversations"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-300/30 lg:hidden"
                >
                  <ArrowLeft size={18} />
                </button>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-200 to-cyan-200 text-sm font-black text-[#07111f]">
                  {getConversationInitials(selectedConversation, currentUserId)}
                </span>
                <div className="min-w-0">
                  <h1 className="truncate text-base font-semibold text-white">
                    {getConversationTitle(selectedConversation, currentUserId)}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    {selectedConversation.type === "group" ? <Users size={13} /> : <MessageCircle size={13} />}
                    {selectedConversation.type === "group" ? "Group conversation" : "Direct conversation"}
                  </p>
                </div>
                <button
                  ref={appearanceButtonRef}
                  type="button"
                  onClick={() => setAppearancePanelConversationId(effectiveSelectedConversationId)}
                  aria-label="Open chat appearance"
                  aria-haspopup="dialog"
                  aria-expanded={appearancePanelOpen}
                  disabled={!isAppearanceHydrated}
                  className="ml-auto inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-200/30 hover:bg-white/[0.05] hover:text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-300/40"
                >
                  <Palette size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">Appearance</span>
                </button>
                <span className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold lg:inline-flex ${connectionStatus === "connected" ? "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-200" : connectionStatus === "error" ? "border-amber-300/20 bg-amber-300/[0.06] text-amber-200" : "border-white/10 bg-white/[0.04] text-slate-400"}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${connectionStatus === "connected" ? "bg-emerald-300" : connectionStatus === "error" ? "bg-amber-300" : "bg-slate-500"}`} />
                  {getConnectionLabel(connectionStatus)}
                </span>
              </header>

              {isAppearanceHydrated ? (
                <MessagePanel
                  key={selectedConversation.id}
                  conversation={selectedConversation}
                  currentUserId={currentUserId}
                  incomingMessage={incomingMessage}
                  appearance={appearance}
                  onAppearanceChange={updateAppearance}
                />
              ) : (
                <div className="grid min-h-0 flex-1 place-items-center bg-[#07111f]" role="status" aria-label="Loading conversation appearance">
                  <LoaderCircle size={25} className="animate-spin text-cyan-200" />
                </div>
              )}
            </>
          ) : isLoading ? (
              <div className="grid flex-1 place-items-center text-slate-400">
              <LoaderCircle size={25} className="animate-spin text-cyan-200" />
            </div>
          ) : (
            <div className="grid flex-1 place-items-center p-8 text-center">
              <div className="max-w-sm">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-[1.5rem] border border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-200">
                  <MessageCircle size={27} />
                </span>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/70">Your first thread</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white">Start with a person, not a menu.</h2>
                <p className="mt-4 text-sm leading-6 text-slate-400">Search for someone new or create a group with the people who should be in the room.</p>
                <button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 text-sm font-bold text-[#07111f] transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
                >
                  <MessageCircle size={16} />
                  Start a conversation
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <ChatAppearancePanel
        open={appearancePanelOpen && isAppearanceHydrated}
        appearance={appearance}
        returnFocusRef={appearanceButtonRef}
        onChange={updateAppearance}
        onClose={closeAppearancePanel}
      />

      <NewConversationDialog
        open={dialogOpen}
        currentUserId={currentUserId}
        onClose={() => setDialogOpen(false)}
        onConversationCreated={handleConversationCreated}
      />
    </>
  );
}

function getConnectionLabel(status: ChatConnectionStatus): string {
  switch (status) {
    case "connected":
      return "Live updates on";
    case "connecting":
      return "Connecting live updates";
    case "error":
      return "Live updates unavailable";
    case "disconnected":
      return "Reconnecting live updates";
    default:
      return "Live updates idle";
  }
}
