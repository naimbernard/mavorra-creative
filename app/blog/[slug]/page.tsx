import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { PostBody, PostVideo } from "@/components/blog/PostBody";
import { blogAuthor } from "@/data/posts";
import { siteConfig } from "@/data/site";
import { formatPostDate, getVisiblePost, getVisiblePosts, isScheduled, issueLabel, readingMinutes } from "@/lib/blog";
import { blogPostingJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";

// Rendered per request: a cached "not found" for a scheduled post would
// otherwise keep its 404 status after the post's date arrives.
export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props): Metadata {
  const post = getVisiblePost(params.slug);
  if (!post) return {};
  const title = post.seoTitle ?? post.title;
  const { description } = post;
  return {
    title,
    description,
    authors: [{ name: blogAuthor }],
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blog/${post.slug}`,
      publishedTime: post.publishAt,
      modifiedTime: post.updatedAt ?? post.publishAt,
      authors: [blogAuthor],
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
  };
}

export default function BlogPostPage({ params }: Props) {
  const post = getVisiblePost(params.slug);
  if (!post) notFound();

  const all = getVisiblePosts();
  const next = all[all.findIndex((p) => p.slug === post.slug) + 1] ?? all.find((p) => p.slug !== post.slug);
  const jsonLd = [
    blogPostingJsonLd(post),
    breadcrumbJsonLd([
      { name: "Blog", url: "/blog" },
      { name: post.title, url: `/blog/${post.slug}` },
    ]),
  ];

  return (
    <article>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header data-header-theme="dark" className="bg-ink pb-16 pt-36 text-cream sm:pb-24 sm:pt-44">
        <Container>
          <Link href="/blog" className="text-sm text-cream/70 transition-colors hover:text-gold">
            ← The Fortnight
          </Link>
          <p className="mt-10 flex flex-wrap gap-x-4 gap-y-1 text-xs uppercase font-tracking-wide text-gold-light">
            <span>{issueLabel(post.issue)}</span>
            <span>{post.topic}</span>
          </p>
          <h1 className="mt-5 max-w-5xl text-balance font-serif text-4xl leading-[1.08] sm:text-6xl lg:text-7xl">
            {post.title}
          </h1>
          <p className="mt-8 text-sm text-cream/65">
            By {blogAuthor} · {isScheduled(post) ? "Scheduled for " : ""}
            <time dateTime={post.publishAt}>{formatPostDate(post.publishAt)}</time> ·{" "}
            {readingMinutes(post)} min read
          </p>
        </Container>
      </header>

      <div data-header-theme="light" className="bg-cream py-16 sm:py-24">
        <Container>
          <div className="mx-auto max-w-[720px]">
            {post.youtubeId ? (
              <div className="mb-12">
                <PostVideo youtubeId={post.youtubeId} title={post.title} />
              </div>
            ) : null}
            <PostBody blocks={post.body} />

            {post.sources?.length ? (
              <div className="mt-14 border-t border-ink/10 pt-6 text-sm text-ink/65">
                <h2 className="font-serif text-2xl text-ink">What our opinion is based on</h2>
                <p className="mt-2">Read the originals and make up your own mind.</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {post.sources.map((s) => (
                    <li key={s.href}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-gold-dark">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Container>
      </div>

      <section data-header-theme="dark" className="border-b border-cream/10 bg-ink py-20 text-cream sm:py-28">
        <Container className="flex flex-col items-start justify-between gap-10 sm:flex-row sm:items-end">
          {next ? (
            <div>
              <p className="text-xs uppercase font-tracking-wide text-cream/60">Read next</p>
              <Link
                href={`/blog/${next.slug}`}
                className="mt-4 block max-w-3xl text-balance font-serif text-3xl leading-tight transition-colors hover:text-gold sm:text-5xl"
              >
                {next.title} →
              </Link>
            </div>
          ) : (
            <p className="max-w-2xl text-balance font-serif text-3xl leading-tight sm:text-5xl">
              Want this done for your business?
            </p>
          )}
          <Button href="/contact" variant="outline" tone="onDark">
            Start a project
          </Button>
        </Container>
      </section>
    </article>
  );
}
