"use client";

import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";

export type ExpenseFormValues = {
  description: string;
  amount: string;
  payer: string;
  groupId: string;
};

export type ExpenseGroupOption = {
  id: string;
  name: string;
};

type AddExpenseModalProps = {
  open: boolean;
  onClose: () => void;
  groupOptions: ExpenseGroupOption[];
  /** Shown in the payer datalist (e.g. group participants). */
  payerSuggestions?: string[];
  /** Called with valid form values when the user clicks Save. Return false to keep the modal open. */
  onSubmit?: (values: ExpenseFormValues) => void | boolean;
};

function emptyValues(defaultGroupId: string): ExpenseFormValues {
  return {
    description: "",
    amount: "",
    payer: "",
    groupId: defaultGroupId,
  };
}

export function AddExpenseModal({
  open,
  onClose,
  groupOptions,
  payerSuggestions = [],
  onSubmit,
}: AddExpenseModalProps) {
  const titleId = useId();
  const defaultGroupId = groupOptions[0]?.id ?? "";
  const [values, setValues] = useState<ExpenseFormValues>(() =>
    emptyValues(defaultGroupId),
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      const gid = groupOptions[0]?.id ?? "";
      setValues(emptyValues(gid));
    }
  }, [open, groupOptions]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (groupOptions.length === 0) return;
    const raw = values.amount.trim().replace(/,/g, "");
    const amount = Number.parseFloat(raw);
    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }
    if (!values.groupId) return;
    const result = onSubmit?.(values);
    if (result === false) return;
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-950/10"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2
            id={titleId}
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            Add expense
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="expense-group"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Group
              </label>
              {groupOptions.length === 0 ? (
                <p
                  id="expense-group"
                  className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                >
                  Create a group first to add an expense.
                </p>
              ) : (
                <select
                  id="expense-group"
                  required
                  value={values.groupId}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, groupId: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 outline-none ring-indigo-500/0 transition focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
                >
                  {groupOptions.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label
                htmlFor="expense-description"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Description
              </label>
              <input
                id="expense-description"
                required
                value={values.description}
                onChange={(e) =>
                  setValues((v) => ({ ...v, description: e.target.value }))
                }
                placeholder="e.g. Team dinner, Uber split"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 outline-none ring-indigo-500/0 transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label
                htmlFor="expense-amount"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Amount
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                  $
                </span>
                <input
                  id="expense-amount"
                  required
                  inputMode="decimal"
                  value={values.amount}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, amount: e.target.value }))
                  }
                  placeholder="0.00"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-8 pr-4 text-sm text-slate-900 outline-none ring-indigo-500/0 transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="expense-payer"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Payer
              </label>
              <input
                id="expense-payer"
                required
                value={values.payer}
                onChange={(e) =>
                  setValues((v) => ({ ...v, payer: e.target.value }))
                }
                placeholder="Who paid? (use “You” for yourself)"
                list="payer-suggestions"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 outline-none ring-indigo-500/0 transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              />
              <datalist id="payer-suggestions">
                {(payerSuggestions.length > 0
                  ? payerSuggestions
                  : ["You"]
                ).map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={groupOptions.length === 0}
              className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
