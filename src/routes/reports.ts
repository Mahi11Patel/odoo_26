import { Router } from "express";
import { ReportsController } from "../controllers/reportsController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

router.use(authMiddleware);

router.get("/environmental", ReportsController.getEnvironmentalReport);
router.get("/social", ReportsController.getSocialReport);
router.get("/governance", ReportsController.getGovernanceReport);
router.get("/esg-summary", ReportsController.getEsgSummary);

router.post("/custom", ReportsController.getCustomReport);
router.post("/custom/export", ReportsController.exportCustomReport);

export default router;
