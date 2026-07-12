import { Router } from "express";
import { SocialController } from "../controllers/socialController";
import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";
import { validationMiddleware } from "../middleware/validationMiddleware";
import { csrActivitySchema, participationApprovalSchema } from "../utils/validation";

const router = Router();

router.use(authMiddleware);

// --- CSR Activities ---
router.get("/csr-activities", SocialController.getCsrActivities);
router.post(
  "/csr-activities",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(csrActivitySchema),
  SocialController.createCsrActivity
);
router.put(
  "/csr-activities/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(csrActivitySchema.partial()),
  SocialController.updateCsrActivity
);
router.delete(
  "/csr-activities/:id",
  roleMiddleware(["Admin", "Department Head"]),
  SocialController.deleteCsrActivity
);
router.post("/csr-activities/:id/join", SocialController.joinCsrActivity);

// --- Employee Participations ---
// We handle both route paths to support requirements and front-end expectations
router.get("/employee-participation", SocialController.getEmployeeParticipations);
router.get("/participations", SocialController.getEmployeeParticipations);

router.patch(
  "/employee-participation/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(participationApprovalSchema),
  SocialController.updateParticipationStatus
);
router.put(
  "/participations/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(participationApprovalSchema),
  SocialController.updateParticipationStatus
);
router.patch(
  "/participations/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(participationApprovalSchema),
  SocialController.updateParticipationStatus
);

// --- Diversity Dashboard ---
router.get("/diversity-dashboard", SocialController.getDiversityMetrics);
router.get("/diversity", SocialController.getDiversityMetrics);

export default router;
