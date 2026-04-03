import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { Split } from "lucide-react";
import { splitmintClerkAppearance } from "@/lib/clerk-appearance";

export default function SignInPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.12),transparent)]"
        aria-hidden
      />
      <div className="relative z-10 mb-8 flex flex-col items-center gap-3 text-center">
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-900 transition hover:text-indigo-600"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
            <Split className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="text-xl font-semibold tracking-tight">SplitMint</span>
        </Link>
        <p className="max-w-sm text-sm text-slate-600">
          Sign in with email and password to manage your groups.
        </p>
      </div>
      <div className="relative z-10 w-full max-w-md">
        <SignIn
          path="/sign-in"
          routing="path"
          signUpUrl="/sign-up"
          forceRedirectUrl="/groups"
          appearance={splitmintClerkAppearance}
        />
      </div>
      <p className="relative z-10 mt-8 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
