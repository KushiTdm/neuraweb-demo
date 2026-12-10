"use client";

import { CalendarCheck } from "lucide-react";
import { useWizardStore } from "@/lib/wizard-store";
import { bookingUrl } from "@/lib/tracking";
import { cn } from "@/lib/utils";

/** Prise de rendez-vous toujours visible dans les démos connectées (transmet le profil de l'assistant). */
export function BookingCta({ className, label = "Prendre rendez-vous" }: { className?: string; label?: string }) {
  const ref = useWizardStore((s) => s.ref);
  return (
    <a
      href={bookingUrl(ref)}
      aria-label={label}
      className={cn(
        "inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-xl border border-sky-300/40 bg-navy-900 px-3.5 py-2 text-sm font-medium text-sky-200 transition hover:border-sky-300 hover:text-white",
        className,
      )}
    >
      <CalendarCheck className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
