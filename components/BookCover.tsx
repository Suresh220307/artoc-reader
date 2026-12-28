type Props = {
  title: string;
  author?: string;
  mark?: string;
};

/** A simple drawn cover. No cover image files are bundled. */
export default function BookCover({ title, author, mark = "回" }: Props) {
  return (
    <div className="cover-wrap">
      <div className="cover cover-art" role="img" aria-label={`Cover of ${title}`}>
        <span className="cover-art-frame" aria-hidden="true" />
        <span className="cover-art-mark serif" aria-hidden="true">
          {mark}
        </span>
        <span className="cover-art-title serif">{title}</span>
        {author && <span className="cover-art-author">{author}</span>}
      </div>
      <span className="cover-spine" aria-hidden="true" />
    </div>
  );
}
