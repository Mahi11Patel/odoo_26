import { Router } from "express";
import { EnvironmentalController } from "../controllers/environmentalController";
import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";
import { validationMiddleware } from "../middleware/validationMiddleware";
import {
  emissionFactorSchema,
  productProfileSchema,
  carbonTransactionSchema,
  environmentalGoalSchema,
} from "../utils/validation";

const router = Router();

router.use(authMiddleware);

// --- Emission Factors ---
router.get("/emission-factors", EnvironmentalController.getEmissionFactors);
router.post(
  "/emission-factors",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(emissionFactorSchema),
  EnvironmentalController.createEmissionFactor
);
router.put(
  "/emission-factors/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(emissionFactorSchema.partial()),
  EnvironmentalController.updateEmissionFactor
);
router.delete(
  "/emission-factors/:id",
  roleMiddleware(["Admin", "Department Head"]),
  EnvironmentalController.deleteEmissionFactor
);

// --- Product Profiles ---
router.get("/product-profiles", EnvironmentalController.getProductProfiles);
router.post(
  "/product-profiles",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(productProfileSchema),
  EnvironmentalController.createProductProfile
);
router.put(
  "/product-profiles/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(productProfileSchema.partial()),
  EnvironmentalController.updateProductProfile
);
router.delete(
  "/product-profiles/:id",
  roleMiddleware(["Admin", "Department Head"]),
  EnvironmentalController.deleteProductProfile
);

// --- Carbon Transactions ---
router.get("/carbon-transactions", EnvironmentalController.getCarbonTransactions);
router.post(
  "/carbon-transactions",
  validationMiddleware(carbonTransactionSchema),
  EnvironmentalController.createCarbonTransaction
);
router.put(
  "/carbon-transactions/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(carbonTransactionSchema.partial()),
  EnvironmentalController.updateCarbonTransaction
);
router.delete(
  "/carbon-transactions/:id",
  roleMiddleware(["Admin", "Department Head"]),
  EnvironmentalController.deleteCarbonTransaction
);

// --- Environmental Goals ---
router.get("/goals/export", EnvironmentalController.exportGoals);
router.get("/goals", EnvironmentalController.getGoals);
router.post(
  "/goals",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(environmentalGoalSchema),
  EnvironmentalController.createGoal
);
router.put(
  "/goals/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(environmentalGoalSchema.partial()),
  EnvironmentalController.updateGoal
);
router.delete(
  "/goals/:id",
  roleMiddleware(["Admin", "Department Head"]),
  EnvironmentalController.deleteGoal
);

export default router;
