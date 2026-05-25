import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import {
  getUnreadCount,
  listNotifications,
  markAsRead,
  markAllAsRead,
} from "@/api/notifications";
import {
  HiOutlineBell,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineCalendarDays,
  HiOutlineSparkles,
} from "react-icons/hi2";
import type { Notification } from "@/types/api";

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return t("notification.justNow");
  if (diff < 3600) return t("notification.minutesAgo", { count: Math.floor(diff / 60) });
  if (diff < 86400) return t("notification.hoursAgo", { count: Math.floor(diff / 3600) });
  return t("notification.daysAgo", { count: Math.floor(diff / 86400) });
}

const TYPE_ICON: Record<string, React.ReactNode> = {
  NEW_RESERVATION: <HiOutlineCalendarDays className="w-4 h-4 text-blue-500" />,
  RESERVATION_REVIEWED: <HiOutlineCheckCircle className="w-4 h-4 text-emerald-500" />,
  RESERVATION_CANCELLED: <HiOutlineXCircle className="w-4 h-4 text-red-500" />,
  NEW_PLAN_REQUEST: <HiOutlineSparkles className="w-4 h-4 text-amber-500" />,
  PLAN_REQUEST_REVIEWED: <HiOutlineCheckCircle className="w-4 h-4 text-emerald-500" />,
};

function NotificationItem({
  item,
  onRead,
}: {
  item: Notification;
  onRead: (n: Notification) => void;
}) {
  return (
    <button
      onClick={() => onRead(item)}
      className={cn(
        "w-full flex items-start gap-3 px-4 py-3 text-right transition-colors hover:bg-slate-50",
        !item.is_read && "bg-primary-50/40",
      )}
    >
      <div className="shrink-0 mt-0.5 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
        {TYPE_ICON[item.type] || <HiOutlineBell className="w-4 h-4 text-slate-400" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("text-sm leading-relaxed", !item.is_read ? "font-semibold text-slate-900" : "text-slate-600")}>
          {item.title}
        </p>
        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.message}</p>
        <p className="text-xs text-slate-400 mt-1">{timeAgo(item.created_at)}</p>
      </div>
      {!item.is_read && <span className="shrink-0 w-2 h-2 rounded-full bg-primary-500 mt-2.5" />}
    </button>
  );
}

function SkeletonItems() {
  return (
    <div className="p-4 space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-start gap-3 animate-pulse">
          <div className="w-8 h-8 bg-slate-200 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 bg-slate-200 rounded w-3/4" />
            <div className="h-3 bg-slate-100 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: unread } = useQuery({
    queryKey: ["notifications-unread"],
    queryFn: () => getUnreadCount().then((r) => r.data),
    refetchInterval: 30_000,
  });

  const { data: notifications, isLoading, isError } = useQuery({
    queryKey: ["notifications-list"],
    queryFn: () => listNotifications({ page: 1, page_size: 15 }).then((r) => r.data),
    enabled: open,
  });

  const readMutation = useMutation({
    mutationFn: (id: number) => markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications-unread"] });
      qc.invalidateQueries({ queryKey: ["notifications-list"] });
    },
  });

  const readAllMutation = useMutation({
    mutationFn: () => markAllAsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications-unread"] });
      qc.invalidateQueries({ queryKey: ["notifications-list"] });
    },
  });

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleRead(item: Notification) {
    if (!item.is_read) readMutation.mutate(item.id);

    if (item.reference_type === "reservation" && item.reference_id) {
      navigate(`/reservations/${item.reference_id}`);
    } else if (item.reference_type === "plan_request") {
      navigate("/plan-requests");
    }
    setOpen(false);
  }

  const count = unread?.count || 0;
  const items = notifications?.items || [];

  return (
    <div ref={panelRef} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen(!open)}
        className="relative w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        aria-label={t("notification.title")}
      >
        <HiOutlineBell className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1 pointer-events-none">
            {count > 99 ? "+۹۹" : count}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute left-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-96 max-w-[384px] bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">{t("notification.title")}</h3>
            {count > 0 && (
              <button
                onClick={() => readAllMutation.mutate()}
                disabled={readAllMutation.isPending}
                className="text-xs text-primary-600 hover:text-primary-700 px-2 py-1 rounded-md hover:bg-primary-50 transition-colors disabled:opacity-50"
              >
                {t("notification.markAllRead")}
              </button>
            )}
          </div>

          {/* Content */}
          <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-100">
            {isLoading ? (
              <SkeletonItems />
            ) : isError ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-400">{t("common.loading")}</p>
              </div>
            ) : items.length > 0 ? (
              items.map((item) => (
                <NotificationItem key={item.id} item={item} onRead={handleRead} />
              ))
            ) : (
              <div className="py-10 text-center">
                <HiOutlineBell className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">{t("notification.noNotifications")}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
