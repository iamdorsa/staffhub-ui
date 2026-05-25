import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";
import { t } from "@/i18n";
import { useAuthStore } from "@/stores/auth";
import { useSidebarStore } from "@/stores/sidebar";
import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineBuildingOffice2,
  HiOutlineHomeModern,
  HiOutlineCalendarDays,
  HiOutlineClipboardDocumentList,
  HiOutlineSparkles,
  HiOutlineUserCircle,
  HiOutlineArrowRightOnRectangle,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineXMark,
} from "react-icons/hi2";

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { to: "/", label: "nav.dashboard", icon: <HiOutlineHome className="w-5 h-5" /> },
  { to: "/users", label: "nav.users", icon: <HiOutlineUsers className="w-5 h-5" />, adminOnly: true },
  { to: "/organizations", label: "nav.organizations", icon: <HiOutlineBuildingOffice2 className="w-5 h-5" />, adminOnly: true },
  { to: "/places", label: "nav.places", icon: <HiOutlineHomeModern className="w-5 h-5" /> },
  { to: "/reservations/mine", label: "nav.myReservations", icon: <HiOutlineCalendarDays className="w-5 h-5" /> },
  { to: "/reservations", label: "nav.allReservations", icon: <HiOutlineClipboardDocumentList className="w-5 h-5" />, adminOnly: true },
  { to: "/plan-requests", label: "nav.planRequests", icon: <HiOutlineSparkles className="w-5 h-5" /> },
  { to: "/plans", label: "nav.specialPlans", icon: <HiOutlineSparkles className="w-5 h-5" />, adminOnly: true },
  { to: "/profile", label: "nav.profile", icon: <HiOutlineUserCircle className="w-5 h-5" /> },
];

function SidebarContent({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { isSuperAdmin, roles, logout } = useAuthStore();
  const isAdmin = isSuperAdmin || roles.includes("ORG_ADMIN");
  const location = useLocation();

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="flex flex-col gap-1">
          {visibleItems.map((item) => {
            const isActive =
              item.to === "/"
                ? location.pathname === "/"
                : item.to === "/reservations"
                  ? location.pathname === "/reservations"
                  : location.pathname.startsWith(item.to);

            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/" || item.to === "/reservations"}
                  onClick={onNavigate}
                  title={collapsed ? t(item.label) : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg text-sm transition-colors",
                    collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
                    isActive
                      ? "bg-primary-500/10 text-primary-400 font-medium"
                      : "hover:bg-slate-800 hover:text-white",
                  )}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {!collapsed && <span>{t(item.label)}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-3 py-4 border-t border-slate-800">
        <button
          onClick={logout}
          title={collapsed ? t("nav.logout") : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg text-sm w-full text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors",
            collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
          )}
        >
          <HiOutlineArrowRightOnRectangle className="w-5 h-5 shrink-0" />
          {!collapsed && <span>{t("nav.logout")}</span>}
        </button>
      </div>
    </>
  );
}

export function Sidebar() {
  const { isCollapsed, toggleCollapse } = useSidebarStore();

  return (
    <aside
      className={cn(
        "fixed right-0 top-0 h-screen bg-slate-900 text-slate-300 flex-col z-40 transition-all duration-200 hidden lg:flex",
        isCollapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className={cn(
        "flex items-center border-b border-slate-800 shrink-0",
        isCollapsed ? "justify-center px-3 py-5" : "justify-between px-6 py-5",
      )}>
        {!isCollapsed && (
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white truncate">{t("app.name")}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{t("app.subtitle")}</p>
          </div>
        )}
        <button
          onClick={toggleCollapse}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-800 hover:text-white transition-colors shrink-0"
        >
          {isCollapsed
            ? <HiOutlineChevronLeft className="w-4 h-4" />
            : <HiOutlineChevronRight className="w-4 h-4" />
          }
        </button>
      </div>

      <SidebarContent collapsed={isCollapsed} />
    </aside>
  );
}

export function MobileSidebar() {
  const { isOpen, close } = useSidebarStore();

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={close}
        />
      )}

      {/* Drawer */}
      <aside
        className={cn(
          "fixed top-0 right-0 h-screen w-[min(18rem,85vw)] bg-slate-900 text-slate-300 flex flex-col z-50 transition-transform duration-300 lg:hidden",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white">{t("app.name")}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{t("app.subtitle")}</p>
          </div>
          <button
            onClick={close}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>

        <SidebarContent collapsed={false} onNavigate={close} />
      </aside>
    </>
  );
}
