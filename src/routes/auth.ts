import { Router } from "express";
import rateLimit from "express-rate-limit";
import { AuthController } from "../controllers/authController";
import { authMiddleware } from "../middleware/authMiddleware";
import { validationMiddleware } from "../middleware/validationMiddleware";
import { loginSchema, refreshSchema } from "../utils/validation";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many login attempts, please try again after 15 minutes.",
    },
  },
});

router.post("/login", loginLimiter, validationMiddleware(loginSchema), AuthController.login);
router.post("/refresh", validationMiddleware(refreshSchema), AuthController.refresh);
router.post("/logout", AuthController.logout);
router.get("/me", authMiddleware, AuthController.me);

export default router;
