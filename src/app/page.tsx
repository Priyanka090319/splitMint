import Link from "next/link";
import { Show } from "@clerk/nextjs";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Split,
  TrendingUp,
  Users,
} from "lucide-react";

export default async function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent)]"
        aria-hidden
      />
      <header className="relative z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-500/25">
              <Split className="h-5 w-5" strokeWidth={2.25} />
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              SplitMint
            </span>
          </div>
          <nav className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <Show when="signed-in">
              <Link
                href="/groups"
                className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
              >
                Groups
              </Link>
              <Link
                href="/groups"
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700"
              >
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Show>
            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700"
              >
                Sign up
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Show>
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-20 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Built for modern groups
            </p>
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Split bills without the{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                spreadsheet stress
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-slate-600">
              One place to track who paid what, settle balances, and keep every
              trip, household, and night out fair—clear numbers, zero awkward
              follow-ups.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4">
              <Show when="signed-in">
                <Link
                  href="/groups"
                  className="inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-full bg-indigo-600 px-8 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700"
                >
                  Open dashboard
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Show>
              <Show when="signed-out">
                <div className="flex w-full max-w-lg flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:justify-center">
                  <Link
                    href="/sign-up"
                    className="inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-full bg-indigo-600 px-8 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700"
                  >
                    Get Started
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link
                    href="/sign-in"
                    className="inline-flex h-12 min-w-[140px] items-center justify-center rounded-full border border-slate-200 bg-white px-6 text-base font-semibold text-slate-800 transition hover:border-indigo-200 hover:bg-indigo-50/50"
                  >
                    Sign in
                  </Link>
                  <p className="w-full text-center text-sm text-slate-500 sm:basis-full">
                    Email & password auth powered by Clerk.
                  </p>
                </div>
              </Show>
            </div>
          </div>

          <div className="mx-auto mt-20 grid w-full max-w-5xl gap-6 sm:grid-cols-3">
            {[
              {
                icon: Users,
                title: "Groups that scale",
                body: "Roommates, trips, or teams—see balances at a glance.",
              },
              {
                icon: TrendingUp,
                title: "Real-time clarity",
                body: "Know who owes whom before the tab closes.",
              },
              {
                icon: ShieldCheck,
                title: "Trust by design",
                body: "Transparent history with a premium, bank-grade feel.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/50 transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <item.icon className="h-5 w-5" strokeWidth={2} />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-slate-200/80 bg-white py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 sm:flex-row lg:px-8">
            <div className="flex items-center gap-2">
              <Split className="h-4 w-4 text-indigo-600" />
              <span className="font-medium text-slate-700">SplitMint</span>
            </div>
            <p>© {new Date().getFullYear()} SplitMint. Hackathon build.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
