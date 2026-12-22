const approachSteps = [
  {
    number: "01",
    title: "Understand",
    description: "We begin with your goals, users, and the real problem to solve.",
  },
  {
    number: "02",
    title: "Shape",
    description:
      "We turn the right opportunity into a clear product and technical plan.",
  },
  {
    number: "03",
    title: "Build",
    description:
      "We deliver in focused iterations, sharing progress as we go.",
  },
  {
    number: "04",
    title: "Evolve",
    description:
      "We learn from feedback and help your product keep moving forward.",
  },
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

function ApproachSection() {
  return (
    <section
      aria-labelledby="approach-title"
      className="relative isolate overflow-hidden bg-[#07172f] text-white"
      id="approach"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-[-12rem] h-[34rem] w-[34rem] rounded-full bg-blue-600/15 blur-[120px]"
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-32">
        <div>
          <div className="mb-5 flex items-center gap-3 text-[0.65rem] font-medium tracking-[0.22em] text-cyan-200 sm:text-xs">
            <span className="h-px w-8 bg-cyan-300" />
            HOW WE WORK
          </div>
          <h2
            className="text-4xl font-semibold leading-[1.08] tracking-[-0.05em] sm:text-5xl"
            id="approach-title"
          >
            Clear thinking.
            <br />
            <span className="text-cyan-300">Considered building.</span>
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-slate-300">
            The best results come from working as one team, staying curious, and
            making every step count.
          </p>
          <a
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 transition hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-cyan-300"
            href="/about"
          >
            Get to know us <ArrowIcon />
          </a>
        </div>
        <div className="divide-y divide-white/10 border-y border-white/10">
          {approachSteps.map((step) => (
            <article
              className="group grid grid-cols-[2.5rem_1fr_auto] items-start gap-4 py-6 sm:grid-cols-[3.5rem_1fr_auto] sm:gap-6 sm:py-7"
              key={step.number}
            >
              <span className="pt-1 text-xs font-medium tracking-[0.13em] text-cyan-300">
                {step.number}
              </span>
              <div>
                <h3 className="text-lg font-medium tracking-[-0.02em] text-white sm:text-xl">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                  {step.description}
                </p>
              </div>
              <span className="mt-1 grid h-8 w-8 place-items-center rounded-full border border-white/10 text-slate-400 transition group-hover:border-cyan-200/50 group-hover:text-cyan-200">
                <ArrowIcon />
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export { ApproachSection };
