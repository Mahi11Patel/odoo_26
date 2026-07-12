"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Challenge, Badge, LeaderboardEntry } from "@/lib/mockData";
import { Plus, Award, Calendar, Zap, Compass, ZapOff, Globe, Trophy, Star, X, Loader2 } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface GamificationModuleProps {
  initialTab?: "challenges" | "participation" | "badges" | "rewards" | "leaderboard";
}

export default function GamificationModule({ initialTab = "challenges" }: GamificationModuleProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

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

  // Helper to render badge icons dynamically
  const renderBadgeIcon = (iconName: string, earned: boolean) => {
    const classes = `w-8 h-8 ${earned ? "text-emerald-400" : "text-slate-600"}`;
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

  // Mock rewards
  const rewardsList = [
    { title: "Eco Water Bottle", cost: 500, desc: "Bamboo lid, stainless steel double insulation.", stock: 12 },
    { title: "Plant a Tree in Amazon", cost: 800, desc: "Receive direct geo-coordinates and certificate.", stock: 45 },
    { title: "Public Transport Voucher", cost: 1200, desc: "$50 transit card loaded for local commutes.", stock: 5 },
    { title: "Solar Charger Hub", cost: 2000, desc: "High-efficiency panels, dual output ports.", stock: 2 },
  ];

  return (
    <div className="space-y-6 font-sans relative">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">ESG Gamification</h2>
          <p className="text-xs text-slate-400 mt-0.5">Participate in corporate challenges, earn badges, and redeem sustainability rewards.</p>
        </div>

        <div className="self-start sm:self-center">
          {activeTab === "challenges" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all duration-300"
            >
              <Plus size={14} /> New Challenge
            </button>
          )}
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-white/5 space-x-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("challenges")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "challenges" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Challenges
          {activeTab === "challenges" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("participation")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "participation" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Challenge Participation
          {activeTab === "participation" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("badges")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "badges" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Badge Gallery
          {activeTab === "badges" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("rewards")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "rewards" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Rewards Shop
          {activeTab === "rewards" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "leaderboard" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Leaderboard
          {activeTab === "leaderboard" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
      </div>

      {/* Content Body */}
      {loading && challenges.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-emerald-400" size={32} />
        </div>
      ) : (
        <div>
          {/* Challenges Tab */}
          {activeTab === "challenges" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {challenges.map((c) => (
                <div
                  key={c.id}
                  className="glass-card rounded-xl border border-white/5 p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-semibold">
                      <span
                        className={`px-2 py-0.5 rounded-full ${
                          c.difficulty === "Easy"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : c.difficulty === "Medium"
                            ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {c.difficulty}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1">
                        <Calendar size={12} /> {c.deadline}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-100">{c.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{c.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <span className="text-emerald-400 font-bold text-xs flex items-center gap-1 font-mono">
                      <Zap size={14} className="fill-emerald-400" /> +{c.xp} XP
                    </span>
                    <button
                      onClick={() => handleJoinChallenge(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
                        c.hasJoined
                          ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20"
                          : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_2px_8px_rgba(16,185,129,0.15)]"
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
            <div className="glass-panel rounded-xl border border-white/5 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                    <th className="py-3 px-5">Active Challenge</th>
                    <th className="py-3 px-5">Difficulty</th>
                    <th className="py-3 px-5">Join Date</th>
                    <th className="py-3 px-5">Target Completion</th>
                    <th className="py-3 px-5">Reward</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                  {challenges
                    .filter((c) => c.hasJoined)
                    .map((c) => (
                      <tr key={c.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                        <td className="py-3.5 px-5 font-medium text-slate-200">{c.name}</td>
                        <td className="py-3.5 px-5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                            {c.difficulty}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-slate-500">2026-07-12</td>
                        <td className="py-3.5 px-5">{c.deadline}</td>
                        <td className="py-3.5 px-5 font-mono text-emerald-400">+{c.xp} XP</td>
                      </tr>
                    ))}
                  {challenges.filter((c) => c.hasJoined).length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`glass-card p-5 rounded-xl border flex flex-col items-center justify-center text-center space-y-3 ${
                    badge.earned ? "border-emerald-500/20 bg-emerald-500/5" : "border-white/5 opacity-55 grayscale"
                  }`}
                >
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center border ${
                      badge.earned
                        ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(52,211,153,0.1)]"
                        : "bg-white/5 border-white/5"
                    }`}
                  >
                    {renderBadgeIcon(badge.icon, badge.earned)}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{badge.name}</h4>
                    <p className="text-[10px] text-slate-500 mt-1 max-w-[150px] leading-normal">{badge.description}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${
                      badge.earned ? "bg-emerald-500/15 text-emerald-400" : "bg-white/5 text-slate-500"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {rewardsList.map((reward, idx) => (
                <div
                  key={idx}
                  className="glass-card p-5 rounded-xl border border-white/5 flex flex-col justify-between gap-4 hover:border-emerald-500/20"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-slate-200">{reward.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{reward.desc}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-3">
                    <span className="text-slate-500 text-[10px] font-medium">In Stock: {reward.stock}</span>
                    <button
                      onClick={() => alert(`Purchasing ${reward.title} for ${reward.cost} XP...`)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-all duration-300 flex items-center gap-1.5 shadow-[0_2px_6px_rgba(16,185,129,0.1)]"
                    >
                      Redeem for <span className="font-mono">{reward.cost} XP</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Leaderboard Tab */}
          {activeTab === "leaderboard" && (
            <div className="glass-panel rounded-xl border border-white/5 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                    <th className="py-3 px-5 text-center w-16">Rank</th>
                    <th className="py-3 px-5">Employee Name</th>
                    <th className="py-3 px-5">Department</th>
                    <th className="py-3.5 px-5 text-right pr-8">Total Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                  {leaderboard.map((entry) => {
                    const isTop3 = entry.rank <= 3;
                    const colors = ["text-yellow-400", "text-slate-300", "text-amber-600"];
                    return (
                      <tr
                        key={entry.rank}
                        className={`transition-colors duration-200 ${
                          isTop3 ? "bg-emerald-500/[0.02] hover:bg-emerald-500/[0.04]" : "hover:bg-white/[0.02]"
                        }`}
                      >
                        <td className="py-3.5 px-5 text-center font-bold font-mono">
                          {isTop3 ? (
                            <span className="flex items-center justify-center gap-1">
                              <Trophy size={14} className={colors[entry.rank - 1]} /> {entry.rank}
                            </span>
                          ) : (
                            entry.rank
                          )}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-slate-200">{entry.name}</td>
                        <td className="py-3.5 px-5 text-slate-400">{entry.department}</td>
                        <td className="py-3.5 px-5 text-right font-mono text-emerald-400 font-bold pr-8">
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
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-[#050806] border-l border-l-white/10 z-50 p-6 flex flex-col justify-between shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-md font-semibold text-slate-100">Create Sustainability Challenge</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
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
                  <label className="block text-xs font-semibold text-emerald-400 pl-1">Description / Rules</label>
                  <textarea
                    rows={4}
                    value={challDesc}
                    onChange={(e) => setChallDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/45 border border-white/10 focus:border-emerald-500 text-sm text-slate-200 outline-none transition-all duration-300"
                    placeholder="Enter what employees need to accomplish, e.g., 'Carpool for 2 weeks', 'Achieve zero plastic waste'..."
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
                    onChange={(e) => setChallDiff(e.target.value as any)}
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

            <div className="border-t border-white/5 pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setShowDrawer(false)}
                className="flex-1 py-2.5 rounded-lg border border-white/10 hover:bg-white/5 text-slate-300 font-semibold text-xs transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="chall-form"
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all"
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
