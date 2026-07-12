import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { BadgeService } from "../services/BadgeService";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export class GamificationController {
  // --- Challenges ---
  public static async getChallenges(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      const challenges = await prisma.challenge.findMany({
        orderBy: { deadline: "asc" },
      });

      if (user) {
        const participations = await prisma.challengeParticipation.findMany({
          where: { userId: user.id },
        });
        const participationMap = new Map(participations.map((p) => [p.challengeId, p.status]));

        const mapped = challenges.map((ch) => ({
          id: ch.id,
          name: ch.title,
          description: ch.description,
          xp: ch.xp,
          difficulty: ch.difficulty,
          deadline: ch.deadline.toISOString().split("T")[0],
          status: ch.status,
          hasJoined: participationMap.has(ch.id),
          joinedStatus: participationMap.get(ch.id) || null,
        }));
        return res.status(200).json(mapped);
      }

      return res.status(200).json(challenges);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch challenges." } });
    }
  }

  public static async createChallenge(req: Request, res: Response) {
    try {
      const { title, description, xp, difficulty, deadline, status } = req.body;
      const challenge = await prisma.challenge.create({
        data: {
          title,
          description,
          xp,
          difficulty,
          deadline: new Date(deadline),
          status,
        },
      });
      return res.status(201).json(challenge);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create challenge." } });
    }
  }

  public static async updateChallenge(req: Request, res: Response) {
    try {
      const challenge = await prisma.challenge.update({
        where: { id: (req.params.id as string) },
        data: {
          ...req.body,
          deadline: req.body.deadline ? new Date(req.body.deadline) : undefined,
        },
      });
      return res.status(200).json(challenge);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update challenge." } });
    }
  }

  public static async deleteChallenge(req: Request, res: Response) {
    try {
      await prisma.challenge.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete challenge." } });
    }
  }

  public static async joinChallenge(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } });
      }

      const challengeId = (req.params.id as string);
      const challenge = await prisma.challenge.findUnique({
        where: { id: challengeId },
      });

      if (!challenge) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Challenge not found." } });
      }

      // Check if already joined
      const existing = await prisma.challengeParticipation.findUnique({
        where: {
          challengeId_userId: {
            challengeId,
            userId: user.id,
          },
        },
      });

      if (existing) {
        return res.status(200).json({ joined: true, message: "Already joined this challenge." });
      }

      // Join challenge
      await prisma.challengeParticipation.create({
        data: {
          challengeId,
          userId: user.id,
          status: "Joined",
        },
      });

      // Award Green Explorer badge if it's their first participation
      await BadgeService.evaluateAndAwardBadges(user.id);

      return res.status(200).json({ joined: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to join challenge." } });
    }
  }

  // --- Challenge Participations ---
  public static async getChallengeParticipations(req: Request, res: Response) {
    try {
      const participations = await prisma.challengeParticipation.findMany({
        include: { user: true, challenge: true },
      });
      return res.status(200).json(participations);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch challenge participations." } });
    }
  }

  public static async updateChallengeParticipation(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } });
      }

      const { challengeId, status, proofUrl } = req.body;

      const participation = await prisma.challengeParticipation.findUnique({
        where: {
          challengeId_userId: {
            challengeId,
            userId: user.id,
          },
        },
        include: { challenge: true },
      });

      if (!participation) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Challenge participation not found." } });
      }

      if (participation.status === "Completed") {
        return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Challenge has already been completed." } });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const nextStatus = status || "Completed";
        const points = participation.challenge.xp;

        const part = await tx.challengeParticipation.update({
          where: {
            challengeId_userId: {
              challengeId,
              userId: user.id,
            },
          },
          data: {
            status: nextStatus,
            proofUrl,
            pointsAwarded: nextStatus === "Completed" ? points : 0,
          },
        });

        if (nextStatus === "Completed") {
          // Increment user XP
          await tx.user.update({
            where: { id: user.id },
            data: {
              xpTotal: {
                increment: points,
              },
            },
          });

          // Create general employee participation record for audit trails
          await tx.employeeParticipation.create({
            data: {
              userId: user.id,
              activityOrChallengeId: challengeId,
              activityType: "Challenge",
              proofUrl: proofUrl || "Completed challenge proof",
              points,
              approvalStatus: "Approved", // Challenges are auto-approved upon evidence submit
              reviewedBy: user.id, // self-reviewed
              reviewedAt: new Date(),
            },
          });
        }

        return part;
      });

      // Check badges
      if (updated.status === "Completed") {
        await BadgeService.evaluateAndAwardBadges(user.id);
      }

      return res.status(200).json(updated);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update challenge completion." } });
    }
  }

  // --- Badges ---
  public static async getBadges(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      const badges = await prisma.badge.findMany();

      if (user) {
        const userBadges = await prisma.userBadge.findMany({
          where: { userId: user.id },
          select: { badgeId: true },
        });
        const earnedSet = new Set(userBadges.map((ub) => ub.badgeId));

        const mapped = badges.map((b) => ({
          id: b.id,
          name: b.name,
          description: b.description,
          icon: b.iconKey,
          earned: earnedSet.has(b.id),
        }));
        return res.status(200).json(mapped);
      }

      return res.status(200).json(badges);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch badges." } });
    }
  }

  // --- Rewards ---
  public static async getRewards(req: Request, res: Response) {
    try {
      const rewards = await prisma.reward.findMany({
        orderBy: { xpCost: "asc" },
      });
      return res.status(200).json(rewards);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch rewards." } });
    }
  }

  // --- Leaderboard ---
  public static async getLeaderboard(req: Request, res: Response) {
    try {
      const scope = (req.query.scope as string || "employee").toLowerCase();

      if (scope === "department") {
        // Aggregate XP of users in each department
        const departments = await prisma.department.findMany({
          include: {
            users: {
              select: { xpTotal: true },
            },
          },
        });

        const leaderboard = departments.map((dept) => {
          const totalXp = dept.users.reduce((acc, u) => acc + u.xpTotal, 0);
          return {
            name: dept.name,
            department: dept.name,
            xp: totalXp,
          };
        });

        // Sort by XP descending
        leaderboard.sort((a, b) => b.xp - a.xp);

        // Add Rank
        const ranked = leaderboard.map((item, index) => ({
          rank: index + 1,
          ...item,
        }));

        return res.status(200).json(ranked);
      } else {
        // Employee Scope
        const users = await prisma.user.findMany({
          orderBy: { xpTotal: "desc" },
          take: 15,
          include: { department: true },
        });

        const leaderboard = users.map((u, index) => ({
          rank: index + 1,
          name: u.name,
          department: u.department?.name || "Corporate",
          xp: u.xpTotal,
        }));

        return res.status(200).json(leaderboard);
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch leaderboard." } });
    }
  }
}
