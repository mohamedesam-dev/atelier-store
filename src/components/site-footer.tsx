import Link from "next/link";

const columns = [
  {
    title: "Client Services",
    links: [
      ["Contact Us", "/help/contact"],
      ["Shipping", "/help/shipping"],
      ["Returns", "/help/returns"],
      ["Care Guide", "/help/care"],
    ],
  },
  {
    title: "The House",
    links: [
      ["Our Story", "/about"],
      ["Craftsmanship", "/about/craft"],
      ["Sustainability", "/about/sustainability"],
      ["Careers", "/careers"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Terms of Sale", "/legal/terms"],
      ["Privacy", "/legal/privacy"],
      ["Cookies", "/legal/cookies"],
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t-hairline mt-auto">
      <div className="container-page section-y grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="stack max-w-sm" style={{ "--stack": "1.25rem" } as React.CSSProperties}>
          <p className="eyebrow">Stay in touch</p>
          <p className="display-sm">Letters from the atelier</p>
          <form className="flex flex-col gap-3 sm:flex-row" action="#">
            <label htmlFor="footer-email" className="sr-only-focusable">
              Email address
            </label>
            <input
              id="footer-email"
              type="email"
              name="email"
              placeholder="Email address"
              autoComplete="email"
            />
            <button type="submit" className="btn btn-primary">
              Subscribe
            </button>
          </form>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="eyebrow mb-5">{col.title}</p>
            <ul className="stack" style={{ "--stack": "0.75rem" } as React.CSSProperties}>
              {col.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="link-quiet">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t-hairline">
        <p className="container-page text-ink-mute py-6 text-xs">
          &copy; Atelier. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
