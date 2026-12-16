import Link from "next/link";
import Icon from "@/app/ui/Icon";
import { fmtPostDate, type Category, type Post } from "../posts";
import s from "../blog.module.css";

const TONE: Record<Category, string> = {
  "Resolving tax debt": s.cvBlue,
  "Your rights with the IRS": s.cvMint,
  "Deductions & income": s.cvSky,
};

/** Typographic cover — a real figure from the article on a color block. No photos. */
export function PostCover({ post, size = "md", dark = false }: { post: Post; size?: "md" | "lg"; dark?: boolean }) {
  const long = post.cover.big.length > 9;
  return (
    <div className={`${s.cover} ${dark ? s.cvDark : TONE[post.category]} ${size === "lg" ? s.coverLg : ""}`} aria-hidden="true">
      <span className={s.cvCat}>{post.category}</span>
      <div>
        <div className={`${s.cvBig} ${long ? s.cvBigLong : ""}`}>{post.cover.big}</div>
        <div className={s.cvCap}>{post.cover.caption}</div>
      </div>
    </div>
  );
}

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className={s.card}>
      <Link href={`/blog/${post.slug}`} className={s.cardLink}>
        <PostCover post={post} />
        <div className={s.cardBody}>
          <div className={s.meta}>
            <span className="mono">{fmtPostDate(post.date)}</span>
            <span>{post.readingTime} min read</span>
          </div>
          <h3 className="h4">{post.title}</h3>
          <p className={s.cardEx}>{post.excerpt}</p>
          <span className={s.more}>
            Read article <Icon name="arrow" />
          </span>
        </div>
      </Link>
    </article>
  );
}
