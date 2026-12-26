"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { systems } from "@/data/systems";
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion";

/** Titles only, on purpose: the detail is saved for the enquiry. */
export function Systems() {
  return (
    <section data-header-theme="light" className="bg-cream pb-24 sm:pb-32">
      <Container>
        <SectionHeading
          eyebrow="Systems"
          title="Software to run the business you win."
          description="Designed and built in house by Mavorra, and priced by the size of your team."
        />

        <motion.ul
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-14 flex flex-col gap-6 sm:mt-20"
        >
          {systems.map((system) => (
            <motion.li
              key={system.slug}
              variants={fadeUp}
              className="flex flex-col items-start justify-between gap-10 rounded-sm bg-ink p-8 text-cream sm:p-12 lg:flex-row lg:items-end lg:p-16"
            >
              <div>
                <p className="text-xs uppercase font-tracking-wide text-gold-light">
                  {system.eyebrow}
                </p>
                <h3 className="mt-5 text-balance font-serif text-4xl leading-[1.08] sm:text-6xl">
                  {system.name}
                </h3>
              </div>
              <Button href={`/systems#${system.slug}-plans`} variant="solid" tone="onDark">
                Enquire now
              </Button>
            </motion.li>
          ))}
        </motion.ul>
      </Container>
    </section>
  );
}
