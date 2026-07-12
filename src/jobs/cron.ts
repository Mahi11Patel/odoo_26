import cron from "node-cron";
import { ScoringService } from "../services/ScoringService";

export function initCronJobs() {
  console.log("[Cron Engine] Initializing ESG platform cron schedules...");

  // Nightly cron at 12:00 AM: '0 0 * * *'
  cron.schedule("0 0 * * *", async () => {
    console.log("[Cron Engine] Running scheduled nightly ESG scores recalculation...");
    try {
      await ScoringService.calculateScores();
    } catch (error) {
      console.error("[Cron Engine] Failed nightly scores calculation:", error);
    }
  });

  console.log("[Cron Engine] Scheduled nightly ESG scores recalculation (0 0 * * *).");
}
