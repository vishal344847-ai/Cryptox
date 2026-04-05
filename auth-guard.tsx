"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { readSession } from "@/lib/auth-storage";

type AuthGuardProps = {
  children: ReactNode;
};

const protectedRoutes = ["/dashboard", "/markets", "/offers", "/wallet", "/profile", "/admin", "/notifications"];

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const requiresAuth = protectedRoutes.some((route) => pathname.startsWith(route));

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const session = readSession();
      setHasSession(Boolean(session));
      setIsMounted(true);

      if (requiresAuth && !session) {
        router.replace("/login");
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [pathname, requiresAuth, router]);

  if (!isMounted || (requiresAuth && !hasSession)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,_#07131f_0%,_#10273f_100%)] px-6 text-white">
        <div className="rounded-[1.75rem] border border-white/10 bg-white/6 px-8 py-6 text-center backdrop-blur">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-200">
            CryptoX
          </p>
          <p className="mt-3 text-lg font-semibold">Loading secure workspace...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
