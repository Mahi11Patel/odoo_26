"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Department } from "@/lib/mockData";
import { Plus, Edit2, Trash2, X, Info, Settings, Loader2, ArrowRight } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface SettingsModuleProps {
  initialView?: string;
  onNavigate: (view: string) => void;
}

export default function SettingsModule({ initialView = "settings", onNavigate }: SettingsModuleProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "depts" | "categories" | "config" | "notifications">("overview");
  const [loading, setLoading] = useState(false);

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

  // Sync tab view with initialView prop changes
  useEffect(() => {
    if (initialView === "settings") setActiveTab("overview");
    else if (initialView === "settings-departments") setActiveTab("depts");
    else if (initialView === "settings-esg-categories") setActiveTab("categories");
    else if (initialView === "settings-esg-config") setActiveTab("config");
    else if (initialView === "settings-notifications") setActiveTab("notifications");
  }, [initialView]);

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
    <div className="space-y-8 font-sans relative">
      {/* Title & Secondary Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1B5E20]/10 pb-5">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1E293B]">System Settings</h2>
          <p className="text-base text-slate-500">Configure divisions, organizational scope, calculation indicators, and alert preferences.</p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "depts" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#1B5E20] hover:bg-[#2E7D32] text-white rounded-lg text-base font-semibold shadow-sm transition-all duration-300"
            >
              <Plus size={16} /> New Department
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
          onClick={() => setActiveTab("depts")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "depts" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Departments
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "categories" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          ESG Categories
        </button>
        <button
          onClick={() => setActiveTab("config")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "config" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          ESG Configuration
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "notifications" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Notification Settings
        </button>
      </div>

      {/* Content Body */}
      {loading && departments.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-[#1B5E20]" size={36} />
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
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Divisions Registered</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">4 Departments</p>
                  </div>
                  <div className="text-[11px] text-[#1B5E20] font-semibold mt-3">
                    <span>Active and configured</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Calculation Status</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">EPA Standard</p>
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-3">
                    <span>Auto-Emission Calculation: ON</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Employees Logged</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">252 Active Users</p>
                  </div>
                  <div className="text-[11px] text-[#1B5E20] font-semibold mt-3">
                    <span>Across all subdivisions</span>
                  </div>
                </div>
              </div>

              {/* Exploration Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-2xl font-bold text-[#1E293B]">Explore Sub-Features</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      onClick={() => setActiveTab("depts")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Departments</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Register new organizational divisions, assign heads, and edit employees counts.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Manage Divisions <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("categories")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">ESG Categories</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">View definitions for E (scopes 1/2/3), S (charity/inclusion), and G (audit/ethics).</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        View Categories <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("config")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">ESG Configuration</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Toggle automated EPA calculations, evidence uploads, and badge issuance rules.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Change System Config <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("notifications")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Notification Settings</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Toggle immediate email digests and alert levels for compliance issues.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Manage Notification Rules <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side Action shortcuts */}
                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4 self-start">
                  <h4 className="text-lg font-bold text-[#1E293B]">Quick Actions</h4>
                  <button
                    onClick={() => setShowDrawer(true)}
                    className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1B5E20]/5 hover:bg-[#1B5E20]/10 border border-[#1B5E20]/15 text-[#1B5E20] text-sm font-semibold transition-all group"
                  >
                    <span>Register New Division</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => setActiveTab("config")}
                    className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1B5E20]/5 hover:bg-[#1B5E20]/10 border border-[#1B5E20]/15 text-[#1B5E20] text-sm font-semibold transition-all group"
                  >
                    <span>Inspect Calculator Settings</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Departments Table */}
          {activeTab === "depts" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Department Name</th>
                    <th className="py-4 px-6">Code</th>
                    <th className="py-4 px-6">Department Head</th>
                    <th className="py-4 px-6">Parent Department</th>
                    <th className="py-4 px-6 text-right pr-12 w-36">Employees</th>
                    <th className="py-4 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {departments.map((dept) => (
                    <tr key={dept.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{dept.name}</td>
                      <td className="py-4 px-6 font-mono text-slate-500 font-medium">{dept.code}</td>
                      <td className="py-4 px-6 font-semibold text-slate-800">{dept.head}</td>
                      <td className="py-4 px-6 text-slate-500">{dept.parentDept}</td>
                      <td className="py-4 px-6 text-right font-mono pr-12 font-bold">{dept.employees}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            dept.status === "Active"
                              ? "bg-emerald-50 text-[#1B5E20] border border-emerald-100"
                              : "bg-slate-50 text-slate-500 border border-slate-100"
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-3.5">
                <div className="text-xs font-bold text-[#1B5E20] uppercase tracking-wider">Environmental (E)</div>
                <h4 className="text-lg font-bold text-[#1E293B]">Carbon, Waste, Energy</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Track Scope 1 (Direct Fuel), Scope 2 (Grid Electricity), and Scope 3 (Business Travel) emissions metrics.
                </p>
              </div>
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-3.5">
                <div className="text-xs font-bold text-[#1B5E20] uppercase tracking-wider">Social (S)</div>
                <h4 className="text-lg font-bold text-[#1E293B]">DEI, Charities, CSR</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Track community service activities hours, workforce gender ratios, age segment structures, and DEI training logs.
                </p>
              </div>
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-3.5">
                <div className="text-xs font-bold text-[#1B5E20] uppercase tracking-wider">Governance (G)</div>
                <h4 className="text-lg font-bold text-[#1E293B]">Audit, Policies, Ethics</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Track administrative policies acknowledgements, scheduled internal/third-party compliance audits, and ethics logs.
                </p>
              </div>
            </div>
          )}

          {/* ESG Configuration */}
          {activeTab === "config" && (
            <div className="glass-panel p-6 rounded-xl border border-[#1B5E20]/10 space-y-6 shadow-sm">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Settings size={18} className="text-[#1B5E20]" />
                <h3 className="text-lg font-bold text-[#1E293B]">Analytical Calculations Config</h3>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between gap-8">
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#1E293B]">Enable Auto Emission Calculation</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Uses standard EPA factor values to calculate carbon outputs automatically on carbon transaction logs.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("emission")}
                    className={`w-12 h-6.5 rounded-full transition-all duration-300 relative flex-shrink-0 ${
                      autoEmission ? "bg-[#1B5E20]" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4.5 h-4.5 rounded-full bg-white transition-all duration-300 shadow-sm ${
                        autoEmission ? "translate-x-5.5" : ""
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-8">
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#1E293B]">Require Evidence for CSR Activities</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Mandates employees to upload photos or verification documents before approving CSR activity points.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("evidence")}
                    className={`w-12 h-6.5 rounded-full transition-all duration-300 relative flex-shrink-0 ${
                      requireEvidence ? "bg-[#1B5E20]" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4.5 h-4.5 rounded-full bg-white transition-all duration-300 shadow-sm ${
                        requireEvidence ? "translate-x-5.5" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === "notifications" && (
            <div className="glass-panel p-6 rounded-xl border border-[#1B5E20]/10 space-y-6 shadow-sm">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Info size={18} className="text-[#1B5E20]" />
                <h3 className="text-lg font-bold text-[#1E293B]">Corporate Alert Triggers</h3>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between gap-8">
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#1E293B]">Auto Award Badges on Challenge Completion</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Instantly unlocks badges and issues XP points on the system database as soon as a green sprint ends.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("badges")}
                    className={`w-12 h-6.5 rounded-full transition-all duration-300 relative flex-shrink-0 ${
                      autoAwardBadges ? "bg-[#1B5E20]" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4.5 h-4.5 rounded-full bg-white transition-all duration-300 shadow-sm ${
                        autoAwardBadges ? "translate-x-5.5" : ""
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-8">
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#1E293B]">Email Alerts for New Compliance Issues</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Sends immediate email digest alerts to administrators and audit leads when high-severity compliance issues occur.
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleOption("compliance")}
                    className={`w-12 h-6.5 rounded-full transition-all duration-300 relative flex-shrink-0 ${
                      emailComplianceAlerts ? "bg-[#1B5E20]" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4.5 h-4.5 rounded-full bg-white transition-all duration-300 shadow-sm ${
                        emailComplianceAlerts ? "translate-x-5.5" : ""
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
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-40"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-white border-l border-[#1B5E20]/15 z-50 p-6 flex flex-col justify-between shadow-2xl animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-xl font-bold text-[#1E293B]">Register Corporate Department</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <X size={20} />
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
                  onChange={(e) => setDeptStatus(e.target.value as "Active" | "Inactive")}
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Inactive", label: "Inactive" },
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
                form="dept-form"
                className="flex-1 py-3 rounded-lg bg-[#1B5E20] hover:bg-[#2E7D32] text-white font-semibold text-sm shadow-sm transition-all"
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
