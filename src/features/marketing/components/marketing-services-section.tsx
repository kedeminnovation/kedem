import type { ReactNode } from "react";
import type { SiteContent } from "../lib/site-content";

type ServiceIconName = "product" | "web" | "intelligence" | "cloud";

const serviceIcons: ServiceIconName[] = [
  "product",
  "web",
  "intelligence",
  "cloud",
];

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

function ServiceIcon({ name }: { name: ServiceIconName }) {
  const paths: Record<ServiceIconName, ReactNode> = {
    product: (
      <>
        <rect x="3.25" y="3.25" width="13.5" height="13.5" rx="3" />
        <path d="M7 7h6m-6 3h6m-6 3h3" />
      </>
    ),
    web: (
      <>
        <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="2.5" />
        <path d="M3 7.5h14m-10 3 2 2-2 2m4 0h3" />
        <circle cx="5.25" cy="5.75" r=".5" fill="currentColor" stroke="none" />
        <circle cx="7.25" cy="5.75" r=".5" fill="currentColor" stroke="none" />
      </>
    ),
    intelligence: (
      <>
        <path d="M10 2.75v2.5m0 9.5v2.5m7.25-7.25h-2.5m-9.5 0h-2.5m12.38-5.13-1.77 1.77m-6.72 6.72-1.77 1.77m10.26 0-1.77-1.77m-6.72-6.72L5.37 5.37" />
        <circle cx="10" cy="10" r="3.25" />
      </>
    ),
    cloud: (
      <>
        <path d="M5.5 15.75h8.75a3.25 3.25 0 0 0 .4-6.48 4.75 4.75 0 0 0-9.2-1.05 3.8 3.8 0 0 0 .05 7.53Z" />
        <path d="m7.5 12 2.5 2.5 2.5-2.5m-2.5 2.25V9.5" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-6 w-6"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    >
      {paths[name]}
    </svg>
  );
}

function ServicesSection({ content }: { content: SiteContent }) {
  return (
    <section
      aria-labelledby="services-title"
      className="relative isolate overflow-hidden bg-[#070f20] text-white"
      id="services"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[-12rem] h-[34rem] w-[34rem] rounded-full bg-cyan-500/[0.07] blur-[120px]"
      />
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.22em] text-cyan-200 sm:text-xs">
              <span className="h-px w-8 bg-cyan-300" />
              {content.services.eyebrow}
            </div>
            <h2
              className="text-4xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-5xl lg:text-[3.7rem]"
              id="services-title"
            >
              {content.services.heading}
              <br />
              <span className="bg-gradient-to-r from-cyan-200 to-blue-300 bg-clip-text text-transparent">
                {content.services.highlight}
              </span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
            {content.services.intro}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {content.services.items.map((service, index) => (
            <article
              className="group relative flex min-h-72 flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0d1d34] to-[#081326] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 hover:border-cyan-200/40 hover:shadow-[0_20px_50px_rgba(8,145,178,0.12)] sm:p-7"
              key={service.id}
            >
              <div className="absolute left-0 top-0 h-1 w-full origin-left scale-x-0 bg-gradient-to-r from-cyan-400 to-blue-500 transition-transform duration-300 group-hover:scale-x-100" />
              <div className="mb-8 flex items-center justify-between">
                <span className="text-xs font-medium tracking-[0.18em] text-slate-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-200/10 bg-cyan-300/[0.08] text-cyan-200 transition group-hover:border-cyan-200/25 group-hover:bg-cyan-300/[0.14]">
                  <ServiceIcon
                    name={serviceIcons[index % serviceIcons.length]}
                  />
                </span>
              </div>
              <h3 className="max-w-[17rem] text-xl font-semibold leading-snug tracking-[-0.025em] text-white">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {service.description}
              </p>
              <a
                aria-label={`Learn about ${service.title}`}
                className="mt-auto inline-flex h-9 w-9 items-center justify-center self-end rounded-full border border-white/10 text-slate-400 transition hover:border-cyan-200/40 hover:bg-cyan-300/10 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                href="/approach"
              >
                <ArrowIcon />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export { ServicesSection };
