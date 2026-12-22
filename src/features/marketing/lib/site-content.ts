import { z } from "zod";

const shortText = z.string().trim().min(1).max(120);
const paragraph = z.string().trim().min(1).max(600);
const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => value === "" || value.startsWith("https://"), {
    message: "Use an https:// URL or leave this field empty.",
  });

const defaultAboutApproach = [
  {
    title: "Understand First",
    description:
      "We listen to your ideas, goals, and challenges before building a solution.",
  },
  {
    title: "Innovate Thoughtfully",
    description:
      "We create practical, modern, and scalable technology tailored to your needs.",
  },
  {
    title: "Build With Trust",
    description:
      "We believe in transparency, collaboration, and delivering quality at every step.",
  },
];

const defaultAboutClosing = {
  growthHeading: "More Than Technology.",
  growthHighlight: "A Partner in Your Growth.",
  growthBody:
    "Whether you're starting with an idea or looking to improve an existing business, we're here to help you move forward with confidence.",
  tagline: "Your Vision. Our Innovation. Endless Possibilities.",
};

export const siteContentSchema = z.object({
  hero: z.object({
    eyebrow: shortText,
    headline: shortText,
    highlight: shortText,
    trailingHeadline: shortText,
    body: paragraph,
    primaryAction: shortText,
    secondaryAction: shortText,
  }),
  services: z.object({
    eyebrow: shortText,
    heading: shortText,
    highlight: shortText,
    intro: paragraph,
    items: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          title: shortText,
          description: paragraph,
        }),
      )
      .max(12),
  }),
  about: z.object({
    eyebrow: shortText,
    heading: shortText,
    highlight: shortText,
    body: paragraph,
    values: z.array(shortText).max(8),
    approachHeading: shortText.default("Our Approach"),
    approach: z
      .array(
        z.object({
          title: shortText,
          description: paragraph,
        }),
      )
      .max(8)
      .default(defaultAboutApproach),
    growthHeading: shortText.default(defaultAboutClosing.growthHeading),
    growthHighlight: shortText.default(defaultAboutClosing.growthHighlight),
    growthBody: paragraph.default(defaultAboutClosing.growthBody),
    tagline: shortText.default(defaultAboutClosing.tagline),
  }),
  projects: z.object({
    eyebrow: shortText,
    heading: shortText,
    highlight: shortText,
    intro: paragraph,
    items: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          title: shortText,
          category: shortText,
          description: paragraph,
          url: optionalUrl,
          imageUrl: optionalUrl,
        }),
      )
      .max(12),
  }),
  testimonials: z.object({
    eyebrow: shortText,
    heading: shortText,
    items: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          quote: paragraph,
          name: shortText,
          role: shortText,
          company: shortText,
        }),
      )
      .max(12),
  }),
  team: z.object({
    eyebrow: shortText,
    heading: shortText,
    intro: paragraph,
    members: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          name: shortText,
          role: shortText,
          bio: paragraph,
          imageUrl: optionalUrl,
        }),
      )
      .max(12),
  }),
  blog: z.object({
    eyebrow: shortText,
    heading: shortText,
    intro: paragraph,
    posts: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          title: shortText,
          excerpt: paragraph,
          date: z.string().trim().max(40),
          url: optionalUrl,
        }),
      )
      .max(12),
  }),
  contact: z.object({
    eyebrow: shortText,
    heading: shortText,
    body: paragraph,
    email: z.union([z.string().trim().email().max(254), z.literal("")]),
    phone: z.string().trim().max(40),
    address: z.string().trim().max(240),
  }),
});

export type SiteContent = z.infer<typeof siteContentSchema>;

export const defaultSiteContent: SiteContent = {
  hero: {
    eyebrow: "TECHNOLOGY, WITH INTENTION",
    headline: "Ideas into",
    highlight: "impactful",
    trailingHeadline: "digital experiences.",
    body: "We bring thoughtful design and dependable engineering together to help businesses build what comes next.",
    primaryAction: "Discover our capabilities",
    secondaryAction: "How we work",
  },
  services: {
    eyebrow: "WHAT WE DO",
    heading: "Technology that",
    highlight: "moves you forward.",
    intro:
      "Good technology should make things simpler, open new possibilities, and work for the people who use it.",
    items: [
      {
        id: "software-engineering",
        title: "Software & product engineering",
        description:
          "Purpose-built applications that bring your ideas, workflows, and customer needs together.",
      },
      {
        id: "web-experiences",
        title: "Web experiences",
        description:
          "Fast, accessible websites and web platforms designed to make every interaction count.",
      },
      {
        id: "ai-automation",
        title: "AI & automation",
        description:
          "Practical ways to reduce repetitive work, connect information, and make better use of data.",
      },
      {
        id: "cloud-integrations",
        title: "Cloud & integrations",
        description:
          "Reliable foundations and connected systems that help your digital tools work as one.",
      },
    ],
  },
  about: {
    eyebrow: "ABOUT KEDEM",
    heading: "We Turn Ideas",
    highlight: "Into Innovation.",
    body: "At Kedem Innovation, we believe great technology starts with understanding people.\n\nWe transform ideas into meaningful digital solutions that simplify challenges, empower businesses, and create new possibilities. Through thoughtful design, reliable development, and a commitment to quality, we help bring your vision to life.",
    values: [],
    approachHeading: "Our Approach",
    approach: defaultAboutApproach,
    ...defaultAboutClosing,
  },
  projects: {
    eyebrow: "SELECTED WORK",
    heading: "Ideas, made",
    highlight: "real.",
    intro:
      "A look at the products and experiences we create with our partners.",
    items: [],
  },
  testimonials: {
    eyebrow: "CLIENT STORIES",
    heading: "Good work is",
    items: [],
  },
  team: {
    eyebrow: "OUR PEOPLE",
    heading: "The people behind",
    intro: "Meet the team bringing care and craft to every collaboration.",
    members: [],
  },
  blog: {
    eyebrow: "INSIGHTS",
    heading: "Ideas worth",
    intro:
      "Notes, perspectives, and practical thinking from the Kedem team.",
    posts: [],
  },
  contact: {
    eyebrow: "GET IN TOUCH",
    heading: "Let’s build what’s next.",
    body: "Tell us a little about the challenge you’re working on.",
    email: "",
    phone: "",
    address: "",
  },
};
