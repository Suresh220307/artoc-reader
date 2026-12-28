export default function Loading() {
  return (
    <div className="reader">
      <header className="reader-bar" aria-hidden="true" />
      <main className="reader-main">
        <div className="skeleton" aria-label="Loading chapter">
          <div className="sk sk-title" />
          <div className="sk sk-sub" />
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="sk sk-line" />
          ))}
        </div>
      </main>
    </div>
  );
}
