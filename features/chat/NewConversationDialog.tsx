"use client";

import { Check, LoaderCircle, Search, UserPlus, Users, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  useCreateGroupMutation,
  useSearchUsersQuery,
  useStartConversationMutation,
} from "../../redux/api/chatApi";
import type { Conversation } from "../../types/domain";
import type { User } from "../../types/domain";
import { getApiErrorMessage } from "../../lib/apiError";
import { validateGroupForm } from "./groupValidation";

type ConversationMode = "direct" | "group";

type NewConversationDialogProps = {
  open: boolean;
  currentUserId: string;
  onClose: () => void;
  onConversationCreated: (conversation: Conversation) => void;
};

export function NewConversationDialog({
  open,
  currentUserId,
  onClose,
  onConversationCreated,
}: NewConversationDialogProps) {
  const [mode, setMode] = useState<ConversationMode>("direct");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [formErrors, setFormErrors] = useState<{ name?: string; participants?: string }>({});
  const [startConversation, startState] = useStartConversationMutation();
  const [createGroup, groupState] = useCreateGroupMutation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  const shouldSearch = open && debouncedSearch.trim().length >= 2;
  const searchState = useSearchUsersQuery(
    { q: debouncedSearch.trim() },
    { skip: !shouldSearch },
  );
  const users = (searchState.data ?? []).filter((user) => user.id !== currentUserId);
  const isSubmitting = startState.isLoading || groupState.isLoading;

  const resetForm = useCallback(() => {
    setMode("direct");
    setSearchTerm("");
    setDebouncedSearch("");
    setGroupName("");
    setSelectedUsers([]);
    setFormErrors({});
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onCloseRef.current();
  }, [resetForm]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    if (!open) return;

    previouslyFocusedElementRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusTimeoutId = window.setTimeout(() => searchInputRef.current?.focus(), 0);
    const focusableSelector =
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

    function handleDialogKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusableElements = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey && (activeElement === firstElement || !dialog.contains(activeElement))) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && (activeElement === lastElement || !dialog.contains(activeElement))) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      window.clearTimeout(focusTimeoutId);
      document.removeEventListener("keydown", handleDialogKeyDown);
      previouslyFocusedElementRef.current?.focus();
      previouslyFocusedElementRef.current = null;
    };
  }, [handleClose, open]);

  if (!open) return null;

  async function handleDirectStart(user: User) {
    if (isSubmitting) return;

    try {
      const conversation = await startConversation({ userId: user.id }).unwrap();
      resetForm();
      onConversationCreated(conversation);
    } catch {
      // The mutation state is rendered below so the dialog stays open for recovery.
    }
  }

  async function handleGroupCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const participantIds = selectedUsers.map((user) => user.id);
    const errors = validateGroupForm(groupName, participantIds);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0 || isSubmitting) return;

    try {
      const conversation = await createGroup({
        name: groupName.trim(),
        participantIds,
      }).unwrap();
      resetForm();
      onConversationCreated(conversation);
    } catch {
      // The mutation state is rendered below so the dialog stays open for recovery.
    }
  }

  function toggleUser(user: User) {
    setSelectedUsers((current) =>
      current.some((selected) => selected.id === user.id)
        ? current.filter((selected) => selected.id !== user.id)
        : [...current, user],
    );
    setFormErrors((current) => ({ ...current, participants: undefined }));
  }

  const apiError = startState.error ?? groupState.error ?? searchState.error;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#020914]/80 p-4 backdrop-blur-sm">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-conversation-title"
        className="flex max-h-[min(720px,calc(100vh-2rem))] w-full max-w-xl flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b1a2d] shadow-2xl shadow-black/40"
      >
        <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/70">Start something real</p>
            <h2 id="new-conversation-title" className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
              New conversation
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close new conversation dialog"
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-300/30"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 border-b border-white/10 p-4">
          <button
            type="button"
            onClick={() => setMode("direct")}
            aria-pressed={mode === "direct"}
            className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-300/30 ${mode === "direct" ? "bg-cyan-300 text-[#07111f]" : "bg-white/[0.04] text-slate-400 hover:text-white"}`}
          >
            <UserPlus size={16} />
            Direct chat
          </button>
          <button
            type="button"
            onClick={() => setMode("group")}
            aria-pressed={mode === "group"}
            className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-300/30 ${mode === "group" ? "bg-cyan-300 text-[#07111f]" : "bg-white/[0.04] text-slate-400 hover:text-white"}`}
          >
            <Users size={16} />
            Group chat
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {mode === "group" ? (
            <form id="create-group-form" onSubmit={handleGroupCreate} className="mb-5">
              <label htmlFor="group-name" className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                Group name
              </label>
              <input
                id="group-name"
                value={groupName}
                onChange={(event) => {
                  setGroupName(event.target.value);
                  setFormErrors((current) => ({ ...current, name: undefined }));
                }}
                placeholder="The Monday crew"
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#071525] px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10"
              />
              {formErrors.name ? <p className="mt-2 text-xs text-rose-200">{formErrors.name}</p> : null}
              <p className="mt-2 text-xs text-slate-400">Choose at least two people. You are added automatically.</p>
            </form>
          ) : null}

          <label htmlFor="user-search" className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Search by name or phone
          </label>
          <div className="relative mt-2">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="user-search"
              value={searchTerm}
              ref={searchInputRef}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Try Ada or +1555..."
              className="h-12 w-full rounded-xl border border-white/10 bg-[#071525] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10"
            />
          </div>

          {mode === "group" && formErrors.participants ? <p className="mt-2 text-xs text-rose-200">{formErrors.participants}</p> : null}

          {selectedUsers.length > 0 && mode === "group" ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedUsers.map((user) => (
                <button
                  type="button"
                  key={user.id}
                  onClick={() => toggleUser(user)}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/[0.1] px-3 py-1.5 text-xs text-cyan-100 transition hover:border-cyan-200/50"
                >
                  {user.name}
                  <X size={12} />
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-4">
            {!shouldSearch ? (
              <div className="rounded-2xl border border-dashed border-white/10 px-5 py-8 text-center">
                <p className="text-sm text-slate-400">Type at least two characters to search.</p>
                <p className="mt-1 text-xs text-slate-500">Names and phone numbers both work.</p>
              </div>
            ) : searchState.isFetching ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-5 py-8 text-sm text-slate-400">
                <LoaderCircle size={16} className="animate-spin text-cyan-200" />
                Looking for people...
              </div>
            ) : searchState.isError ? (
              <div className="rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] px-5 py-6 text-center text-sm text-rose-100">
                {getApiErrorMessage(searchState.error, "Search is unavailable right now.")}
              </div>
            ) : users.length === 0 ? (
              <div className="rounded-2xl border border-white/10 px-5 py-8 text-center">
                <p className="text-sm text-slate-400">No people found.</p>
                <p className="mt-1 text-xs text-slate-500">Try a different name or number.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {users.map((user) => {
                  const isSelected = selectedUsers.some((selected) => selected.id === user.id);
                  return (
                    <button
                  type="button"
                  key={user.id}
                  onClick={() => (mode === "direct" ? void handleDirectStart(user) : toggleUser(user))}
                  disabled={isSubmitting}
                  aria-pressed={mode === "group" ? isSelected : undefined}
                  aria-label={`${user.name}${mode === "group" && isSelected ? ", selected" : ""}`}
                  className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-cyan-200/30 hover:bg-cyan-300/[0.06] disabled:cursor-wait disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-cyan-300/30"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-200 to-cyan-200 text-xs font-black text-[#07111f]">
                        {user.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">{user.name}</span>
                        <span className="mt-1 block truncate text-xs text-slate-400">{user.phone}</span>
                      </span>
                      {mode === "group" ? (
                        <span className={`grid h-6 w-6 place-items-center rounded-lg border ${isSelected ? "border-cyan-200 bg-cyan-300 text-[#07111f]" : "border-white/20 text-transparent"}`}>
                          <Check size={14} />
                        </span>
                      ) : isSubmitting ? (
                        <LoaderCircle size={16} className="animate-spin text-cyan-200" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {apiError && !searchState.isError ? (
            <p role="alert" className="mt-4 text-xs text-rose-200">
              {getApiErrorMessage(apiError, "We could not start that conversation.")}
            </p>
          ) : null}
        </div>

        {mode === "group" ? (
          <div className="flex items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
            <p className="text-xs text-slate-400">{selectedUsers.length} additional participant{selectedUsers.length === 1 ? "" : "s"} selected</p>
            <button
              type="submit"
              form="create-group-form"
              disabled={isSubmitting}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 text-sm font-bold text-[#07111f] transition hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-60 focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
            >
              {groupState.isLoading ? <LoaderCircle size={16} className="animate-spin" /> : <Users size={16} />}
              Create group
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
