import { Newsletter } from "./newsletter";
import Link from "next/link";

const information: Record<string, string> = {
  "/help/contact": "A customer service address is not available yet.",
  "/help/shipping":
    "Shipping is complimentary on every order. Delivery dates are not yet available.",
  "/help/returns":
    "Returns are complimentary. Return instructions are not yet available.",
  "/help/care":
    "Check the care label on your piece for washing, drying and ironing instructions.",
  "/about/sustainability":
    "We work with small workshops and keep our collections tight.",
  "/careers": "There are no vacancies listed on this site.",
  "/legal/terms":
    "Checkout is unavailable. Adding a piece to your bag does not place an order or reserve stock.",
  "/legal/privacy":
    "Creating an account stores your name, email and sign-in information. Subscribing saves your email and the time of your request. A full privacy notice is pending.",
  "/legal/cookies":
    "This site uses cookies for your account session. Your shopping bag is saved in this browser’s local storage.",
};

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
      ["Craftsmanship", "/about#craft"],
      ["Collections", "/collections"],
      ["New Arrivals", "/new-arrivals"],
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
        <div
          className="stack max-w-sm"
          style={{ "--stack": "1.25rem" } as React.CSSProperties}
        >
          <p className="eyebrow">Stay in touch</p>
          <p className="display-sm">Letters from the atelier</p>
          <Newsletter />
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="eyebrow mb-5">{col.title}</p>
            <ul
              className="stack"
              style={{ "--stack": "0.75rem" } as React.CSSProperties}
            >
              {col.links.map(([label, href]) => (
                <li key={href}>
                  {information[href] ? (
                    <details>
                      <summary className="link-quiet cursor-pointer">
                        {label}
                      </summary>
                      <p className="text-ink-soft text-xs py-3">
                        {information[href]}
                      </p>
                    </details>
                  ) : (
                    <Link href={href} className="link-quiet">
                      {label}
                    </Link>
                  )}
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
