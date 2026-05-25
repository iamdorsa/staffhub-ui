import { cn } from "@/lib/cn";
import { t } from "@/i18n";

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  EXPIRED: "bg-slate-100 text-slate-500 border-slate-200",
  CANCELLED: "bg-slate-100 text-slate-500 border-slate-200",
};

const statusLabels: Record<string, string> = {
  PENDING: "reservation.pending",
  APPROVED: "reservation.approved",
  REJECTED: "reservation.rejected",
  EXPIRED: "reservation.expired",
  CANCELLED: "reservation.cancelled",
};

interface Props {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        statusStyles[status] || "bg-slate-100 text-slate-600 border-slate-200",
        className,
      )}
    >
      {t(statusLabels[status] || `common.${status.toLowerCase()}`)}
    </span>
  );
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        active
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-slate-100 text-slate-500 border-slate-200",
      )}
    >
      {t(active ? "common.active" : "common.inactive")}
    </span>
  );
}
