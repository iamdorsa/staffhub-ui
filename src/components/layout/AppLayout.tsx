import { Outlet } from "react-router-dom";
import { Sidebar, MobileSidebar } from "./Sidebar";
import { Header } from "./Header";
import { useSidebarStore } from "@/stores/sidebar";
import { cn } from "@/lib/cn";

export function AppLayout() {
  const { isCollapsed } = useSidebarStore();

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <MobileSidebar />
      <div className={cn(
        "transition-all duration-200",
        isCollapsed ? "lg:mr-[72px]" : "lg:mr-64",
      )}>
        <Header />
        <main className="p-3 sm:p-4 md:p-6 max-w-[1280px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
