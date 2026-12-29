"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "@/components/icons";

/**
 * The small-screen menu. A <details> element, so it opens without JavaScript.
 * With JavaScript it also closes when a link is followed, on Escape and on a
 * tap outside: the header lives in the root layout and is not re-mounted on
 * client-side navigation, so an open menu would otherwise stay over the new page.
 */
export function HeaderMenu({ links }: { links: ReadonlyArray<readonly [href: string, label: string]> }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const close = () => {
      if (ref.current) ref.current.open = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !ref.current?.open) return;
      close();
      ref.current.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <details ref={ref} className="group relative lg:hidden">
      <summary className="btn-night cursor-pointer list-none px-3 [&::-webkit-details-marker]:hidden" aria-label="Menu">
        <MenuIcon />
      </summary>
      <nav aria-label="Menu" className="card absolute top-full right-0 mt-2 w-64 p-2 shadow-(--shadow-lift)">
        <ul>
          {links.map(([href, label]) => (
            <li key={href}>
              {/* Closing here as well covers a tap on the page you are already on, where the pathname does not change. */}
              <Link
                href={href}
                onClick={() => {
                  if (ref.current) ref.current.open = false;
                }}
                className="flex min-h-11 items-center rounded-lg px-3 font-medium text-ink hover:bg-teal-tint"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
