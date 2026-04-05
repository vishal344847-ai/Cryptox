export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(247,181,0,0.14),_transparent_32%),linear-gradient(135deg,_#04121f_0%,_#0a1f35_48%,_#102b45_100%)] px-6 py-8 text-white md:px-10">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-5 py-3 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-amber-300">
              PakCrypto P2P
            </p>
            <h1 className="text-lg font-semibold text-white">
              Pakistan-focused crypto marketplace MVP
            </h1>
          </div>
          <div className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-200">
            Phase 1 in progress
          </div>
        </div>

        <section className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/8 p-8 shadow-2xl shadow-black/30 backdrop-blur">
            <p className="mb-4 text-sm uppercase tracking-[0.35em] text-sky-200">
              Trade with confidence
            </p>
            <h2 className="max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
              Build the first version of a premium P2P crypto app for Pakistan.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 md:text-lg">
              This starter dashboard gives us the product direction, tone, and
              first-screen structure for the marketplace. Next we will connect
              it to real login, offers, and wallet data.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                className="rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
                href="/signup"
              >
                Create account
              </a>
              <a
                className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                href="/dashboard"
              >
                Open dashboard
              </a>
            </div>
          </div>

          <div className="grid gap-4">
            <article className="rounded-[1.75rem] border border-white/10 bg-slate-950/50 p-6">
              <p className="text-sm text-slate-300">Estimated launch markets</p>
              <p className="mt-3 text-3xl font-semibold">PKR / USDT</p>
              <p className="mt-2 text-sm text-emerald-300">
                P2P-first strategy for MVP
              </p>
            </article>
            <article className="rounded-[1.75rem] border border-white/10 bg-slate-950/50 p-6">
              <p className="text-sm text-slate-300">Core trust layer</p>
              <p className="mt-3 text-2xl font-semibold">Escrow + KYC + Admin</p>
              <p className="mt-2 text-sm text-slate-300">
                The foundation for safer user-to-user trading
              </p>
            </article>
            <article className="rounded-[1.75rem] border border-white/10 bg-amber-400/12 p-6">
              <p className="text-sm text-amber-100">What we build next</p>
              <p className="mt-3 text-2xl font-semibold text-white">
                Login, dashboard, offers
              </p>
              <p className="mt-2 text-sm text-slate-200">
                This project is now ready for feature-by-feature development.
              </p>
            </article>
          </div>
        </section>

        <section
          id="modules"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          {[
            ["User accounts", "Signup, login, profile, and verification flow."],
            ["Wallet overview", "PKR and crypto balances with transaction history."],
            ["P2P offers", "Buy and sell listings with trade request actions."],
            ["Admin control", "Manage users, offers, disputes, and reports."],
          ].map(([title, description]) => (
            <article
              key={title}
              className="rounded-[1.5rem] border border-white/10 bg-white/6 p-5 backdrop-blur"
            >
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-200">
                {description}
              </p>
            </article>
          ))}
        </section>

        <section
          id="roadmap"
          className="rounded-[2rem] border border-white/10 bg-slate-950/45 p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-sky-200">
                Development roadmap
              </p>
              <h2 className="mt-3 text-3xl font-semibold">
                What we are building first
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-slate-300">
              We are not trying to copy a full exchange on day one. We are
              building a clean, expandable MVP that can grow safely.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              "Frontend dashboard and landing page",
              "Backend API structure",
              "Authentication system",
              "P2P marketplace screens",
              "Admin panel foundation",
              "Database and trade models",
            ].map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-4 rounded-2xl border border-white/8 bg-white/5 px-4 py-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 font-semibold text-slate-950">
                  {index + 1}
                </div>
                <p className="text-sm font-medium text-slate-100">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            ["Fast onboarding", "Simple signup screen for the first MVP users."],
            ["Visible balances", "A clean dashboard that feels like a real product."],
            ["P2P discovery", "Offer browsing page for buy and sell activity."],
          ].map(([title, text]) => (
            <div
              key={title}
              className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-5"
            >
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{text}</p>
            </div>
          ))}
        </section>
      </section>
    </main>
  );
}
