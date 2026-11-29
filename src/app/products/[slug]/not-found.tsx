import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="flex flex-col items-center justify-center section-y text-center">
      <div
        className="stack items-center"
        style={{ "--stack": "1.5rem" } as React.CSSProperties}
      >
        <p className="eyebrow text-ink-mute">404</p>
        <h1 className="display-md">Product not found</h1>
        <p className="text-base text-ink-soft max-w-sm">
          The piece you&apos;re looking for may have sold out or moved. Browse
          our latest collection instead.
        </p>
        <Link href="/" className="btn">
          Back to shop
        </Link>
      </div>
    </main>
  );
}
