import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { formatPostDate, getVisiblePosts, isScheduled, issueLabel, readingMinutes } from "@/lib/blog";
import type { Post } from "@/data/posts";

// Re-check hourly so scheduled posts appear on their date without a redeploy.
export const revalidate = 3600;

const title = "Blog, The Fortnight";
const description =
  "Considered opinion on marketing, websites and systems from Mavorra Creative, published every two weeks for ambitious businesses in the UK, Ghana, the US and the GCC.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "The Fortnight, Mavorra Creative",
    description,
    url: "/blog",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

function Meta({ post }: { post: Post }) {
  return (
    <>
      {isScheduled(post) ? "Scheduled for " : ""}
      <time dateTime={post.publishAt}>{formatPostDate(post.publishAt)}</time> ·{" "}
      {readingMinutes(post)} min read
    </>
  );
}

export default function BlogPage() {
  const [latest, ...older] = getVisiblePosts();

  return (
    <div data-header-theme="light" className="bg-cream pb-28 pt-36 sm:pt-44">
      <Container>
        <header className="max-w-3xl">
          <p className="mb-4 text-xs uppercase font-tracking-wide text-gold-dark">Blog</p>
          <h1 className="text-balance font-serif text-5xl leading-[1.08] text-ink sm:text-6xl lg:text-7xl">
            The Fortnight.
          </h1>
          <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-ink/65 sm:text-lg">
            Considered opinion for ambitious businesses, published every two weeks. What is coming,
            what it means for you, and how we would handle it.
          </p>
        </header>

        {latest ? (
          <Link
            href={`/blog/${latest.slug}`}
            className="group mt-16 block rounded-sm bg-ink p-8 text-cream sm:mt-20 sm:p-12 lg:p-16"
          >
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs uppercase font-tracking-wide text-gold-light">
              <span>{issueLabel(latest.issue)}</span>
              <span>{latest.topic}</span>
            </p>
            <h2 className="mt-6 max-w-4xl text-balance font-serif text-4xl leading-[1.1] transition-colors group-hover:text-gold-light sm:text-5xl lg:text-6xl">
              {latest.title}
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream/70 sm:text-lg">
              {latest.description}
            </p>
            <p className="mt-10 flex flex-wrap items-center justify-between gap-4 text-sm text-cream/60">
              <span>
                <Meta post={latest} />
              </span>
              <span className="font-semibold text-cream">Read the latest →</span>
            </p>
          </Link>
        ) : (
          <div className="mt-16 rounded-sm border border-ink/10 p-8 sm:mt-20 sm:p-12">
            <h2 className="font-serif text-3xl text-ink">The first post is on its way.</h2>
            <p className="mt-3 text-ink/65">
              Got a question you&rsquo;d like answered in it?{" "}
              <Link href="/contact" className="text-gold-dark underline underline-offset-4 hover:text-gold">
                Send it to us
              </Link>
              .
            </p>
          </div>
        )}

        {older.length ? (
          <ul className="mt-12 border-t border-ink/10 sm:mt-16">
            {older.map((post) => (
              <li key={post.slug} className="border-b border-ink/10">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group grid grid-cols-1 gap-3 py-8 sm:grid-cols-[8rem_1fr] sm:gap-8 sm:py-10"
                >
                  <span className="font-serif text-2xl text-gold-dark">{issueLabel(post.issue)}</span>
                  <span>
                    <span className="block text-xs uppercase font-tracking-wide text-ink/60">{post.topic}</span>
                    <h2 className="mt-2 text-balance font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-gold-dark sm:text-3xl">
                      {post.title}
                    </h2>
                    <span className="mt-3 block max-w-2xl leading-relaxed text-ink/65">{post.description}</span>
                    <span className="mt-4 block text-sm text-ink/60">
                      <Meta post={post} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </Container>
    </div>
  );
}
