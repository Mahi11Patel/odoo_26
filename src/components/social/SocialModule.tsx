"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { CsrActivity, EmployeeParticipation, DiversityMetric } from "@/lib/mockData";
import { Plus, Check, X, Users, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FloatingInput, DragDropUpload } from "../FormComponents";

interface SocialModuleProps {
  initialTab?: "csr" | "participation" | "diversity";
}

export default function SocialModule({ initialTab = "csr" }: SocialModuleProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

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

  // Recharts colors
  const COLORS = ["#10b981", "#34d399", "#6ee7b7", "#059669", "#047857"];

  return (
    <div className="space-y-6 font-sans relative">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Social Responsibility</h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage community outreach activities, employee compliance, and corporate diversity.</p>
        </div>

        <div className="self-start sm:self-center">
          {activeTab === "csr" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all duration-300"
            >
              <Plus size={14} /> New Activity
            </button>
          )}
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-white/5 space-x-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("csr")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "csr" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          CSR Activities
          {activeTab === "csr" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("participation")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "participation" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Employee Participation
          {activeTab === "participation" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("diversity")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "diversity" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Diversity Dashboard
          {activeTab === "diversity" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
      </div>

      {/* Content Body */}
      {loading && csrActivities.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-emerald-400" size={32} />
        </div>
      ) : (
        <div>
          {/* CSR Activities Tab */}
          {activeTab === "csr" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {csrActivities.map((act) => (
                <div
                  key={act.id}
                  className="glass-card rounded-xl border border-white/5 p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] uppercase font-semibold text-emerald-400">
                      <span>{act.date}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25">
                        {act.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100">{act.name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{act.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
                      <Users size={14} className="text-emerald-400" /> {act.joinedCount} Joined
                    </span>
                    {act.status === "Upcoming" && (
                      <button
                        onClick={() => handleJoinActivity(act.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
                          act.hasJoined
                            ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_2px_8px_rgba(16,185,129,0.15)]"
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

          {/* Employee Participation Approval Tab */}
          {activeTab === "participation" && (
            <div className="glass-panel rounded-xl border border-white/5 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                    <th className="py-3 px-5">Employee</th>
                    <th className="py-3 px-5">Activity / Challenge</th>
                    <th className="py-3 px-5">Proof Document</th>
                    <th className="py-3 px-5 text-right">XP Points</th>
                    <th className="py-3 px-5">Approval Status</th>
                    <th className="py-3 px-5 text-center">Row Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                  {participation.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                      <td className="py-3.5 px-5 font-medium text-slate-200">{item.employee}</td>
                      <td className="py-3.5 px-5">{item.activity}</td>
                      <td className="py-3.5 px-5 font-mono text-slate-400 underline cursor-pointer hover:text-emerald-400">
                        {item.proof}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-emerald-400">{item.points} XP</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            item.approval === "Approved"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : item.approval === "Rejected"
                              ? "bg-red-500/10 text-accent-red border border-red-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {item.approval}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        {item.approval === "Pending" ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleApprove(item.id)}
                              className="p-1 rounded-md bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/25 transition-all"
                              title="Approve"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              onClick={() => handleReject(item.id)}
                              className="p-1 rounded-md bg-red-500/10 text-accent-red hover:bg-red-500/20 border border-red-500/25 transition-all"
                              title="Reject"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-medium">Locked</span>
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Gender Split (Pie Chart) */}
              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200">Gender Representation</h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={diversity.gender}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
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
                <div className="flex justify-center gap-4 text-xs">
                  {diversity.gender.map((g, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                      <span className="text-slate-400">{g.label} ({g.value}%)</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Age Groups (Bar Chart) */}
              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200">Age Distribution</h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={diversity.ageGroup} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="label" stroke="rgba(255,255,255,0.4)" fontSize={10} />
                      <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]}>
                        {diversity.ageGroup.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[10px] text-slate-500 text-center">Workforce segment percentage by age bands.</p>
              </div>

              {/* Ethnicities (Horizontal stats) */}
              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200">Ethnic Diversity</h3>
                <div className="space-y-3.5">
                  {diversity.ethnicity.map((eth, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span>{eth.label}</span>
                        <span className="font-semibold text-emerald-400">{eth.value}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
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
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-[#050806] border-l border-white/10 z-50 p-6 flex flex-col justify-between shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-md font-semibold text-slate-100">Create New CSR Activity</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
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
                  <label className="block text-xs font-semibold text-emerald-400 pl-1">Description</label>
                  <textarea
                    rows={4}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/45 border border-white/10 focus:border-emerald-500 text-sm text-slate-200 outline-none transition-all duration-300"
                    placeholder="Provide details about the charity drive, beach cleanup, planting locations, etc..."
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
                form="csr-form"
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all"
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
