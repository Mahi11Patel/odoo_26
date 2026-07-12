import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { BadgeService } from "../services/BadgeService";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export class SocialController {
  // --- CSR Activities ---
  public static async getCsrActivities(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      const activities = await prisma.cSRActivity.findMany({
        orderBy: { date: "asc" },
      });

      // If user is authenticated, check if they have joined each activity
      if (user) {
        const participations = await prisma.cSRActivityParticipation.findMany({
          where: { userId: user.id },
          select: { csrActivityId: true },
        });
        const joinedSet = new Set(participations.map((p) => p.csrActivityId));
        
        const mapped = activities.map((act) => ({
          ...act,
          // Front-end matches status case (Upcoming vs Completed)
          status: new Date(act.date) > new Date() ? "Upcoming" : "Completed",
          hasJoined: joinedSet.has(act.id),
        }));
        return res.status(200).json(mapped);
      }

      return res.status(200).json(activities);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch CSR activities." } });
    }
  }

  public static async createCsrActivity(req: Request, res: Response) {
    try {
      const activity = await prisma.cSRActivity.create({
        data: req.body,
      });
      return res.status(201).json(activity);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create CSR activity." } });
    }
  }

  public static async updateCsrActivity(req: Request, res: Response) {
    try {
      const activity = await prisma.cSRActivity.update({
        where: { id: (req.params.id as string) },
        data: req.body,
      });
      return res.status(200).json(activity);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update CSR activity." } });
    }
  }

  public static async deleteCsrActivity(req: Request, res: Response) {
    try {
      await prisma.cSRActivity.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete CSR activity." } });
    }
  }

  public static async joinCsrActivity(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } });
      }

      const activityId = (req.params.id as string);
      const activity = await prisma.cSRActivity.findUnique({
        where: { id: activityId },
      });

      if (!activity) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "CSR activity not found." } });
      }

      // Check if already joined
      const existing = await prisma.cSRActivityParticipation.findUnique({
        where: {
          csrActivityId_userId: {
            csrActivityId: activityId,
            userId: user.id,
          },
        },
      });

      if (existing) {
        return res.status(200).json({ joined: true, message: "Already joined this activity." });
      }

      // Create participation record
      await prisma.$transaction([
        prisma.cSRActivityParticipation.create({
          data: {
            csrActivityId: activityId,
            userId: user.id,
          },
        }),
        prisma.cSRActivity.update({
          where: { id: activityId },
          data: {
            employeesJoinedCount: {
              increment: 1,
            },
          },
        }),
        // Self-report default approval participation if notification settings allow it,
        // or just log an employee participation for review
        prisma.employeeParticipation.create({
          data: {
            userId: user.id,
            activityOrChallengeId: activityId,
            activityType: "CSR",
            points: 100, // Default CSR points
            proofUrl: "automatic_self_report",
            approvalStatus: "Pending",
          },
        }),
      ]);

      // Evaluate badge auto-award (Green Explorer or others)
      await BadgeService.evaluateAndAwardBadges(user.id);

      return res.status(200).json({ joined: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to join CSR activity." } });
    }
  }

  // --- Employee Participations ---
  public static async getEmployeeParticipations(req: Request, res: Response) {
    try {
      const participations = await prisma.employeeParticipation.findMany({
        include: { user: true },
        orderBy: { id: "desc" },
      });

      // Map database structure to mockData expected structure
      const mapped = participations.map((p) => ({
        id: p.id,
        employee: p.user?.name || "Unknown Employee",
        activity: p.activityType,
        proof: p.proofUrl || "",
        points: p.points,
        approval: p.approvalStatus,
      }));

      return res.status(200).json(mapped);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch employee participations." } });
    }
  }

  public static async updateParticipationStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const reviewer = req.user;
      if (!reviewer) {
        return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } });
      }

      const { id } = req.params;
      const { approval } = req.body; // Approved or Rejected

      const participation = await prisma.employeeParticipation.findUnique({
        where: { id: id as string },
      });

      if (!participation) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Participation record not found." } });
      }

      if (participation.approvalStatus !== "Pending") {
        return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Participation status has already been reviewed." } });
      }

      // Update participation and user XP if approved
      const updated = await prisma.$transaction(async (tx) => {
        const updatedPart = await tx.employeeParticipation.update({
          where: { id: id as string },
          data: {
            approvalStatus: approval,
            reviewedBy: reviewer.id,
            reviewedAt: new Date(),
          },
        });

        if (approval === "Approved") {
          // Increment user's total XP
          await tx.user.update({
            where: { id: participation.userId },
            data: {
              xpTotal: {
                increment: participation.points,
              },
            },
          });
        }

        return updatedPart;
      });

      // Evaluate badges for the participant if approved
      if (approval === "Approved") {
        await BadgeService.evaluateAndAwardBadges(participation.userId);
      }

      // Map back to front-end format
      const user = await prisma.user.findUnique({ where: { id: participation.userId } });
      return res.status(200).json({
        id: updated.id,
        employee: user?.name || "Unknown Employee",
        activity: updated.activityType,
        proof: updated.proofUrl || "",
        points: updated.points,
        approval: updated.approvalStatus,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update participation status." } });
    }
  }

  // --- Diversity Dashboard ---
  public static async getDiversityMetrics(req: Request, res: Response) {
    try {
      const metrics = await prisma.diversityMetric.findMany();

      const genderMetric = metrics.find((m) => m.metricType === "Gender");
      const ethnicityMetric = metrics.find((m) => m.metricType === "Ethnicity");
      const ageGroupMetric = metrics.find((m) => m.metricType === "AgeGroup");

      // Default mock values if empty
      const defaultGender = [
        { label: "Male", value: 52 },
        { label: "Female", value: 45 },
        { label: "Non-Binary", value: 3 },
      ];
      const defaultEthnicity = [
        { label: "Caucasian", value: 40 },
        { label: "Asian", value: 35 },
        { label: "Hispanic", value: 12 },
        { label: "African American", value: 10 },
        { label: "Other", value: 3 },
      ];
      const defaultAgeGroup = [
        { label: "18-25", value: 15 },
        { label: "26-35", value: 45 },
        { label: "36-45", value: 25 },
        { label: "46+", value: 15 },
      ];

      const parseVal = (val: unknown) => {
        if (!val) return null;
        return typeof val === "string" ? JSON.parse(val) : val;
      };

      return res.status(200).json({
        gender: parseVal(genderMetric?.value) || defaultGender,
        ethnicity: parseVal(ethnicityMetric?.value) || defaultEthnicity,
        ageGroup: parseVal(ageGroupMetric?.value) || defaultAgeGroup,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch diversity metrics." } });
    }
  }
}
