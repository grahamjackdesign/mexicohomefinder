"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { submitWaitlist } from "./actions";
import {
  TIMING_OPTIONS,
  STAY_LENGTH_OPTIONS,
  BUDGET_OPTIONS,
  NEIGHBORHOOD_OPTIONS,
  type WaitlistInput,
} from "@/lib/waitlist-schema";

type FormState = {
  email: string;
  timing: WaitlistInput["timing"] | "";
  stay_length: WaitlistInput["stay_length"] | "";
  budget_mxn: WaitlistInput["budget_mxn"] | "";
  neighborhoods: string[];
  notes: string;
};

const initialState: FormState = {
  email: "",
  timing: "",
  stay_length: "",
  budget_mxn: "",
  neighborhoods: [],
  notes: "",
};

export function WaitlistForm({ source }: { source?: string }) {
  const [form, setForm] = useState<FormState>(initialState);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const successRef = useRef<HTMLDivElement>(null);

  // On successful submit, scroll the success message into view at the top
  // of the viewport so the user actually sees the confirmation.
  useEffect(() => {
    if (submitted) {
      // The #waitlist section heading ("Be first in line for June.") sits
      // above the form. Scroll there so the user lands on a natural anchor
      // point rather than mid-card.
      const target = document.getElementById("waitlist");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        successRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  }, [submitted]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleNeighborhood = (n: string) => {
    setForm((prev) => ({
      ...prev,
      neighborhoods: prev.neighborhoods.includes(n)
        ? prev.neighborhoods.filter((x) => x !== n)
        : [...prev.neighborhoods, n],
    }));
  };

  const handleSubmit = () => {
    // Basic client-side gate (server re-validates)
    const errs: Record<string, string> = {};
    if (!form.email) errs.email = "Email is required";
    if (!form.timing) errs.timing = "Pick one";
    if (!form.stay_length) errs.stay_length = "Pick one";
    if (!form.budget_mxn) errs.budget_mxn = "Pick one";
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setError(null);

    startTransition(async () => {
      const referrer =
        typeof document !== "undefined" ? document.referrer : undefined;

      const result = await submitWaitlist({
        email: form.email,
        timing: form.timing as WaitlistInput["timing"],
        stay_length: form.stay_length as WaitlistInput["stay_length"],
        budget_mxn: form.budget_mxn as WaitlistInput["budget_mxn"],
        neighborhoods: form.neighborhoods,
        notes: form.notes,
        source,
        referrer,
      });

      if (result.ok) {
        setSubmitted(true);
      } else {
        setError(result.error);
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      }
    });
  };

  if (submitted) {
    return (
      <div
        ref={successRef}
        className="rounded-sm border border-[#e8e2d8] bg-white px-8 py-12 text-center"
      >
        <h3 className="font-display text-3xl text-[#2D4A34] mb-4">
          You're on the list.
        </h3>
        <p className="text-[#2a2a2a] leading-relaxed max-w-md mx-auto">
          Check your inbox for a confirmation from Graham. We'll email you
          once, when we open in June.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e8e2d8] p-8 md:p-12">
      <div className="space-y-10">
        {/* Email */}
        <Field label="Email" error={fieldErrors.email} htmlFor="email" required>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="you@email.com"
            className="w-full border-b border-[#d9d4cc] bg-transparent py-3 text-lg focus:border-[#AE7152] focus:outline-none transition-colors"
            autoComplete="email"
          />
        </Field>

        {/* Timing */}
        <Field
          label="When are you planning to stay?"
          error={fieldErrors.timing}
          required
        >
          <OptionGrid
            options={TIMING_OPTIONS}
            value={form.timing}
            onChange={(v) => update("timing", v as WaitlistInput["timing"])}
          />
        </Field>

        {/* Stay length */}
        <Field
          label="How long do you want to stay?"
          error={fieldErrors.stay_length}
          required
        >
          <OptionGrid
            options={STAY_LENGTH_OPTIONS}
            value={form.stay_length}
            onChange={(v) =>
              update("stay_length", v as WaitlistInput["stay_length"])
            }
          />
        </Field>

        {/* Budget */}
        <Field
          label="Rough monthly budget"
          sublabel="MXN"
          error={fieldErrors.budget_mxn}
          required
        >
          <OptionGrid
            options={BUDGET_OPTIONS}
            value={form.budget_mxn}
            onChange={(v) =>
              update("budget_mxn", v as WaitlistInput["budget_mxn"])
            }
          />
        </Field>

        {/* Neighborhoods */}
        <Field
          label="Neighborhoods you're curious about"
          sublabel="Optional — pick any"
        >
          <div className="flex flex-wrap gap-2">
            {NEIGHBORHOOD_OPTIONS.map((n) => {
              const active = form.neighborhoods.includes(n);
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => toggleNeighborhood(n)}
                  className={`px-4 py-2 text-sm border transition-all ${
                    active
                      ? "border-[#AE7152] bg-[#AE7152] text-white"
                      : "border-[#d9d4cc] bg-transparent text-[#2a2a2a] hover:border-[#AE7152]"
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </Field>

        {/* Notes */}
        <Field
          label="Anything specific you need?"
          sublabel="Optional — garden for your dog, coworking nearby, quiet..."
          htmlFor="notes"
        >
          <textarea
            id="notes"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            rows={3}
            className="w-full border border-[#d9d4cc] bg-transparent p-3 text-base resize-none focus:border-[#AE7152] focus:outline-none transition-colors"
            maxLength={500}
          />
        </Field>

        {error && (
          <div className="bg-[#faf0ed] border border-[#b96048] p-4 text-sm text-[#b96048]">
            {error}
          </div>
        )}

        <div className="pt-4">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="w-full md:w-auto bg-[#2D4A34] text-white px-10 py-4 text-base tracking-wide hover:bg-[#1f3525] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? "Adding you..." : "Add me to the list"}
          </button>
          <p className="text-xs text-[#6b6b6b] mt-4 leading-relaxed">
            We'll email you once when we launch. That's it. No newsletter,
            no drip campaign, no selling your email.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function Field({
  label,
  sublabel,
  error,
  children,
  required,
  htmlFor,
}: {
  label: string;
  sublabel?: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
  htmlFor?: string;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block mb-3 text-sm font-medium text-[#2a2a2a] tracking-wide uppercase"
      >
        {label}
        {sublabel && (
          <span className="ml-2 text-[#9a9a9a] font-normal normal-case tracking-normal">
            {sublabel}
          </span>
        )}
      </label>
      {children}
      {error && (
        <p className="mt-2 text-sm text-[#b96048]">{error}</p>
      )}
    </div>
  );
}

function OptionGrid<T extends string>({
  options,
  value,
  onChange,
}: {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: string;
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`text-left px-4 py-3 text-sm border transition-all ${
              active
                ? "border-[#AE7152] bg-[#AE7152] text-white"
                : "border-[#d9d4cc] bg-transparent text-[#2a2a2a] hover:border-[#AE7152]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
