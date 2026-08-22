"use client";

import { ArrowUpRight, LoaderCircle, MessageCircle, Users } from "lucide-react";
import { useState } from "react";
import { useGetConversationsQuery } from "../../redux/api/chatApi";
import type { Conversation } from "../../types/domain";
import { ConversationSidebar } from "./ConversationSidebar";
import { getConversationInitials, getConversationTitle } from "./chatPresentation";
import { NewConversationDialog } from "./NewConversationDialog";

type ChatWorkspaceProps = {
  currentUserId: string;
  currentUserName: string;
};

export default function ChatWorkspace({ currentUserId, currentUserName }: ChatWorkspaceProps) {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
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
      : conversations[0]?.id ?? null;
  const selectedConversation =
    conversations.find(({ id }) => id === effectiveSelectedConversationId) ?? null;

  function handleConversationCreated(conversation: Conversation) {
    setSelectedConversationId(conversation.id);
    setDialogOpen(false);
    void refetch();
  }

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <ConversationSidebar
          conversations={conversations}
          currentUserId={currentUserId}
          selectedConversationId={selectedConversationId}
          isLoading={isLoading}
          isError={isError}
          error={error}
          isFetching={isFetching}
          onSelect={setSelectedConversationId}
          onRetry={() => void refetch()}
          onNewConversation={() => setDialogOpen(true)}
        />

        <section className="flex min-h-[30rem] min-w-0 flex-1 flex-col bg-[#07111f]/70">
          {selectedConversation ? (
            <>
              <header className="flex items-center gap-3 border-b border-white/10 px-5 py-5 sm:px-8">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-200 to-cyan-200 text-sm font-black text-[#07111f]">
                  {getConversationInitials(selectedConversation, currentUserId)}
                </span>
                <div className="min-w-0">
                  <h1 className="truncate text-base font-semibold text-white">
                    {getConversationTitle(selectedConversation, currentUserId)}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    {selectedConversation.type === "group" ? <Users size={13} /> : <MessageCircle size={13} />}
                    {selectedConversation.type === "group" ? "Group conversation" : "Direct conversation"}
                  </p>
                </div>
                <span className="ml-auto hidden items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.06] px-3 py-1.5 text-[11px] font-semibold text-emerald-200 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Workspace ready
                </span>
              </header>

              <div className="grid flex-1 place-items-center p-8 text-center">
                <div className="max-w-sm">
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-[1.5rem] border border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-200 shadow-[0_0_40px_rgba(103,232,249,0.08)]">
                    <MessageCircle size={27} />
                  </span>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/70">Conversation selected</p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white">A clear place for the next message.</h2>
                  <p className="mt-4 text-sm leading-6 text-slate-500">
                    Hi {currentUserName}. Message history and the composer are the next layer; this workspace already knows where they belong.
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <ArrowUpRight size={14} className="text-cyan-200" />
                    Real-time delivery follows the message layer
                  </div>
                </div>
              </div>
            </>
          ) : isLoading ? (
            <div className="grid flex-1 place-items-center text-slate-500">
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
                <p className="mt-4 text-sm leading-6 text-slate-500">Search for someone new or create a group with the people who should be in the room.</p>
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

      <NewConversationDialog
        open={dialogOpen}
        currentUserId={currentUserId}
        onClose={() => setDialogOpen(false)}
        onConversationCreated={handleConversationCreated}
      />
    </>
  );
}
