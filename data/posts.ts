// ---------------------------------------------------------------------------
// BLOG: "The Fortnight"
// One numbered post every two weeks, shown on /blog. Add a post by adding an
// entry to `posts` below. No component changes needed.
//
// Scheduling: a post goes live by itself on `publishAt` (UK time, within about
// an hour). Until then it is hidden on the live site, but visible in local
// development and on Vercel preview deployments so it can be read first.
//
// Example:
//   {
//     slug: "short-search-friendly-title",
//     issue: 1,
//     title: "What the reader sees",
//     seoTitle: "What people type into Google",       // optional
//     description: "One or two sentences for Google and the blog page.",
//     topic: "Ramadan 2027",
//     publishAt: "2027-01-08",
//     youtubeId: "abc123def45",                       // optional video at the top
//     body: [
//       { type: "p", text: "Text with **bold** and [a link](/contact)." },
//       { type: "h2", text: "A section heading" },
//       { type: "list", items: ["One", "Two"] },
//       { type: "take", text: "Naim's own opinion, in his words." },
//     ],
//     sources: [{ label: "Where a fact came from", href: "https://…" }],
//   }
// ---------------------------------------------------------------------------

export type PostBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  /** The signature block: Naim's own view, in his words. */
  | { type: "take"; text: string }
  | { type: "image"; src: string; alt: string; width: number; height: number; caption?: string }
  | { type: "video"; youtubeId: string; title: string };

export interface Post {
  slug: string;
  issue: number;
  title: string;
  seoTitle?: string;
  description: string;
  /** Short label shown on the card. */
  topic: string;
  /** YYYY-MM-DD, goes live from midnight UK time. */
  publishAt: string;
  updatedAt?: string;
  youtubeId?: string;
  body: PostBlock[];
  sources?: { label: string; href: string }[];
}

export const blogAuthor = "Naim Bernard";

export const posts: Post[] = [];
