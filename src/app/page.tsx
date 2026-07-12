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
      case "emission-factors":
        return <EnvironmentalModule initialTab="factors" />;
      case "product-esg-profiles":
        return <EnvironmentalModule initialTab="profiles" />;
      case "carbon-transactions":
        return <EnvironmentalModule initialTab="transactions" />;
      case "environmental-goals":
        return <EnvironmentalModule initialTab="goals" />;

      // Social
      case "csr-activities":
        return <SocialModule initialTab="csr" />;
      case "employee-participation":
        return <SocialModule initialTab="participation" />;
      case "diversity-dashboard":
        return <SocialModule initialTab="diversity" />;

      // Governance
      case "governance-policies":
        return <GovernanceModule initialTab="policies" />;
      case "policy-acknowledgements":
        return <GovernanceModule initialTab="acknowledgements" />;
      case "audits":
        return <GovernanceModule initialTab="audits" />;
      case "compliance-issues":
        return <GovernanceModule initialTab="compliance" />;

      // Gamification
      case "challenges":
        return <GamificationModule initialTab="challenges" />;
      case "challenge-participation":
        return <GamificationModule initialTab="participation" />;
      case "badges":
        return <GamificationModule initialTab="badges" />;
      case "rewards":
        return <GamificationModule initialTab="rewards" />;
      case "leaderboard":
        return <GamificationModule initialTab="leaderboard" />;

      // Reports
      case "report-environmental":
      case "report-social":
      case "report-governance":
      case "report-esg-summary":
      case "report-custom-builder":
        return <ReportsModule />;

      // Settings
      case "settings-departments":
        return <SettingsModule initialTab="depts" />;
      case "settings-esg-categories":
        return <SettingsModule initialTab="categories" />;
      case "settings-esg-config":
        return <SettingsModule initialTab="config" />;
      case "settings-notifications":
        return <SettingsModule initialTab="notifications" />;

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
        <div className="fixed inset-0 z-[999999] bg-[#040705]/65 backdrop-blur-md flex items-center justify-center transition-all duration-300">
          <Loader2 className="animate-spin text-emerald-400" size={24} />
        </div>
      )}
    </>
  );
}
