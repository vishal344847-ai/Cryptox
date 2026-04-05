"use client";

import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/auth-storage";

export function LogoutButton() {
  const router = useRouter();

  function handleLogout() {
    clearSession();
    router.push("/login");
  }

  return (
    <button
      className="rounded-full border border-rose-300/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-400/20"
      onClick={handleLogout}
      type="button"
    >
      Logout
    </button>
  );
}
