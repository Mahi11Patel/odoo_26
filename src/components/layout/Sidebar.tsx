"use client";

import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Leaf,
  Users2,
  ShieldCheck,
  Gamepad2,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut
} from "lucide-react";
import { useMemo } from "react";

export function EcoSphereLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22C12 22 7 18 5 12C3.5 7.5 7.5 4 12 4C12 4 12 2 12 2C12 2 12 4 12 4C16.5 4 20.5 7.5 19 12C17 18 12 22 12 22Z" fill="currentColor" fillOpacity="0.15" />
      <circle cx="12" cy="12" r="3" fill="currentColor" className="text-emerald-600" />
      <path d="M12 9V7" />
      <path d="M12 17v-2" />
      <path d="M9 12H7" />
      <path d="M17 12h-2" />
    </svg>
  );
}

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({ activeView, setActiveView, collapsed, setCollapsed }: SidebarProps) {
  const { logout, user } = useAuth();

  const menuItems = useMemo(() => [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "environmental", label: "Environmental", icon: Leaf },
    { id: "social", label: "Social", icon: Users2 },
    { id: "governance", label: "Governance", icon: ShieldCheck },
    { id: "gamification", label: "Gamification", icon: Gamepad2 },
    { id: "reports", label: "Reports", icon: FileSpreadsheet },
    { id: "settings", label: "Settings", icon: Settings },
  ], []);

  // Map sub-views back to their parent module for highlighting the sidebar
  const getParentModule = (view: string) => {
    if (view === "dashboard") return "dashboard";
    if (["emission-factors", "product-esg-profiles", "carbon-transactions", "environmental-goals"].includes(view)) {
      return "environmental";
    }
    if (["csr-activities", "employee-participation", "diversity-dashboard"].includes(view)) {
      return "social";
    }
    if (["governance-policies", "policy-acknowledgements", "audits", "compliance-issues"].includes(view)) {
      return "governance";
    }
    if (["challenges", "challenge-participation", "badges", "rewards", "leaderboard"].includes(view)) {
      return "gamification";
    }
    if (view.startsWith("report-")) {
      return "reports";
    }
    if (view.startsWith("settings-")) {
      return "settings";
    }
    return view;
  };

  const activeParent = getParentModule(activeView);

  return (
    <aside
      className={`glass-panel border-r border-[#1B5E20]/10 h-screen fixed left-0 top-0 z-30 transition-all duration-500 ease-in-out flex flex-col ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center justify-between px-5 border-b border-[#1B5E20]/15">
        <div className="flex items-center gap-3.5 overflow-hidden select-none">
          <EcoSphereLogo className="w-9 h-9 text-[#1B5E20] flex-shrink-0" />
          {!collapsed && (
            <span className="font-serif font-bold text-xl tracking-wider text-[#1E293B] transition-opacity duration-300">
              EcoSphere
            </span>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex p-2 rounded-md hover:bg-[#1B5E20]/5 border border-transparent text-[#1B5E20] hover:text-[#1B5E20]/80 transition-all duration-200"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-2">
        {menuItems.map((item) => {
          const ItemIcon = item.icon;
          const isActive = activeParent === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full text-left flex items-center gap-3.5 px-4 py-3 text-base rounded-lg transition-all duration-300 group border relative ${
                isActive
                  ? "bg-[#1B5E20]/10 border-[#1B5E20]/20 text-[#1B5E20] font-semibold shadow-sm"
                  : "border-transparent text-slate-600 hover:text-[#1B5E20] hover:bg-[#1B5E20]/5"
              }`}
            >
              {/* Active Indicator Glow Line */}
              {isActive && (
                <span className="absolute left-0 top-1/4 h-1/2 w-1 rounded-r-md bg-[#1B5E20]" />
              )}
              
              <ItemIcon size={20} className={`flex-shrink-0 transition-transform ${isActive ? "text-[#1B5E20]" : "text-slate-400 group-hover:text-[#1B5E20]"}`} />
              
              <span className={`transition-transform duration-300 ${isActive ? "translate-x-1" : "group-hover:translate-x-0.5"} overflow-hidden text-ellipsis whitespace-nowrap`}>
                {collapsed ? item.label[0] : item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-[#1B5E20]/10 bg-[#1b5e20]/[0.02] flex flex-col gap-3">
        {!collapsed && user && (
          <div className="flex items-center gap-3.5 px-1 py-1">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#1B5E20] to-[#A5D6A7] flex items-center justify-center font-bold text-sm text-white select-none shadow-sm">
              {user.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-[#1E293B] truncate leading-none">{user.name}</p>
              <p className="text-xs text-slate-500 truncate mt-1">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-base text-slate-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200 border border-transparent rounded-lg transition-all duration-300"
        >
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
