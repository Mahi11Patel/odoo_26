"use client";

import { useAuth } from "@/context/AuthContext";
import { Bell, Search, Sparkles, Menu, ShieldAlert, Trophy, Target } from "lucide-react";
import { useState, useEffect, useRef } from "react";

interface HeaderProps {
  activeView: string;
  collapsed: boolean;
  onMenuToggle: () => void;
  setActiveView?: (view: string) => void;
}

export default function Header({ activeView, collapsed, onMenuToggle, setActiveView }: HeaderProps) {
  const { user } = useAuth();
  const [notificationsCount, setNotificationsCount] = useState(3);
  const [showNotifications, setShowNotifications] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [esgGrade, setEsgGrade] = useState("AA");

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const esgDatasets = [
    { name: "Corporate Office Department", view: "settings-departments", category: "Department" },
    { name: "Manufacturing Operations Department", view: "settings-departments", category: "Department" },
    { name: "Logistics & Fleet Department", view: "settings-departments", category: "Department" },
    { name: "Transition Fleet to EV Goal", view: "environmental-goals", category: "Environmental Goal" },
    { name: "Reduce Office Lighting Power Goal", view: "environmental-goals", category: "Environmental Goal" },
    { name: "Implement Zero Waste Dining Goal", view: "environmental-goals", category: "Environmental Goal" },
    { name: "Community Reforestation CSR Activity", view: "csr-activities", category: "Social Activity" },
    { name: "Office Solar Conversion CSR Activity", view: "csr-activities", category: "Social Activity" },
    { name: "Diversity & Inclusion Review Audit", view: "audits", category: "Governance Audit" },
    { name: "Code of Conduct Acknowledgment Policy", view: "governance-policies", category: "Governance Policy" },
    { name: "Non-compliance in packaging Issue", view: "compliance-issues", category: "Compliance Issue" },
    { name: "Missing fire safety training Issue", view: "compliance-issues", category: "Compliance Issue" }
  ];

  const notifications = [
    { id: 1, text: "New compliance issue flagged in Logistics Department", icon: ShieldAlert, color: "text-amber-500 bg-amber-50 border border-amber-100" },
    { id: 2, text: "Badge 'Green Explorer' automatically awarded to Jane Executive", icon: Trophy, color: "text-emerald-500 bg-emerald-50 border border-emerald-100" },
    { id: 3, text: "Environmental Goal 'Reduce Office Lighting Power' reached 44% progress", icon: Target, color: "text-blue-500 bg-blue-50 border border-blue-100" }
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);

    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch live calculated ESG Grade from scoring service endpoint
  useEffect(() => {
    const fetchScores = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${API_URL}/api/dashboard/scores`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("ecosphere_token")}`
          }
        });
        if (response.ok) {
          const scores = await response.json();
          const overall = scores.overall || 0;
          if (overall >= 90) setEsgGrade("AAA");
          else if (overall >= 80) setEsgGrade("AA");
          else if (overall >= 70) setEsgGrade("A");
          else if (overall >= 60) setEsgGrade("BBB");
          else if (overall >= 50) setEsgGrade("BB");
          else setEsgGrade("B");
        }
      } catch (e) {
        console.error("Failed to fetch score for header:", e);
      }
    };

    if (user) {
      fetchScores();
    }
  }, [user]);

  const formatBreadcrumb = (view: string) => {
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

  const filteredDatasets = searchQuery
    ? esgDatasets.filter((d) => d.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleSearchResultClick = (view: string) => {
    if (setActiveView) {
      setActiveView(view);
    }
    setSearchQuery("");
    setShowSearchResults(false);
  };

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
        <div ref={searchRef} className="hidden sm:block relative">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/70 border border-[#1B5E20]/15 focus-within:border-[#1B5E20] transition-all duration-300">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search ESG datasets..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              className="bg-transparent border-none text-sm text-slate-800 placeholder-slate-400 outline-none w-52"
            />
          </div>

          {/* Search Dropdown */}
          {showSearchResults && filteredDatasets.length > 0 && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#1B5E20]/15 rounded-xl shadow-xl z-50 overflow-hidden font-sans text-sm py-1.5 animate-fade-in">
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Matching Datasets</div>
              <div className="max-h-60 overflow-y-auto">
                {filteredDatasets.map((d, index) => (
                  <button
                    key={index}
                    onClick={() => handleSearchResultClick(d.view)}
                    className="w-full text-left px-4 py-2 hover:bg-emerald-50/50 flex justify-between items-center transition-colors"
                  >
                    <span className="font-medium text-slate-700 truncate mr-2">{d.name}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex-shrink-0">
                      {d.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notificationsRef} className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setNotificationsCount(0);
            }}
            className="relative p-2 rounded-xl hover:bg-[#1B5E20]/5 border border-transparent text-slate-500 hover:text-[#1B5E20] transition-all duration-300"
          >
            <Bell size={20} />
            {notificationsCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#1B5E20]/15 rounded-xl shadow-xl z-50 overflow-hidden font-sans text-sm py-2 animate-fade-in">
              <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                <span className="font-bold text-slate-800">Alerts & Messages</span>
                <span className="text-xs text-slate-400">Recent</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {notifications.map((n) => {
                  const Icon = n.icon;
                  return (
                    <div key={n.id} className="p-3.5 flex gap-3 hover:bg-slate-50/50 transition-colors">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${n.color}`}>
                        <Icon size={16} />
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 font-medium">{n.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Quick ESG Status Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-[#1B5E20] text-sm font-bold shadow-xs">
          <Sparkles size={14} className="text-emerald-600 animate-pulse" />
          <span>ESG Grade: {esgGrade}</span>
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
