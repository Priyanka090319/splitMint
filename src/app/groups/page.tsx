"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Plus,
  Receipt,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { AddExpenseModal, type ExpenseFormValues } from "@/components/AddExpenseModal";
import {
  CreateGroupModal,
  type CreateGroupFormValues,
} from "@/components/CreateGroupModal";
import { splitmintClerkAppearance } from "@/lib/clerk-appearance";

type BalanceLabel = "You are owed" | "You owe" | "Settled up";

type Group = {
  id: string;
  name: string;
  /** You + named participants (used for equal split). */
  members: number;
  participantNames: string[];
  balanceLabel: BalanceLabel;
  balance: number;
  currency: string;
  updated: string;
  accent: string;
};

type Expense = {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  payer: string;
};

const ACCENT_ROTATION = [
  "from-indigo-500 to-violet-600",
  "from-indigo-600 to-blue-600",
  "from-violet-500 to-indigo-600",
  "from-blue-600 to-indigo-600",
] as const;

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Positive = you are owed, negative = you owe. */
function signedFromGroup(g: Group): number {
  if (g.balanceLabel === "You owe") return -g.balance;
  if (g.balanceLabel === "You are owed") return g.balance;
  return 0;
}

function groupFromSigned(signed: number): Pick<Group, "balanceLabel" | "balance"> {
  const r = roundMoney(signed);
  if (r > 0) return { balanceLabel: "You are owed", balance: r };
  if (r < 0) return { balanceLabel: "You owe", balance: roundMoney(Math.abs(r)) };
  return { balanceLabel: "Settled up", balance: 0 };
}

function payerIsYou(
  payer: string,
  clerkUser: {
    firstName?: string | null;
    lastName?: string | null;
    fullName?: string | null;
    primaryEmailAddress?: { emailAddress: string } | null;
  } | null | undefined,
): boolean {
  const p = payer.trim().toLowerCase();
  if (p === "you" || p === "me" || p === "myself") return true;
  if (!clerkUser) return false;
  const first = clerkUser.firstName?.trim().toLowerCase();
  const last = clerkUser.lastName?.trim().toLowerCase();
  const full = clerkUser.fullName?.trim().toLowerCase();
  const emailLocal = clerkUser.primaryEmailAddress?.emailAddress
    ?.split("@")[0]
    ?.toLowerCase();
  if (first && p === first) return true;
  if (full && p === full) return true;
  if (first && last && p === `${first} ${last}`) return true;
  if (emailLocal && p === emailLocal) return true;
  return false;
}

/**
 * Equal split: each participant owes total / n.
 * If you paid: you're owed (n - 1) * share (everyone else's share).
 * If someone else paid: you owe one share.
 */
function deltaForExpense(
  total: number,
  participants: number,
  youArePayer: boolean,
): number {
  const n = Math.max(1, participants);
  const share = total / n;
  if (youArePayer) return roundMoney((n - 1) * share);
  return roundMoney(-share);
}

function signedGroupBalance(g: Group): number {
  return signedFromGroup(g);
}

function participantsFromForm(values: CreateGroupFormValues): string[] {
  return [values.participant1, values.participant2, values.participant3]
    .map((s) => s.trim())
    .filter(Boolean);
}

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `grp-${Date.now()}`;
}

export default function GroupsPage() {
  const { user } = useUser();
  const [groups, setGroups] = useState<Group[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const accentIndexRef = useRef(0);

  const totalBalance = useMemo(
    () => groups.reduce((sum, g) => sum + signedGroupBalance(g), 0),
    [groups],
  );

  const groupOptions = useMemo(
    () => groups.map((g) => ({ id: g.id, name: g.name })),
    [groups],
  );

  const payerSuggestions = useMemo(() => {
    const set = new Set<string>(["You"]);
    for (const g of groups) {
      for (const n of g.participantNames) {
        if (n) set.add(n);
      }
    }
    return [...set];
  }, [groups]);

  function handleCreateGroup(values: CreateGroupFormValues) {
    const name = values.name.trim();
    if (!name) return false;

    const participantNames = participantsFromForm(values);
    const members = Math.max(1, 1 + participantNames.length);
    const accent =
      ACCENT_ROTATION[accentIndexRef.current % ACCENT_ROTATION.length];
    accentIndexRef.current += 1;

    const group: Group = {
      id: newId(),
      name,
      members,
      participantNames,
      balanceLabel: "Settled up",
      balance: 0,
      currency: "USD",
      updated: "Just now",
      accent,
    };

    setGroups((prev) => [...prev, group]);
  }

  function handleDeleteGroup(groupId: string) {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Delete this group? Expenses linked to it will be removed from the log.")
    ) {
      return;
    }
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    setExpenses((prev) => prev.filter((e) => e.groupId !== groupId));
  }

  function handleExpenseSubmit(values: ExpenseFormValues) {
    const raw = values.amount.trim().replace(/,/g, "");
    const amount = Number.parseFloat(raw);
    if (!Number.isFinite(amount) || amount <= 0) return false;

    const groupId = values.groupId;
    const target = groups.find((g) => g.id === groupId);
    if (!target) return false;

    const youPaid = payerIsYou(values.payer, user);
    const delta = deltaForExpense(amount, target.members, youPaid);

    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const nextSigned = signedFromGroup(g) + delta;
        return {
          ...g,
          ...groupFromSigned(nextSigned),
          updated: "Just now",
        };
      }),
    );

    const expense: Expense = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `exp-${Date.now()}`,
      groupId,
      description: values.description.trim(),
      amount,
      payer: values.payer.trim(),
    };
    setExpenses((prev) => [...prev, expense]);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/40">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600"
              aria-label="Back to home"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium uppercase tracking-wide text-indigo-600">
                SplitMint
              </p>
              <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">
                Your groups
              </h1>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 sm:gap-3">
            <UserButton
              appearance={splitmintClerkAppearance}
              userProfileMode="modal"
            />
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50/50"
            >
              <UserPlus className="h-4 w-4 text-indigo-600" />
              Create Group
            </button>
            <button
              type="button"
              onClick={() => setExpenseModalOpen(true)}
              disabled={groups.length === 0}
              title={
                groups.length === 0
                  ? "Create a group before adding an expense"
                  : undefined
              }
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Expense
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">
              Create groups with you plus up to three people. Expenses split
              evenly — use <span className="font-medium">You</span> when you
              paid, or pick a participant name.
            </p>
          </div>
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Wallet className="h-4 w-4 text-indigo-500" />
              Total balance
            </div>
            <p
              className={`text-2xl font-semibold tabular-nums ${
                totalBalance > 0
                  ? "text-emerald-600"
                  : totalBalance < 0
                    ? "text-amber-600"
                    : "text-slate-400"
              }`}
            >
              {totalBalance < 0 ? "-" : ""}$
              {Math.abs(roundMoney(totalBalance)).toFixed(2)}
            </p>
            <p className="text-sm text-slate-500">
              {groups.length} active group{groups.length === 1 ? "" : "s"}
              {expenses.length > 0
                ? ` · ${expenses.length} expense${expenses.length === 1 ? "" : "s"} logged`
                : ""}
            </p>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 px-8 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Users className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              No groups yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600">
              Create your first group to start tracking shared expenses. You can
              add up to three other participants per group.
            </p>
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700"
            >
              <UserPlus className="h-4 w-4" />
              Create your first group
            </button>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {groups.map((g) => (
              <li key={g.id}>
                <article className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-200/50 transition hover:border-indigo-200 hover:shadow-md">
                  <div
                    className={`absolute right-0 top-0 h-24 w-24 translate-x-6 -translate-y-6 rounded-full bg-gradient-to-br ${g.accent} opacity-[0.12] blur-2xl transition group-hover:opacity-[0.18]`}
                    aria-hidden
                  />
                  <div className="relative flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 pr-2">
                      <h2 className="font-semibold text-slate-900">{g.name}</h2>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {g.members} members
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {g.updated}
                        </span>
                      </div>
                      {g.participantNames.length > 0 && (
                        <p className="mt-2 text-xs text-slate-500">
                          <span className="font-medium text-slate-600">
                            With:{" "}
                          </span>
                          {g.participantNames.join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-start gap-1">
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(g.id)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${g.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${g.accent} text-white shadow-md`}
                      >
                        <Receipt className="h-5 w-5" strokeWidth={2} />
                      </div>
                    </div>
                  </div>
                  <div className="relative mt-5 flex items-baseline justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {g.balanceLabel}
                    </span>
                    <span
                      className={`text-lg font-semibold tabular-nums ${
                        g.balance === 0
                          ? "text-slate-400"
                          : g.balanceLabel === "You owe"
                            ? "text-amber-600"
                            : "text-emerald-600"
                      }`}
                    >
                      {g.currency === "USD" && "$"}
                      {g.balance.toFixed(2)}
                    </span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </main>

      <CreateGroupModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateGroup}
      />

      <AddExpenseModal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        groupOptions={groupOptions}
        payerSuggestions={payerSuggestions}
        onSubmit={handleExpenseSubmit}
      />
    </div>
  );
}
