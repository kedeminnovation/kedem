import Image from "next/image";
import type { ReactNode } from "react";
import type { SiteContent } from "../lib/site-content";
import { ApproachSection } from "./marketing-approach-section";
import { AboutSection } from "./marketing-about-section";
import { ServicesSection } from "./marketing-services-section";
import {
  MarketingBlogSection,
  MarketingContactSection,
} from "./marketing-blog-contact-sections";

function getNavigation(content: SiteContent, standalonePage = false) {
  const sectionHref = (section: string) =>
    standalonePage ? `/#${section}` : `#${section}`;

  return [
    { label: "Home", href: standalonePage ? "/" : "#top" },
    { label: "Services", href: "/services" },
    { label: "Our approach", href: "/approach" },
    { label: "About", href: "/about" },
    ...(content.projects.items.length > 0
      ? [{ label: "Projects", href: sectionHref("projects") }]
      : []),
    ...(content.testimonials.items.length > 0
      ? [{ label: "Testimonials", href: sectionHref("testimonials") }]
      : []),
    { label: "Blog", href: "/blogs" },
    { label: "Contact us", href: "/contact" },
  ];
}

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d="M5 15 15 5M6 5h9v9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  ) : (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d="M3.5 10h12m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function Brand({
  footer = false,
  homeHref = "#top",
}: {
  footer?: boolean;
  homeHref?: string;
}) {
  return (
    <a
      aria-label="Kedem Innovation home"
      className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
      href={homeHref}
    >
      <Image
        alt=""
        className="h-10 w-9 object-contain sm:h-11 sm:w-10"
        height={46}
        priority={!footer}
        src="/images/kedem-mark.png"
        width={40}
      />
      <span className="flex flex-col leading-none">
        <strong className="text-[1.05rem] font-semibold tracking-[0.19em] text-white">
          KEDEM
        </strong>
        <span className="mt-1 text-[0.59rem] font-medium tracking-[0.37em] text-cyan-300">
          INNOVATION
        </span>
      </span>
    </a>
  );
}

function Footer({
  content,
  homeHref = "#top",
}: {
  content: SiteContent;
  homeHref?: string;
}) {
  return (
    <footer className="border-t border-white/10 bg-[#041126] text-white">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1fr]">
          <div>
            <Brand footer homeHref={homeHref} />
            <p className="mt-5 max-w-xs text-sm leading-6 text-slate-400">
              Thoughtful technology. Built for what&apos;s next.
            </p>
            <a
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-200/30 px-4 py-2.5 text-sm font-medium text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-200/10"
              href="/contact"
            >
              Contact us <ArrowIcon diagonal />
            </a>
          </div>

          <nav aria-label="Company footer navigation">
            <h2 className="text-base font-semibold">Company</h2>
            <div className="mt-5 grid gap-3 text-sm text-slate-400">
              <a className="transition hover:text-cyan-200" href="/about">
                About us
              </a>
              <a className="transition hover:text-cyan-200" href="/approach">
                Our approach
              </a>
              <a className="transition hover:text-cyan-200" href="/services">
                Services
              </a>
              <a
                className="transition hover:text-cyan-200"
                href="/contact"
              >
                Contact us
              </a>
            </div>
          </nav>

          <nav aria-label="Services footer navigation">
            <h2 className="text-base font-semibold">Services</h2>
            <div className="mt-5 grid gap-3 text-sm text-slate-400">
              {content.services.items.slice(0, 6).map((service) => (
                <a
                  className="transition hover:text-cyan-200"
                  href="/services"
                  key={service.id}
                >
                  {service.title}
                </a>
              ))}
            </div>
          </nav>

          <nav aria-label="Resources footer navigation">
            <h2 className="text-base font-semibold">Explore</h2>
            <div className="mt-5 grid gap-3 text-sm text-slate-400">
              {content.projects.items.length > 0 && (
                <a
                  className="transition hover:text-cyan-200"
                  href={homeHref === "/" ? "/#projects" : "#projects"}
                >
                  Projects
                </a>
              )}
              {content.testimonials.items.length > 0 && (
                <a
                  className="transition hover:text-cyan-200"
                  href={homeHref === "/" ? "/#testimonials" : "#testimonials"}
                >
                  Testimonials
                </a>
              )}
              <a
                className="transition hover:text-cyan-200"
                href="/blogs"
              >
                Blog
              </a>
            </div>
            {content.contact.email && (
              <a
                className="mt-5 block break-all text-sm text-cyan-200 transition hover:text-white"
                href={`mailto:${content.contact.email}`}
              >
                {content.contact.email}
              </a>
            )}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Kedem Innovation</span>
          <div className="flex flex-wrap gap-5">
            <a className="transition hover:text-slate-300" href="/services">
              Our services
            </a>
            <a className="transition hover:text-slate-300" href="/about">
              About Kedem
            </a>
            <a className="transition hover:text-slate-300" href="/privacy">
              Privacy
            </a>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-[0.68rem] leading-5 text-slate-500">
          We use visitor IP addresses to count website sessions. Visit records are deleted after 12 months.
        </p>
      </div>
    </footer>
  );
}

function SiteHeader({
  content,
  standalonePage = false,
}: {
  content: SiteContent;
  standalonePage?: boolean;
}) {
  const navigation = getNavigation(content, standalonePage);
  const contactHref = "/contact";

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050b18]/80 text-white backdrop-blur-2xl">
      <div className="border-b border-white/5">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-end gap-5 px-5 text-xs text-slate-300 sm:px-8">
          <span className="hidden sm:inline">Let&apos;s build what&apos;s next</span>
          {content.contact.email && (
            <a
              className="transition hover:text-cyan-200"
              href={`mailto:${content.contact.email}`}
            >
              {content.contact.email}
            </a>
          )}
          {content.contact.phone && (
            <a
              className="hidden transition hover:text-cyan-200 sm:inline"
              href={`tel:${content.contact.phone.replace(/[^\d+]/g, "")}`}
            >
              {content.contact.phone}
            </a>
          )}
        </div>
      </div>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Brand homeHref={standalonePage ? "/" : "#top"} />
        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {navigation.map((item) => (
            <a
              className="text-sm text-slate-300 transition hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-cyan-300"
              href={item.href}
              key={item.label}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <a
          className="hidden items-center gap-2 rounded-full border border-cyan-200/40 px-5 py-2.5 text-sm font-medium text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-200/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 md:inline-flex"
          href={contactHref}
        >
          Contact us <ArrowIcon diagonal />
        </a>
        <details className="group relative md:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-200 focus-visible:outline-2 focus-visible:outline-cyan-300 [&::-webkit-details-marker]:hidden">
            Menu
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.7"
              />
            </svg>
          </summary>
          <nav
            aria-label="Mobile navigation"
            className="absolute right-0 top-full mt-3 hidden w-60 rounded-2xl border border-white/10 bg-[#0b1c38] p-3 shadow-2xl group-open:grid"
          >
            {navigation.map((item) => (
              <a
                className="rounded-xl px-4 py-3 text-sm text-slate-200 hover:bg-white/5 hover:text-white"
                href={item.href}
                key={item.label}
              >
                {item.label}
              </a>
            ))}
            <a
              className="rounded-xl px-4 py-3 text-sm font-medium text-cyan-200 hover:bg-white/5"
              href={contactHref}
            >
              Contact us
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}

function HeroArtwork() {
  return (
    <div
      aria-hidden="true"
      className="hero-reveal hero-reveal-delayed relative mx-auto h-[27rem] w-full max-w-[34rem] sm:h-[32rem]"
    >
      <div className="hero-ambient absolute left-[14%] top-[5%] h-[27rem] w-[27rem] rounded-full" />
      <div className="hero-orbit absolute inset-[8%] rounded-[50%] border border-dashed border-cyan-100/20" />
      <div className="hero-orbit-reverse absolute inset-[15%] rotate-[21deg] rounded-[50%] border border-blue-200/15" />
      <div className="absolute left-[12%] top-[27%] h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_22px_5px_rgba(34,211,238,0.5)]" />
      <div className="absolute bottom-[23%] right-[13%] h-1.5 w-1.5 rounded-full bg-blue-200 shadow-[0_0_18px_4px_rgba(96,165,250,0.55)]" />
      <div className="glass-panel relative left-1/2 top-1/2 w-[min(82%,27rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/70 to-transparent" />
        <div className="hero-scanline" />
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-[0.53rem] font-medium tracking-[0.16em] text-slate-400 sm:px-5 sm:text-[0.62rem]">
          <span className="flex items-center gap-1.5">
            <i className="signal-pulse h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]" />
            KEDEM / PRODUCT STUDIO
          </span>
          <span className="hidden items-center gap-1.5 text-cyan-200 sm:flex">
            <i className="signal-pulse h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]" />
            IN MOTION
          </span>
        </div>
        <div className="px-6 py-7 sm:px-8 sm:py-9">
          <span className="text-[0.65rem] font-medium uppercase tracking-[0.23em] text-cyan-200/80">
            A better way forward
          </span>
          <p className="mt-4 text-4xl font-medium leading-[1.05] tracking-[-0.045em] text-white sm:text-5xl">
            Make the
            <br />
            next idea
            <br />
            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
              real.
            </span>
          </p>
          <div className="mt-8 flex items-center">
            <span className="workflow-step workflow-step-one grid h-8 w-8 place-items-center rounded-full border text-[0.62rem]">
              01
            </span>
            <span className="relative h-px flex-1 overflow-hidden bg-white/10">
              <span className="workflow-line-fill absolute inset-0 bg-gradient-to-r from-cyan-300 to-blue-300" />
            </span>
            <span className="workflow-step workflow-step-two grid h-8 w-8 place-items-center rounded-full border text-[0.62rem]">
              02
            </span>
            <span className="relative h-px flex-1 overflow-hidden bg-white/10">
              <span className="workflow-line-fill workflow-line-fill-delayed absolute inset-0 bg-gradient-to-r from-cyan-300/80 to-blue-300/50" />
            </span>
            <span className="workflow-step workflow-step-three grid h-8 w-8 place-items-center rounded-full border text-[0.62rem]">
              03
            </span>
          </div>
          <div className="mt-3 flex justify-between text-[0.6rem] text-slate-400 sm:text-xs">
            <span className="workflow-label-one">Imagine</span>
            <span className="workflow-label-two">Engineer</span>
            <span className="workflow-label-three">Launch</span>
          </div>
        </div>
      </div>
      <span className="absolute left-[13%] top-[22%] text-2xl text-cyan-200/80">
        +
      </span>
      <span className="absolute bottom-[24%] right-[8%] text-xl text-blue-200/70">
        +
      </span>
    </div>
  );
}

function MarketingHome({ content }: { content: SiteContent }) {
  return (
    <>
      <a
        className="sr-only z-[100] rounded-md bg-cyan-300 px-4 py-3 text-slate-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#main-content"
      >
        Skip to content
      </a>
      <SiteHeader content={content} />
      <main id="main-content">
        <section
          aria-labelledby="hero-title"
          className="relative isolate overflow-hidden bg-[#050b18] text-white"
          id="top"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_45%,rgba(16,190,205,0.18),transparent_36%),radial-gradient(ellipse_at_12%_82%,rgba(30,75,175,0.2),transparent_35%)]"
          />
          <div
            aria-hidden="true"
            className="hero-grid pointer-events-none absolute inset-0 opacity-70"
          />
          <div className="relative mx-auto grid min-h-[calc(100svh-5rem)] max-w-7xl items-center gap-3 px-5 pb-24 pt-14 sm:px-8 sm:pb-28 sm:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-0 lg:py-16">
            <div className="hero-reveal relative z-10 max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-cyan-200/15 bg-cyan-200/[0.06] px-4 py-2 text-[0.62rem] font-medium tracking-[0.2em] text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:text-xs">
                <span className="h-px w-9 bg-cyan-300" />
                {content.hero.eyebrow}
              </div>
              <h1
                className="text-[3.25rem] font-semibold leading-[0.98] tracking-[-0.065em] sm:text-6xl lg:text-[4.65rem] xl:text-[5.25rem]"
                id="hero-title"
              >
                {content.hero.headline}
                <br />
                <span className="bg-gradient-to-r from-[#18d4d0] via-[#3edfe5] to-[#678dff] bg-clip-text text-transparent">
                  {content.hero.highlight}
                </span>
                <br />
                {content.hero.trailingHeadline}
              </h1>
              <p className="mt-7 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                {content.hero.body}
              </p>
              <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center">
                <a
                  className="inline-flex w-fit items-center gap-3 rounded-full bg-gradient-to-r from-[#39e0dc] to-[#70eddf] px-6 py-3.5 text-sm font-semibold text-[#04142a] shadow-[0_0_36px_rgba(20,207,204,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_0_48px_rgba(20,207,204,0.36)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200"
                  href="#services"
                >
                  {content.hero.primaryAction} <ArrowIcon />
                </a>
                <a
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-200/30 hover:bg-white/[0.04] hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                  href="#approach"
                >
                  {content.hero.secondaryAction} <ArrowIcon diagonal />
                </a>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3">
                {content.services.items.slice(0, 3).map((service) => (
                  <span
                    className="inline-flex items-center gap-2 text-xs text-slate-400"
                    key={service.id}
                  >
                    <i className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.7)]" />
                    {service.title}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-3 text-xs text-slate-400">
                <span className="text-lg text-cyan-300">✳</span>
                Thoughtful technology. Built for what&apos;s next.
              </div>
            </div>
            <HeroArtwork />
          </div>
          <div className="absolute bottom-0 left-1/2 flex w-full max-w-7xl -translate-x-1/2 items-center gap-4 px-5 pb-6 text-[0.58rem] font-medium tracking-[0.18em] text-slate-500 sm:px-8 sm:text-[0.65rem]">
            <span>KEDEM INNOVATION</span>
            <span className="h-px flex-1 bg-white/10" />
            <a
              className="flex items-center gap-2 transition hover:text-cyan-200"
              href="#services"
            >
              SCROLL TO EXPLORE <span className="text-base">↓</span>
            </a>
          </div>
        </section>

        <ServicesSection content={content} />

        <ApproachSection />

        <AboutSection content={content} />

        {content.projects.items.length > 0 && (
          <section
            aria-labelledby="projects-title"
            className="bg-[#070f20] text-white"
            id="projects"
          >
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
              <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.22em] text-cyan-200 sm:text-xs">
                    <span className="h-px w-8 bg-cyan-300" />
                    {content.projects.eyebrow}
                  </div>
                  <h2
                    className="text-4xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-5xl"
                    id="projects-title"
                  >
                    {content.projects.heading}{" "}
                    <span className="bg-gradient-to-r from-cyan-200 to-blue-300 bg-clip-text text-transparent">
                      {content.projects.highlight}
                    </span>
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-6 text-slate-400 sm:text-base">
                  {content.projects.intro}
                </p>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {content.projects.items.map((project) => (
                  <article
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b172b] shadow-[0_18px_50px_rgba(0,0,0,0.2)]"
                    key={project.id}
                  >
                    <div className="relative grid aspect-[1.65] place-items-center overflow-hidden bg-gradient-to-br from-[#082443] via-[#0b3553] to-[#0b777c]">
                      {project.imageUrl ? (
                        <Image
                          alt=""
                          className="object-cover"
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          src={project.imageUrl}
                          unoptimized
                        />
                      ) : (
                        <span className="text-3xl font-semibold tracking-[0.2em] text-white/70">
                          KEDEM
                        </span>
                      )}
                    </div>
                    <div className="p-6">
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.17em] text-cyan-200">
                        {project.category}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold tracking-tight">
                        {project.title}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-slate-400">
                        {project.description}
                      </p>
                      {project.url && (
                        <a
                          className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:text-white"
                          href={project.url}
                          rel="noreferrer"
                          target="_blank"
                        >
                          View project <ArrowIcon diagonal />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {content.testimonials.items.length > 0 && (
          <section
            aria-labelledby="testimonials-title"
            className="bg-[#050b18] text-white"
            id="testimonials"
          >
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
              <div className="mb-10">
                <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.22em] text-cyan-200 sm:text-xs">
                  <span className="h-px w-8 bg-cyan-300" />
                  {content.testimonials.eyebrow}
                </div>
                <h2
                  className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl"
                  id="testimonials-title"
                >
                  {content.testimonials.heading}
                </h2>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {content.testimonials.items.map((testimonial) => (
                  <figure
                    className="flex h-full flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-[#0d1d34] to-[#081326] p-6 shadow-[0_16px_45px_rgba(0,0,0,0.2)] sm:p-8"
                    key={testimonial.id}
                  >
                    <span aria-hidden="true" className="text-4xl text-cyan-300">
                      “
                    </span>
                    <blockquote className="mt-3 flex-1 text-base leading-7 text-slate-200">
                      {testimonial.quote}
                    </blockquote>
                    <figcaption className="mt-7 border-t border-white/10 pt-5">
                      <span className="block text-sm font-semibold text-white">
                        {testimonial.name}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {[testimonial.role, testimonial.company]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        <MarketingBlogSection content={content} />

        <MarketingContactSection content={content} />

        <section
          aria-labelledby="closing-title"
          className="relative isolate overflow-hidden bg-gradient-to-br from-[#082443] via-[#07314b] to-[#075b66] text-white"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-[-13rem] h-[36rem] w-[36rem] rounded-full border border-cyan-200/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-[-9rem] h-[28rem] w-[28rem] rounded-full border border-cyan-200/10"
          />
          <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
            <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-medium tracking-[0.22em] text-cyan-200 sm:text-xs">
              <span className="h-px w-8 bg-cyan-300" />
              YOUR NEXT CHAPTER STARTS HERE
            </div>
            <h2
              className="max-w-3xl text-4xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[4.5rem]"
              id="closing-title"
            >
              Let&apos;s make
              <br />
              <span className="text-cyan-300">something matter.</span>
            </h2>
            <div className="mt-7 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-xl text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
                Have an idea, a challenge, or a better way in mind? Start by
                exploring what we could build together.
              </p>
              <a
                className="inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#082443] transition hover:-translate-y-0.5 hover:bg-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                href="#services"
              >
                Explore our capabilities <ArrowIcon />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer content={content} />
    </>
  );
}

function MarketingPageLayout({
  content,
  children,
}: {
  content: SiteContent;
  children: ReactNode;
}) {
  return (
    <>
      <a
        className="sr-only z-[100] rounded-md bg-cyan-300 px-4 py-3 text-slate-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#main-content"
      >
        Skip to content
      </a>
      <SiteHeader content={content} standalonePage />
      <main id="main-content">{children}</main>
      <Footer content={content} homeHref="/" />
    </>
  );
}

function MarketingAboutPage({ content }: { content: SiteContent }) {
  return (
    <MarketingPageLayout content={content}>
      <AboutSection content={content} />
    </MarketingPageLayout>
  );
}

function MarketingServicesPage({ content }: { content: SiteContent }) {
  return (
    <MarketingPageLayout content={content}>
      <ServicesSection content={content} />
    </MarketingPageLayout>
  );
}

function MarketingApproachPage({ content }: { content: SiteContent }) {
  return (
    <MarketingPageLayout content={content}>
      <ApproachSection />
    </MarketingPageLayout>
  );
}

function MarketingBlogsPage({ content }: { content: SiteContent }) {
  return (
    <MarketingPageLayout content={content}>
      <MarketingBlogSection content={content} />
    </MarketingPageLayout>
  );
}

function MarketingContactPage({ content }: { content: SiteContent }) {
  return (
    <MarketingPageLayout content={content}>
      <MarketingContactSection content={content} showForm />
    </MarketingPageLayout>
  );
}

function MarketingPrivacyPage({ content }: { content: SiteContent }) {
  const privacySections = [
    {
      title: "Information we collect",
      body:
        "We collect information that you choose to share with us, including your name, contact details, address, customer number, project description, and chat messages. When you visit the website, we may also receive basic network and usage information, such as an IP address and session activity.",
    },
    {
      title: "How we use information",
      body:
        "We use submitted information to respond to inquiries, provide project and support communications, operate the live chat, improve our website, prevent abuse, and maintain relevant business records.",
    },
    {
      title: "Website analytics",
      body:
        "The website records visitor sessions to help us understand site usage and improve its performance. Visit records are deleted after 12 months. We do not use this information to build public advertising profiles.",
    },
    {
      title: "Chat and cookies",
      body:
        "Starting a chat creates a secure visitor token stored in a browser cookie so you can continue the conversation. Chat details and messages may be saved so our team can review and respond to them.",
    },
    {
      title: "Data sharing",
      body:
        "We do not sell your personal information. Information may be shared only with service providers that help us operate the website or communications, or when disclosure is required by law.",
    },
    {
      title: "Retention and security",
      body:
        "We retain personal information only for as long as it is reasonably needed for the purpose collected, our legitimate business needs, or legal requirements. We use reasonable administrative and technical safeguards, but no internet transmission or storage system is completely risk-free.",
    },
    {
      title: "Your choices",
      body:
        "You may ask to access, correct, or delete information you have provided, or ask a question about this policy. You can also stop using optional forms and chat features at any time.",
    },
  ];

  return (
    <MarketingPageLayout content={content}>
      <section className="bg-[#faf8ff] text-[#11102b]">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
          <div className="mb-12 max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-cyan-700">
              PRIVACY
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              Your privacy matters
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              This policy explains how Kedem Innovation collects, uses, and protects
              information when you use our website or contact our team.
            </p>
            <p className="mt-4 text-sm text-slate-500">
              Last updated: December 25, 2026
            </p>
          </div>

          <div className="grid gap-4">
            {privacySections.map((section, index) => (
              <article
                className="rounded-2xl border border-slate-200/80 bg-white px-6 py-6 shadow-[0_12px_35px_rgba(31,23,70,0.06)] sm:px-8 sm:py-8"
                key={section.title}
              >
                <div className="flex gap-5">
                  <span className="mt-0.5 text-xs font-semibold tracking-[0.18em] text-cyan-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="text-xl font-semibold tracking-[-0.03em]">
                      {section.title}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                      {section.body}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-5 rounded-3xl bg-[#11102b] px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <h2 className="text-xl font-semibold">Questions about your data?</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Contact us to request or update information we hold.
              </p>
            </div>
            {content.contact.email ? (
              <a
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-cyan-200 px-5 py-3 text-sm font-semibold text-[#082443] transition hover:bg-cyan-100"
                href={`mailto:${content.contact.email}`}
              >
                Email Kedem <ArrowIcon diagonal />
              </a>
            ) : (
              <a
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-cyan-200 px-5 py-3 text-sm font-semibold text-[#082443] transition hover:bg-cyan-100"
                href="/contact"
              >
                Contact us <ArrowIcon diagonal />
              </a>
            )}
          </div>
        </div>
      </section>
    </MarketingPageLayout>
  );
}

export {
  MarketingAboutPage,
  MarketingApproachPage,
  MarketingBlogsPage,
  MarketingContactPage,
  MarketingHome,
  MarketingPrivacyPage,
  MarketingServicesPage,
};
