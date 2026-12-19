export const metadata = { title: "Search — Atelier", robots: { index: false } };
export default function Search() {
  return (
    <main className="container-prose section-y">
      <h1>Search</h1>
      <form action="/products" role="search" className="stack mt-8">
        <label htmlFor="q" className="eyebrow">
          Product or category
        </label>
        <input id="q" name="q" type="search" required maxLength={100} />
        <button className="btn btn-primary">Search</button>
      </form>
    </main>
  );
}
