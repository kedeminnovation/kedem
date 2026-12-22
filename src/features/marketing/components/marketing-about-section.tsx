import Image from "next/image";
import type { SiteContent } from "../lib/site-content";

function AboutSection({ content }: { content: SiteContent }) {
  const hasTeamMembers = content.team.members.length > 0;
  const cards = hasTeamMembers
    ? content.team.members.map((member) => ({
        id: member.id,
        name: member.name,
        role: member.role,
        description: member.bio,
        imageUrl: member.imageUrl,
      }))
    : content.about.approach.map((item, index) => ({
        id: `approach-${index}-${item.title}`,
        name: item.title,
        role: "Our approach",
        description: item.description,
        imageUrl: "",
      }));

  return (
    <section
      aria-labelledby="about-title"
      className="relative isolate overflow-hidden bg-[#faf8ff] text-[#11102b]"
      id="about"
    >
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-5 flex items-center justify-center gap-3 text-[0.65rem] font-semibold tracking-[0.22em] text-cyan-700 sm:text-xs">
            <span className="h-px w-8 bg-cyan-600" />
            {content.about.eyebrow}
            <span className="h-px w-8 bg-cyan-600" />
          </div>
          <h2
            className="text-4xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-5xl lg:text-6xl"
            id="about-title"
          >
            {content.about.heading}
            <br />
            <span className="bg-gradient-to-r from-cyan-700 to-violet-700 bg-clip-text text-transparent">
              {content.about.highlight}
            </span>
          </h2>
          <div className="mx-auto mt-6 max-w-3xl space-y-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {content.about.body.split(/\n\s*\n/).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-16 text-left sm:mt-20">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-3 flex items-center gap-3 text-[0.62rem] font-semibold tracking-[0.2em] text-violet-700">
                  <span className="h-px w-7 bg-violet-600" />
                  {hasTeamMembers ? content.team.eyebrow : "HOW WE WORK"}
                </div>
                <h3 className="text-2xl font-semibold tracking-[-0.045em] sm:text-3xl">
                  {hasTeamMembers
                    ? content.team.heading
                    : content.about.approachHeading}
                </h3>
              </div>
              {hasTeamMembers && (
                <p className="max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                  {content.team.intro}
                </p>
              )}
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {cards.map((card, index) => (
                <article
                  className="overflow-hidden rounded-[1.4rem] bg-[#11102b] shadow-[0_18px_45px_rgba(31,23,70,0.13)]"
                  key={card.id}
                >
                  <div className="relative aspect-[4/4.7] overflow-hidden bg-gradient-to-br from-[#d6d1e4] via-[#28263b] to-[#17162a]">
                    {card.imageUrl ? (
                      <Image
                        alt={card.name}
                        className="object-cover"
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        src={card.imageUrl}
                        unoptimized
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 grid place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_80%,rgba(139,92,246,0.38),transparent_55%),linear-gradient(145deg,#222238,#11102b)]"
                      >
                        <div className="absolute inset-[12%] rounded-full border border-white/10" />
                        <div className="absolute inset-[22%] rounded-full border border-dashed border-cyan-100/15" />
                        <Image
                          alt=""
                          className="relative z-10 h-1/2 w-1/2 object-contain opacity-80 drop-shadow-[0_10px_30px_rgba(34,211,238,0.28)]"
                          height={310}
                          src="/images/kedem-mark.png"
                          width={270}
                        />
                        <span className="absolute bottom-3 right-5 text-7xl font-semibold tracking-[-0.08em] text-white/[0.08]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="relative z-10 -mt-5 rounded-t-2xl bg-white px-6 py-5">
                    <h4 className="text-lg font-semibold tracking-[-0.03em] text-[#17152f] sm:text-xl">
                      {card.name}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-violet-700 sm:text-sm">
                      {card.role}
                    </p>
                  </div>
                  <div className="min-h-32 bg-[radial-gradient(ellipse_at_100%_100%,rgba(217,70,239,0.5),transparent_46%),linear-gradient(130deg,#17152f,#2b1753_65%,#402060)] px-6 pb-6 pt-5 text-center">
                    <p className="text-sm leading-6 text-white/90">
                      {card.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-16 rounded-3xl bg-[#11102b] px-6 py-9 text-center text-white shadow-[0_18px_45px_rgba(31,23,70,0.13)] sm:mt-20 sm:px-10 sm:py-12">
            <h3 className="text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
              {content.about.growthHeading}{" "}
              <span className="bg-gradient-to-r from-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
                {content.about.growthHighlight}
              </span>
            </h3>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">
              {content.about.growthBody}
            </p>
            <p className="mt-6 text-sm font-semibold tracking-wide text-cyan-100 sm:text-base">
              {content.about.tagline}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export { AboutSection };
