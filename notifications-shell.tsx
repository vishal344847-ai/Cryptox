"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { apiRequest } from "@/lib/api";
import { readSession } from "@/lib/auth-storage";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  tone: string;
  category: string;
  createdAt: string;
};

const categoryOrder = ["all", "trade", "wallet", "kyc", "support", "p2p", "account"];

export function NotificationsShell() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [error, setError] = useState("");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    const frameId = window.requestAnimationFrame(() => {
      const session = readSession();

      if (!session) {
        if (active) {
          setIsReady(true);
        }
        return;
      }

      void apiRequest(`/api/notifications?userId=${session.user.id}`)
        .then((result) => {
          if (!active) {
            return;
          }

          setNotifications(result.notifications);
          setError("");
          setIsReady(true);
        })
        .catch((requestError) => {
          if (!active) {
            return;
          }

          setError(
            requestError instanceof Error
              ? requestError.message
              : "Notifications could not be loaded."
          );
          setIsReady(true);
        });
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  const filteredNotifications = useMemo(() => {
    if (activeCategory === "all") {
      return notifications;
    }

    return notifications.filter((item) => item.category === activeCategory);
  }, [activeCategory, notifications]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0d2135_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(247,181,0,0.18),_transparent_34%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.02))] p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-amber-300">
                Notification center
              </p>
              <h1 className="mt-3 text-4xl font-semibold md:text-5xl">
                Har important update aik jagah.
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200">
                Exchange-level product mein wallet, trades, KYC, support, aur
                account alerts structured categories ke saath nazar aane chahiye.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="rounded-full border border-white/10 px-4 py-3 text-sm text-slate-100 transition hover:border-amber-300/35 hover:bg-white/5"
            >
              Back to dashboard
            </Link>
          </div>
        </section>

        <SectionCard eyebrow="Filters" title="Notification categories">
          <div className="flex flex-wrap gap-3">
            {categoryOrder.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  activeCategory === category
                    ? "bg-amber-400 font-semibold text-slate-950"
                    : "border border-white/10 bg-slate-950/40 text-slate-200 hover:bg-white/5"
                }`}
              >
                {category === "all" ? "All" : category}
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Feed" title="Latest alerts">
          {!isReady ? (
            <p className="text-sm text-slate-300">Loading notifications...</p>
          ) : null}
          {error ? (
            <p className="rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          ) : null}
          <div className="space-y-3">
            {filteredNotifications.map((item) => (
              <article
                key={item.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-sky-200">
                      {item.category}
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-white">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      {item.body}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-amber-200">
                      {item.tone}
                    </span>
                    <p className="mt-3 text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </article>
            ))}
            {isReady && filteredNotifications.length === 0 ? (
              <p className="text-sm text-slate-300">
                Is category mein abhi koi notification nahi hai.
              </p>
            ) : null}
          </div>
        </SectionCard>
      </div>
    </main>
  );
}
