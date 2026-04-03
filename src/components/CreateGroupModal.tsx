"use client";

import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";

export type CreateGroupFormValues = {
  name: string;
  participant1: string;
  participant2: string;
  participant3: string;
};

type CreateGroupModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit?: (values: CreateGroupFormValues) => void | boolean;
};

const empty: CreateGroupFormValues = {
  name: "",
  participant1: "",
  participant2: "",
  participant3: "",
};

export function CreateGroupModal({
  open,
  onClose,
  onSubmit,
}: CreateGroupModalProps) {
  const titleId = useId();
  const [values, setValues] = useState<CreateGroupFormValues>(empty);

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
    if (open) setValues(empty);
  }, [open]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = values.name.trim();
    if (!name) return;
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
            Create group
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
          <p className="mb-4 text-sm text-slate-600">
            You&apos;re included automatically. Add up to three other people to
            split with.
          </p>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="create-group-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Group name
              </label>
              <input
                id="create-group-name"
                required
                value={values.name}
                onChange={(e) =>
                  setValues((v) => ({ ...v, name: e.target.value }))
                }
                placeholder="e.g. Roommates, Ski trip"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 outline-none ring-indigo-500/0 transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                Participants (optional)
              </p>
              <div className="space-y-2">
                {(
                  [
                    ["participant1", "Participant 1"] as const,
                    ["participant2", "Participant 2"] as const,
                    ["participant3", "Participant 3"] as const,
                  ]
                ).map(([key, label]) => (
                  <input
                    key={key}
                    id={`create-group-${key}`}
                    value={values[key]}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [key]: e.target.value }))
                    }
                    placeholder={label}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-slate-900 outline-none ring-indigo-500/0 transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
                  />
                ))}
              </div>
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
              className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700"
            >
              Create group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
