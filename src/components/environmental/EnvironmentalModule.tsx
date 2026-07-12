"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { EnvironmentalGoal, EmissionFactor, ProductProfile, CarbonTransaction } from "@/lib/mockData";
import { Plus, Edit2, Trash2, Download, X, Loader2 } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface EnvironmentalModuleProps {
  initialTab?: "goals" | "factors" | "profiles" | "transactions";
}

export default function EnvironmentalModule({ initialTab = "goals" }: EnvironmentalModuleProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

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

  const handleExport = () => {
    alert(`Exporting ${activeTab} data as CSV...`);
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
      // Update
      const updated = await api.updateEnvironmentalGoal(editId, goalPayload);
      setGoals(goals.map((g) => (g.id === editId ? { ...g, ...updated } : g)));
    } else {
      // Create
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
    <div className="space-y-6 font-sans relative">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Environmental Dashboard</h2>
          <p className="text-xs text-slate-400 mt-0.5">Track, edit, and audit carbon emissions and environmental milestones.</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {activeTab === "goals" && (
            <button
              onClick={openNewDrawer}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all duration-300"
            >
              <Plus size={14} /> New Goal
            </button>
          )}
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 rounded-lg text-xs font-semibold transition-all duration-300"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-white/5 space-x-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("goals")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "goals" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Environmental Goals
          {activeTab === "goals" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("factors")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "factors" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Emission Factors
          {activeTab === "factors" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("profiles")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "profiles" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Product ESG Profiles
          {activeTab === "profiles" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "transactions" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Carbon Transactions
          {activeTab === "transactions" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
      </div>

      {/* Tables / Content Area */}
      {loading && goals.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-emerald-400" size={32} />
        </div>
      ) : (
        <div className="glass-panel rounded-xl border border-white/5 overflow-x-auto">
          {activeTab === "goals" && (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Name</th>
                  <th className="py-3 px-5">Department</th>
                  <th className="py-3 px-5 text-right">Target CO₂</th>
                  <th className="py-3 px-5 text-right">Current CO₂</th>
                  <th className="py-3 px-5">Progress</th>
                  <th className="py-3 px-5">Deadline</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {goals.map((goal) => (
                  <tr key={goal.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5 font-medium text-slate-200">{goal.name}</td>
                    <td className="py-3.5 px-5">{goal.department}</td>
                    <td className="py-3.5 px-5 text-right font-mono">{goal.targetCo2} t</td>
                    <td className="py-3.5 px-5 text-right font-mono text-emerald-400">{goal.currentCo2} t</td>
                    <td className="py-3.5 px-5 min-w-[150px]">
                      <div className="flex items-center gap-3">
                        <div className="w-24 bg-white/5 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                        <span className="font-semibold text-[10px] text-slate-400">{goal.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">{goal.deadline}</td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          goal.status === "Completed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : goal.status === "On Track"
                            ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {goal.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditDrawer(goal)}
                          className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-emerald-400 transition-colors"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-accent-red transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === "factors" && (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Factor Name</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5 text-right">Factor Value</th>
                  <th className="py-3 px-5">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {factors.map((factor) => (
                  <tr key={factor.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5 font-medium text-slate-200">{factor.name}</td>
                    <td className="py-3.5 px-5">{factor.category}</td>
                    <td className="py-3.5 px-5 text-right font-mono text-emerald-400">{factor.factor}</td>
                    <td className="py-3.5 px-5 text-slate-400">{factor.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === "profiles" && (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Product Name</th>
                  <th className="py-3 px-5">SKU</th>
                  <th className="py-3 px-5 text-right">Carbon Footprint</th>
                  <th className="py-3 px-5 text-right">Water Usage</th>
                  <th className="py-3 px-5 text-right">Recyclability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {profiles.map((profile) => (
                  <tr key={profile.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5 font-medium text-slate-200">{profile.name}</td>
                    <td className="py-3.5 px-5 font-mono text-slate-400">{profile.sku}</td>
                    <td className="py-3.5 px-5 text-right font-mono text-emerald-400">{profile.carbonFootprint} kg CO2e</td>
                    <td className="py-3.5 px-5 text-right font-mono">{profile.waterUsage} L</td>
                    <td className="py-3.5 px-5 text-right font-mono text-teal-400">{profile.recyclability}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === "transactions" && (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Type</th>
                  <th className="py-3 px-5 text-right">Amount (tCO₂e)</th>
                  <th className="py-3 px-5 text-right">Cost (USD)</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5">{tx.date}</td>
                    <td className="py-3.5 px-5 font-medium text-slate-200">{tx.type}</td>
                    <td className="py-3.5 px-5 text-right font-mono text-emerald-400">{tx.amount} t</td>
                    <td className="py-3.5 px-5 text-right font-mono">
                      {tx.cost > 0 ? `$${tx.cost.toLocaleString()}` : "-"}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          tx.status === "Settled"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* CRUD Slide-in Drawer */}
      {showDrawer && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setShowDrawer(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity"
          />
          {/* Content Panel */}
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-[#050806] border-l border-white/10 z-50 p-6 flex flex-col justify-between shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-md font-semibold text-slate-100">
                  {editId ? "Edit Environmental Goal" : "New Environmental Goal"}
                </h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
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
                  onChange={(e) => setGoalStatus(e.target.value as any)}
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "On Track", label: "On Track" },
                    { value: "Completed", label: "Completed" },
                  ]}
                />
              </form>
            </div>

            <div className="border-t border-white/5 pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setShowDrawer(false)}
                className="flex-1 py-2.5 rounded-lg border border-white/10 hover:bg-white/5 text-slate-300 font-semibold text-xs transition-all duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="goal-form"
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all duration-200"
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
