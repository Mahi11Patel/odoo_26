"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Leaf, Users, Shield, Award, Calendar, ArrowRight, Zap } from "lucide-react";
import { motion } from "framer-motion";

interface DashboardProps {
  onNavigate: (view: string) => void;
}

// CountUp helper component
function CountUp({ value, duration = 1000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const start = 0;
    const end = value;
    if (start === end) return;

    const totalMiliseconds = duration;
    const incrementTime = 16; // 60fps
    const totalSteps = totalMiliseconds / incrementTime;
    const stepIncrement = (end - start) / totalSteps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      setCount(Math.min(end, Math.floor(start + stepIncrement * currentStep)));
      if (currentStep >= totalSteps) {
        clearInterval(timer);
        setCount(end);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count}</span>;
}

// Progress Ring Helper (size expanded to 80 for visibility)
function ProgressRing({ score, colorClass, size = 80 }: { score: number; colorClass: string; size?: number }) {
  const radius = size * 0.4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-[#1B5E20]/5 fill-transparent"
          strokeWidth="5"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={`fill-transparent transition-all duration-1000 ease-out ${colorClass}`}
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-base font-bold text-[#1E293B]">
        <CountUp value={score} />
      </div>
    </div>
  );
}

export default function DashboardModule({ onNavigate }: DashboardProps) {
  const chartData = [
    { name: "Jan", emissions: 140 },
    { name: "Feb", emissions: 135 },
    { name: "Mar", emissions: 128 },
    { name: "Apr", emissions: 120 },
    { name: "May", emissions: 115 },
    { name: "Jun", emissions: 110 },
    { name: "Jul", emissions: 105 },
    { name: "Aug", emissions: 98 },
    { name: "Sep", emissions: 92 },
    { name: "Oct", emissions: 85 },
    { name: "Nov", emissions: 79 },
    { name: "Dec", emissions: 72 },
  ];

  const deptRankings = [
    { name: "IT Infrastructure", score: 94, color: "bg-[#1B5E20]" },
    { name: "Operations", score: 88, color: "bg-[#2E7D32]" },
    { name: "Finance", score: 81, color: "bg-[#43A047]" },
    { name: "Logistics", score: 73, color: "bg-teal-700" },
    { name: "HR & Culture", score: 68, color: "bg-slate-600" },
  ];

  const activities = [
    { text: "Tree planting event completed", module: "Social", time: "2 hours ago", color: "text-[#1565C0] bg-blue-50 border-blue-100" },
    { text: "New compliance issue logged", module: "Governance", time: "5 hours ago", color: "text-indigo-700 bg-indigo-50 border-indigo-100" },
    { text: "Carbon transactions updated", module: "Environmental", time: "1 day ago", color: "text-[#1B5E20] bg-emerald-50 border-emerald-100" },
    { text: "Audit completed", module: "Governance", time: "2 days ago", color: "text-indigo-700 bg-indigo-50 border-indigo-100" },
  ];

  return (
    <div className="space-y-10 font-sans">
      {/* Welcome / Summary Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1E293B]">Executive ESG Dashboard</h2>
          <p className="text-base text-slate-500">Real-time indicators across corporate sustainability parameters.</p>
        </div>
        <div className="text-sm text-[#1B5E20] font-bold bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2 self-start shadow-xs">
          Reporting Period: <span className="font-mono">Q3 2026</span>
        </div>
      </div>

      {/* KPI Cards Row (increased padding to p-8, larger text sizes) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Environmental */}
        <div className="glass-card p-8 rounded-2xl border border-[#1B5E20]/10 flex items-center justify-between shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#1B5E20]">
              <Leaf size={18} />
              <span className="text-sm font-bold uppercase tracking-wider">Environmental</span>
            </div>
            <p className="text-3xl font-extrabold text-[#1E293B] font-mono">
              <CountUp value={84} />/100
            </p>
            <p className="text-xs text-slate-500 font-medium">Carbon offsets: +4%</p>
          </div>
          <ProgressRing score={84} colorClass="stroke-[#1B5E20]" />
        </div>

        {/* Card 2: Social */}
        <div className="glass-card p-8 rounded-2xl border border-[#1B5E20]/10 flex items-center justify-between shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#1565C0]">
              <Users size={18} />
              <span className="text-sm font-bold uppercase tracking-wider">Social</span>
            </div>
            <p className="text-3xl font-extrabold text-[#1E293B] font-mono">
              <CountUp value={78} />/100
            </p>
            <p className="text-xs text-slate-500 font-medium">Volunteer rate: +12%</p>
          </div>
          <ProgressRing score={78} colorClass="stroke-[#1565C0]" />
        </div>

        {/* Card 3: Governance */}
        <div className="glass-card p-8 rounded-2xl border border-[#1B5E20]/10 flex items-center justify-between shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-indigo-700">
              <Shield size={18} />
              <span className="text-sm font-bold uppercase tracking-wider">Governance</span>
            </div>
            <p className="text-3xl font-extrabold text-[#1E293B] font-mono">
              <CountUp value={92} />/100
            </p>
            <p className="text-xs text-slate-500 font-medium">0 critical breaches</p>
          </div>
          <ProgressRing score={92} colorClass="stroke-indigo-700" />
        </div>

        {/* Card 4: Overall ESG */}
        <div className="glass-card p-8 rounded-2xl border border-[#1B5E20]/10 flex items-center justify-between shadow-xs bg-gradient-to-tr from-emerald-50/50 to-transparent">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-teal-800">
              <Award size={18} />
              <span className="text-sm font-bold uppercase tracking-wider">Overall ESG</span>
            </div>
            <p className="text-3xl font-extrabold text-[#1E293B] font-mono">
              <CountUp value={85} />/100
            </p>
            <p className="text-xs text-slate-500 font-medium">Leaderboard up: +8%</p>
          </div>
          <ProgressRing score={85} colorClass="stroke-teal-600" />
        </div>
      </div>

      {/* Main Grid: Charts & Ranked Lists (increased spacing and chart heights) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trend Area Chart (height expanded to h-96 for breathing room) */}
        <div className="glass-card p-6 rounded-2xl border border-[#1B5E20]/10 lg:col-span-2 space-y-6 shadow-xs">
          <div>
            <h3 className="text-xl font-bold text-[#1E293B]">Carbon Emissions Trend</h3>
            <p className="text-sm text-slate-500 mt-1">Scope 1 & Scope 2 CO₂ emissions ledger over 12 months (tCO₂e).</p>
          </div>
          <div className="h-96 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1B5E20" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1B5E20" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="name" stroke="rgba(0,0,0,0.4)" fontSize={11} fontWeight={600} />
                <YAxis stroke="rgba(0,0,0,0.4)" fontSize={11} fontWeight={600} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255,255,255,0.98)",
                    border: "1px solid rgba(27,94,32,0.15)",
                    borderRadius: "12px",
                    color: "#1E293B",
                    fontSize: "13px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="emissions"
                  stroke="#1B5E20"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorEmissions)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Rankings */}
        <div className="glass-card p-6 rounded-2xl border border-[#1B5E20]/10 space-y-6 flex flex-col justify-between shadow-xs">
          <div>
            <h3 className="text-xl font-bold text-[#1E293B]">Department ESG Rankings</h3>
            <p className="text-sm text-slate-500 mt-1">XP standings compiled from sustainability participation.</p>
          </div>
          <div className="space-y-5 flex-grow mt-6">
            {deptRankings.map((dept, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
                  <span>{dept.name}</span>
                  <span className="text-[#1B5E20] font-bold">{dept.score} XP</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${dept.score}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={`h-full rounded-full ${dept.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Activity Feed */}
        <div className="glass-card p-6 rounded-2xl border border-[#1B5E20]/10 space-y-5 shadow-xs">
          <h3 className="text-xl font-bold text-[#1E293B]">Recent ESG Activity</h3>
          <div className="divide-y divide-slate-100 space-y-4">
            {activities.map((act, idx) => (
              <div key={idx} className="pt-4 first:pt-0 flex items-start justify-between gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-[#1E293B] font-bold leading-normal">{act.text}</p>
                  <span className="text-xs text-slate-400 font-medium">{act.time}</span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${act.color}`}>
                  {act.module}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="glass-card p-6 rounded-2xl border border-[#1B5E20]/10 space-y-5 flex flex-col justify-between shadow-xs">
          <div>
            <h3 className="text-xl font-bold text-[#1E293B]">ESG Quick Actions</h3>
            <p className="text-sm text-slate-500 mt-1">Immediate triggers routing to specific compliance dashboards.</p>
          </div>
          <div className="grid grid-cols-1 gap-3 mt-6">
            <button
              onClick={() => onNavigate("carbon-transactions")}
              className="w-full flex items-center justify-between px-5 py-4 rounded-xl bg-emerald-50 hover:bg-[#1B5E20]/10 border border-emerald-100 text-[#1B5E20] font-bold text-sm transition-all duration-300 group shadow-xs"
            >
              <span className="flex items-center gap-2">
                <Zap size={16} /> Log Carbon Transactions
              </span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform text-[#1B5E20]" />
            </button>

            <button
              onClick={() => onNavigate("challenges")}
              className="w-full flex items-center justify-between px-5 py-4 rounded-xl bg-emerald-50 hover:bg-[#1B5E20]/10 border border-emerald-100 text-[#1B5E20] font-bold text-sm transition-all duration-300 group shadow-xs"
            >
              <span className="flex items-center gap-2">
                <Award size={16} /> Join Green Challenges
              </span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform text-[#1B5E20]" />
            </button>

            <button
              onClick={() => onNavigate("report-esg-summary")}
              className="w-full flex items-center justify-between px-5 py-4 rounded-xl bg-emerald-50 hover:bg-[#1B5E20]/10 border border-emerald-100 text-[#1B5E20] font-bold text-sm transition-all duration-300 group shadow-xs"
            >
              <span className="flex items-center gap-2">
                <Calendar size={16} /> Compile ESG Summaries
              </span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform text-[#1B5E20]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
