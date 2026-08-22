"use client";

import { LogOut, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearSession } from "../../lib/session";
import { baseApi } from "../../redux/api/baseApi";
import { clearAuth } from "../../redux/features/authSlice";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";

export default function ChatGate() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isHydrated, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isHydrated, router]);

  function handleLogout() {
    clearSession();
    dispatch(clearAuth());
    dispatch(baseApi.util.resetApiState());
    router.replace("/login");
  }

  if (!isHydrated || !isAuthenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#07111f] text-slate-100">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-8 text-slate-100">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.05] shadow-2xl shadow-black/20">
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-300 text-[#07111f]">
              <MessageCircle size={20} strokeWidth={2.5} />
            </span>
            <div>
              <p className="font-semibold tracking-tight text-white">Relay Chat</p>
              <p className="text-xs text-slate-500">Authentication is ready</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:border-rose-300/40 hover:text-rose-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/10"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </header>

        <section className="grid flex-1 place-items-center p-8 text-center">
          <div className="max-w-md">
            <p className="mb-3 text-sm font-medium text-cyan-200">Next phase starts here</p>
            <h1 className="text-4xl font-semibold tracking-[-0.05em] text-white">Your conversations will live here.</h1>
            <p className="mt-4 leading-7 text-slate-400">
              Welcome, {user?.name ?? "there"}. The authentication layer is connected; the conversation workspace comes next.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
