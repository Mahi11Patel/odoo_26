"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Challenge, Badge, LeaderboardEntry } from "@/lib/mockData";
import { Plus, Award, Calendar, Zap, Compass, ZapOff, Globe, Trophy, Star, X, Loader2, Sparkles, ShoppingBag, ArrowRight } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface GamificationModuleProps {
  initialView?: string;
  onNavigate: (view: string) => void;
}

export default function GamificationModule({ initialView = "gamification", onNavigate }: GamificationModuleProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "challenges" | "participation" | "badges" | "rewards" | "leaderboard">(
    "overview"
  );
  const [loading, setLoading] = useState(false);

  // States
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Create Challenge state
  const [showDrawer, setShowDrawer] = useState(false);
  const [challName, setChallName] = useState("");
  const [challDesc, setChallDesc] = useState("");
  const [challXp, setChallXp] = useState("");
  const [challDiff, setChallDiff] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [challDeadline, setChallDeadline] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [c, b, l] = await Promise.all([api.getChallenges(), api.getBadges(), api.getLeaderboard()]);
      setChallenges(c);
      setBadges(b);
      setLeaderboard(l);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync tab view with initialView prop changes
  useEffect(() => {
    if (initialView === "gamification") setActiveTab("overview");
    else if (initialView === "challenges") setActiveTab("challenges");
    else if (initialView === "challenge-participation") setActiveTab("participation");
    else if (initialView === "badges") setActiveTab("badges");
    else if (initialView === "rewards") setActiveTab("rewards");
    else if (initialView === "leaderboard") setActiveTab("leaderboard");
  }, [initialView]);

  const handleJoinChallenge = async (id: string) => {
    const res = await api.joinChallenge(id);
    if (res.joined) {
      setChallenges(
        challenges.map((c) => (c.id === id ? { ...c, hasJoined: !c.hasJoined } : c))
      );
    }
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challName || !challDesc || !challXp || !challDeadline) return;

    const payload = {
      name: challName,
      description: challDesc,
      xp: parseInt(challXp),
      difficulty: challDiff,
      deadline: challDeadline,
    };

    setLoading(true);
    const created = await api.createChallenge(payload);
    setChallenges([created, ...challenges]);
    setLoading(false);
    setShowDrawer(false);

    // Reset Form
    setChallName("");
    setChallDesc("");
    setChallXp("");
    setChallDiff("Medium");
    setChallDeadline("");
  };

  const renderBadgeIcon = (iconName: string, earned: boolean) => {
    const classes = `w-8 h-8 ${earned ? "text-teal-600" : "text-slate-400"}`;
    switch (iconName) {
      case "Compass":
        return <Compass className={classes} />;
      case "ZapOff":
        return <ZapOff className={classes} />;
      case "Award":
        return <Award className={classes} />;
      case "Globe":
        return <Globe className={classes} />;
      default:
        return <Award className={classes} />;
    }
  };

  const rewardsList = [
    { title: "Eco Water Bottle", cost: 500, desc: "Bamboo lid, stainless steel double insulation.", stock: 12 },
    { title: "Plant a Tree in Amazon", cost: 800, desc: "Receive direct geo-coordinates and certificate.", stock: 45 },
    { title: "Public Transport Voucher", cost: 1200, desc: "$50 transit card loaded for local commutes.", stock: 5 },
    { title: "Solar Charger Hub", cost: 2000, desc: "High-efficiency panels, dual output ports.", stock: 2 },
  ];

  return (
    <div className="space-y-8 font-sans relative">
      {/* Title & Secondary Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1B5E20]/10 pb-5">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1E293B]">ESG Gamification</h2>
          <p className="text-base text-slate-500">Participate in corporate challenges, earn achievement badges, and redeem sustainability rewards.</p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "challenges" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-teal-700 hover:bg-teal-600 text-white rounded-lg text-base font-semibold shadow-sm transition-all duration-300"
            >
              <Plus size={16} /> New Challenge
            </button>
          )}
        </div>
      </div>

      {/* Segmented Secondary Tab Navigation Bar */}
      <div className="flex flex-wrap gap-2 text-base font-medium bg-[#FAFCFA] border border-[#1B5E20]/10 p-1.5 rounded-xl self-start w-max">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "overview" ? "bg-teal-700 text-white font-semibold" : "text-slate-600 hover:text-teal-700"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("challenges")}
          className={`px-4 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "challenges" ? "bg-teal-700 text-white font-semibold" : "text-slate-600 hover:text-teal-700"
          }`}
        >
          Challenges
        </button>
        <button
          onClick={() => setActiveTab("participation")}
          className={`px-4 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "participation" ? "bg-teal-700 text-white font-semibold" : "text-slate-600 hover:text-teal-700"
          }`}
        >
          Challenge Participation
        </button>
        <button
          onClick={() => setActiveTab("badges")}
          className={`px-4 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "badges" ? "bg-teal-700 text-white font-semibold" : "text-slate-600 hover:text-teal-700"
          }`}
        >
          Badge Gallery
        </button>
        <button
          onClick={() => setActiveTab("rewards")}
          className={`px-4 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "rewards" ? "bg-teal-700 text-white font-semibold" : "text-slate-600 hover:text-teal-700"
          }`}
        >
          Rewards Shop
        </button>
        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`px-4 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "leaderboard" ? "bg-teal-700 text-white font-semibold" : "text-slate-600 hover:text-teal-700"
          }`}
        >
          Leaderboard
        </button>
      </div>

      {/* Content Body */}
      {loading && challenges.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-teal-600" size={36} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overview Landing View */}
          {activeTab === "overview" && (
            <div className="space-y-8 animate-fade-in">
              {/* Overview KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee Rank</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">4th Place</p>
                  </div>
                  <div className="text-[11px] text-teal-700 font-semibold mt-3 flex items-center gap-1">
                    <span>Active in 2 sprints</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">XP Points</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">1,420 XP</p>
                  </div>
                  <div className="text-[11px] text-teal-700 font-semibold mt-3 flex items-center gap-1">
                    <span>+240 XP earned this week</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Badges Earned</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">2 / 4 Badges</p>
                  </div>
                  <div className="text-[11px] text-teal-700 font-semibold mt-3 flex items-center gap-1">
                    <span>Latest: Carbon Saver</span>
                  </div>
                </div>
              </div>

              {/* Exploration Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-2xl font-bold text-[#1E293B]">Explore Sub-Features</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      onClick={() => setActiveTab("challenges")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-teal-700/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Challenges</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Commit to biking, recycling, and carbon reduction sprints.</p>
                      </div>
                      <span className="text-xs font-semibold text-teal-700 flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Explore Sprints <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("badges")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-teal-700/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Badge Gallery</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Check milestones like Green Explorer, Carbon Saver, and Earth Hero.</p>
                      </div>
                      <span className="text-xs font-semibold text-teal-700 flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Browse Badges <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("rewards")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-teal-700/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Rewards Shop</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Redeem reusable bottles, plant trees in the Amazon, or buy transit cards.</p>
                      </div>
                      <span className="text-xs font-semibold text-teal-700 flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Redeem Rewards <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("leaderboard")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-teal-700/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Monthly Leaderboard</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Compare scores against other employees and active departments.</p>
                      </div>
                      <span className="text-xs font-semibold text-teal-700 flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        View Leaderboard <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Quick Actions & Log */}
                <div className="space-y-6">
                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Quick Actions</h4>
                    <button
                      onClick={() => setActiveTab("challenges")}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-teal-50 hover:bg-teal-100/50 border border-teal-200 text-teal-700 text-sm font-semibold transition-all group"
                    >
                      <span>Join Commute Sprint</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      onClick={() => setActiveTab("rewards")}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-teal-50 hover:bg-teal-100/50 border border-teal-200 text-teal-700 text-sm font-semibold transition-all group"
                    >
                      <span>Redeem Transit Vouchers</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Recent Activity</h4>
                    <div className="space-y-3.5 text-sm text-slate-600">
                      <div className="flex gap-2">
                        <Trophy size={14} className="text-teal-700 flex-shrink-0 mt-0.5" />
                        <p>Alexander Wright unlocked "Carbon Saver" achievement badge.</p>
                      </div>
                      <div className="flex gap-2">
                        <Sparkles size={14} className="text-teal-700 flex-shrink-0 mt-0.5" />
                        <p>Recycle Challenge has been successfully marked as completed.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Challenges Tab */}
          {activeTab === "challenges" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {challenges.map((c) => (
                <div
                  key={c.id}
                  className="glass-card rounded-xl border border-[#1B5E20]/10 p-6 flex flex-col justify-between space-y-4 shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span
                        className={`px-2.5 py-0.5 rounded-full ${
                          c.difficulty === "Easy"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : c.difficulty === "Medium"
                            ? "bg-teal-50 text-teal-700 border border-teal-100"
                            : "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}
                      >
                        {c.difficulty}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-bold">
                        <Calendar size={13} /> {c.deadline}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#1E293B]">{c.name}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed line-clamp-3">{c.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className="text-teal-700 font-bold text-sm flex items-center gap-1 font-mono">
                      <Zap size={16} className="fill-teal-600 text-teal-600" /> +{c.xp} XP
                    </span>
                    <button
                      onClick={() => handleJoinChallenge(c.id)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                        c.hasJoined
                          ? "bg-teal-100/50 text-teal-700 border border-teal-200 hover:bg-teal-200/50"
                          : "bg-teal-700 hover:bg-teal-600 text-white shadow-sm"
                      }`}
                    >
                      {c.hasJoined ? "Leave Challenge" : "Join Challenge"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Challenge Participation Tab */}
          {activeTab === "participation" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Active Challenge</th>
                    <th className="py-4 px-6">Difficulty</th>
                    <th className="py-4 px-6">Join Date</th>
                    <th className="py-4 px-6">Target Completion</th>
                    <th className="py-4 px-6">Reward</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {challenges
                    .filter((c) => c.hasJoined)
                    .map((c) => (
                      <tr key={c.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                        <td className="py-4 px-6 font-bold text-[#1E293B]">{c.name}</td>
                        <td className="py-4 px-6">
                          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                            {c.difficulty}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-500 font-medium">2026-07-12</td>
                        <td className="py-4 px-6">{c.deadline}</td>
                        <td className="py-4 px-6 font-mono font-bold text-teal-600">+{c.xp} XP</td>
                      </tr>
                    ))}
                  {challenges.filter((c) => c.hasJoined).length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500 text-sm">
                        No active challenge participation logged. Join a challenge to get started!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Badge Gallery Tab */}
          {activeTab === "badges" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`glass-card p-6 rounded-xl border flex flex-col items-center justify-center text-center space-y-4 ${
                    badge.earned ? "border-teal-500/25 bg-teal-50/40" : "border-slate-200 opacity-60 grayscale"
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center border ${
                      badge.earned
                        ? "bg-teal-50 border-teal-200 shadow-sm"
                        : "bg-slate-50 border-slate-100"
                    }`}
                  >
                    {renderBadgeIcon(badge.icon, badge.earned)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1E293B]">{badge.name}</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-[150px] leading-normal">{badge.description}</p>
                  </div>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      badge.earned ? "bg-teal-100 text-teal-800" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {badge.earned ? "Earned" : "Locked"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Rewards Shop Tab */}
          {activeTab === "rewards" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {rewardsList.map((reward, idx) => (
                <div
                  key={idx}
                  className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between gap-5 hover:border-teal-700/30"
                >
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#1E293B]">{reward.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{reward.desc}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-slate-500 text-xs font-semibold">In Stock: {reward.stock}</span>
                    <button
                      onClick={() => alert(`Purchasing ${reward.title} for ${reward.cost} XP...`)}
                      className="px-4 py-2 bg-teal-700 hover:bg-teal-600 text-white rounded-lg text-xs font-bold transition-all duration-300 flex items-center gap-1.5 shadow-sm"
                    >
                      <ShoppingBag size={13} /> Redeem for <span className="font-mono">{reward.cost} XP</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Leaderboard Tab */}
          {activeTab === "leaderboard" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6 text-center w-20">Rank</th>
                    <th className="py-4 px-6">Employee Name</th>
                    <th className="py-4 px-6">Department</th>
                    <th className="py-4 px-6 text-right pr-12">Total Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {leaderboard.map((entry) => {
                    const isTop3 = entry.rank <= 3;
                    const trophyColors = ["text-yellow-500", "text-slate-400", "text-amber-700"];
                    return (
                      <tr
                        key={entry.rank}
                        className={`transition-colors duration-200 ${
                          isTop3 ? "bg-teal-50/10 hover:bg-teal-50/25" : "hover:bg-emerald-50/5"
                        }`}
                      >
                        <td className="py-4 px-6 text-center font-bold font-mono">
                          {isTop3 ? (
                            <span className="flex items-center justify-center gap-1 text-base">
                              <Trophy size={16} className={trophyColors[entry.rank - 1]} /> {entry.rank}
                            </span>
                          ) : (
                            entry.rank
                          )}
                        </td>
                        <td className="py-4 px-6 font-bold text-[#1E293B]">{entry.name}</td>
                        <td className="py-4 px-6 text-slate-500 font-medium">{entry.department}</td>
                        <td className="py-4 px-6 text-right font-mono text-teal-700 font-bold pr-12">
                          {entry.xp} XP
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* New Challenge Drawer */}
      {showDrawer && (
        <>
          <div
            onClick={() => setShowDrawer(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-40"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-white border-l border-[#1B5E20]/15 z-50 p-6 flex flex-col justify-between shadow-2xl animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-xl font-bold text-[#1E293B]">Create Sustainability Challenge</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form id="chall-form" onSubmit={handleCreateChallenge} className="space-y-4">
                <FloatingInput
                  label="Challenge Title"
                  type="text"
                  value={challName}
                  onChange={(e) => setChallName(e.target.value)}
                  required
                />

                <div className="space-y-1 font-sans">
                  <label className="block text-xs font-semibold text-emerald-600 pl-1">Description / Rules</label>
                  <textarea
                    rows={4}
                    value={challDesc}
                    onChange={(e) => setChallDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-teal-700 text-sm text-slate-800 outline-none transition-all duration-300"
                    placeholder="Enter what employees need to accomplish..."
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FloatingInput
                    label="Reward (XP)"
                    type="number"
                    value={challXp}
                    onChange={(e) => setChallXp(e.target.value)}
                    required
                  />
                  <CustomSelect
                    label="Difficulty"
                    value={challDiff}
                    onChange={(e) => setChallDiff(e.target.value as "Easy" | "Medium" | "Hard")}
                    options={[
                      { value: "Easy", label: "Easy" },
                      { value: "Medium", label: "Medium" },
                      { value: "Hard", label: "Hard" },
                    ]}
                  />
                </div>

                <FloatingInput
                  label="Challenge Deadline"
                  type="date"
                  value={challDeadline}
                  onChange={(e) => setChallDeadline(e.target.value)}
                  required
                />
              </form>
            </div>

            <div className="border-t border-slate-100 pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setShowDrawer(false)}
                className="flex-1 py-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="chall-form"
                className="flex-1 py-3 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-semibold text-sm shadow-sm transition-all"
              >
                Launch Challenge
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
