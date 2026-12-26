import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { Services } from "@/components/home/Services";
import { Systems } from "@/components/home/Systems";
import { Packages } from "@/components/home/Packages";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Process } from "@/components/home/Process";
import { CtaBand } from "@/components/home/CtaBand";
import { organizationJsonLd } from "@/lib/jsonld";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
      />
      <Hero />
      <Marquee />
      <Services />
      <Systems />
      <FeaturedWork />
      <Packages />
      <Process />
      <CtaBand />
    </>
  );
}
