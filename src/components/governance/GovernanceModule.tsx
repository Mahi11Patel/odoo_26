"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Audit, ComplianceIssue, Policy, PolicyAcknowledgment } from "@/lib/mockData";
import { Plus, Download, Eye, FileText, CheckCircle2, Loader2, ShieldCheck, FileCheck, ArrowRight } from "lucide-react";
import { FloatingInput, CustomSelect, Modal, ModalHeader, ModalFooter, PremiumDatePicker, PremiumTextArea } from "../FormComponents";

interface GovernanceModuleProps {
  initialView?: string;
  onNavigate?: (view: string) => void;
}

export default function GovernanceModule({ initialView = "governance" }: GovernanceModuleProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "policies" | "acknowledgements" | "audits" | "compliance">("overview");
  const [loading, setLoading] = useState(false);

  // States
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [acknowledgements, setAcknowledgements] = useState<PolicyAcknowledgment[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [compliance, setCompliance] = useState<ComplianceIssue[]>([]);

  // Policy Reader Modal state
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [acknowledging, setAcknowledging] = useState(false);

  const openPolicyModal = (policy: Policy) => {
    setSelectedPolicy(policy);
    setShowPolicyModal(true);
  };

  const handleAcknowledgePolicy = async (policyId: string) => {
    setAcknowledging(true);
    try {
      await api.acknowledgePolicy(policyId);
      setPolicies((prev) =>
        prev.map((p) => (p.id === policyId ? { ...p, status: "Acknowledged" } : p))
      );
      const k = await api.getPolicyAcknowledgements();
      setAcknowledgements(k);
      setShowPolicyModal(false);
      setSelectedPolicy(null);
    } catch (error) {
      console.error(error);
      alert("Failed to acknowledge policy. Please try again.");
    }
    setAcknowledging(false);
  };

  // Drawer modal state for Audits
  const [showDrawer, setShowDrawer] = useState(false);
  const [auditTitle, setAuditTitle] = useState("");
  const [auditDept, setAuditDept] = useState("Operations");
  const [auditAuditor, setAuditAuditor] = useState("");
  const [auditDate, setAuditDate] = useState("");
  const [auditFindings, setAuditFindings] = useState("");
  const [auditStatus, setAuditStatus] = useState<"Completed" | "Under Review">("Under Review");

  const loadData = async () => {
    setLoading(true);
    try {
      const [p, k, a, c] = await Promise.all([
        api.getPolicies(),
        api.getPolicyAcknowledgements(),
        api.getAudits(),
        api.getComplianceIssues(),
      ]);
      setPolicies(p);
      setAcknowledgements(k);
      setAudits(a);
      setCompliance(c);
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
    if (initialView === "governance") setActiveTab("overview");
    else if (initialView === "governance-policies") setActiveTab("policies");
    else if (initialView === "policy-acknowledgements") setActiveTab("acknowledgements");
    else if (initialView === "audits") setActiveTab("audits");
    else if (initialView === "compliance-issues") setActiveTab("compliance");
  }, [initialView]);

  const handleExport = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${API_URL}/api/governance/audits/export?format=csv`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("ecosphere_token")}`,
        },
      });

      if (!response.ok) {
        let errMsg = "Failed to export data.";
        try {
          const errData = await response.json();
          if (errData && errData.error && errData.error.message) {
            errMsg = errData.error.message;
          }
        } catch {
          // ignore parsing error
        }
        throw new Error(errMsg);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `governance_audits_${new Date().getTime()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: unknown) {
      console.error("Audits export error detail:", error);
      const msg = error instanceof Error ? error.message : String(error);
      alert(`Export failed: ${msg}`);
    }
  };

  const handleCreateAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditTitle || !auditAuditor || !auditDate || !auditFindings) return;

    const payload = {
      title: auditTitle,
      department: auditDept,
      auditor: auditAuditor,
      date: auditDate,
      findings: auditFindings,
      status: auditStatus,
    };

    setLoading(true);
    const created = await api.createAudit(payload);
    setAudits([created, ...audits]);
    setLoading(false);
    setShowDrawer(false);

    // Reset Form
    setAuditTitle("");
    setAuditAuditor("");
    setAuditDate("");
    setAuditFindings("");
    setAuditStatus("Under Review");
  };

  return (
    <div className="space-y-8 font-sans relative">
      {/* Title & Secondary Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1B5E20]/10 pb-5">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1E293B]">Governance & Compliance</h2>
          <p className="text-base text-slate-500">Manage institutional code of conduct policies, acknowledgements, and compliance audit frameworks.</p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "audits" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-lg text-base font-semibold shadow-sm transition-all duration-300"
            >
              <Plus size={16} /> New Audit
            </button>
          )}
          {activeTab !== "overview" && (
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-emerald-900/10 hover:bg-emerald-50/20 text-[#4F46E5] rounded-lg text-base font-semibold transition-all"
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
            activeTab === "overview" ? "bg-[#4F46E5] text-white font-semibold" : "text-slate-600 hover:text-[#4F46E5]"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("policies")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "policies" ? "bg-[#4F46E5] text-white font-semibold" : "text-slate-600 hover:text-[#4F46E5]"
          }`}
        >
          Policies
        </button>
        <button
          onClick={() => setActiveTab("acknowledgements")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "acknowledgements" ? "bg-[#4F46E5] text-white font-semibold" : "text-slate-600 hover:text-[#4F46E5]"
          }`}
        >
          Acknowledgements
        </button>
        <button
          onClick={() => setActiveTab("audits")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "audits" ? "bg-[#4F46E5] text-white font-semibold" : "text-slate-600 hover:text-[#4F46E5]"
          }`}
        >
          Audits
        </button>
        <button
          onClick={() => setActiveTab("compliance")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "compliance" ? "bg-[#4F46E5] text-white font-semibold" : "text-slate-600 hover:text-[#4F46E5]"
          }`}
        >
          Compliance Issues
        </button>
      </div>

      {/* Content Body */}
      {loading && policies.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-[#4F46E5]" size={36} />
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
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Compliance Status</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">0 Open Breaches</p>
                  </div>
                  <div className="text-[11px] text-[#4F46E5] font-semibold mt-3 flex items-center gap-1">
                    <span>100% resolved rate</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Policy Signature Rate</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">85% Acknowledged</p>
                  </div>
                  <div className="text-[11px] text-[#4F46E5] font-semibold mt-3 flex items-center gap-1">
                    <span>Target: 100% signature</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scheduled Audits</span>
                    <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">2 Active Audits</p>
                  </div>
                  <div className="text-[11px] text-[#4F46E5] font-semibold mt-3 flex items-center gap-1">
                    <span>Q2 Environmental Audit compliant</span>
                  </div>
                </div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sub-navigation explore cards */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-2xl font-bold text-[#1E293B]">Explore Sub-Features</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      onClick={() => setActiveTab("policies")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#4F46E5]/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Policies</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Review environment conduct guidelines, inclusion terms, and whistleblowing rules.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#4F46E5] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Read Policies <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("acknowledgements")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#4F46E5]/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Policy Acknowledgements</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Verify signature statuses, check pending items, and check audit details.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#4F46E5] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Verify Signatures <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("audits")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#4F46E5]/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Compliance Audits</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Record external auditor firms, log audit summaries, and schedule check sessions.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#4F46E5] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        View Audit Log <ArrowRight size={14} />
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveTab("compliance")}
                      className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#4F46E5]/40 transition-all group"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-[#1E293B]">Compliance Issues</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">Resolve flagged ISO non-compliance warnings and monitor severity indicators.</p>
                      </div>
                      <span className="text-xs font-semibold text-[#4F46E5] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                        Manage Warnings <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column quick actions */}
                <div className="space-y-6">
                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Quick Actions</h4>
                    <button
                      onClick={() => setShowDrawer(true)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-[#4F46E5]/5 hover:bg-[#4F46E5]/10 border border-[#4F46E5]/15 text-[#4F46E5] text-sm font-semibold transition-all group"
                    >
                      <span>Schedule Code Audit</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      onClick={() => setActiveTab("compliance")}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-[#4F46E5]/5 hover:bg-[#4F46E5]/10 border border-[#4F46E5]/15 text-[#4F46E5] text-sm font-semibold transition-all group"
                    >
                      <span>Inspect Active Issues</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                  <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4">
                    <h4 className="text-lg font-bold text-[#1E293B]">Recent Governance Log</h4>
                    <div className="space-y-3.5 text-sm text-slate-600">
                      <div className="flex gap-2">
                        <ShieldCheck className="text-[#4F46E5] flex-shrink-0 mt-0.5" />
                        <p>Q2 Environmental Audit completed by SustainCorp.</p>
                      </div>
                      <div className="flex gap-2">
                        <FileCheck className="text-[#4F46E5] flex-shrink-0 mt-0.5" />
                        <p>Ethical Whistleblower Policy draft approved by Board.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Policies Tab */}
          {activeTab === "policies" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Policy Document Title</th>
                    <th className="py-4 px-6">Category</th>
                    <th className="py-4 px-6">Published Date</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {policies.map((p) => (
                    <tr key={p.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B] flex items-center gap-2">
                        <FileText size={16} className="text-[#4F46E5]" /> {p.title}
                      </td>
                      <td className="py-4 px-6">{p.category}</td>
                      <td className="py-4 px-6">{p.publishedDate}</td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#1B5E20] border border-emerald-100">
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => openPolicyModal(p)}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#4F46E5]/40 hover:bg-[#4F46E5]/5 text-slate-600 hover:text-[#4F46E5] font-semibold text-xs transition-all flex items-center gap-1.5 mx-auto"
                        >
                          <Eye size={13} /> Read Policy
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Acknowledgements Tab */}
          {activeTab === "acknowledgements" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Employee</th>
                    <th className="py-4 px-6">Acknowledged Policy</th>
                    <th className="py-4 px-6">Signature Date</th>
                    <th className="py-4 px-6">Acknowledgement Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {acknowledgements.map((k) => (
                    <tr key={k.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{k.employeeName}</td>
                      <td className="py-4 px-6">{k.policyTitle}</td>
                      <td className="py-4 px-6 font-mono font-medium text-slate-500">{k.acknowledgedDate || "-"}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            k.status === "Acknowledged"
                              ? "bg-emerald-50 text-[#1B5E20] border border-emerald-100"
                              : "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}
                        >
                          {k.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Audits Tab */}
          {activeTab === "audits" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[750px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Audit Title</th>
                    <th className="py-4 px-6">Department</th>
                    <th className="py-4 px-6">Auditor / Firm</th>
                    <th className="py-4 px-6">Audit Date</th>
                    <th className="py-4 px-6">Key Findings</th>
                    <th className="py-4 px-6">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {audits.map((a) => (
                    <tr key={a.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{a.title}</td>
                      <td className="py-4 px-6">{a.department}</td>
                      <td className="py-4 px-6 font-semibold text-slate-700">{a.auditor}</td>
                      <td className="py-4 px-6 font-mono text-slate-500">{a.date}</td>
                      <td className="py-4 px-6 max-w-[200px] truncate" title={a.findings}>
                        {a.findings}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            a.status === "Completed"
                              ? "bg-emerald-50 text-[#1B5E20] border border-emerald-100"
                              : "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Compliance Issues Tab */}
          {activeTab === "compliance" && (
            <div className="glass-panel rounded-xl border border-[#1B5E20]/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#1B5E20]/10 text-sm text-slate-600 font-semibold uppercase tracking-wider bg-emerald-50/20">
                    <th className="py-4 px-6">Logged Issue</th>
                    <th className="py-4 px-6">Severity</th>
                    <th className="py-4 px-6">Department</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-center">Audit Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]/10 text-base text-slate-700">
                  {compliance.map((c) => (
                    <tr key={c.id} className="hover:bg-emerald-50/5 transition-colors duration-200">
                      <td className="py-4 px-6 font-bold text-[#1E293B]">{c.issue}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            c.severity === "High"
                              ? "bg-red-50 text-red-700 border border-red-100"
                              : c.severity === "Medium"
                              ? "bg-amber-50 text-amber-700 border border-amber-100"
                              : "bg-blue-50 text-blue-700 border border-blue-100"
                          }`}
                        >
                          {c.severity}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-700">{c.department}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            c.status === "Resolved"
                              ? "bg-emerald-50 text-[#1B5E20] border border-emerald-100"
                              : "bg-red-50 text-red-700 border border-red-100"
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        {c.status === "Open" ? (
                          <button
                            onClick={() => {
                              alert(`Compliance issue: "${c.issue}" marked as resolved.`);
                              setCompliance(
                                compliance.map((comp) => (comp.id === c.id ? { ...comp, status: "Resolved" } : comp))
                              );
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-[#1B5E20]/10 border border-[#1B5E20]/25 text-[#1B5E20] font-bold text-xs transition-all flex items-center gap-1 mx-auto"
                          >
                            <CheckCircle2 size={13} /> Resolve Issue
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 font-semibold uppercase">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* New Audit Centered Modal */}
      <Modal
        isOpen={showDrawer}
        onClose={() => setShowDrawer(false)}
        maxWidth="max-w-[800px]"
      >
        <ModalHeader
          title="Schedule Governance Audit"
          subtitle="Record compliance check sessions and external firm logs."
          onClose={() => setShowDrawer(false)}
        />

        <div className="flex-grow overflow-y-auto p-8">
          <form id="audit-form" onSubmit={handleCreateAudit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
            <FloatingInput
              label="Audit Title"
              type="text"
              value={auditTitle}
              onChange={(e) => setAuditTitle(e.target.value)}
              required
            />

            <CustomSelect
              label="Department under Audit"
              value={auditDept}
              onChange={(e) => setAuditDept(e.target.value)}
              options={[
                { value: "Operations", label: "Operations" },
                { value: "Logistics", label: "Logistics" },
                { value: "IT Infrastructure", label: "IT Infrastructure" },
                { value: "Human Resources", label: "Human Resources" },
              ]}
            />

            <FloatingInput
              label="Lead Auditor / Firm Name"
              type="text"
              value={auditAuditor}
              onChange={(e) => setAuditAuditor(e.target.value)}
              required
            />

            <PremiumDatePicker
              label="Scheduled Date"
              value={auditDate}
              onChange={(dateStr) => setAuditDate(dateStr)}
            />

            <CustomSelect
              label="Status"
              value={auditStatus}
              onChange={(e) => setAuditStatus(e.target.value as "Under Review" | "Completed")}
              options={[
                { value: "Under Review", label: "Under Review" },
                { value: "Completed", label: "Completed" },
              ]}
            />

            <div className="md:col-span-2 mt-2">
              <PremiumTextArea
                label="Scope & Findings Description"
                value={auditFindings}
                onChange={(e) => setAuditFindings(e.target.value)}
                placeholder="Enter planned audit checklist items..."
                rows={3}
                required
              />
            </div>
          </form>
        </div>

        <ModalFooter
          onCancel={() => setShowDrawer(false)}
          submitText="Schedule Audit"
          formId="audit-form"
        />
      </Modal>

      {/* Policy Reader Modal */}
      <Modal
        isOpen={showPolicyModal && selectedPolicy !== null}
        onClose={() => {
          setShowPolicyModal(false);
          setSelectedPolicy(null);
        }}
        maxWidth="max-w-[700px]"
      >
        {selectedPolicy && (
          <>
            <ModalHeader
              title={selectedPolicy.title || "Policy Document"}
              subtitle={`Version ${selectedPolicy.version || "1.0"} • Published ${selectedPolicy.publishedDate}`}
              onClose={() => {
                setShowPolicyModal(false);
                setSelectedPolicy(null);
              }}
            />

            <div className="flex-grow overflow-y-auto p-6 font-sans text-[#1E293B] space-y-4 max-h-[60vh]">
              <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-100/50 text-[#1B5E20] text-sm">
                <span className="font-bold">Scope / Summary:</span> {selectedPolicy.description || "No description provided."}
              </div>

              <div className="prose prose-slate text-sm leading-relaxed space-y-3.5">
                <h5 className="font-bold text-slate-800 text-base">1. Objective & Scope</h5>
                <p>
                  This policy defines the core principles, responsibilities, and operating procedures of EcoSphere ESG compliance framework.
                  All department members, staff, and external partners are expected to read, understand, and strictly follow the guidelines detailed herein.
                </p>
                
                <h5 className="font-bold text-slate-800 text-base">2. Standard Operating Procedures</h5>
                <p>
                  Management shall continuously review energy resource consumption, materials efficiency, and workplace diversity matrices.
                  Any deviations or non-compliance incidents must be recorded and submitted to the ESG auditing committee within 48 hours.
                </p>

                <h5 className="font-bold text-slate-800 text-base">3. Verification & Compliance</h5>
                <p>
                  Compliance checks are executed bi-annually. Department heads are responsible for ensuring that all personnel complete their required policy reviews and digital signatures.
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                {selectedPolicy.status === "Acknowledged" ? (
                  <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold">
                    <CheckCircle2 size={16} />
                    <span>You have acknowledged this policy.</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 font-medium">Please review and click acknowledge.</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShowPolicyModal(false);
                    setSelectedPolicy(null);
                  }}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-semibold text-slate-600 transition-colors"
                >
                  Close
                </button>
                {selectedPolicy.status !== "Acknowledged" && (
                  <button
                    onClick={() => handleAcknowledgePolicy(selectedPolicy.id)}
                    disabled={acknowledging}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-slate-300 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors"
                  >
                    {acknowledging ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Acknowledging...
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} /> Acknowledge Policy
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
