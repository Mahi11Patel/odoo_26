import { Router } from "express";
import { SettingsController } from "../controllers/settingsController";
import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";
import { validationMiddleware } from "../middleware/validationMiddleware";
import { departmentSchema, notificationSettingSchema } from "../utils/validation";

const router = Router();

router.use(authMiddleware);

// --- Departments ---
router.get("/departments", SettingsController.getDepartments);
router.post(
  "/departments",
  roleMiddleware(["Admin"]),
  validationMiddleware(departmentSchema),
  SettingsController.createDepartment
);
router.put(
  "/departments/:id",
  roleMiddleware(["Admin"]),
  validationMiddleware(departmentSchema.partial()),
  SettingsController.updateDepartment
);
router.delete(
  "/departments/:id",
  roleMiddleware(["Admin"]),
  SettingsController.deleteDepartment
);

// --- ESG Categories ---
router.get("/esg-categories", SettingsController.getESGCategories);
router.post(
  "/esg-categories",
  roleMiddleware(["Admin"]),
  SettingsController.createESGCategory
);
router.put(
  "/esg-categories/:id",
  roleMiddleware(["Admin"]),
  SettingsController.updateESGCategory
);
router.delete(
  "/esg-categories/:id",
  roleMiddleware(["Admin"]),
  SettingsController.deleteESGCategory
);

// --- ESG Configuration ---
router.get("/esg-configuration", SettingsController.getESGConfiguration);
router.put(
  "/esg-configuration",
  roleMiddleware(["Admin"]),
  SettingsController.putESGConfiguration
);

// --- Notification Settings ---
router.get("/notification-settings", SettingsController.getNotificationSettings);
router.put(
  "/notification-settings",
  validationMiddleware(notificationSettingSchema),
  SettingsController.putNotificationSettings
);

export default router;
