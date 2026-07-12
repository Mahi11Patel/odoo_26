"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { CsrActivity, EmployeeParticipation, DiversityMetric } from "@/lib/mockData";
import { Plus, Check, X, Users, Loader2, Heart, HeartHandshake, ShieldAlert, ArrowRight } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FloatingInput, DragDropUpload } from "../FormComponents";

interface SocialModuleProps {
  initialView?: string;
  onNavigate: (view: string) => void;
}

export default function SocialModule({ initialView = "social", onNavigate }: SocialModuleProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "csr" | "participation" | "diversity">("overview");
  const [loading, setLoading] = useState(false);

  // States
  const [csrActivities, setCsrActivities] = useState<CsrActivity[]>([]);
  const [participation, setParticipation] = useState<EmployeeParticipation[]>([]);
  const [diversity, setDiversity] = useState<DiversityMetric | null>(null);

  // Modal State for New CSR Activity
  const [showDrawer, setShowDrawer] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDate, setNewDate] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [c, p, d] = await Promise.all([
        api.getCsrActivities(),
        api.getEmployeeParticipations(),
        api.getDiversityMetrics(),
      ]);
      setCsrActivities(c);
      setParticipation(p);
      setDiversity(d);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync with initialView prop changes
  useEffect(() => {
    if (initialView === "social") setActiveTab("overview");
    else if (initialView === "csr-activities") setActiveTab("csr");
    else if (initialView === "employee-participation") setActiveTab("participation");
    else if (initialView === "diversity-dashboard") setActiveTab("diversity");
  }, [initialView]);

  const handleJoinActivity = async (id: string) => {
    const res = await api.joinCsrActivity(id);
    if (res.joined) {
      setCsrActivities(
        csrActivities.map((act) =>
          act.id === id
            ? { ...act, joinedCount: act.joinedCount + (act.hasJoined ? -1 : 1), hasJoined: !act.hasJoined }
            : act
        )
      );
    }
  };

  const handleApprove = async (id: string) => {
    await api.updateParticipationStatus(id, "Approved");
    setParticipation(
      participation.map((item) => (item.id === id ? { ...item, approval: "Approved" } : item))
    );
  };

  const handleReject = async (id: string) => {
    await api.updateParticipationStatus(id, "Rejected");
    setParticipation(
      participation.map((item) => (item.id === id ? { ...item, approval: "Rejected" } : item))
    );
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc || !newDate) return;

    const payload = {
      name: newTitle,
      description: newDesc,
      date: newDate,
    };

    setLoading(true);
    const created = await api.createCsrActivity(payload);
    setCsrActivities([created, ...csrActivities]);
    setLoading(false);
    setShowDrawer(false);
    setNewTitle("");
    setNewDesc("");
    setNewDate("");
  };

  const COLORS = ["#1565C0", "#42A5F5", "#90CAF9", "#1E88E5", "#0D47A1"];

  return (
    <div className="space-y-8 font-sans relative">
      {/* Title & Secondary Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1B5E20]/10 pb-5">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1E293B]">Social Responsibility</h2>
          <p className="text-base text-slate-500">Manage corporate charity outreach, volunteering participation, and workplace diversity analytics.</p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "csr" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#1565C0] hover:bg-[#0D47A1] text-white rounded-lg text-base font-semibold shadow-sm transition-all duration-300"
            >
              <Plus size={16} /> New Activity
            </button>
          )}
        </div>
      </div>

      {/* Segmented Secondary Tab Navigation Bar */}
      <div className="flex flex-wrap gap-2 text-base font-medium bg-[#FAFCFA] border border-[#1B5E20]/10 p-1.5 rounded-xl self-start w-max">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "overview" ? "bg-[#1565C0] text-white font-semibold" : "text-slate-600 hover:text-[#1565C0]"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("csr")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "csr" ? "bg-[#1565C0] text-white font-semibold" : "text-slate-600 hover:text-[#1565C0]"
          }`}
        >
          CSR Activities
        </button>
        <button
          onClick={() => setActiveTab("participation")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "participation" ? "bg-[#1565C0] text-white font-semibold" : "text-slate-600 hover:text-[#1565C0]"
          }`}
        >
          Employee Participation
        </button>
        <button
          onClick={() => setActiveTab("diversity")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "diversity" ? "bg-[#1565C0] text-white font-semibold" : "text-slate-600 hover:text-[#1565C0]"
          }`}
        >
          Diversity Dashboard
        </button>
      </div>

      {/* Content Body */}
      {loading && csrActivities.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-[#1565C0]" size={36} />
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
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">CSR Initiatives</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">4 Active Campaigns</p>
                  </div>
                  <div className="text-[11px] text-[#1565C0] font-semibold mt-3 flex items-center gap-1">
                    <span>Involvements up 12%</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Community Service</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">2,840 Hours Logged</p>
                  </div>
                  <div className="text-[11px] text-[#1565C0] font-semibold mt-3 flex items-center gap-1">
                    <span>Corporate contribution</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">DEI Score</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">88% Inclusion Index</p>
                  </div>
                  <div className="text-[11px] text-[#1565C0] font-semibold mt-3 flex items-center gap-1">
                    <span>DEI Audit compliant</span>
                  </div>
                </div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sub-navigation exploration */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-2xl font-bold text-[#1E293B]">Explore Sub-Features</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      onClick={() => setActiveTab("csr")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1565C0]/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">CSR Activities</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Join active volunteer events (tree plantations, beach cleanups, charity drives).</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1565C0] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Browse Activities <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("participation")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1565C0]/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Employee Participation</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Verify activity proofs, reward XP points, and moderate submissions.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1565C0] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Moderate Submissions <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("diversity")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1565C0]/40 transition-all group sm:col-span-2"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Diversity Dashboard</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Workforce demographic metrics including gender splits, age distributions, and ethnic divisions.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1565C0] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Open Diversity Board <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column details */}
                <div className="space-y-6">
                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Quick Actions</h4>
                    <button
                      onClick={() => setShowDrawer(true)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1565C0]/5 hover:bg-[#1565C0]/10 border border-[#1565C0]/15 text-[#1565C0] text-sm font-semibold transition-all group"
                    >
                      <span>Create New CSR Campaign</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      onClick={() => setActiveTab("participation")}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1565C0]/5 hover:bg-[#1565C0]/10 border border-[#1565C0]/15 text-[#1565C0] text-sm font-semibold transition-all group"
                    >
                      <span>Review Pending Proofs</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Recent Social Log</h4>
                    <div className="space-y-3.5 text-sm text-slate-600">
                      <div className="flex gap-2">
                        <Heart className="text-[#1565C0] flex-shrink-0 mt-0.5" />
                        <p>Elena Rostova submitted proof for Beach Cleanup (Approved +200 XP).</p>
                      </div>
                      <div className="flex gap-2">
                        <HeartHandshake className="text-[#1565C0] flex-shrink-0 mt-0.5" />
                        <p>15 employees joined the upcoming Tree Planting Drive.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CSR Activities Tab */}
          {activeTab === "csr" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {csrActivities.map((act) => (
                <div
                  key={act.id}
                  className="glass-card rounded-xl border border-[#1B5E20]/10 p-6 flex flex-col justify-between space-y-4 shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs uppercase font-bold text-[#1565C0]">
                      <span>{act.date}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1565C0]/10 border border-[#1565C0]/20">
                        {act.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#1E293B]">{act.name}</h3>
                    <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">{act.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className="text-xs text-slate-500 flex items-center gap-1.5 font-semibold">
                      <Users size={16} className="text-[#1565C0]" /> {act.joinedCount} Joined
                    </span>
                    {act.status === "Upcoming" && (
                      <button
                        onClick={() => handleJoinActivity(act.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                          act.hasJoined
                            ? "bg-[#1565C0]/10 text-[#1565C0] border border-[#1565C0]/20 hover:bg-[#1565C0]/20"
                            : "bg-[#1565C0] hover:bg-[#0D47A1] text-white shadow-sm"
                        }`}
                      >
                        {act.hasJoined ? "Leave" : "Join"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Employee Participation Tab */}
          {activeTab === "participation" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Employee</th>
                    <th className="py-4 px-6">Activity / Challenge</th>
                    <th className="py-4 px-6">Proof Document</th>
                    <th className="py-4 px-6 text-right">XP Points</th>
                    <th className="py-4 px-6">Approval Status</th>
                    <th className="py-4 px-6 text-center">Row Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {participation.map((item) => (
                    <tr key={item.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{item.employee}</td>
                      <td className="py-4 px-6">{item.activity}</td>
                      <td className="py-4 px-6 font-mono text-slate-500 underline cursor-pointer hover:text-[#1565C0]">
                        {item.proof}
                      </td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-[#1565C0]">{item.points} XP</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            item.approval === "Approved"
                              ? "bg-emerald-50 text-[#1B5E20] border border-emerald-100"
                              : item.approval === "Rejected"
                              ? "bg-red-50 text-red-700 border border-red-100"
                              : "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}
                        >
                          {item.approval}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        {item.approval === "Pending" ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleApprove(item.id)}
                              className="p-1.5 rounded-md bg-emerald-50 text-[#1B5E20] hover:bg-[#1B5E20]/10 border border-[#1B5E20]/20 transition-all"
                              title="Approve"
                            >
                              <Check size={14} />
                            </button>
                            <button
                              onClick={() => handleReject(item.id)}
                              className="p-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-50 border border-red-200 transition-all"
                              title="Reject"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 font-semibold uppercase">Locked</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Diversity Dashboard Tab */}
          {activeTab === "diversity" && diversity && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
              {/* Gender Representation */}
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                <h3 className="text-lg font-bold text-[#1E293B]">Gender Representation</h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={diversity.gender}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {diversity.gender.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center flex-wrap gap-4 text-xs font-semibold">
                  {diversity.gender.map((g, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                      <span className="text-slate-600">{g.label} ({g.value}%)</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Age Distribution */}
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                <h3 className="text-lg font-bold text-[#1E293B]">Age Distribution</h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={diversity.ageGroup} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="label" stroke="rgba(0,0,0,0.4)" fontSize={11} />
                      <YAxis stroke="rgba(0,0,0,0.4)" fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#1565C0" radius={[4, 4, 0, 0]}>
                        {diversity.ageGroup.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-slate-500 text-center font-medium">Workforce segments percentage representation.</p>
              </div>

              {/* Ethnic Diversity */}
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                <h3 className="text-lg font-bold text-[#1E293B]">Ethnic Diversity</h3>
                <div className="space-y-4">
                  {diversity.ethnicity.map((eth, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-sm text-slate-700">
                        <span>{eth.label}</span>
                        <span className="font-bold text-[#1565C0]">{eth.value}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#1565C0] h-full rounded-full"
                          style={{ width: `${eth.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create CSR Activity Drawer */}
      {showDrawer && (
        <>
          <div
            onClick={() => setShowDrawer(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-40"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-white border-l border-[#1B5E20]/15 z-50 p-6 flex flex-col justify-between shadow-2xl animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-xl font-bold text-[#1E293B]">Create New CSR Activity</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form id="csr-form" onSubmit={handleCreateActivity} className="space-y-4">
                <FloatingInput
                  label="Activity Name"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
                
                <div className="space-y-1 font-sans">
                  <label className="block text-xs font-semibold text-emerald-600 pl-1">Description</label>
                  <textarea
                    rows={4}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-[#1565C0] text-sm text-slate-800 outline-none transition-all duration-300"
                    placeholder="Provide details about the charity drive..."
                    required
                  />
                </div>

                <FloatingInput
                  label="Scheduled Date"
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                />

                <DragDropUpload onFileSelect={() => {}} label="Campaign Attachment" />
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
                form="csr-form"
                className="flex-1 py-3 rounded-lg bg-[#1565C0] hover:bg-[#0D47A1] text-white font-semibold text-sm shadow-sm transition-all"
              >
                Create Campaign
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
