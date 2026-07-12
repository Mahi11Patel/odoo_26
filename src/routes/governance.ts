import { Router } from "express";
import { GovernanceController } from "../controllers/governanceController";
import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";
import { validationMiddleware } from "../middleware/validationMiddleware";
import { policySchema, auditSchema, complianceIssueSchema } from "../utils/validation";

const router = Router();

router.use(authMiddleware);

// --- Policies ---
router.get("/policies", GovernanceController.getPolicies);
router.post(
  "/policies",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(policySchema),
  GovernanceController.createPolicy
);
router.put(
  "/policies/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(policySchema.partial()),
  GovernanceController.updatePolicy
);
router.delete(
  "/policies/:id",
  roleMiddleware(["Admin", "Department Head"]),
  GovernanceController.deletePolicy
);
router.post("/policies/:id/acknowledge", GovernanceController.acknowledgePolicy);
router.get("/acknowledgements", GovernanceController.getAcknowledgements);

// --- Audits ---
router.get("/audits/export", GovernanceController.exportAudits);
router.get("/audits", GovernanceController.getAudits);
router.post(
  "/audits",
  roleMiddleware(["Admin", "Auditor"]),
  validationMiddleware(auditSchema),
  GovernanceController.createAudit
);
router.put(
  "/audits/:id",
  roleMiddleware(["Admin", "Auditor"]),
  validationMiddleware(auditSchema.partial()),
  GovernanceController.updateAudit
);
router.delete(
  "/audits/:id",
  roleMiddleware(["Admin", "Auditor"]),
  GovernanceController.deleteAudit
);

// --- Compliance Issues ---
router.get("/compliance-issues", GovernanceController.getComplianceIssues);
router.get("/compliance", GovernanceController.getComplianceIssues); // alias for frontend

router.post(
  "/compliance-issues",
  roleMiddleware(["Admin", "Auditor", "Department Head"]),
  validationMiddleware(complianceIssueSchema),
  GovernanceController.createComplianceIssue
);
router.put(
  "/compliance-issues/:id",
  roleMiddleware(["Admin", "Auditor", "Department Head"]),
  validationMiddleware(complianceIssueSchema.partial()),
  GovernanceController.updateComplianceIssue
);
router.delete(
  "/compliance-issues/:id",
  roleMiddleware(["Admin"]),
  GovernanceController.deleteComplianceIssue
);

export default router;
