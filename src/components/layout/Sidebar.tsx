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
  LogOut,
  Sparkles
} from "lucide-react";
import { useMemo } from "react";

export function EcoSphereLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Left Leaf petal */}
      <path d="M12 22C12 22 7 18 5 12C3.5 7.5 7.5 4 12 4C12 4 12 2 12 2C12 2 12 4 12 4C16.5 4 20.5 7.5 19 12C17 18 12 22 12 22Z" fill="currentColor" fillOpacity="0.15" />
      {/* Flower pistil/center details */}
      <circle cx="12" cy="12" r="3" fill="currentColor" className="text-emerald-400" />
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

  const menuSections = useMemo(() => [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      items: [
        { id: "dashboard", label: "Executive Overview" }
      ]
    },
    {
      title: "Environmental",
      icon: Leaf,
      items: [
        { id: "emission-factors", label: "Emission Factors" },
        { id: "product-esg-profiles", label: "Product ESG Profiles" },
        { id: "carbon-transactions", label: "Carbon Transactions" },
        { id: "environmental-goals", label: "Environmental Goals" }
      ]
    },
    {
      title: "Social",
      icon: Users2,
      items: [
        { id: "csr-activities", label: "CSR Activities" },
        { id: "employee-participation", label: "Employee Participation" },
        { id: "diversity-dashboard", label: "Diversity Dashboard" }
      ]
    },
    {
      title: "Governance",
      icon: ShieldCheck,
      items: [
        { id: "governance-policies", label: "Policies" },
        { id: "policy-acknowledgements", label: "Policy Acknowledgements" },
        { id: "audits", label: "Audits" },
        { id: "compliance-issues", label: "Compliance Issues" }
      ]
    },
    {
      title: "Gamification",
      icon: Gamepad2,
      items: [
        { id: "challenges", label: "Challenges" },
        { id: "challenge-participation", label: "Challenge Participation" },
        { id: "badges", label: "Badges" },
        { id: "rewards", label: "Rewards" },
        { id: "leaderboard", label: "Leaderboard" }
      ]
    },
    {
      title: "Reports",
      icon: FileSpreadsheet,
      items: [
        { id: "report-environmental", label: "Environmental Report" },
        { id: "report-social", label: "Social Report" },
        { id: "report-governance", label: "Governance Report" },
        { id: "report-esg-summary", label: "ESG Summary" },
        { id: "report-custom-builder", label: "Custom Report Builder" }
      ]
    },
    {
      title: "Settings",
      icon: Settings,
      items: [
        { id: "settings-departments", label: "Departments" },
        { id: "settings-esg-categories", label: "ESG Categories" },
        { id: "settings-esg-config", label: "ESG Configuration" },
        { id: "settings-notifications", label: "Notification Settings" }
      ]
    }
  ], []);

  return (
    <aside
      className={`glass-panel border-r border-white/5 h-screen fixed left-0 top-0 z-30 transition-all duration-500 ease-in-out flex flex-col ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/5">
        <div className="flex items-center gap-3 overflow-hidden select-none">
          <EcoSphereLogo className="w-8 h-8 text-emerald-500 flex-shrink-0" />
          {!collapsed && (
            <span className="font-serif font-bold text-lg tracking-wider bg-gradient-to-r from-white via-emerald-100 to-emerald-400 bg-clip-text text-transparent transition-opacity duration-300">
              EcoSphere
            </span>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex p-1.5 rounded-md hover:bg-white/5 border border-white/0 hover:border-white/5 text-slate-400 hover:text-white transition-all duration-200"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
        {menuSections.map((section, idx) => {
          const SectionIcon = section.icon;
          return (
            <div key={idx} className="space-y-1">
              {/* Section Header */}
              <div className="flex items-center gap-2 px-2 text-xs font-semibold text-emerald-500/70 uppercase tracking-wider h-6">
                <SectionIcon size={14} className="flex-shrink-0" />
                {!collapsed && <span>{section.title}</span>}
              </div>

              {/* Section Items */}
              <div className="space-y-[2px]">
                {section.items.map((item) => {
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveView(item.id)}
                      className={`w-full text-left flex items-center px-3 py-2 text-sm rounded-md transition-all duration-300 group border relative ${
                        isActive
                          ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.05)]"
                          : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5"
                      }`}
                    >
                      {/* Active Indicator Glow Dot */}
                      {isActive && (
                        <span className="absolute left-1.5 w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                      )}
                      
                      <span className={`transition-transform duration-300 ${isActive ? "translate-x-1" : "group-hover:translate-x-0.5"} overflow-hidden text-ellipsis whitespace-nowrap`}>
                        {collapsed ? item.label[0] : item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-white/5 bg-black/20 flex flex-col gap-2">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-1 py-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-bold text-sm text-black select-none">
              {user.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-slate-200 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2 text-sm text-slate-400 hover:text-accent-red hover:bg-red-950/20 hover:border-red-500/20 border border-transparent rounded-md transition-all duration-300"
        >
          <LogOut size={16} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
