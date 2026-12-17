export const github = "https://github.com/abdlrhmn0x7e";
export const firstImpact = "https://www.firstimpactmed.com";
export const synergex = "https://www.synergexmed.com";
export const gearVerse = "https://gearverse-eg.com";

type Project = {
  slug: string;
  kind: "employment" | "experience" | "project";
  role: string;
  sections: { heading: string; text: string }[];
  title: string;
  years: string;
  summary: string;
  description: string;
  links: { github?: string; preview?: string };
};

export const PROJECTS: Project[] = [
  {
    slug: "firstimpact-med",
    kind: "employment",
    title: "FirstImpact Med",
    role: "Software Engineering Lead",
    sections: [
      {
        heading: "Keeping the conversation together",
        text: "If a patient starts a form, opens chat and then turns on their microphone, they’ve already answered some of the questions. I worked on preserving those answers across all three steps. The chat composer lets a patient start speaking in place, follow live captions and return to the transcript while the intake is under review.",
      },
      {
        heading: "Testing the phone agent",
        text: "I built tools for reviewing transcripts and testing changes to the agent’s instructions. When a call ended unexpectedly, I wanted to reproduce the sequence of events without placing a real call. I used fake sockets to control when events arrive and ran each test in isolation.",
      },
    ],
    years: "2026",
    summary: "Patient intake by chat and phone",
    description:
      "At FirstImpact Med, I work on how patients describe an injury and how clinicians review that account. My part spans the intake form, chat, phone calls and tools for checking the resulting report.",
    links: { preview: firstImpact },
  },
  {
    slug: "synergex-med",
    kind: "employment",
    title: "Synergex Med",
    role: "Software Engineering Lead",
    sections: [
      {
        heading: "Tracing a result to its source",
        text: "A number in a table is hard to verify when the original document is several pages long. I added a drawer that puts the extracted value beside its source page and the identity check. Staff can see why a report is on hold and which step needs attention without losing their place in the results list.",
      },
      {
        heading: "Collecting signatures",
        text: "I also worked on the forms patients and referring offices fill out. That included sending signing requests to different recipients, showing a preview before signing and keeping versions of submitted PDFs. A later edit needs its own record so staff can still find the copy someone signed.",
      },
    ],
    years: "2026",
    summary: "Neurodiagnostics, referrals and digital forms",
    description:
      "I worked on two parts of a visit at Synergex Med. Before the visit, patients and referring offices need to complete and sign forms. Afterwards, staff need to match test files to the right order and get the results ready for review.",
    links: { preview: synergex },
  },
  {
    slug: "finance-portal",
    kind: "experience",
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
    ],
    years: "2026",
    summary: "Invoice review and QuickBooks integration",
    description:
      "I built tools for the Synergex Med finance team to review invoices, allocate costs and send the approved records to QuickBooks. An invoice can arrive by email and pass through several hands before anyone pays it.",
    links: {},
  },
  {
    slug: "gear-verse",
    kind: "experience",
    title: "Gear Verse",
    role: "Full-stack development",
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
    years: "2025–26",
    summary: "An Arabic and English store for gaming gear in Egypt",
    description:
      "Gear Verse sells keyboards, mice and audio gear in Egypt. I moved the storefront and admin dashboard from Next.js to SvelteKit on Cloudflare Workers, keeping the TypeScript, tRPC, Drizzle and PostgreSQL backend. I also added an MCP server for catalog and order management.",
    links: { github: github + "/gear-verse", preview: gearVerse },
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
    links: { github: github + "/better-cut" },
  },
  {
    slug: "shafei",
    kind: "experience",
    title: "Shafei",
    role: "Freelance frontend development",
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
    years: "2025",
    summary: "Vehicle imports and exports in Arabic and English",
    description:
      "I built the Next.js frontend for a vehicle import and export business in Alexandria. I worked with two backend developers on the public site and the bilingual admin portal.",
    links: { preview: "https://shafei.vercel.app" },
  },
  {
    slug: "sputnik-academy",
    kind: "employment",
    title: "Sputnik Academy",
    role: "Technical Coordinator",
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
    years: "2024–25",
    summary: "Online courses and physical game kits in one checkout",
    description:
      "Sputnik Academy teaches through online lessons and physical games. I led a team of four building its first digital marketplace, where a student can enroll in a course and order the matching kit together.",
    links: { preview: "https://www.linkedin.com/company/sputnik-academy" },
  },
];
