"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Audit, ComplianceIssue, Policy, PolicyAcknowledgment } from "@/lib/mockData";
import { Plus, Download, X, Eye, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface GovernanceModuleProps {
  initialTab?: "policies" | "acknowledgements" | "audits" | "compliance";
}

export default function GovernanceModule({ initialTab = "policies" }: GovernanceModuleProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // States
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [acknowledgements, setAcknowledgements] = useState<PolicyAcknowledgment[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [compliance, setCompliance] = useState<ComplianceIssue[]>([]);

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

  const handleExport = () => {
    alert(`Exporting ${activeTab} data as CSV...`);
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
    <div className="space-y-6 font-sans relative">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Governance & Compliance</h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage institutional policies, employee agreements, and compliance audit parameters.</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {activeTab === "audits" && (
            <button
              onClick={() => setShowDrawer(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all duration-300"
            >
              <Plus size={14} /> New Audit
            </button>
          )}
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 rounded-lg text-xs font-semibold transition-all"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-white/5 space-x-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("policies")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "policies" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Policies
          {activeTab === "policies" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("acknowledgements")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "acknowledgements" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Acknowledgements
          {activeTab === "acknowledgements" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("audits")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "audits" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Audits
          {activeTab === "audits" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("compliance")}
          className={`pb-3 relative transition-all duration-300 ${
            activeTab === "compliance" ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Compliance Issues
          {activeTab === "compliance" && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-emerald-400" />
          )}
        </button>
      </div>

      {/* Content Body */}
      {loading && policies.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="animate-spin text-emerald-400" size={32} />
        </div>
      ) : (
        <div className="glass-panel rounded-xl border border-white/5 overflow-x-auto">
          {/* Policies Table */}
          {activeTab === "policies" && (
            <table className="w-full text-left border-collapse min-w-[550px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Policy Document Title</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Published Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {policies.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5 font-medium text-slate-200 flex items-center gap-2">
                      <FileText size={14} className="text-emerald-400" /> {p.title}
                    </td>
                    <td className="py-3.5 px-5">{p.category}</td>
                    <td className="py-3.5 px-5">{p.publishedDate}</td>
                    <td className="py-3.5 px-5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <button
                        onClick={() => alert(`Opening policy pdf view for: ${p.title}`)}
                        className="px-2.5 py-1 rounded bg-white/5 border border-white/5 hover:border-emerald-500/30 hover:bg-emerald-500/5 text-slate-400 hover:text-emerald-300 transition-all flex items-center gap-1 mx-auto"
                      >
                        <Eye size={12} /> Read
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Acknowledgements Table */}
          {activeTab === "acknowledgements" && (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Employee</th>
                  <th className="py-3 px-5">Acknowledged Policy</th>
                  <th className="py-3 px-5">Signature Date</th>
                  <th className="py-3 px-5">Acknowledgement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {acknowledgements.map((k) => (
                  <tr key={k.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5 font-medium text-slate-200">{k.employeeName}</td>
                    <td className="py-3.5 px-5">{k.policyTitle}</td>
                    <td className="py-3.5 px-5 font-mono text-slate-400">{k.acknowledgedDate || "-"}</td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          k.status === "Acknowledged"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {k.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Audits Table */}
          {activeTab === "audits" && (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Audit Title</th>
                  <th className="py-3 px-5">Department</th>
                  <th className="py-3 px-5">Auditor / Firm</th>
                  <th className="py-3 px-5">Audit Date</th>
                  <th className="py-3 px-5">Key Findings</th>
                  <th className="py-3 px-5">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {audits.map((a) => (
                  <tr key={a.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5 font-medium text-slate-200">{a.title}</td>
                    <td className="py-3.5 px-5">{a.department}</td>
                    <td className="py-3.5 px-5">{a.auditor}</td>
                    <td className="py-3.5 px-5">{a.date}</td>
                    <td className="py-3.5 px-5 max-w-[200px] truncate" title={a.findings}>
                      {a.findings}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          a.status === "Completed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Compliance Issues Table */}
          {activeTab === "compliance" && (
            <table className="w-full text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-400 font-semibold uppercase tracking-wider bg-black/25">
                  <th className="py-3 px-5">Logged Issue</th>
                  <th className="py-3 px-5">Severity</th>
                  <th className="py-3 px-5">Department</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-center">Audit Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {compliance.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-3.5 px-5 font-medium text-slate-200">{c.issue}</td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${
                          c.severity === "High"
                            ? "bg-red-500/10 text-accent-red border border-red-500/20"
                            : c.severity === "Medium"
                            ? "bg-amber-500/10 text-accent-orange border border-amber-500/20"
                            : "bg-blue-500/10 text-accent-blue border border-blue-500/20"
                        }`}
                      >
                        {c.severity}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">{c.department}</td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          c.status === "Resolved"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-red-500/10 text-accent-red border border-red-500/20"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {c.status === "Open" ? (
                        <button
                          onClick={() => {
                            alert(`Compliance issue: "${c.issue}" marked as resolved.`);
                            setCompliance(
                              compliance.map((comp) => (comp.id === c.id ? { ...comp, status: "Resolved" } : comp))
                            );
                          }}
                          className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-400 hover:text-emerald-300 transition-all flex items-center gap-1 mx-auto"
                        >
                          <CheckCircle2 size={12} /> Resolve
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* New Audit Drawer */}
      {showDrawer && (
        <>
          <div
            onClick={() => setShowDrawer(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
          />
          <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-[#050806] border-l border-white/10 z-50 p-6 flex flex-col justify-between shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-md font-semibold text-slate-100">Schedule Governance Audit</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <form id="audit-form" onSubmit={handleCreateAudit} className="space-y-4">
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

                <FloatingInput
                  label="Scheduled Date"
                  type="date"
                  value={auditDate}
                  onChange={(e) => setAuditDate(e.target.value)}
                  required
                />

                <div className="space-y-1 font-sans">
                  <label className="block text-xs font-semibold text-emerald-400 pl-1">Scope & Findings Description</label>
                  <textarea
                    rows={4}
                    value={auditFindings}
                    onChange={(e) => setAuditFindings(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/45 border border-white/10 focus:border-emerald-500 text-sm text-slate-200 outline-none transition-all duration-300"
                    placeholder="Enter planned audit checklist items or preliminary assessment details..."
                    required
                  />
                </div>

                <CustomSelect
                  label="Status"
                  value={auditStatus}
                  onChange={(e) => setAuditStatus(e.target.value as any)}
                  options={[
                    { value: "Under Review", label: "Under Review" },
                    { value: "Completed", label: "Completed" },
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
                form="audit-form"
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all"
              >
                Schedule Audit
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
