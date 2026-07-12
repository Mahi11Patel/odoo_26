"use client";

import { useState, useEffect } from "react";
import { FileText, Download, Play, CheckCircle2, ArrowRight } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

interface ReportsModuleProps {
  initialView?: string;
  onNavigate?: (view: string) => void;
}

export default function ReportsModule({ initialView = "reports" }: ReportsModuleProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "standard" | "builder">("overview");
  const [isRunning, setIsRunning] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);

  // Filters state
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dept, setDept] = useState("all");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [category, setCategory] = useState("all");

  const reportCategories = [
    { title: "Environmental Report", desc: "Detailed breakdown of scope 1/2/3 carbon footprint, emission factors list, and carbon offsetting records." },
    { title: "Social Report", desc: "Aggregated stats on CSR activity participations, community hours logged, and workforce diversity metrics." },
    { title: "Governance Report", desc: "History of compliance issues, audits, whistleblower reports, and code of conduct policy acknowledgements." },
    { title: "ESG Summary", desc: "Executive level overview compiling all E, S, and G scores, key trends, and next cycle targets." },
  ];

  // Sync tab view with initialView prop changes
  useEffect(() => {
    if (initialView === "reports") setActiveTab("overview");
    else if (initialView === "report-custom-builder") setActiveTab("builder");
    else if (initialView.startsWith("report-")) setActiveTab("standard");
  }, [initialView]);

  const handleGenerateStandard = async (title: string) => {
    try {
      let moduleFilterVal = null;
      if (title.includes("Environmental")) moduleFilterVal = "Environmental";
      else if (title.includes("Social")) moduleFilterVal = "Social";
      else if (title.includes("Governance")) moduleFilterVal = "Governance";

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      
      const response = await fetch(`${API_URL}/api/reports/custom/export?format=pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("ecosphere_token")}`,
        },
        body: JSON.stringify({
          dateRange: null,
          department: null,
          module: moduleFilterVal,
          category: null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to export standard report");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.toLowerCase().replace(/\s+/g, "_")}_${new Date().getTime()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert(`Failed to generate standard ${title}. Please check if the backend server is running.`);
    }
  };

  const handleRunReport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunning(true);
    setReportResult(null);

    setTimeout(() => {
      setIsRunning(false);
      setReportResult(`Custom ESG Report generated successfully! Parameters: Department: ${dept}, Module: ${moduleFilter}, Category: ${category}. Ready for export.`);
    }, 1200);
  };

  const handleExport = async (format: "PDF" | "Excel" | "CSV") => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${API_URL}/api/reports/custom/export?format=${format.toLowerCase()}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("ecosphere_token")}`,
        },
        body: JSON.stringify({
          dateRange: startDate && endDate ? { start: startDate, end: endDate } : null,
          department: dept === "all" ? null : dept,
          module: moduleFilter === "all" ? null : moduleFilter,
          category: category === "all" ? null : category,
        }),
      });

      if (!response.ok) {
        let errMsg = "Failed to export report.";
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
      a.download = `custom_report_${new Date().getTime()}.${format === "Excel" ? "xlsx" : format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: unknown) {
      console.error("Custom report export error detail:", error);
      const msg = error instanceof Error ? error.message : String(error);
      alert(`Export failed: ${msg}`);
    }
  };

  return (
    <div className="space-y-8 font-sans relative">
      {/* Title & Secondary Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1B5E20]/10 pb-5">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1E293B]">ESG Analytics Reports</h2>
          <p className="text-base text-slate-500">Generate pre-formatted compliance documents or construct custom analytical reports.</p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab !== "overview" && (
            <button
              onClick={() => handleExport("PDF")}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-emerald-900/10 hover:bg-emerald-50/20 text-[#1B5E20] rounded-lg text-base font-semibold transition-all"
            >
              <Download size={16} /> Export PDF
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
          onClick={() => setActiveTab("standard")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "standard" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Standard Reports
        </button>
        <button
          onClick={() => setActiveTab("builder")}
          className={`px-5 py-2.5 rounded-lg transition-all duration-300 ${
            activeTab === "builder" ? "bg-[#1B5E20] text-white font-semibold" : "text-slate-600 hover:text-[#1B5E20]"
          }`}
        >
          Custom Builder
        </button>
      </div>

      {/* Content Area */}
      <div className="space-y-6">
        {/* Overview Landing View */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-fade-in">
            {/* Overview KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Report Templates</span>
                  <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">4 Standard Templates</p>
                </div>
                <div className="text-[11px] text-[#1B5E20] font-semibold mt-3">
                  <span>Covering E, S, and G scores</span>
                </div>
              </div>

              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Last Run Activity</span>
                  <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">Environmental Report</p>
                </div>
                <div className="text-[11px] text-[#1B5E20] font-semibold mt-3">
                  <span>Generated 2 days ago</span>
                </div>
              </div>

              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Export Formats</span>
                  <p className="text-3xl font-bold text-[#1E293B] mt-1 font-mono">PDF, Excel, CSV</p>
                </div>
                <div className="text-[11px] text-[#1B5E20] font-semibold mt-3">
                  <span>Compliant with audit standards</span>
                </div>
              </div>
            </div>

            {/* Sub-navigation explore cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-2xl font-bold text-[#1E293B]">Explore Sub-Features</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setActiveTab("standard")}
                    className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                  >
                    <div>
                      <h4 className="text-lg font-bold text-[#1E293B]">Standard Reports</h4>
                      <p className="text-sm text-slate-500 mt-1 leading-relaxed">Download pre-compiled executive carbon reports or governance acknowledgments.</p>
                    </div>
                    <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                      Browse Templates <ArrowRight size={14} />
                    </span>
                  </div>

                  <div
                    onClick={() => setActiveTab("builder")}
                    className="glass-card p-5 rounded-xl border border-[#1B5E20]/10 cursor-pointer flex flex-col justify-between hover:border-[#1B5E20]/30 transition-all group"
                  >
                    <div>
                      <h4 className="text-lg font-bold text-[#1E293B]">Custom Report Builder</h4>
                      <p className="text-sm text-slate-500 mt-1 leading-relaxed">Filter datasets by date range, department codes, and categories.</p>
                    </div>
                    <span className="text-xs font-semibold text-[#1B5E20] flex items-center gap-1 mt-3 group-hover:translate-x-1 transition-transform">
                      Build Custom Report <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </div>

              {/* Right actions side */}
              <div className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 space-y-4 self-start">
                <h4 className="text-lg font-bold text-[#1E293B]">Quick Actions</h4>
                <button
                  onClick={() => handleGenerateStandard("ESG Summary")}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1B5E20]/5 hover:bg-[#1B5E20]/10 border border-[#1B5E20]/15 text-[#1B5E20] text-sm font-semibold transition-all group"
                >
                  <span>Generate ESG Summary</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => setActiveTab("builder")}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-[#1B5E20]/5 hover:bg-[#1B5E20]/10 border border-[#1B5E20]/15 text-[#1B5E20] text-sm font-semibold transition-all group"
                >
                  <span>Launch Custom Builder</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Standard Reports Tab */}
        {activeTab === "standard" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reportCategories.map((rep, idx) => (
              <div
                key={idx}
                className="glass-card p-6 rounded-xl border border-[#1B5E20]/10 flex flex-col justify-between gap-5 hover:border-[#1B5E20]/30 shadow-sm"
              >
                <div className="space-y-2 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="text-[#1B5E20] w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#1E293B]">{rep.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{rep.desc}</p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-end">
                  <button
                    onClick={() => handleGenerateStandard(rep.title)}
                    className="px-5 py-2 bg-[#1B5E20] hover:bg-[#2E7D32] text-white rounded-lg text-sm font-bold shadow-sm transition-all duration-300"
                  >
                    Generate Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Custom Report Builder Tab */}
        {activeTab === "builder" && (
          <div className="glass-panel p-6 rounded-xl border border-[#1B5E20]/10 space-y-6 shadow-sm">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B]">Custom ESG Report Builder</h3>
              <p className="text-sm text-slate-500 mt-1">Apply filters to aggregate carbon transactions, CSR hours, or compliance logs.</p>
            </div>

            <form onSubmit={handleRunReport} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end pt-3 border-t border-slate-100">
              <FloatingInput
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />

              <FloatingInput
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />

              <CustomSelect
                label="Department"
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                options={[
                  { value: "all", label: "All Departments" },
                  { value: "OPS", label: "Operations" },
                  { value: "LOG", label: "Logistics" },
                  { value: "IT", label: "IT Infrastructure" },
                  { value: "HR", label: "Human Resources" },
                ]}
              />

              <CustomSelect
                label="ESG Module"
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                options={[
                  { value: "all", label: "All Modules" },
                  { value: "environmental", label: "Environmental" },
                  { value: "social", label: "Social" },
                  { value: "governance", label: "Governance" },
                ]}
              />

              <CustomSelect
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: "all", label: "All Categories" },
                  { value: "emissions", label: "Carbon / Energy" },
                  { value: "csr", label: "CSR Activities" },
                  { value: "ethics", label: "Compliance & Auditing" },
                ]}
              />

              <div className="lg:col-span-5 flex justify-end">
                <button
                  type="submit"
                  disabled={isRunning}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-[#1B5E20] hover:bg-[#2E7D32] disabled:opacity-50 text-white rounded-lg text-sm font-bold shadow-sm transition-all duration-300 w-full sm:w-auto"
                >
                  {isRunning ? (
                    <>Compiling data...</>
                  ) : (
                    <>
                      <Play size={14} fill="white" className="text-white" /> Run Custom Report
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Report Results */}
            {reportResult && (
              <div className="mt-4 p-5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-[#1B5E20] space-y-4 animate-fade-in flex flex-col justify-between sm:flex-row sm:items-center gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-[#1B5E20] flex-shrink-0 mt-0.5" />
                  <p className="leading-relaxed font-semibold text-slate-800">{reportResult}</p>
                </div>

                <div className="flex gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleExport("PDF")}
                    className="flex items-center gap-1.5 px-3 py-2 rounded bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-xs transition-all"
                  >
                    <Download size={12} /> PDF
                  </button>
                  <button
                    onClick={() => handleExport("Excel")}
                    className="flex items-center gap-1.5 px-3 py-2 rounded bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-xs transition-all"
                  >
                    <Download size={12} /> Excel
                  </button>
                  <button
                    onClick={() => handleExport("CSV")}
                    className="flex items-center gap-1.5 px-3 py-2 rounded bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-xs transition-all"
                  >
                    <Download size={12} /> CSV
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
