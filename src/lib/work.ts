export const github = "https://github.com/abdlrhmn0x7e";
export const firstImpact = "https://www.firstimpactmed.com";
export const synergex = "https://www.synergexmed.com";
export const gearVerse = "https://gearverse-eg.com";

type Work = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  sections: { heading: string; text: string }[];
  links: { github?: string; preview?: string };
};

type Position = {
  start: string;
  years: string;
  role: string;
  overview?: string;
  companies: Work[];
};

type Project = Work &
  Pick<Position, "years" | "role"> &
  ({ kind: "employment" | "project" } | { kind: "case-study"; parent: string });

export const positions: Position[] = [
  {
    start: "2026-01",
    years: "Jan 2026 – Present",
    role: "Software Engineering Lead",
    overview:
      "I lead a team of three engineers. I design the systems, review code and plan how we deploy and run them.",
    companies: [
      {
        slug: "synergex-med",
        title: "Synergex Med",
        summary:
          "Neurodiagnostics, patient forms, clinic operations and finance",
        description:
          "At Synergex Med, my team builds the software that connects the front desk, the testing room and the physicians who sign reports. I lead the engineering work across those systems and the tools our finance team uses.",
        sections: [
          {
            heading: "Neurodiagnostics portal",
            text: "I built scheduling and testing workflows for the neurodiagnostics portal. The tests performed at a visit can differ from the original order. Staff can record what actually happened, and physicians can compare extracted values with the source document before signing. For repeat tests, I worked on identifying the current report so a physician can’t sign a stale draft.",
          },
          {
            heading: "Clinical peer review",
            text: "I led the engineering work on our peer review tool and took it into production. A reviewer sees the clinical note alongside suggestions specific to the specialty. They can accept a change, reject it or write their own edit before finalizing the review.",
          },
          {
            heading: "Patient forms and referrals",
            text: "I led the move from WordPress to Next.js and Payload CMS. Clinic staff can update provider and location pages, send personalized forms, collect signatures and assemble the completed documents into a single packet. We keep the signed PDF when a form changes.",
          },
          {
            heading: "Odoo and clinic operations",
            text: "I deployed Odoo on AWS with Terraform and set up staging and production environments. I released scheduling and surgery tracking changes and worked on how staff send appointment reminders and view attachments in patient messages.",
          },
          {
            heading: "Finance and contractor payments",
            text: "I worked on invoices, project spending and contractor payments. If someone corrects a time entry after payday, the next calculation has to account for what was already paid. I fixed cases where a second correction could count the same overtime twice.",
          },
        ],
        links: {
          preview: synergex,
        },
      },
      {
        slug: "firstimpact-med",
        title: "FirstImpact Med",
        summary:
          "AI intake by chat and phone, from first call to doctor review",
        description:
          "I designed and built the first version of FirstImpact Med with one other engineer. When someone calls about an injury and finishes the intake online, the doctor needs one coherent history. We made the case the common record across every conversation.",
        sections: [
          {
            heading: "Website and portals",
            text: "I led the work on the public site and intake platform. We gave patients, doctors and attorneys different views of a case. An attorney can follow a referral, a patient can review their history and a doctor can check the resulting note.",
          },
          {
            heading: "Picking up where the call ended",
            text: "A phone call can end before the patient finishes intake. I built the handoff that turns the call summary and transcript into a provisional case. When the patient continues in chat or switches on their microphone, the next step uses the answers already on file.",
          },
          {
            heading: "Giving voice and chat the same tools",
            text: "I built the chat agent with Claude and the Vercel AI SDK, then exposed its tools to the ElevenLabs voice agent through an MCP server. Both paths validate structured answers before writing them to PostgreSQL. That gave us one place to enforce eligibility rules.",
          },
          {
            heading: "Getting a note ready for the doctor",
            text: "I built the review flow for the patient’s history, medications and allergies. Doctors can check the draft against the intake, resolve inconsistencies and submit to Canvas Medical. I added tracing across requests and background jobs so we could follow a submission across systems.",
          },
          {
            heading: "Testing the conversation",
            text: "I tested the phone agent with simulated calls and built tools to review transcripts. I checked how the agent handled dates in English and Spanish and whether it gave the right next step at the end of a call.",
          },
        ],
        links: {
          preview: firstImpact,
        },
      },
    ],
  },
  {
    start: "2025-09",
    years: "Sep – Nov 2025",
    role: "Full Stack Developer",
    companies: [
      {
        slug: "gear-verse",
        title: "Gear Verse",
        summary: "An Arabic and English store for gaming gear in Egypt",
        description:
          "I built the first Gear Verse storefront and admin dashboard in 2025 with Next.js, tRPC, Drizzle and PostgreSQL. I later moved both interfaces to SvelteKit on Cloudflare Workers and kept the TypeScript backend. I also added an MCP server for catalog and order management.",
        sections: [
          {
            heading: "Stock and backorders",
            text: "A single order can contain a keyboard that’s ready to ship and two more that need to be sourced. I kept the backordered quantity on each line and updated the admin editor to preserve stock already set aside for that customer. Both the storefront and the order drawer explain which items have a longer wait.",
          },
          {
            heading: "Checkout in Egypt",
            text: "I built Arabic and English versions of the storefront and added shipping fees by governorate. The order summary updates when a customer chooses a destination. The team can manage product variants, upload catalog photos and edit orders from the dashboard.",
          },
        ],
        links: {
          github: github + "/gear-verse",
          preview: gearVerse,
        },
      },
    ],
  },
  {
    start: "2025-03",
    years: "Mar – Aug 2025",
    role: "Front-End Developer",
    companies: [
      {
        slug: "shafei",
        title: "Shafei",
        summary: "Vehicle imports and exports in Arabic and English",
        description:
          "I built the Next.js frontend for a vehicle import and export business in Alexandria. I worked with two backend developers on the public site and the bilingual admin portal.",
        sections: [
          {
            heading: "Working across twenty tables",
            text: "The team needed to find a customer, check a request and look up bills or inventory using similar controls. I built shared table components with server-side sorting, pagination and filtering. I worked with two backend developers to agree on how those controls translate into query parameters.",
          },
          {
            heading: "Making the forms bilingual",
            text: "I built multi-step forms with React Hook Form and Zod, and used next-intl for the Arabic and English text. I worked through the direction of each layout, the placement of actions and the way dates and numbers appear in both languages.",
          },
        ],
        links: {
          preview: "https://shafei.vercel.app",
        },
      },
    ],
  },
  {
    start: "2024-11",
    years: "Nov 2024 – Jul 2025",
    role: "Technical Coordinator",
    companies: [
      {
        slug: "sputnik-academy",
        title: "Sputnik Academy",
        summary: "Online courses and physical game kits in one checkout",
        description:
          "Sputnik Academy teaches through online lessons and physical games. I led a team of four building its first digital marketplace, where a student can enroll in a course and order the matching kit together.",
        sections: [
          {
            heading: "One checkout, two kinds of order",
            text: "A student could buy a course and a physical game kit together. I built the cart, coupons and Paymob checkout. The same payment had to give the student access to lessons and leave the team with a physical order to ship.",
          },
          {
            heading: "Giving instructors the controls",
            text: "I led a team of four building the platform with React, Node.js and Prisma. We used Mux to stream lessons. In the dashboard, staff could publish a course, attach materials, edit quizzes and track kit inventory.",
          },
        ],
        links: {
          preview: "https://www.linkedin.com/company/sputnik-academy",
        },
      },
    ],
  },
];

export const PROJECTS: Project[] = [
  ...positions.flatMap(({ role, years, companies }) =>
    companies.map((company) => ({
      ...company,
      role,
      years,
      kind: "employment" as const,
    })),
  ),
  {
    slug: "finance-portal",
    kind: "case-study",
    title: "Finance portal",
    role: "Synergex Med",
    sections: [
      {
        heading: "Reading an invoice while it uploads",
        text: "The document stays open while the form fills in. That lets someone check a total against the invoice, correct the vendor or split the cost without switching between the inbox and the accounting view. I added a history of those splits so the next reviewer can see how the amount changed.",
      },
      {
        heading: "Recovering a transfer",
        text: "A transfer can fail, and the person handling the invoice can change the paying company before trying again. I worked on recording the outcome of a send separately from the send itself. I also kept the previous company’s history visible when routing a corrected invoice.",
      },
      {
        heading: "Where the AI budget goes",
        text: "An invoice tells the team what it spent with a model provider. It doesn’t say which product used the tokens. I added project-level reporting for OpenAI and Anthropic usage so the team could see the cost of each project.",
      },
    ],
    years: "2026",
    summary: "Invoice review and QuickBooks integration",
    description:
      "I built tools for the Synergex Med finance team to review invoices, allocate costs and send the approved records to QuickBooks. An invoice can arrive by email and pass through several hands before anyone pays it.",
    links: {},
    parent: "synergex-med",
  },
  {
    slug: "better-cut",
    kind: "project",
    title: "Better Cut",
    role: "Browser video editor",
    sections: [
      {
        heading: "A timeline for short edits",
        text: "When I cut a sequence to music, I keep returning to the same few frames. I built keyboard zoom and timeline scrolling, then split the composition into layers. A layer only contributes a frame during the part of the timeline where it’s active.",
      },
      {
        heading: "Seeking during playback",
        text: "A frame can finish decoding after the playhead moves. I gave each playback loop an ID so an old loop can recognize that a newer one has started. I also composed the layers on an offscreen canvas before painting the preview.",
      },
    ],
    years: "2025–26",
    summary: "A video editor that runs in the browser",
    description:
      "I started Better Cut to see how much of my video editing I could do inside a browser. I built project storage on the browser’s private file system, so an edit can survive a reload without uploading its media.",
    links: {
      github: github + "/better-cut",
    },
  },
];
