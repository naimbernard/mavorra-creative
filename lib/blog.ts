import { posts, type Post } from "@/data/posts";

const showScheduled =
  process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";

/** Today's date in the UK as YYYY-MM-DD, comparable with `publishAt`. */
function todayInUk() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isScheduled(post: Post) {
  return post.publishAt > todayInUk();
}

/** Posts visitors may see right now, newest first. */
export function getVisiblePosts(): Post[] {
  return posts
    .filter((p) => showScheduled || !isScheduled(p))
    .sort((a, b) => b.publishAt.localeCompare(a.publishAt) || b.issue - a.issue);
}

export function getVisiblePost(slug: string) {
  return getVisiblePosts().find((p) => p.slug === slug);
}

export function formatPostDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const issueLabel = (n: number) => `No. ${String(n).padStart(2, "0")}`;

export function readingMinutes(post: Post) {
  const words = post.body
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : ""))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
