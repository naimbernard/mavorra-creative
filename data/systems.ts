// ---------------------------------------------------------------------------
// SYSTEMS
// Software products Mavorra Creative has built and sells, shown on /systems.
// Add a new system by adding an entry to `systems` below. No component
// changes needed.
//
// Pricing is based on team size. Like the Marketing Buffet packages, the
// site doesn't display prices: visitors pick the tier that matches their
// headcount, enter their exact number of employees and send an enquiry, and
// the team replies with a quote. `price` is kept for your own reference only.
// ---------------------------------------------------------------------------

export interface SystemTier {
  id: string;
  name: string;
  /** Team size this tier covers, shown on the card, e.g. "1 to 5 employees". */
  employees: string;
  /** Smallest headcount in this tier, used to suggest a number in the form. */
  minEmployees: number;
  /** Largest headcount in this tier, or null for open-ended. */
  maxEmployees: number | null;
  description: string;
  /** For your own reference only, never displayed. */
  price?: string;
}

export interface SystemModule {
  title: string;
  summary: string;
  points: string[];
}

export interface SystemAudience {
  title: string;
  subtitle: string;
  points: string[];
}

export interface System {
  slug: string;
  name: string;
  eyebrow: string;
  tagline: string;
  description: string;
  /** Short heading above `features`. */
  featuresTitle?: string;
  features: string[];
  stats?: { value: string; label: string }[];
  modulesIntro?: string;
  modules?: SystemModule[];
  audiencesIntro?: string;
  audiences?: SystemAudience[];
  pillars?: { title: string; text: string }[];
  cta?: { title: string; text: string };
  tiers: SystemTier[];
}

export const systems: System[] = [
  {
    slug: "property-management",
    name: "Property Management Platform",
    eyebrow: "Block and property management",
    tagline: "Every building, every pound, every job. One platform.",
    description:
      "A complete system for managing agents: tasks and works, service charge accounts, a double entry ledger, residents, contractors and compliance. All live, all in one place, on computer and phone. Built for UK block management.",
    featuresTitle: "Replaces the separate tools most agents juggle",
    features: [
      "Task and project management",
      "Block accounting and service charge demands",
      "Resident portal, notices and complaints",
      "Lease, ground rent and commercial rent tracking",
      "Jobs, quotes and works orders with contractors",
      "Compliance, insurance and site inspections",
    ],
    stats: [
      { value: "1", label: "platform instead of four separate systems" },
      { value: "5", label: "account types: staff, CEO, leaseholder, tenant, contractor" },
      { value: "386", label: "automatic security and accuracy checks on every release" },
      { value: "24/7", label: "live updates and phone alerts, even with the app closed" },
    ],
    modulesIntro:
      "Each building has its own workspace with tabs for works, accounts, compliance, people, documents and history. Every change is saved live, confirmed by the database and sealed with its exact time.",
    modules: [
      {
        title: "Works and tasks",
        summary: "Raise, assign and track every job from start to finish.",
        points: [
          "Checklists, notes, files and @mentions",
          "Assign to colleagues with accept or decline and pop ups",
          "Repeating tasks and automatic reminders",
          "Email to tasks: an email becomes a list of jobs",
        ],
      },
      {
        title: "Service charge accounts",
        summary: "Budgets, demands and year end, done properly.",
        points: [
          "Schedules and apportionments per flat, quarterly demands",
          "Demands with landlord details and the statutory summary",
          "Year end accounts, balancing charges and an audit pack",
          "Each building's own service charge year",
        ],
      },
      {
        title: "Double entry ledger",
        summary: "Real accounting behind every figure.",
        points: [
          "Service charge, reserve fund and ground rent kept separate",
          "Trial balance, journals, transfers and year close",
          "Live checks: funds balance, bank agrees, every flat agrees",
          "Ground rent notices that follow section 166",
        ],
      },
      {
        title: "Client money and bank",
        summary: "A client account for each building, reconciled.",
        points: [
          "Bank statement import with automatic matching",
          "Cheques and cash checked by a second person",
          "Reconciliation in three clear steps",
          "Personal payment reference for every flat",
        ],
      },
      {
        title: "Contractors, quotes and orders",
        summary: "From quote to paid invoice, without the chasing.",
        points: [
          "Ask several contractors to quote, compare side by side",
          "Accept a quote and the works order is raised",
          "Approval limits, with the CEO deciding larger amounts",
          "Invoices checked against the order, over 10% flagged",
        ],
      },
      {
        title: "Compliance and inspections",
        summary: "Nothing slips past a renewal date.",
        points: [
          "Compliance register, contracts and insurance renewals",
          "Monthly site inspections with photos, issues become jobs",
          "Asset register, maintenance calendar and key dates",
          "Fire list showing who needs help to leave",
        ],
      },
      {
        title: "Residents, letters and reporting",
        summary: "Clear communication, in your own branding.",
        points: [
          "Notice boards and complaints with a full timeline",
          "Mail merge letters, statements of account in PDF and Excel",
          "Client packs, and every download in your own branding",
          "A sealed change record: who changed what, from what, to what, and when",
        ],
      },
    ],
    audiencesIntro:
      "Every person signs in to their own account and sees only what they should. The rules live in the database itself, not just the screen.",
    audiences: [
      {
        title: "Your team",
        subtitle: "Managers, account managers, CEO",
        points: [
          "A portfolio view of every building and what needs attention",
          "Invoice and works order approvals in one list",
          "Team page to assign buildings in seconds",
          "Inbox per building, connected to Outlook",
          "Phone alerts for anything urgent",
        ],
      },
      {
        title: "Leaseholders and tenants",
        subtitle: "Your residents",
        points: [
          "Their balance, statement and demands to download",
          "How their service charge is worked out, by schedule",
          "What they owe by fund",
          "Notices, and complaints they can follow step by step",
          "Tenants never see money",
        ],
      },
      {
        title: "Contractors",
        subtitle: "Your supply chain",
        points: [
          "Quote requests to price, or decline with a reason",
          "Accept jobs, book visits, update progress",
          "Photos and sign off when the job is done",
          "Send invoices and see when they are paid",
          "Keep insurance and certificates up to date",
        ],
      },
    ],
    pillars: [
      {
        title: "Secure by design",
        text: "Row level security on every table, approval limits enforced by the database, and a change record that cannot be edited.",
      },
      {
        title: "Works anywhere",
        text: "Computer, tablet and phone, installable as an app, with iPhone and Android versions ready.",
      },
      {
        title: "Grows with you",
        text: "Built for many companies on one platform, each seeing only its own buildings and data.",
      },
    ],
    cta: {
      title: "See it running on your buildings.",
      text: "Book a live demo and we will walk you through the platform with sample data, then plan your move across.",
    },
    tiers: [
      {
        id: "starter",
        name: "Starter",
        employees: "1 to 5 employees",
        minEmployees: 1,
        maxEmployees: 5,
        description: "For small managing agents and independent block managers.",
      },
      {
        id: "team",
        name: "Team",
        employees: "6 to 20 employees",
        minEmployees: 6,
        maxEmployees: 20,
        description: "For growing agencies taking on more buildings and staff.",
      },
      {
        id: "business",
        name: "Business",
        employees: "21 to 50 employees",
        minEmployees: 21,
        maxEmployees: 50,
        description: "For established firms running accounts, works and compliance teams.",
      },
      {
        id: "enterprise",
        name: "Enterprise",
        employees: "51+ employees",
        minEmployees: 51,
        maxEmployees: null,
        description: "For large portfolios that need a tailored setup, migration and support.",
      },
    ],
  },
];

export function getSystem(slug: string) {
  return systems.find((s) => s.slug === slug);
}
