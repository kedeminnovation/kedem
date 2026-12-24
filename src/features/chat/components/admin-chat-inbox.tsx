"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  deleteAdminChatConversation,
  readAdminChat,
  sendAdminChatMessage,
} from "../actions";
import type { AdminChatSnapshot } from "../types";
import { AdminSignOutButton } from "@/features/admin/components/admin-sign-out-button";

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function AdminChatInbox({ initialSnapshot }: { initialSnapshot: AdminChatSnapshot }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [selectedId, setSelectedId] = useState(initialSnapshot.selectedConversationId);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [, startRefreshTransition] = useTransition();

  useEffect(() => {
    let active = true;
    let fetching = false;

    const refresh = () => {
      if (fetching || document.visibilityState !== "visible") return;
      fetching = true;
      startRefreshTransition(async () => {
        try {
          const nextSnapshot = await readAdminChat(selectedId ?? undefined);
          if (!nextSnapshot) {
            router.replace("/admin/login");
            return;
          }
          if (active) {
            setSnapshot(nextSnapshot);
            if (!selectedId && nextSnapshot.selectedConversationId) {
              setSelectedId(nextSnapshot.selectedConversationId);
            }
            setError(null);
          }
        } catch (requestError) {
          console.error("Could not refresh the admin chat inbox.", requestError);
          if (active) setError("The inbox could not be refreshed. Retrying shortly.");
        } finally {
          fetching = false;
        }
      });
    };

    refresh();
    const timer = window.setInterval(refresh, 2000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, selectedId, startRefreshTransition]);

  function handleSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId || !draft.trim()) return;
    const message = draft;
    startTransition(async () => {
      setError(null);
      try {
        const result = await sendAdminChatMessage(selectedId, message);
        if (!result.ok) {
          setError(result.error ?? "Your reply could not be sent.");
          return;
        }
        setDraft("");
        const nextSnapshot = await readAdminChat(selectedId);
        if (!nextSnapshot) {
          router.replace("/admin/login");
          return;
        }
        setSnapshot(nextSnapshot);
      } catch (requestError) {
        console.error("Could not send an admin chat reply.", requestError);
        setError("Your reply could not be sent. Please try again.");
      }
    });
  }

  function handleDeleteSelected() {
    if (!selected || pending) return;
    if (
      !window.confirm(
        `Permanently delete ${selected.name} and every message in this conversation? This cannot be undone.`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const result = await deleteAdminChatConversation(selected.id);
        if (!result.ok) {
          setError(result.error ?? "The conversation could not be deleted.");
          return;
        }

        const nextSnapshot = await readAdminChat();
        if (!nextSnapshot) {
          router.replace("/admin/login");
          return;
        }
        setSnapshot(nextSnapshot);
        setSelectedId(nextSnapshot.selectedConversationId);
        setDraft("");
      } catch (requestError) {
        console.error("Could not delete the admin chat conversation.", requestError);
        setError("The conversation could not be deleted. Please try again.");
      }
    });
  }

  const selected = snapshot.selectedConversation;

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-5 text-slate-900 sm:px-7 sm:py-8">
      <div className="mx-auto max-w-[88rem]">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link className="text-sm font-medium text-cyan-800 hover:text-cyan-950" href="/admin">
              ← Dashboard
            </Link>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
              Messages
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Visitor conversations are saved in Neon and refresh automatically.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              className="rounded-xl border border-cyan-200 bg-white px-3 py-2 text-sm font-medium text-cyan-900 hover:bg-cyan-50"
              href="/admin/inquiries"
            >
              Project inquiries
            </Link>
            <AdminSignOutButton />
          </div>
        </header>

        <section className="grid min-h-[min(72vh,52rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_35px_rgba(15,35,65,0.07)] lg:grid-cols-[20rem_minmax(0,1fr)]">
          <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-100 px-4 py-4">
              <h2 className="font-semibold">Guest chats</h2>
              <p className="mt-1 text-xs text-slate-500">
                {snapshot.conversations.length} recent conversations
              </p>
            </div>
            <div className="max-h-64 overflow-y-auto lg:max-h-[calc(72vh-5rem)]">
              {snapshot.conversations.map((conversation) => (
                <button
                  aria-current={selectedId === conversation.id ? "true" : undefined}
                  className={`block w-full border-b border-slate-100 px-4 py-3 text-left transition hover:bg-cyan-50/60 ${
                    selectedId === conversation.id ? "bg-cyan-50" : "bg-white"
                  }`}
                  key={conversation.id}
                  onClick={() => setSelectedId(conversation.id)}
                  type="button"
                >
                  <span className="flex items-center justify-between gap-2">
                    <strong className="truncate text-sm font-semibold text-slate-900">
                      {conversation.name}
                    </strong>
                    <time className="shrink-0 text-[0.65rem] text-slate-400" dateTime={conversation.updatedAt}>
                      {formatTime(conversation.updatedAt)}
                    </time>
                  </span>
                  <span className="mt-1 block truncate text-xs text-slate-500">
                    {conversation.latestMessage ??
                      conversation.email ??
                      "No contact email provided"}
                  </span>
                </button>
              ))}
              {snapshot.conversations.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-slate-500">
                  New visitor chats will appear here.
                </p>
              )}
            </div>
          </aside>

          <div className="flex min-h-[28rem] flex-col">
            {selected ? (
              <>
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
                  <div>
                    <h2 className="font-semibold">{selected.name}</h2>
                    {selected.email ? (
                      <a className="mt-1 block w-fit text-xs text-cyan-800 hover:underline" href={`mailto:${selected.email}`}>
                        {selected.email}
                      </a>
                    ) : (
                      <p className="mt-1 text-xs text-slate-500">No contact email provided</p>
                    )}
                  </div>
                  <button
                    className="min-h-9 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60"
                    disabled={pending}
                    onClick={handleDeleteSelected}
                    type="button"
                  >
                    {pending ? "Working…" : "Delete person & messages"}
                  </button>
                </header>
                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-5 sm:px-6">
                  {snapshot.messages.map((message) => {
                    const fromTeam = message.sender === "ADMIN";
                    return (
                      <div
                        className={`flex ${fromTeam ? "justify-end" : "justify-start"}`}
                        key={message.id}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                            fromTeam
                              ? "rounded-br-md bg-cyan-700 text-white"
                              : "rounded-bl-md bg-white text-slate-800 shadow-sm ring-1 ring-slate-200"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-6">
                            {message.body}
                          </p>
                          <time className={`mt-1.5 block text-[0.65rem] ${fromTeam ? "text-cyan-100/80" : "text-slate-400"}`} dateTime={message.createdAt}>
                            {formatTime(message.createdAt)}
                          </time>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-slate-200 bg-white p-3 sm:p-4">
                  {error && <p className="mb-2 text-sm text-red-700" role="alert">{error}</p>}
                  <form className="flex items-end gap-2" onSubmit={handleSend}>
                    <label className="sr-only" htmlFor="admin-chat-reply">Reply to {selected.name}</label>
                    <textarea
                      className="max-h-36 min-h-12 flex-1 resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      id="admin-chat-reply"
                      maxLength={2000}
                      onChange={(event) => setDraft(event.currentTarget.value)}
                      placeholder="Write a reply…"
                      value={draft}
                    />
                    <button
                      className="rounded-xl bg-[#07152b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-900 disabled:cursor-wait disabled:opacity-50"
                      disabled={pending || !draft.trim()}
                      type="submit"
                    >
                      Reply
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="grid flex-1 place-items-center px-6 py-12 text-center">
                <div>
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-cyan-50 text-cyan-800">
                    <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24">
                      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                    </svg>
                  </span>
                  <h2 className="mt-4 font-semibold text-slate-900">No chats yet</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Visitor messages will show up here when they start a chat.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
        {error && !selected && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
      </div>
    </main>
  );
}

export { AdminChatInbox };
