"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Department } from "@/lib/mockData";
import { Plus, Edit2, Trash2, X, Info, Settings, Loader2 } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface SettingsModuleProps {
  initialTab?: "depts" | "categories" | "config" | "notifications";
}

export default function SettingsModule({ initialTab = "depts" }: SettingsModuleProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // States
  const [departments, setDepartments] = useState<Department[]>([]);

  // Create Department Drawer state
  const [showDrawer, setShowDrawer] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [deptHead, setDeptHead] = useState("");
  const [deptParent, setDeptParent] = useState("Executive Board");
  const [deptEmployees, setDeptEmployees] = useState("");
  const [deptStatus, setDeptStatus] = useState<"Active" | "Inactive">("Active");

  // Toggle configurations states
  const [autoEmission, setAutoEmission] = useState(true);
  const [requireEvidence, setRequireEvidence] = useState(true);
  const [autoAwardBadges, setAutoAwardBadges] = useState(true);
  const [emailComplianceAlerts, setEmailComplianceAlerts] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const d = await api.getDepartments();
      setDepartments(d);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName || !deptCode || !deptHead || !deptEmployees) return;

    const payload = {
      name: deptName,
      code: deptCode,
      head: deptHead,
      parentDept: deptParent,
      employees: parseInt(deptEmployees),
      status: deptStatus,
    };

    setLoading(true);
    const created = await api.createDepartment(payload);
    setDepartments([...departments, created]);
    setLoading(false);
    setShowDrawer(false);

    // Reset Form
    setDeptName("");
    setDeptCode("");
    setDeptHead("");
    setDeptParent("Executive Board");
    setDeptEmployees("");
    setDeptStatus("Active");
  };

  const handleToggleOption = (type: string) => {
    if (type === "emission") {
      setAutoEmission(!autoEmission);
    } else if (type === "evidence") {
      setRequireEvidence(!requireEvidence);
    } else if (type === "badges") {
      setAutoAwardBadges(!autoAwardBadges);
    } else if (type === "compliance") {
      setEmailComplianceAlerts(!emailComplianceAlerts);
    }
  };

  return (
    <div className="space-y-6 font-sans relative">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">System Settings</h2>
          <p className="text-xs text-slate-400 mt-0.5">Configure departments, ESG audit triggers, automated calculator indices, and notifications.</p>
        </div>

        <div className="self-start sm:self-center">
          {activeTab === "depts" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all duration-300"
            >
              <Plus size={14} /> New Department
            </button>
          )}
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-white/5 space-x-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("depts")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "depts" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Departments
          {activeTab === "depts" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "categories" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          ESG Categories
          {activeTab === "categories" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("config")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "config" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          ESG Configuration
          {activeTab === "config" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "notifications" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Notification Settings
          {activeTab === "notifications" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
      </div>

      {/* Content Body */}
      {loading && departments.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-emerald-400" size={32} />
        </div>
      ) : (
        <div>
          {/* Departments Table */}
          {activeTab === "depts" && (
            <div className="glass-panel rounded-xl border border-white/5 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                    <th className="py-3 px-5">Department Name</th>
                    <th className="py-3 px-5">Code</th>
                    <th className="py-3 px-5">Department Head</th>
                    <th className="py-3 px-5">Parent Department</th>
                    <th className="py-3 px-5 text-right w-32">Employees</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                  {departments.map((dept) => (
                    <tr key={dept.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                      <td className="py-3.5 px-5 font-medium text-slate-200">{dept.name}</td>
                      <td className="py-3.5 px-5 font-mono text-slate-400">{dept.code}</td>
                      <td className="py-3.5 px-5">{dept.head}</td>
                      <td className="py-3.5 px-5 text-slate-500">{dept.parentDept}</td>
                      <td className="py-3.5 px-5 text-right font-mono pr-8">{dept.employees}</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            dept.status === "Active"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-white/5 text-slate-500"
                          }`}
                        >
                          {dept.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ESG Categories */}
          {activeTab === "categories" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {/* Category Card 1 */}
              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-3">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Environmental (E)</div>
                <h4 className="text-sm font-semibold text-slate-200">Carbon, Waste, Energy</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Track Scope 1 (Direct Fuel), Scope 2 (Grid Electricity), and Scope 3 (Business Travel) emissions metrics.
                </p>
              </div>
              {/* Category Card 2 */}
              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-3">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Social (S)</div>
                <h4 className="text-sm font-semibold text-slate-200">DEI, Charities, CSR</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Track community service activities hours, workforce gender ratios, age segment structures, and DEI training logs.
                </p>
              </div>
              {/* Category Card 3 */}
              <div className="glass-card p-5 rounded-xl border border-white/5 space-y-3">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Governance (G)</div>
                <h4 className="text-sm font-semibold text-slate-200">Audit, Policies, Ethics</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Track administrative policies acknowledgements, scheduled internal/third-party compliance audits, and ethics logs.
                </p>
              </div>
            </div>
          )}

          {/* ESG Configuration (Toggles) */}
          {activeTab === "config" && (
            <div className="glass-panel p-5 rounded-xl border border-white/5 space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                <Settings size={16} className="text-emerald-400" />
                <h3 className="text-sm font-semibold text-slate-200">Analytical Calculations Config</h3>
              </div>

              <div className="space-y-5">
                {/* Switch 1 */}
                <div className="flex items-center justify-between gap-6">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-slate-200">Enable Auto Emission Calculation</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Uses standard EPA factor values to calculate carbon outputs automatically on carbon transaction logs.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("emission")}
                    className={`w-11 h-6 rounded-full transition-all duration-300 relative ${
                      autoEmission ? "bg-emerald-500" : "bg-white/10"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-slate-900 transition-all duration-300 ${
                        autoEmission ? "translate-x-5 bg-white" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* Switch 2 */}
                <div className="flex items-center justify-between gap-6">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-slate-200">Require Evidence for CSR Activities</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Mandates employees to upload photos or verification documents before approving CSR activity points.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("evidence")}
                    className={`w-11 h-6 rounded-full transition-all duration-300 relative ${
                      requireEvidence ? "bg-emerald-500" : "bg-white/10"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-slate-900 transition-all duration-300 ${
                        requireEvidence ? "translate-x-5 bg-white" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings (Toggles) */}
          {activeTab === "notifications" && (
            <div className="glass-panel p-5 rounded-xl border border-white/5 space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                <Info size={16} className="text-emerald-400" />
                <h3 className="text-sm font-semibold text-slate-200">Corporate Alert Triggers</h3>
              </div>

              <div className="space-y-5">
                {/* Switch 3 */}
                <div className="flex items-center justify-between gap-6">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-slate-200">Auto Award Badges on Challenge Completion</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Instantly unlocks badges and issues XP points on the system database as soon as a green sprint ends.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("badges")}
                    className={`w-11 h-6 rounded-full transition-all duration-300 relative ${
                      autoAwardBadges ? "bg-emerald-500" : "bg-white/10"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-slate-900 transition-all duration-300 ${
                        autoAwardBadges ? "translate-x-5 bg-white" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* Switch 4 */}
                <div className="flex items-center justify-between gap-6">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-slate-200">Email Alerts for New Compliance Issues</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Sends immediate email digest alerts to administrators and audit leads when high-severity compliance issues occur.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("compliance")}
                    className={`w-11 h-6 rounded-full transition-all duration-300 relative ${
                      emailComplianceAlerts ? "bg-emerald-500" : "bg-white/10"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-slate-900 transition-all duration-300 ${
                        emailComplianceAlerts ? "translate-x-5 bg-white" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Department Drawer */}
      {showDrawer && (
        <>
          <div
            onClick={() => setShowDrawer(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-[#050806] border-l border-white/10 z-50 p-6 flex flex-col justify-between shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-md font-semibold text-slate-100">Register Corporate Department</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <form id="dept-form" onSubmit={handleCreateDepartment} className="space-y-4">
                <FloatingInput
                  label="Department Name"
                  type="text"
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  required
                />
                
                <FloatingInput
                  label="Department Code"
                  type="text"
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  required
                />

                <FloatingInput
                  label="Lead Executive / Head Name"
                  type="text"
                  value={deptHead}
                  onChange={(e) => setDeptHead(e.target.value)}
                  required
                />

                <CustomSelect
                  label="Parent Division"
                  value={deptParent}
                  onChange={(e) => setDeptParent(e.target.value)}
                  options={[
                    { value: "Executive Board", label: "Executive Board" },
                    { value: "Operations", label: "Operations Division" },
                    { value: "HR & Culture", label: "Culture & HR Division" },
                  ]}
                />

                <FloatingInput
                  label="Employee Count"
                  type="number"
                  value={deptEmployees}
                  onChange={(e) => setDeptEmployees(e.target.value)}
                  required
                />

                <CustomSelect
                  label="Status"
                  value={deptStatus}
                  onChange={(e) => setDeptStatus(e.target.value as any)}
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Inactive", label: "Inactive" },
                  ]}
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
                form="dept-form"
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all"
              >
                Register Division
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
