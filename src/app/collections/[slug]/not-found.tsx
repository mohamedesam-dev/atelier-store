import Link from "next/link";

export default function CollectionNotFound() {
  return (
    <main className="flex flex-col items-center justify-center section-y text-center">
      <div
        className="stack items-center"
        style={{ "--stack": "1.5rem" } as React.CSSProperties}
      >
        <p className="eyebrow text-ink-mute">404</p>
        <h1 className="display-md">Collection not found</h1>
        <p className="text-base text-ink-soft max-w-sm">
          We couldn&apos;t find that collection. It may have been removed or the
          link might be incorrect.
        </p>
        <Link href="/" className="btn">
          Back to shop
        </Link>
      </div>
    </main>
  );
}
