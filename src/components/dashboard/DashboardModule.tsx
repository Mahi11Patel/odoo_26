"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Leaf, Users, Shield, Award, Calendar, ArrowRight, Zap } from "lucide-react";
import { motion } from "framer-motion";

interface DashboardProps {
  onNavigate: (view: string) => void;
}

// Simple CountUp helper component
function CountUp({ value, duration = 1000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return;

    const totalMiliseconds = duration;
    const incrementTime = 16; // approx 60fps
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

// Progress Ring Helper
function ProgressRing({ score, colorClass, size = 64 }: { score: number; colorClass: string; size?: number }) {
  const radius = size * 0.4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90">
        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-white/5 fill-transparent"
          strokeWidth="4"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={`fill-transparent transition-all duration-1000 ease-out ${colorClass}`}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-sm font-semibold text-white">
        <CountUp value={score} />
      </div>
    </div>
  );
}

export default function DashboardModule({ onNavigate }: DashboardProps) {
  // Chart and feed data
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
    { name: "IT Infrastructure", score: 94, color: "bg-emerald-400" },
    { name: "Operations", score: 88, color: "bg-emerald-500" },
    { name: "Finance", score: 81, color: "bg-emerald-600" },
    { name: "Logistics", score: 73, color: "bg-emerald-700" },
    { name: "HR & Culture", score: 68, color: "bg-emerald-800" },
  ];

  const activities = [
    { text: "Tree planting event completed", module: "Social", time: "2 hours ago" },
    { text: "New compliance issue logged", module: "Governance", time: "5 hours ago" },
    { text: "Carbon transactions updated", module: "Environmental", time: "1 day ago" },
    { text: "Audit completed", module: "Governance", time: "2 days ago" },
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Welcome / Summary Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">EcoSphere Overview</h2>
          <p className="text-xs text-slate-400 mt-0.5">Real-time enterprise sustainability score and KPI tracking.</p>
        </div>
        <div className="text-xs text-slate-400 bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 self-start">
          Reporting Cycle: <span className="text-emerald-400 font-semibold">Q3 2026</span>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Environmental */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <Leaf size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Environmental</span>
            </div>
            <p className="text-2xl font-bold text-white">
              <CountUp value={84} />/100
            </p>
            <p className="text-[10px] text-slate-400">Carbon offset settled +4%</p>
          </div>
          <ProgressRing score={84} colorClass="stroke-emerald-400" />
        </div>

        {/* Card 2: Social */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <Users size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Social</span>
            </div>
            <p className="text-2xl font-bold text-white">
              <CountUp value={78} />/100
            </p>
            <p className="text-[10px] text-slate-400">CSR Participation up 12%</p>
          </div>
          <ProgressRing score={78} colorClass="stroke-emerald-500" />
        </div>

        {/* Card 3: Governance */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <Shield size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Governance</span>
            </div>
            <p className="text-2xl font-bold text-white">
              <CountUp value={92} />/100
            </p>
            <p className="text-[10px] text-slate-400">0 critical compliance breaches</p>
          </div>
          <ProgressRing score={92} colorClass="stroke-emerald-600" />
        </div>

        {/* Card 4: Overall ESG */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-between bg-gradient-to-tr from-emerald-950/20 to-transparent">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-teal-400">
              <Award size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Overall ESG</span>
            </div>
            <p className="text-2xl font-bold text-white">
              <CountUp value={85} />/100
            </p>
            <p className="text-[10px] text-emerald-400">Leaderboard Activity +8%</p>
          </div>
          <ProgressRing score={85} colorClass="stroke-teal-400" />
        </div>
      </div>

      {/* Main Grid: Charts & Ranked lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart (Left/Center) */}
        <div className="glass-card p-5 rounded-xl border border-white/5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Carbon Emissions Trend</h3>
              <p className="text-[10px] text-slate-500">Scope 1 & Scope 2 emissions over the past 12 months (tCO2e).</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(10,15,12,0.9)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="emissions"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEmissions)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Rankings (Right) */}
        <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Department ESG Rankings</h3>
            <p className="text-[10px] text-slate-500">Based on participation, goals, and compliance tracking.</p>
          </div>
          <div className="space-y-4 flex-grow mt-4">
            {deptRankings.map((dept, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                  <span>{dept.name}</span>
                  <span className="text-emerald-400 font-semibold">{dept.score} XP</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Activity Feed */}
        <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200">Recent ESG Activity</h3>
          <div className="divide-y divide-white/5 space-y-3">
            {activities.map((act, idx) => (
              <div key={idx} className="pt-3 first:pt-0 flex items-start justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <p className="text-slate-200 font-medium">{act.text}</p>
                  <span className="text-[10px] text-slate-500">{act.time}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] uppercase font-semibold">
                  {act.module}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">ESG Quick Actions</h3>
            <p className="text-[10px] text-slate-500">Direct shortcuts to critical dashboard workflows.</p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 mt-4">
            <button
              onClick={() => onNavigate("carbon-transactions")}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-emerald-950/20 hover:bg-emerald-900/30 border border-emerald-500/10 hover:border-emerald-500/30 text-emerald-300 font-medium text-xs transition-all duration-300 group"
            >
              <span className="flex items-center gap-2">
                <Zap size={14} className="text-emerald-400" /> Log Carbon Data
              </span>
              <ArrowRight size={14} className="opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </button>

            <button
              onClick={() => onNavigate("challenges")}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-emerald-950/20 hover:bg-emerald-900/30 border border-emerald-500/10 hover:border-emerald-500/30 text-emerald-300 font-medium text-xs transition-all duration-300 group"
            >
              <span className="flex items-center gap-2">
                <Award size={14} className="text-emerald-400" /> Start Green Challenge
              </span>
              <ArrowRight size={14} className="opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </button>

            <button
              onClick={() => onNavigate("report-esg-summary")}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-emerald-950/20 hover:bg-emerald-900/30 border border-emerald-500/10 hover:border-emerald-500/30 text-emerald-300 font-medium text-xs transition-all duration-300 group"
            >
              <span className="flex items-center gap-2">
                <Calendar size={14} className="text-emerald-400" /> View ESG Summary Report
              </span>
              <ArrowRight size={14} className="opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
