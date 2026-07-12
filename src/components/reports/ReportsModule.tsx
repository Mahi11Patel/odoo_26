"use client";

import { useState } from "react";
import { FileText, Download, Play, Calendar, AlertCircle, CheckCircle2 } from "lucide-react";
import { FloatingInput, CustomSelect } from "../FormComponents";

export default function ReportsModule() {
  const [isRunning, setIsRunning] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);

  // Filters state
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dept, setDept] = useState("all");
  const [module, setModule] = useState("all");
  const [category, setCategory] = useState("all");

  const reportCategories = [
    { title: "Environmental Report", desc: "Detailed breakdown of scope 1/2/3 carbon footprint, emission factors list, and carbon offsetting records." },
    { title: "Social Report", desc: "Aggregated stats on CSR activity participations, community hours logged, and workforce diversity metrics." },
    { title: "Governance Report", desc: "History of compliance issues, audits, whistleblower reports, and code of conduct policy acknowledgements." },
    { title: "ESG Summary", desc: "Executive level overview compiling all E, S, and G scores, key trends, and next cycle targets." },
  ];

  const handleGenerateStandard = (title: string) => {
    alert(`Generating standard ${title}. Your download will start shortly...`);
  };

  const handleRunReport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunning(true);
    setReportResult(null);

    setTimeout(() => {
      setIsRunning(false);
      setReportResult(`Custom ESG Report generated successfully! Parameters: Department: ${dept}, Module: ${module}, Category: ${category}. Ready for export.`);
    }, 1200);
  };

  const handleExport = (format: "PDF" | "Excel" | "CSV") => {
    alert(`Exporting generated report as ${format} format...`);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Title */}
      <div>
        <h2 className="text-xl font-semibold text-slate-100">ESG Analytics Reports</h2>
        <p className="text-xs text-slate-400 mt-0.5">Generate pre-formatted compliance documents or construct custom analytical reports.</p>
      </div>

      {/* Grid: Standard Reports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reportCategories.map((rep, idx) => (
          <div
            key={idx}
            className="glass-card p-5 rounded-xl border border-white/5 flex flex-col justify-between gap-4 hover:border-emerald-500/20"
          >
            <div className="space-y-2 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <FileText className="text-emerald-400 w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-200">{rep.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{rep.desc}</p>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3 flex justify-end">
              <button
                onClick={() => handleGenerateStandard(rep.title)}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-[0_2px_6px_rgba(16,185,129,0.1)] transition-all duration-300"
              >
                Generate Report
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Report Builder */}
      <div className="glass-panel p-5 rounded-xl border border-white/5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Custom ESG Report Builder</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">Apply analytical filters to slice-and-dice carbon datasets and community metrics.</p>
        </div>

        <form onSubmit={handleRunReport} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end pt-2">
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
            value={module}
            onChange={(e) => setModule(e.target.value)}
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
              className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-[0_4px_12px_rgba(16,185,129,0.15)] transition-all duration-300 w-full sm:w-auto"
            >
              {isRunning ? (
                <>Compiling data...</>
              ) : (
                <>
                  <Play size={12} fill="white" /> Run Custom Report
                </>
              )}
            </button>
          </div>
        </form>

        {/* Builder Results / Exports */}
        {reportResult && (
          <div className="mt-4 p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-xs text-slate-300 space-y-3 animate-fade-in flex flex-col justify-between sm:flex-row sm:items-center gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">{reportResult}</p>
            </div>

            <div className="flex gap-2 self-end sm:self-center">
              <button
                onClick={() => handleExport("PDF")}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-semibold text-slate-300 transition-all"
              >
                <Download size={10} /> PDF
              </button>
              <button
                onClick={() => handleExport("Excel")}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-semibold text-slate-300 transition-all"
              >
                <Download size={10} /> Excel
              </button>
              <button
                onClick={() => handleExport("CSV")}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-semibold text-slate-300 transition-all"
              >
                <Download size={10} /> CSV
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
