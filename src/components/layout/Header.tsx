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
    // Map view to primary page title
    const mapping: Record<string, string[]> = {
      dashboard: ["Dashboard", "Overview"],
      environmental: ["Environmental", "Overview"],
      "emission-factors": ["Environmental", "Emission Factors"],
      "product-esg-profiles": ["Environmental", "Product ESG Profiles"],
      "carbon-transactions": ["Environmental", "Carbon Transactions"],
      "environmental-goals": ["Environmental", "Environmental Goals"],
      
      social: ["Social", "Overview"],
      "csr-activities": ["Social", "CSR Activities"],
      "employee-participation": ["Social", "Employee Participation"],
      "diversity-dashboard": ["Social", "Diversity Dashboard"],
      
      governance: ["Governance", "Overview"],
      "governance-policies": ["Governance", "Policies"],
      "policy-acknowledgements": ["Governance", "Policy Acknowledgements"],
      audits: ["Governance", "Audits"],
      "compliance-issues": ["Governance", "Compliance Issues"],
      
      gamification: ["Gamification", "Overview"],
      challenges: ["Gamification", "Challenges"],
      "challenge-participation": ["Gamification", "Participation"],
      badges: ["Gamification", "Badges"],
      rewards: ["Gamification", "Rewards"],
      leaderboard: ["Gamification", "Leaderboard"],
      
      reports: ["Reports", "Overview"],
      "report-environmental": ["Reports", "Environmental Report"],
      "report-social": ["Reports", "Social Report"],
      "report-governance": ["Reports", "Governance Report"],
      "report-esg-summary": ["Reports", "ESG Summary"],
      "report-custom-builder": ["Reports", "Custom Builder"],
      
      settings: ["Settings", "Overview"],
      "settings-departments": ["Settings", "Departments"],
      "settings-esg-categories": ["Settings", "ESG Categories"],
      "settings-esg-config": ["Settings", "ESG Configuration"],
      "settings-notifications": ["Settings", "Notifications"],
    };

    return mapping[view] || [view.charAt(0).toUpperCase() + view.slice(1)];
  };

  const [section, page] = formatBreadcrumb(activeView);

  return (
    <header
      className={`h-20 fixed top-0 right-0 z-20 flex items-center justify-between px-8 transition-all duration-500 ease-in-out border-b ${
        collapsed ? "left-20" : "left-64"
      } ${
        scrolled
          ? "bg-white/85 backdrop-blur-md border-[#1B5E20]/15 shadow-sm"
          : "bg-transparent border-transparent"
      }`}
    >
      {/* Left Area: Breadcrumbs & Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 rounded-md text-slate-500 hover:text-[#1B5E20] hover:bg-emerald-50 border border-transparent"
        >
          <Menu size={22} />
        </button>

        <div className="flex items-center gap-2 text-base select-none font-sans font-medium">
          <span className="text-slate-500 hover:text-[#1B5E20] cursor-pointer transition-colors duration-200">EcoSphere</span>
          <span className="text-slate-400">/</span>
          <span className="text-slate-600">{section}</span>
          {page && (
            <>
              <span className="text-slate-400">/</span>
              <span className="text-[#1B5E20] font-bold">{page}</span>
            </>
          )}
        </div>
      </div>

      {/* Right Area: Search, Notifications, Profile */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/70 border border-[#1B5E20]/15 focus-within:border-[#1B5E20] transition-all duration-300">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search ESG datasets..."
            className="bg-transparent border-none text-sm text-slate-800 placeholder-slate-400 outline-none w-52"
          />
        </div>

        {/* Notifications */}
        <button
          onClick={() => setNotificationsCount(0)}
          className="relative p-2 rounded-xl hover:bg-[#1B5E20]/5 border border-transparent text-slate-500 hover:text-[#1B5E20] transition-all duration-300"
        >
          <Bell size={20} />
          {notificationsCount > 0 && (
            <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          )}
        </button>

        {/* Quick ESG Status Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-[#1B5E20] text-sm font-bold">
          <Sparkles size={14} className="text-emerald-600 animate-pulse" />
          <span>ESG Grade: AA</span>
        </div>

        {/* Small Profile */}
        {user && (
          <div className="flex items-center gap-2 select-none border-l border-[#1B5E20]/10 pl-4">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#1B5E20] to-[#A5D6A7] flex items-center justify-center font-bold text-sm text-white shadow-sm">
              {user.name.split(" ").map(n => n[0]).join("")}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
