"use client";
import { useEffect, useRef } from "react";
import { BagLink } from "./bag";
import Link from "next/link";
import { navLinks } from "@/lib/catalog";

export function SiteHeader() {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (menu.current && !menu.current.contains(event.target as Node))
        menu.current.open = false;
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  return (
    <>
      <a
        href="#main"
        className="fixed top-0 left-0 sr-only-focusable label-caps bg-ink text-paper z-50 p-3"
      >
        Skip to content
      </a>

      <div className="bg-ink text-paper">
        <p className="eyebrow container-page py-2.5 text-center">
          Complimentary shipping &amp; returns on every order
        </p>
      </div>

      <header className="border-b-hairline bg-paper sticky top-0 z-40">
        <div
          className="container-page grid grid-cols-[1fr_auto_1fr] items-center"
          style={{ height: "var(--header-height)" }}
        >
          {/* Left: mobile menu + desktop primary nav */}
          <div className="flex items-center gap-8">
            <details
              className="group xl:hidden"
              ref={menu}
              onKeyDown={(event) => {
                if (event.key === "Escape" && menu.current) {
                  menu.current.open = false;
                  menu.current.querySelector("summary")?.focus();
                }
              }}
              onBlur={(event) => {
                // WebKit can blur the summary with a null target before the link click.
                if (
                  event.relatedTarget &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  event.currentTarget.open = false;
              }}
            >
              <summary className="label-caps py-3 cursor-pointer list-none">
                Menu
              </summary>
              <nav
                aria-label="Mobile"
                onClick={(event) => {
                  if ((event.target as Element).closest("a") && menu.current)
                    menu.current.open = false;
                }}
                className="bg-paper border-b-hairline absolute max-h-[70svh] overflow-y-auto inset-x-0 top-full px-(--gutter) pb-8 pt-4"
              >
                <ul
                  className="stack"
                  style={{ "--stack": "0.25rem" } as React.CSSProperties}
                >
                  {[
                    ...navLinks,
                    { label: "All products", href: "/products" },
                    { label: "Collections", href: "/collections" },
                    { label: "Account", href: "/account" },
                    { label: "Search", href: "/search" },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="link-nav block py-3 text-xs"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>

            <nav aria-label="Primary" className="hidden xl:block">
              <ul className="flex items-center gap-6 2xl:gap-8">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-nav">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Center: wordmark */}
          <Link
            href="/"
            className="display-sm max-sm:text-[clamp(1.25rem,6vw,1.75rem)] text-center uppercase tracking-[0.3em]"
            aria-label="Atelier, home"
          >
            Atelier
          </Link>

          {/* Right: utilities */}
          <ul className="flex items-center justify-end gap-5 sm:gap-8">
            <li className="hidden sm:block">
              <Link href="/search" className="link-nav">
                Search
              </Link>
            </li>
            <li className="hidden sm:block">
              <Link href="/account" className="link-nav">
                Account
              </Link>
            </li>
            <li>
              <BagLink />
            </li>
          </ul>
        </div>
      </header>
    </>
  );
}
