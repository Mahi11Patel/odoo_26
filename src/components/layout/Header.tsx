"use client";

import { useAuth } from "@/context/AuthContext";
import { Bell, Search, Sparkles, Menu } from "lucide-react";
import { useState, useEffect } from "react";

interface HeaderProps {
  activeView: string;
  collapsed: boolean;
  onMenuToggle: () => void;
}

export default function Header({ activeView, collapsed, onMenuToggle }: HeaderProps) {
  const { user } = useAuth();
  const [notificationsCount, setNotificationsCount] = useState(3);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const formatBreadcrumb = (view: string) => {
    // Convert e.g. "environmental-goals" to ["Environmental", "Goals"]
    const parts = view.split("-");
    if (parts[0] === "settings") {
      return ["Settings", parts.slice(1).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ")];
    }
    if (parts[0] === "report") {
      return ["Reports", parts.slice(1).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ")];
    }
    
    // Custom overrides
    const overrides: Record<string, string[]> = {
      dashboard: ["Dashboard", "Overview"],
      "emission-factors": ["Environmental", "Emission Factors"],
      "product-esg-profiles": ["Environmental", "Product ESG Profiles"],
      "carbon-transactions": ["Environmental", "Carbon Transactions"],
      "environmental-goals": ["Environmental", "Environmental Goals"],
      "csr-activities": ["Social", "CSR Activities"],
      "employee-participation": ["Social", "Employee Participation"],
      "diversity-dashboard": ["Social", "Diversity Dashboard"],
      "governance-policies": ["Governance", "Policies"],
      "policy-acknowledgements": ["Governance", "Policy Acknowledgements"],
      audits: ["Governance", "Audits"],
      "compliance-issues": ["Governance", "Compliance Issues"],
      challenges: ["Gamification", "Challenges"],
      "challenge-participation": ["Gamification", "Participation"],
      badges: ["Gamification", "Badges"],
      rewards: ["Gamification", "Rewards"],
      leaderboard: ["Gamification", "Leaderboard"],
    };

    return overrides[view] || [view.charAt(0).toUpperCase() + view.slice(1)];
  };

  const [section, page] = formatBreadcrumb(activeView);

  return (
    <header
      className={`h-16 fixed top-0 right-0 z-20 flex items-center justify-between px-6 transition-all duration-500 ease-in-out border-b ${
        collapsed ? "left-16" : "left-64"
      } ${
        scrolled
          ? "bg-black/60 backdrop-blur-md border-white/10"
          : "bg-transparent border-white/5"
      }`}
    >
      {/* Left Area: Breadcrumbs & Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 rounded-md text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2 text-sm select-none font-sans">
          <span className="text-slate-500 hover:text-slate-400 cursor-pointer transition-colors duration-200">EcoSphere</span>
          <span className="text-slate-700">/</span>
          <span className="text-slate-400 font-medium">{section}</span>
          {page && (
            <>
              <span className="text-slate-700">/</span>
              <span className="text-emerald-400 font-semibold">{page}</span>
            </>
          )}
        </div>
      </div>

      {/* Right Area: Search, Notifications, Profile */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/35 border border-white/5 focus-within:border-emerald-500/50 transition-all duration-300">
          <Search size={16} className="text-slate-500" />
          <input
            type="text"
            placeholder="Search ESG data..."
            className="bg-transparent border-none text-xs text-slate-200 placeholder-slate-500 outline-none w-48"
          />
        </div>

        {/* Notifications */}
        <button
          onClick={() => setNotificationsCount(0)}
          className="relative p-2 rounded-lg hover:bg-white/5 border border-white/0 hover:border-white/5 text-slate-400 hover:text-white transition-all duration-300"
        >
          <Bell size={18} />
          {notificationsCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-orange animate-pulse" />
          )}
        </button>

        {/* Quick ESG Status Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <Sparkles size={12} className="animate-pulse" />
          <span>ESG Grade: AA</span>
        </div>

        {/* Small Profile */}
        {user && (
          <div className="flex items-center gap-2 select-none border-l border-white/5 pl-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-bold text-xs text-black">
              {user.name.split(" ").map(n => n[0]).join("")}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
