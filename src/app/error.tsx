"use client";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="container-page section-y stack">
      <h1>We couldn’t load this page</h1>
      <p>Please check your connection and try again.</p>
      <button className="btn self-start" onClick={retry}>
        Try again
      </button>
    </main>
  );
}
