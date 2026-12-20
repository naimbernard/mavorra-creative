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

export interface System {
  slug: string;
  name: string;
  eyebrow: string;
  tagline: string;
  description: string;
  features: string[];
  tiers: SystemTier[];
}

export const systems: System[] = [
  {
    slug: "property-management",
    name: "Property Management System",
    eyebrow: "Property management",
    tagline: "Run your whole portfolio from one place.",
    description:
      "A complete property management system for landlords, letting agents and property managers. Keep properties, tenants, rent and maintenance organised in one clean dashboard, so your team spends less time chasing and more time growing.",
    features: [
      "Properties, units and portfolio overview",
      "Tenant and lease records",
      "Rent tracking and payment reminders",
      "Maintenance requests and job tracking",
      "Documents stored securely in one place",
      "Reports and dashboards for your team",
    ],
    tiers: [
      {
        id: "starter",
        name: "Starter",
        employees: "1 to 5 employees",
        minEmployees: 1,
        maxEmployees: 5,
        description: "For independent landlords and small teams getting organised.",
      },
      {
        id: "team",
        name: "Team",
        employees: "6 to 20 employees",
        minEmployees: 6,
        maxEmployees: 20,
        description: "For growing agencies managing more properties and people.",
      },
      {
        id: "business",
        name: "Business",
        employees: "21 to 50 employees",
        minEmployees: 21,
        maxEmployees: 50,
        description: "For established firms that need structure across departments.",
      },
      {
        id: "enterprise",
        name: "Enterprise",
        employees: "51+ employees",
        minEmployees: 51,
        maxEmployees: null,
        description: "For large portfolios that need a tailored setup and support.",
      },
    ],
  },
];

export function getSystem(slug: string) {
  return systems.find((s) => s.slug === slug);
}
