"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

import {
  createSubscription,
  type SubscriptionPlan,
} from "@/services/subscriptionService";

import { formatPkr } from "@/lib/subscription/plans";

interface SubscribePlansModalProps {
  open: boolean;
  onClose: () => void;

  userId: number;

  plans: SubscriptionPlan[];

  currentPlanId?: string | number;
  initialPlanId?: string | number;

  onSuccess?: () => Promise<void> | void;
}

export function SubscribePlansModal({
  open,
  onClose,
  userId,
  plans = [],
  currentPlanId,
  initialPlanId,
  onSuccess,
}: SubscribePlansModalProps) {
  const [selectedPlanId, setSelectedPlanId] =
    useState<number | undefined>();

  const [jazzCashNumber, setJazzCashNumber] =
    useState("");

  const [error, setError] = useState<
    string | undefined
  >();

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  /*
   * Select initial plan whenever modal opens.
   */
  useEffect(() => {
    if (!open) return;

    const planId = initialPlanId ?? currentPlanId;

    if (planId !== undefined) {
      setSelectedPlanId(Number(planId));
    } else {
      setSelectedPlanId(plans[0]?.id);
    }

    setError(undefined);
  }, [
    open,
    initialPlanId,
    currentPlanId,
    plans,
  ]);

  if (!open) return null;

  const selectedPlan = plans.find(
    (plan) => plan.id === selectedPlanId
  );

  async function handleSubscribe() {
    if (!selectedPlan) {
      setError("Please select a subscription plan.");
      return;
    }

    if (!userId) {
      setError("User information is missing.");
      return;
    }

    /*
     * Validate JazzCash number.
     *
     * NOTE:
     * Actual JazzCash payment verification will be
     * integrated separately.
     */
    const digits = jazzCashNumber.replace(/\D/g, "");

    if (digits.length < 11) {
      setError(
        "Enter a valid JazzCash mobile number."
      );
      return;
    }

    setError(undefined);
    setIsSubmitting(true);

    try {
      /*
       * Create subscription in backend.
       *
       * We use "pending" here because actual JazzCash
       * payment has not been confirmed yet.
       */
      await createSubscription({
        userId: Number(userId),

        planId: selectedPlan.id,

        planName: selectedPlan.name,

        price: Number(selectedPlan.price),

        status: "pending",

        paymentMethod: "JazzCash",

        startedAt: new Date().toISOString(),

        jazzCashNumber: digits,
        
        paymentStatus: "Pending",
      });

      /*
       * Reload subscription data on parent page.
       */
      if (onSuccess) {
        await onSuccess();
      }

      setIsSubmitting(false);

      setJazzCashNumber("");

      onClose();
    } catch (error) {
      console.error(
        "Subscription creation failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to create subscription."
      );

      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-surface shadow-xl">
        {/* HEADER */}
        <header className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Choose Your Plan
            </h2>

            <p className="font-[family-name:var(--font-inter)] text-xs text-on-surface-variant">
              Pay securely with JazzCash to activate transport.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-surface-container-low"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </header>

        {/* CONTENT */}
        <div className="flex flex-col gap-3 overflow-y-auto px-6 py-5">
          {plans.length === 0 ? (
            <div className="rounded-xl border border-border p-5 text-center">
              <p className="text-sm font-medium text-on-surface-variant">
                No subscription plans available.
              </p>
            </div>
          ) : (
            plans.map((plan) => {
              const isSelected =
                plan.id === selectedPlanId;

              const features = Array.isArray(
                (plan as any).features
              )
                ? (plan as any).features
                : [];

              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() =>
                    setSelectedPlanId(plan.id)
                  }
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-parent bg-parent/5 ring-2 ring-parent/20"
                      : "border-border bg-surface hover:border-parent/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-foreground">
                          {plan.name}
                        </h3>

                        {(plan as any).recommended && (
                          <span className="rounded-full bg-parent/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-parent">
                            Popular
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 font-[family-name:var(--font-inter)] text-xs text-on-surface-variant">
                        {(plan as any).tagline ??
                          "Transportation plan for your children."}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">
                        {formatPkr(
                          Number(plan.price)
                        )}
                      </p>

                      <p className="font-[family-name:var(--font-inter)] text-[11px] text-on-surface-variant">
                        per {plan.period ?? "month"}
                      </p>
                    </div>
                  </div>

                  {features.length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {features.map(
                        (feature: string) => (
                          <li
                            key={feature}
                            className="flex items-center gap-2 font-[family-name:var(--font-inter)] text-xs text-foreground"
                          >
                            <Check
                              size={13}
                              className="shrink-0 text-parent"
                            />

                            {feature}
                          </li>
                        )
                      )}
                    </ul>
                  )}
                </button>
              );
            })
          )}

          {/* JAZZCASH */}
          <div className="mt-1 rounded-xl border border-border p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#9B1B6E] text-sm font-bold text-white">
                JC
              </span>

              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Pay with JazzCash
                </h3>

                <p className="font-[family-name:var(--font-inter)] text-xs text-on-surface-variant">
                  Enter your JazzCash mobile number.
                </p>
              </div>
            </div>

            <input
              type="tel"
              placeholder="03XX XXXXXXX"
              value={jazzCashNumber}
              onChange={(e) => {
                setJazzCashNumber(
                  e.target.value
                );
                setError(undefined);
              }}
              className="mt-3 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-parent focus:ring-1 focus:ring-parent"
            />

            {error && (
              <p className="mt-2 font-[family-name:var(--font-inter)] text-xs text-error">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <footer className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-container-low"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubscribe}
            disabled={
              isSubmitting ||
              !selectedPlan
            }
            className="rounded-xl bg-parent px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:pointer-events-none disabled:opacity-50"
          >
            {isSubmitting
              ? "Creating subscription..."
              : selectedPlan
                ? `Continue ${formatPkr(
                    Number(selectedPlan.price)
                  )}`
                : "Subscribe"}
          </button>
        </footer>
      </div>
    </div>
  );
}