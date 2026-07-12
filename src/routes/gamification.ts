import { Router } from "express";
import { GamificationController } from "../controllers/gamificationController";
import { authMiddleware } from "../middleware/authMiddleware";
import { roleMiddleware } from "../middleware/roleMiddleware";
import { validationMiddleware } from "../middleware/validationMiddleware";
import { challengeSchema } from "../utils/validation";

const router = Router();

router.use(authMiddleware);

// --- Challenges ---
router.get("/challenges", GamificationController.getChallenges);
router.post(
  "/challenges",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(challengeSchema),
  GamificationController.createChallenge
);
router.put(
  "/challenges/:id",
  roleMiddleware(["Admin", "Department Head"]),
  validationMiddleware(challengeSchema.partial()),
  GamificationController.updateChallenge
);
router.delete(
  "/challenges/:id",
  roleMiddleware(["Admin", "Department Head"]),
  GamificationController.deleteChallenge
);
router.post("/challenges/:id/join", GamificationController.joinChallenge);

// --- Challenge Participations ---
router.get("/challenge-participation", GamificationController.getChallengeParticipations);
router.put("/challenge-participation", GamificationController.updateChallengeParticipation);
router.patch("/challenge-participation", GamificationController.updateChallengeParticipation);

// --- Badges ---
router.get("/badges", GamificationController.getBadges);

// --- Rewards ---
router.get("/rewards", GamificationController.getRewards);

// --- Leaderboard ---
router.get("/leaderboard", GamificationController.getLeaderboard);

export default router;
