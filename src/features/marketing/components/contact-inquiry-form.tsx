"use client";

import { useState } from "react";
import type { FormEvent } from "react";

const fieldClassName =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#071326]/90 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-200/70 focus:ring-2 focus:ring-cyan-200/15";

function ContactInquiryForm({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const canSend = email.trim().length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;

    const formData = new FormData(event.currentTarget);
    const body = [
      `Customer number: ${String(formData.get("customerNumber") ?? "")}`,
      `Name: ${String(formData.get("name") ?? "")}`,
      `Contact email: ${String(formData.get("contact") ?? "")}`,
      `Address: ${String(formData.get("address") ?? "")}`,
      "",
      "Project description:",
      String(formData.get("projectDescription") ?? ""),
    ].join("\n");
    const query = new URLSearchParams({
      subject: "Kedem Innovation project inquiry",
      body,
    });

    window.location.href = `mailto:${email}?${query.toString()}`;
    setStatus("Your email app should open with a draft for you to review.");
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#102344] via-[#0b1b34] to-[#081326] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.3)] sm:p-8 lg:p-9">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-cyan-300/10 blur-3xl"
      />
      <div className="relative">
        <div className="mb-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-200/5 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.17em] text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
            Project inquiry
          </span>
          <h3 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Tell us what you have in mind.
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Share a few details and our team will be in touch.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-200">
              Customer number <span className="text-cyan-200">*</span>
              <input
                autoComplete="off"
                className={fieldClassName}
                maxLength={80}
                name="customerNumber"
                placeholder="Your customer number"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-200">
              Full name <span className="text-cyan-200">*</span>
              <input
                autoComplete="name"
                className={fieldClassName}
                maxLength={120}
                name="name"
                placeholder="Your name"
                required
              />
            </label>
          </div>

          <label className="block text-sm font-medium text-slate-200">
            Contact email <span className="text-slate-500">(optional)</span>
            <input
              autoComplete="email"
              className={fieldClassName}
              maxLength={254}
              name="contact"
              placeholder="you@example.com"
              type="email"
            />
          </label>

          <label className="block text-sm font-medium text-slate-200">
            Address <span className="text-cyan-200">*</span>
            <textarea
              autoComplete="street-address"
              className={`${fieldClassName} min-h-24 resize-y`}
              maxLength={500}
              name="address"
              placeholder="Street, city, and country"
              required
              rows={3}
            />
          </label>

          <label className="block text-sm font-medium text-slate-200">
            What would you like to build?{" "}
            <span className="text-cyan-200">*</span>
            <textarea
              className={`${fieldClassName} min-h-32 resize-y`}
              maxLength={3000}
              name="projectDescription"
              placeholder="Tell us about your idea, goals, or the challenge you want to solve."
              required
              rows={4}
            />
          </label>

          {!canSend && (
            <p className="text-sm leading-6 text-amber-100/80" role="status">
              Email delivery is not configured yet. Add a contact email in the
              site content to enable inquiries.
            </p>
          )}
          {status && (
            <p
              className="rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-sm leading-6 text-emerald-100"
              role="status"
            >
              {status}
            </p>
          )}

          <button
            className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-200 px-5 py-3 text-sm font-semibold text-[#082443] transition hover:-translate-y-0.5 hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            disabled={!canSend}
            type="submit"
          >
            Open email draft
            <svg
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                d="M3.5 10h12m-5-5 5 5-5 5"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
          </button>
          <p className="text-xs leading-5 text-slate-500">
            This static site opens your email app; it does not send anything
            automatically.
          </p>
        </form>
      </div>
    </div>
  );
}

export { ContactInquiryForm };
