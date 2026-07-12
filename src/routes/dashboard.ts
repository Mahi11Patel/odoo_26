import { Router } from "express";
import { DashboardController } from "../controllers/dashboardController";
import { authMiddleware } from "../middleware/authMiddleware";
import { validationMiddleware } from "../middleware/validationMiddleware";
import { carbonTransactionSchema } from "../utils/validation";

const router = Router();

router.use(authMiddleware);

router.get("/scores", DashboardController.getScores);
router.get("/emissions-trend", DashboardController.getEmissionsTrend);
router.get("/department-ranking", DashboardController.getDepartmentRanking);
router.get("/recent-activity", DashboardController.getRecentActivity);
router.post(
  "/quick-actions/log-carbon-data",
  validationMiddleware(carbonTransactionSchema),
  DashboardController.logCarbonData
);

export default router;
