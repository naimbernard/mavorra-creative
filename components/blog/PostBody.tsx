import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { blogAuthor, type PostBlock } from "@/data/posts";

const linkClasses =
  "text-gold-dark underline underline-offset-4 transition-colors hover:text-gold";

/** Renders **bold** and [label](href) inside post text. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (!link) return part;
    const [, label, href] = link;
    return href.startsWith("/") ? (
      <Link key={i} href={href} className={linkClasses}>
        {label}
      </Link>
    ) : (
      <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={linkClasses}>
        {label}
      </a>
    );
  });
}

export function PostVideo({ youtubeId, title }: { youtubeId: string; title: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-sm bg-ink">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
        title={title}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}

export function PostBody({ blocks }: { blocks: PostBlock[] }) {
  return (
    <div className="flex flex-col gap-6 text-[17px] leading-[1.75] text-ink/75 sm:text-lg sm:leading-[1.75]">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "p":
            return <p key={i}>{inline(block.text)}</p>;
          case "h2":
            return (
              <h2
                key={i}
                className="mt-8 text-balance font-serif text-3xl leading-tight text-ink sm:text-4xl"
              >
                {block.text}
              </h2>
            );
          case "list": {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List
                key={i}
                className={`flex flex-col gap-3 pl-6 marker:text-gold-dark ${
                  block.ordered ? "list-decimal" : "list-disc"
                }`}
              >
                {block.items.map((item) => (
                  <li key={item} className="pl-2">
                    {inline(item)}
                  </li>
                ))}
              </List>
            );
          }
          case "take":
            return (
              <aside key={i} className="my-6 rounded-sm bg-ink p-8 text-cream sm:p-10">
                <p className="text-xs uppercase font-tracking-wide text-gold-light">
                  {blogAuthor.split(" ")[0]}&rsquo;s take
                </p>
                <p className="mt-4 font-serif text-2xl leading-snug sm:text-3xl sm:leading-snug">
                  {block.text}
                </p>
              </aside>
            );
          case "image":
            return (
              <figure key={i} className="my-4">
                <Image
                  src={block.src}
                  alt={block.alt}
                  width={block.width}
                  height={block.height}
                  sizes="(min-width: 768px) 720px, 90vw"
                  className="h-auto w-full rounded-sm"
                />
                {block.caption ? (
                  <figcaption className="mt-3 text-sm text-ink/60">{block.caption}</figcaption>
                ) : null}
              </figure>
            );
          case "video":
            return <PostVideo key={i} youtubeId={block.youtubeId} title={block.title} />;
        }
      })}
    </div>
  );
}
