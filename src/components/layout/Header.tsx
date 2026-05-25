import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/api/users";
import { t } from "@/i18n";
import { useAuthStore } from "@/stores/auth";
import { useSidebarStore } from "@/stores/sidebar";
import { HiOutlineUserCircle, HiOutlineBars3 } from "react-icons/hi2";
import { NotificationBell } from "./NotificationBell";

export function Header() {
  const { roles } = useAuthStore();
  const { open } = useSidebarStore();
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => getMe().then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  const displayName = user?.profile
    ? `${user.profile.first_name} ${user.profile.last_name}`
    : user?.username || "";

  const roleLabel = roles[0] ? t(`role.${roles[0]}`) : "";

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6">
      <button
        onClick={open}
        className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
      >
        <HiOutlineBars3 className="w-5 h-5" />
      </button>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-2 sm:gap-3">
        <NotificationBell />
        <div className="text-left">
          <p className="text-sm font-medium text-slate-800 truncate max-w-[120px] sm:max-w-none">{displayName}</p>
          <p className="text-xs text-slate-500 hidden sm:block">{roleLabel}</p>
        </div>
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0">
          <HiOutlineUserCircle className="w-5 h-5" />
        </div>
      </div>
    </header>
  );
}
