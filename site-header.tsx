"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readSession } from "@/lib/auth-storage";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/login", label: "Login" },
  { href: "/signup", label: "Signup" },
];

const appLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/markets", label: "Markets" },
  { href: "/offers", label: "P2P Offers" },
  { href: "/wallet", label: "Wallet" },
  { href: "/profile", label: "Profile" },
  { href: "/notifications", label: "Notifications" },
];

export function SiteHeader() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const session = readSession();
      setIsAdmin(
        Boolean(session?.user.role && ["admin", "support"].includes(session.user.role))
      );
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const links = isAdmin
    ? [...publicLinks, ...appLinks, { href: "/admin", label: "Admin" }]
    : [...publicLinks, ...appLinks];

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/75 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4 md:px-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 font-bold text-slate-950">
            PK
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-amber-300">
              CryptoX
            </p>
            <p className="text-sm text-slate-200">P2P trading MVP</p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center justify-end gap-2 text-sm text-slate-200">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-white/10 px-4 py-2 transition hover:border-amber-300/40 hover:bg-white/10"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
