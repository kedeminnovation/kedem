"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import {
  readVisitorChat,
  sendVisitorChatMessage,
  startProjectInquiryChat,
  startVisitorChat,
} from "../actions";
import type { VisitorChatSnapshot } from "../types";

function ChatBubbleIcon() {
  return (
    <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24">
      <path
        d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path
        d="M8 11h8m-8 3h5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function MessageTime({ value }: { value: string }) {
  const date = new Date(value);
  return (
    <time className="mt-1 block text-[0.65rem] text-slate-400" dateTime={value}>
      {new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
      }).format(date)}
    </time>
  );
}

function PublicChatWidget() {
  const [open, setOpen] = useState(false);
  const [startMode, setStartMode] = useState<"chat" | "project">("chat");
  const [snapshot, setSnapshot] = useState<VisitorChatSnapshot | null | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, startTransition] = useTransition();
  const [, startRefreshTransition] = useTransition();
  const refreshing = useRef(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const hasSnapshot = snapshot !== undefined && snapshot !== null;
  const messageCount = snapshot?.messages.length ?? 0;

  const refresh = useCallback(() => {
    if (refreshing.current || document.visibilityState !== "visible") return;
    refreshing.current = true;
    startRefreshTransition(async () => {
      try {
        setSnapshot(await readVisitorChat());
        setError(null);
      } catch (requestError) {
        console.error("Could not load guest chat messages.", requestError);
        setError("We couldn't load your messages. Please try again.");
      } finally {
        refreshing.current = false;
      }
    });
  }, [startRefreshTransition]);

  useEffect(() => {
    if (!open) return;
    refresh();
    const timer = window.setInterval(refresh, 2000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [open, refresh]);

  useEffect(() => {
    if (open && hasSnapshot) {
      messagesRef.current?.scrollTo({
        top: messagesRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [open, hasSnapshot, messageCount]);

  function handleStart(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      setError(null);
      setNotice(null);
      try {
        const result = startMode === "project"
          ? await startProjectInquiryChat(formData)
          : await startVisitorChat(formData);
        if (!result.ok) {
          setError(result.error ?? "We couldn't start the chat.");
          return;
        }
        setSnapshot(await readVisitorChat());
        if (result.notificationWarning) {
          setNotice("Your message was saved, but our email alert was delayed. You can continue chatting here.");
        }
      } catch (requestError) {
        console.error("Could not start guest chat.", requestError);
        setError("We couldn't start the chat. Please try again.");
      }
    });
  }

  function handleSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft;
    if (!message.trim()) return;

    startTransition(async () => {
      setError(null);
      try {
        const result = await sendVisitorChatMessage(message);
        if (!result.ok) {
          setError(result.error ?? "We couldn't send your message.");
          return;
        }
        setDraft("");
        setSnapshot(await readVisitorChat());
      } catch (requestError) {
        console.error("Could not send guest chat message.", requestError);
        setError("We couldn't send your message. Please try again.");
      }
    });
  }

  return (
    <div className="fixed bottom-5 right-4 z-[60] sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="Chat with Kedem Innovation"
          className="mb-3 flex h-[min(39rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_70px_rgba(2,12,30,0.28)]"
        >
          <header className="flex items-center justify-between bg-[#07152b] px-4 py-4 text-white">
            <div>
              <p className="font-semibold">Kedem Innovation</p>
              <p className="mt-1 text-xs text-cyan-100/80">Send us a message</p>
            </div>
            <button
              aria-label="Close chat"
              className="grid h-9 w-9 place-items-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-300"
              onClick={() => setOpen(false)}
              type="button"
            >
              <span aria-hidden="true" className="text-xl leading-none">×</span>
            </button>
          </header>

          {snapshot === undefined ? (
            <div aria-label="Loading chat" className="flex-1 animate-pulse bg-slate-50" />
          ) : snapshot === null ? (
            <form className="flex-1 space-y-3 overflow-y-auto p-4" onSubmit={handleStart}>
              <div aria-label="Choose a message type" className="grid grid-cols-2 rounded-xl bg-slate-100 p-1" role="group">
                <button
                  aria-pressed={startMode === "chat"}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    startMode === "chat"
                      ? "bg-white text-cyan-800 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  onClick={() => setStartMode("chat")}
                  type="button"
                >
                  Quick chat
                </button>
                <button
                  aria-pressed={startMode === "project"}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    startMode === "project"
                      ? "bg-white text-cyan-800 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  onClick={() => setStartMode("project")}
                  type="button"
                >
                  Project inquiry
                </button>
              </div>
              <p className="text-sm leading-6 text-slate-600">
                {startMode === "project"
                  ? "Share your project details and our team will follow up in this chat."
                  : "Tell us a little about yourself and how we can help. Your conversation will stay available on this device."}
              </p>
              {startMode === "chat" ? (
                <>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    Your name
                    <input
                      autoComplete="name"
                      className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={120}
                      name="name"
                      required
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    Email
                    <input
                      autoComplete="email"
                      className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={254}
                      name="email"
                      required
                      type="email"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    Message
                    <textarea
                      className="min-h-24 resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={2000}
                      name="message"
                      placeholder="What would you like to discuss?"
                      required
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    Customer number <span className="text-cyan-700">*</span>
                    <input
                      autoComplete="off"
                      className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={80}
                      name="customerNumber"
                      placeholder="Your customer number"
                      required
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    Full name <span className="text-cyan-700">*</span>
                    <input
                      autoComplete="name"
                      className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={120}
                      name="fullName"
                      placeholder="Your name"
                      required
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    Contact email <span className="font-normal text-slate-500">(optional)</span>
                    <input
                      autoComplete="email"
                      className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={254}
                      name="contactEmail"
                      placeholder="you@example.com"
                      type="email"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    Address <span className="text-cyan-700">*</span>
                    <textarea
                      className="min-h-20 resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={500}
                      name="address"
                      placeholder="Street, city, and country"
                      required
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                    What would you like to build? <span className="text-cyan-700">*</span>
                    <textarea
                      className="min-h-24 resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                      maxLength={3000}
                      name="projectDescription"
                      placeholder="Tell us about your idea, goals, or the challenge you want to solve."
                      required
                    />
                  </label>
                </>
              )}
              {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
              <button
                className="rounded-lg bg-cyan-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-wait disabled:opacity-60"
                disabled={pending}
                type="submit"
              >
                {pending
                  ? "Sending…"
                  : startMode === "project"
                    ? "Send project inquiry"
                    : "Start chat"}
              </button>
            </form>
          ) : (
            <>
              <div
                aria-live="polite"
                className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4"
                ref={messagesRef}
              >
                <p className="mb-4 text-center text-xs text-slate-500">
                  Chatting as {snapshot.name}
                </p>
                {snapshot.messages.map((message) => {
                  const fromTeam = message.sender === "ADMIN";
                  return (
                    <div
                      className={`flex ${fromTeam ? "justify-start" : "justify-end"}`}
                      key={message.id}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                          fromTeam
                            ? "rounded-bl-md bg-white text-slate-800 shadow-sm ring-1 ring-slate-200"
                            : "rounded-br-md bg-cyan-700 text-white"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words text-sm leading-5">
                          {message.body}
                        </p>
                        <MessageTime value={message.createdAt} />
                      </div>
                    </div>
                  );
                })}
                {snapshot.messages.length === 0 && (
                  <p className="rounded-xl bg-white p-3 text-sm leading-6 text-slate-600 shadow-sm ring-1 ring-slate-200">
                    Thanks for reaching out. We&apos;ll reply here as soon as we can.
                  </p>
                )}
              </div>
              <div className="border-t border-slate-200 bg-white p-3">
                {error && <p className="mb-2 text-sm text-red-700" role="alert">{error}</p>}
                {notice && <p className="mb-2 text-xs leading-5 text-amber-800" role="status">{notice}</p>}
                <form className="flex items-end gap-2" onSubmit={handleSend}>
                  <label className="sr-only" htmlFor="guest-chat-message">Your message</label>
                  <textarea
                    className="max-h-28 min-h-11 flex-1 resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                    id="guest-chat-message"
                    maxLength={2000}
                    onChange={(event) => setDraft(event.currentTarget.value)}
                    placeholder="Write a message…"
                    value={draft}
                  />
                  <button
                    aria-label="Send message"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-700 text-white transition hover:bg-cyan-800 disabled:cursor-wait disabled:opacity-60"
                    disabled={pending || !draft.trim()}
                    type="submit"
                  >
                    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <path d="m5 12 14-7-5 14-2-6-7-1Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
                    </svg>
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      )}

      <button
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat"}
        className="ml-auto grid h-14 w-14 place-items-center rounded-full bg-cyan-700 text-white shadow-[0_8px_24px_rgba(8,145,178,0.4)] transition hover:scale-105 hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        {open ? <span aria-hidden="true" className="text-2xl leading-none">×</span> : <ChatBubbleIcon />}
      </button>
    </div>
  );
}

export { PublicChatWidget };
