import { siteConfig } from "@/data/site";
import { services } from "@/data/services";
import type { Project } from "@/data/projects";
import { blogAuthor, type Post } from "@/data/posts";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo/mavorra-logo-dark.png`,
    image: `${siteConfig.url}/og-image.png`,
    description: siteConfig.description,
    email: siteConfig.email,
    telephone: siteConfig.phone,
    areaServed: [
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Ghana" },
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "Qatar" },
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Country", name: "Saudi Arabia" },
      { "@type": "Country", name: "Kuwait" },
      { "@type": "Country", name: "Bahrain" },
      { "@type": "Country", name: "Oman" },
    ],
    serviceType: services.map((s) => s.title),
    sameAs: siteConfig.social.map((s) => s.href),
  };
}

export function creativeWorkJsonLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.seoDescription ?? project.summary,
    url: `${siteConfig.url}/work/${project.slug}`,
    image: `${siteConfig.url}${(project.heroImage ?? project.cover).src}`,
    creator: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    about: {
      "@type": "Thing",
      name: project.category,
    },
    keywords: project.services.join(", "),
    datePublished: `${project.year}-01-01`,
    locationCreated: {
      "@type": "Place",
      name: project.location,
    },
    areaServed: {
      "@type": "Country",
      name: project.region,
    },
  };
}

export function blogPostingJsonLd(post: Post) {
  const url = `${siteConfig.url}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    image: `${siteConfig.url}/og-image.png`,
    datePublished: post.publishAt,
    dateModified: post.updatedAt ?? post.publishAt,
    author: { "@type": "Person", name: blogAuthor, worksFor: { "@type": "Organization", name: siteConfig.name } },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/logo/mavorra-logo-dark.png` },
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteConfig.url}${item.url}`,
    })),
  };
}
