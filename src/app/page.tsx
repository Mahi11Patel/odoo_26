"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import AmbientVideo from "@/components/AmbientVideo";
import CustomCursor from "@/components/CustomCursor";
import LoginScreen from "@/components/LoginScreen";
import MainShell from "@/components/layout/MainShell";
import DashboardModule from "@/components/dashboard/DashboardModule";
import EnvironmentalModule from "@/components/environmental/EnvironmentalModule";
import SocialModule from "@/components/social/SocialModule";
import GovernanceModule from "@/components/governance/GovernanceModule";
import GamificationModule from "@/components/gamification/GamificationModule";
import ReportsModule from "@/components/reports/ReportsModule";
import SettingsModule from "@/components/settings/SettingsModule";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { token, loading, isTransitioning } = useAuth();
  const [activeView, setActiveView] = useState("dashboard");

  // Render sub-page views statefully
  const renderViewContent = () => {
    switch (activeView) {
      // Dashboard
      case "dashboard":
        return <DashboardModule onNavigate={setActiveView} />;

      // Environmental
      case "environmental":
      case "emission-factors":
      case "product-esg-profiles":
      case "carbon-transactions":
      case "environmental-goals":
        return <EnvironmentalModule initialView={activeView} onNavigate={setActiveView} />;

      // Social
      case "social":
      case "csr-activities":
      case "employee-participation":
      case "diversity-dashboard":
        return <SocialModule initialView={activeView} onNavigate={setActiveView} />;

      // Governance
      case "governance":
      case "governance-policies":
      case "policy-acknowledgements":
      case "audits":
      case "compliance-issues":
        return <GovernanceModule initialView={activeView} onNavigate={setActiveView} />;

      // Gamification
      case "gamification":
      case "challenges":
      case "challenge-participation":
      case "badges":
      case "rewards":
      case "leaderboard":
        return <GamificationModule initialView={activeView} onNavigate={setActiveView} />;

      // Reports
      case "reports":
      case "report-environmental":
      case "report-social":
      case "report-governance":
      case "report-esg-summary":
      case "report-custom-builder":
        return <ReportsModule initialView={activeView} onNavigate={setActiveView} />;

      // Settings
      case "settings":
      case "settings-departments":
      case "settings-esg-categories":
      case "settings-esg-config":
      case "settings-notifications":
        return <SettingsModule initialView={activeView} onNavigate={setActiveView} />;

      default:
        return <DashboardModule onNavigate={setActiveView} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#040705]">
        <Loader2 className="animate-spin text-emerald-400" size={32} />
      </div>
    );
  }

  // Cross-fade animation for the login transition
  const appContainerVariants = {
    initial: { opacity: 0, scale: 0.96 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
    exit: { opacity: 0, scale: 0.96, transition: { duration: 0.5, ease: "easeInOut" } },
  };

  return (
    <>
      {/* Background Ambience */}
      <AmbientVideo lowOpacity={!!token} />

      {/* Desktop trailing cursor */}
      <CustomCursor />

      {/* Auth routing shell */}
      <AnimatePresence mode="wait">
        {!token ? (
          <motion.div
            key="login"
            variants={appContainerVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full min-h-screen flex items-center justify-center"
          >
            <LoginScreen />
          </motion.div>
        ) : (
          <motion.div
            key="authenticated-app"
            variants={appContainerVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full min-h-screen"
          >
            <MainShell activeView={activeView} setActiveView={setActiveView}>
              {renderViewContent()}
            </MainShell>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global visual transition blocker */}
      {isTransitioning && (
        <div className="fixed inset-0 z-[999999] bg-[#FAFCFA]/65 backdrop-blur-md flex items-center justify-center transition-all duration-300">
          <Loader2 className="animate-spin text-[#1B5E20]" size={24} />
        </div>
      )}
    </>
  );
}
