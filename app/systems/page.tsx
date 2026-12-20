import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SystemShowcase } from "@/components/systems/SystemShowcase";
import { systems } from "@/data/systems";

const title = "Systems, Business Software Built by Mavorra";
const description =
  "Ready-made business systems developed by Mavorra Creative, including a block and property management platform for UK managing agents, priced by team size. Choose your plan and enquire for a quote.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/systems" },
  openGraph: {
    title: "Systems, Mavorra Creative",
    description,
    url: "/systems",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.png"],
  },
};

export default function SystemsPage() {
  return (
    <div data-header-theme="light" className="bg-cream pb-28 pt-36 sm:pt-44">
      <Container>
        <header className="max-w-3xl">
          <p className="mb-4 text-xs uppercase font-tracking-wide text-gold-dark">Systems</p>
          <h1 className="text-balance font-serif text-5xl leading-[1.08] text-ink sm:text-6xl lg:text-7xl">
            Systems built to run your business.
          </h1>
          <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-ink/65 sm:text-lg">
            Software we&rsquo;ve designed and developed in house, ready to set up
            for your team. Pricing is based on the size of your team: pick your
            plan, tell us how many employees you have, and we&rsquo;ll get back to
            you with a quote.
          </p>
        </header>
      </Container>

      <div className="mt-20 flex flex-col gap-24 sm:mt-28 sm:gap-32">
        {systems.map((system, i) => (
          <SystemShowcase key={system.slug} system={system} index={i} />
        ))}
      </div>
    </div>
  );
}
