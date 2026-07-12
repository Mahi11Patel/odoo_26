"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { EnvironmentalGoal, EmissionFactor, ProductProfile, CarbonTransaction } from "@/lib/mockData";
import { Plus, Edit2, Trash2, Download, X, Loader2, Leaf, Zap, ArrowRight } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface EnvironmentalModuleProps {
  initialView?: string;
  onNavigate?: (view: string) => void;
}

export default function EnvironmentalModule({ initialView = "environmental" }: EnvironmentalModuleProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "goals" | "factors" | "profiles" | "transactions">("overview");
  const [loading, setLoading] = useState(false);

  // States
  const [goals, setGoals] = useState<EnvironmentalGoal[]>([]);
  const [factors, setFactors] = useState<EmissionFactor[]>([]);
  const [profiles, setProfiles] = useState<ProductProfile[]>([]);
  const [transactions, setTransactions] = useState<CarbonTransaction[]>([]);

  // Modal / Drawer state
  const [showDrawer, setShowDrawer] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form Fields
  const [goalName, setGoalName] = useState("");
  const [goalDept, setGoalDept] = useState("Operations");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalCurrent, setGoalCurrent] = useState("");
  const [goalDeadline, setGoalDeadline] = useState("");
  const [goalStatus, setGoalStatus] = useState<"Active" | "On Track" | "Completed">("Active");

  // Load Data
  const loadData = async () => {
    setLoading(true);
    try {
      const [g, f, p, t] = await Promise.all([
        api.getEnvironmentalGoals(),
        api.getEmissionFactors(),
        api.getProductProfiles(),
        api.getCarbonTransactions(),
      ]);
      setGoals(g);
      setFactors(f);
      setProfiles(p);
      setTransactions(t);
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
    if (initialView === "environmental") setActiveTab("overview");
    else if (initialView === "emission-factors") setActiveTab("factors");
    else if (initialView === "product-esg-profiles") setActiveTab("profiles");
    else if (initialView === "carbon-transactions") setActiveTab("transactions");
    else if (initialView === "environmental-goals") setActiveTab("goals");
  }, [initialView]);

  const handleExport = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${API_URL}/api/environmental/goals/export?format=csv`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("ecosphere_token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to export data");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `environmental_goals_${new Date().getTime()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Failed to export environmental goals data. Please check if the backend is running.");
    }
  };

  const openNewDrawer = () => {
    setEditId(null);
    setGoalName("");
    setGoalDept("Operations");
    setGoalTarget("");
    setGoalCurrent("");
    setGoalDeadline(new Date().toISOString().split("T")[0]);
    setGoalStatus("Active");
    setShowDrawer(true);
  };

  const openEditDrawer = (item: EnvironmentalGoal) => {
    setEditId(item.id);
    setGoalName(item.name);
    setGoalDept(item.department);
    setGoalTarget(String(item.targetCo2));
    setGoalCurrent(String(item.currentCo2));
    setGoalDeadline(item.deadline);
    setGoalStatus(item.status);
    setShowDrawer(true);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalTarget || !goalCurrent) {
      alert("Please fill in all required fields.");
      return;
    }

    const targetVal = parseFloat(goalTarget);
    const currentVal = parseFloat(goalCurrent);
    const progressVal = Math.min(100, Math.round((currentVal / targetVal) * 100));

    const goalPayload = {
      name: goalName,
      department: goalDept,
      targetCo2: targetVal,
      currentCo2: currentVal,
      progress: progressVal,
      deadline: goalDeadline,
      status: goalStatus,
    };

    setLoading(true);
    if (editId) {
      const updated = await api.updateEnvironmentalGoal(editId, goalPayload);
      setGoals(goals.map((g) => (g.id === editId ? { ...g, ...updated } : g)));
    } else {
      const created = await api.createEnvironmentalGoal(goalPayload);
      setGoals([created, ...goals]);
    }
    setLoading(false);
    setShowDrawer(false);
  };

  const handleDeleteGoal = async (id: string) => {
    if (confirm("Are you sure you want to delete this goal?")) {
      setLoading(true);
      await api.deleteEnvironmentalGoal(id);
      setGoals(goals.filter((g) => g.id !== id));
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 font-sans relative">
      {/* Title & Secondary Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1B5E20]/10 pb-5">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1E293B]">Environmental Stewardship</h2>
          <p className="text-base text-slate-500">Track carbon output, calculate product emissions, and define sustainability goals.</p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "goals" && (
            <button
              onClick={openNewDrawer}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#1B5E20] hover:bg-[#2E7D32] text-white rounded-lg text-base font-semibold shadow-sm transition-all duration-300"
            >
              <Plus size={16} /> New Goal
            </button>
          )}
          {activeTab !== "overview" && (
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-emerald-900/10 hover:bg-emerald-50/20 text-[#1B5E20] rounded-lg text-base font-semibold transition-all duration-300"
            >
              <Download size={16} /> Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Segmented Secondary Tab Navigation Bar */}
      <div className="flex flex-wrap gap-2 text-base font-medium bg-[#FAFCFA] border border-[#1B5E20]/10 p-1.5 rounded-xl self-start w-max">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "overview" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("goals")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "goals" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Environmental Goals
        </button>
        <button
          onClick={() => setActiveTab("factors")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "factors" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Emission Factors
        </button>
        <button
          onClick={() => setActiveTab("profiles")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "profiles" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Product ESG Profiles
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "transactions" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Carbon Transactions
        </button>
      </div>

      {/* Loading state */}
      {loading && goals.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-[#1B5E20]" size={36} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overview landing view */}
          {activeTab === "overview" && (
            <div className="space-y-8 animate-fade-in">
              {/* Overview KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Carbon Emissions</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">452.8 tCO₂e</p>
                  </div>
                  <div className="text-[11px] text-[#1B5E20] font-semibold mt-3 flex items-center gap-1">
                    <span>↓ -12% vs last cycle</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">ESG Milestones</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">3 / 4 Goals</p>
                  </div>
                  <div className="text-[11px] text-[#1B5E20] font-semibold mt-3 flex items-center gap-1">
                    <span>75% completion rate</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Product Sustainability</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">92% Recyclable</p>
                  </div>
                  <div className="text-[11px] text-[#1B5E20] font-semibold mt-3 flex items-center gap-1">
                    <span>Average SKU rating</span>
                  </div>
                </div>
              </div>

              {/* Main Content: Actions & Activities */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Quick Navigation Cards */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-2xl font-bold text-[#1E293B]">Explore Sub-Features</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      onClick={() => setActiveTab("goals")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Environmental Goals</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Establish department carbon reduction targets and deadline milestones.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Configure Goals <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("factors")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Emission Factors</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">View conversion indices for electricity, gas, travel, and mobile fuels.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Explore Factors <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("profiles")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Product ESG Profiles</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Manage design specs, water volumes, SKU details, and product metrics.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        View Product Profiles <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("transactions")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Carbon Transactions</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Log carbon credits purchase, direct offset ledger, and audit actions.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Log Transactions <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Quick Actions & Log */}
                <div className="space-y-6">
                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Quick Actions</h4>
                    <button
                      onClick={openNewDrawer}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1B5E20]/5 hover:bg-[#1B5E20]/10 border border-[#1B5E20]/15 text-[#1B5E20] text-sm font-semibold transition-all group"
                    >
                      <span>Define Carbon Target</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      onClick={() => setActiveTab("transactions")}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1B5E20]/5 hover:bg-[#1B5E20]/10 border border-[#1B5E20]/15 text-[#1B5E20] text-sm font-semibold transition-all group"
                    >
                      <span>Log Credit Purchase</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Recent Environmental Log</h4>
                    <div className="space-y-3.5 text-sm text-slate-600">
                      <div className="flex gap-2">
                        <Leaf size={14} className="text-[#1B5E20] flex-shrink-0 mt-0.5" />
                        <p>Q2 Carbon offset certificate verified by SustainCorp.</p>
                      </div>
                      <div className="flex gap-2">
                        <Zap size={14} className="text-[#1B5E20] flex-shrink-0 mt-0.5" />
                        <p>Updated Grid average factor value to 0.42 kg CO2e / kWh.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Environmental Goals Tab */}
          {activeTab === "goals" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[750px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Goal Name</th>
                    <th className="py-4 px-6">Department</th>
                    <th className="py-4 px-6 text-right">Target CO₂</th>
                    <th className="py-4 px-6 text-right">Current CO₂</th>
                    <th className="py-4 px-6">Progress</th>
                    <th className="py-4 px-6">Deadline</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {goals.map((goal) => (
                    <tr key={goal.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{goal.name}</td>
                      <td className="py-4 px-6">{goal.department}</td>
                      <td className="py-4 px-6 text-right font-mono font-medium">{goal.targetCo2} t</td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-[#1B5E20]">{goal.currentCo2} t</td>
                      <td className="py-4 px-6 min-w-[150px]">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-[#1B5E20] h-full rounded-full transition-all duration-300"
                              style={{ width: `${goal.progress}%` }}
                            />
                          </div>
                          <span className="font-semibold text-xs text-slate-500">{goal.progress}%</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">{goal.deadline}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            goal.status === "Completed"
                              ? "bg-emerald-50 text-[#1B5E20] border border-emerald-100"
                              : goal.status === "On Track"
                              ? "bg-teal-50 text-teal-700 border border-teal-100"
                              : "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}
                        >
                          {goal.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditDrawer(goal)}
                            className="p-1.5 rounded hover:bg-[#1B5E20]/5 text-[#1B5E20] transition-colors"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteGoal(goal.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-red-600 transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Emission Factors Tab */}
          {activeTab === "factors" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Factor Name</th>
                    <th className="py-4 px-6">Category</th>
                    <th className="py-4 px-6 text-right">Factor Value</th>
                    <th className="py-4 px-6">Unit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {factors.map((factor) => (
                    <tr key={factor.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{factor.name}</td>
                      <td className="py-4 px-6">{factor.category}</td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-[#1B5E20]">{factor.factor}</td>
                      <td className="py-4 px-6 text-slate-500 font-medium">{factor.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Product ESG Profiles Tab */}
          {activeTab === "profiles" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Product Name</th>
                    <th className="py-4 px-6">SKU</th>
                    <th className="py-4 px-6 text-right">Carbon Footprint</th>
                    <th className="py-4 px-6 text-right">Water Usage</th>
                    <th className="py-4 px-6 text-right">Recyclability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {profiles.map((profile) => (
                    <tr key={profile.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{profile.name}</td>
                      <td className="py-4 px-6 font-mono text-slate-500 font-medium">{profile.sku}</td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-[#1B5E20]">{profile.carbonFootprint} kg CO2e</td>
                      <td className="py-4 px-6 text-right font-mono">{profile.waterUsage} L</td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-teal-600">{profile.recyclability}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Carbon Transactions Tab */}
          {activeTab === "transactions" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Transaction Date</th>
                    <th className="py-4 px-6">Transaction Type</th>
                    <th className="py-4 px-6 text-right">Amount (tCO₂e)</th>
                    <th className="py-4 px-6 text-right">Cost (USD)</th>
                    <th className="py-4 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6">{tx.date}</td>
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{tx.type}</td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-[#1B5E20]">{tx.amount} t</td>
                      <td className="py-4 px-6 text-right font-mono font-medium">
                        {tx.cost > 0 ? `$${tx.cost.toLocaleString()}` : "-"}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            tx.status === "Settled"
                              ? "bg-emerald-50 text-[#1B5E20] border border-emerald-100"
                              : "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CRUD Slide-in Drawer */}
      {showDrawer && (
        <>
          <div
            onClick={() => setShowDrawer(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-40 transition-opacity"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-white border-l border-[#1B5E20]/15 z-50 p-6 flex flex-col justify-between shadow-2xl animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-xl font-bold text-[#1E293B]">
                  {editId ? "Edit Environmental Goal" : "New Environmental Goal"}
                </h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form id="goal-form" onSubmit={handleSaveGoal} className="space-y-4">
                <FloatingInput
                  label="Goal Name / Action"
                  type="text"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  required
                />

                <CustomSelect
                  label="Target Department"
                  value={goalDept}
                  onChange={(e) => setGoalDept(e.target.value)}
                  options={[
                    { value: "Operations", label: "Operations" },
                    { value: "Logistics", label: "Logistics" },
                    { value: "IT Infrastructure", label: "IT Infrastructure" },
                    { value: "Human Resources", label: "Human Resources" },
                  ]}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FloatingInput
                    label="Target CO2 (t)"
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    required
                  />
                  <FloatingInput
                    label="Current CO2 (t)"
                    type="number"
                    value={goalCurrent}
                    onChange={(e) => setGoalCurrent(e.target.value)}
                    required
                  />
                </div>

                <FloatingInput
                  label="Deadline Date"
                  type="date"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  required
                />

                <CustomSelect
                  label="Status"
                  value={goalStatus}
                  onChange={(e) => setGoalStatus(e.target.value as "Active" | "On Track" | "Completed")}
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "On Track", label: "On Track" },
                    { value: "Completed", label: "Completed" },
                  ]}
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
                form="goal-form"
                className="flex-1 py-3 rounded-lg bg-[#1B5E20] hover:bg-[#2E7D32] text-white font-semibold text-sm shadow-sm transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
