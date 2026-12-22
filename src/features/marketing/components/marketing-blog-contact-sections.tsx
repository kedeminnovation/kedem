import type { SiteContent } from "../lib/site-content";
import { ContactInquiryForm } from "./contact-inquiry-form";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d="M5 15 15 5M6 5h9v9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function MarketingBlogSection({ content }: { content: SiteContent }) {
  return (
    <section
      aria-labelledby="blog-title"
      className="bg-[#050b18] text-white"
      id="insights"
    >
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.22em] text-cyan-200 sm:text-xs">
              <span className="h-px w-8 bg-cyan-300" />
              {content.blog.eyebrow}
            </div>
            <h2
              className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl"
              id="blog-title"
            >
              {content.blog.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-400 sm:text-base">
            {content.blog.intro}
          </p>
        </div>
        {content.blog.posts.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {content.blog.posts.map((post) => (
              <article
                className="flex flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-[#0d1d34] to-[#081326] p-6 transition hover:border-cyan-200/30 hover:shadow-[0_18px_45px_rgba(8,145,178,0.1)]"
                key={post.id}
              >
                <p className="text-xs font-medium text-cyan-200">{post.date}</p>
                <h3 className="mt-3 text-xl font-semibold leading-snug">
                  {post.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-slate-400">
                  {post.excerpt}
                </p>
                {post.url && (
                  <a
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:text-white"
                    href={post.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Read more <ArrowIcon />
                  </a>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-white/10 bg-[#0b172b] px-6 py-8 text-sm text-slate-400">
            New insights are coming soon.
          </p>
        )}
      </div>
    </section>
  );
}

function MarketingContactSection({
  content,
  showForm = false,
}: {
  content: SiteContent;
  showForm?: boolean;
}) {
  return (
    <section
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden bg-[#07172f] text-white"
      id="contact"
    >
      <div
        className={`mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 ${
          showForm
            ? "lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-14"
            : "lg:grid-cols-[1fr_auto] lg:items-center lg:py-24"
        }`}
      >
        <div>
          <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.22em] text-cyan-200 sm:text-xs">
            <span className="h-px w-8 bg-cyan-300" />
            {content.contact.eyebrow}
          </div>
          <h2
            className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl"
            id="contact-title"
          >
            {content.contact.heading}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-400">
            {content.contact.body}
          </p>
          {showForm && (
            <div className="mt-8 grid gap-3 text-sm">
              {content.contact.email && (
                <a
                  className="w-fit font-medium text-cyan-200 underline decoration-cyan-300/60 underline-offset-4 hover:text-white"
                  href={`mailto:${content.contact.email}`}
                >
                  {content.contact.email}
                </a>
              )}
              {content.contact.phone && (
                <a
                  className="w-fit font-medium text-cyan-200 underline decoration-cyan-300/60 underline-offset-4 hover:text-white"
                  href={`tel:${content.contact.phone.replace(/[^\d+]/g, "")}`}
                >
                  {content.contact.phone}
                </a>
              )}
              {content.contact.address && (
                <span className="max-w-xs text-slate-300">
                  {content.contact.address}
                </span>
              )}
            </div>
          )}
        </div>
        {showForm ? (
          <ContactInquiryForm email={content.contact.email} />
        ) : (
          <div className="grid gap-3 text-sm">
            {content.contact.email && (
              <a
                className="font-medium text-cyan-200 underline decoration-cyan-300/60 underline-offset-4 hover:text-white"
                href={`mailto:${content.contact.email}`}
              >
                {content.contact.email}
              </a>
            )}
            {content.contact.phone && (
              <a
                className="font-medium text-cyan-200 underline decoration-cyan-300/60 underline-offset-4 hover:text-white"
                href={`tel:${content.contact.phone.replace(/[^\d+]/g, "")}`}
              >
                {content.contact.phone}
              </a>
            )}
            {content.contact.address && (
              <span className="max-w-xs text-slate-300">
                {content.contact.address}
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export { MarketingBlogSection, MarketingContactSection };
