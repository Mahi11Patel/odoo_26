import { Response } from "express";
import prisma from "../lib/prisma";
import { ScoringService } from "../services/ScoringService";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export class DashboardController {
  public static async getScores(req: AuthenticatedRequest, res: Response) {
    try {
      const scores = await ScoringService.getCachedScores();
      return res.status(200).json(scores);
    } catch (error) {
      console.error("Error fetching dashboard scores:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not retrieve ESG scores.",
        },
      });
    }
  }

  public static async getEmissionsTrend(req: AuthenticatedRequest, res: Response) {
    try {
      const months = parseInt(req.query.months as string) || 12;
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - months);

      // Fetch transactions in range
      const transactions = await prisma.carbonTransaction.findMany({
        where: { date: { gte: startDate } },
        orderBy: { date: "asc" },
      });

      // Group transactions by month
      const monthsMap: { [key: string]: { month: string; amount: number; cost: number } } = {};
      
      // Seed all months in range with 0 to ensure continuous trend line
      const tempDate = new Date(startDate);
      for (let i = 0; i <= months; i++) {
        const monthKey = tempDate.toLocaleString("default", { month: "short", year: "numeric" });
        monthsMap[monthKey] = { month: monthKey, amount: 0, cost: 0 };
        tempDate.setMonth(tempDate.getMonth() + 1);
      }

      transactions.forEach((tx) => {
        const monthKey = tx.date.toLocaleString("default", { month: "short", year: "numeric" });
        // Estimate a cost just like mockData (cost = amount * $20 for offset, or mock values)
        // Let's assume some mock costing logic or just use co2eCalculated
        if (!monthsMap[monthKey]) {
          monthsMap[monthKey] = { month: monthKey, amount: 0, cost: 0 };
        }
        monthsMap[monthKey].amount += tx.co2eCalculated;
        // Mock costs: $20 per ton of carbon offset or just $15 per ton emission
        monthsMap[monthKey].cost += tx.quantity * 0.05; // mock cost
      });

      const trend = Object.values(monthsMap);
      return res.status(200).json(trend);
    } catch (error) {
      console.error("Error fetching emissions trend:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not retrieve emissions trend.",
        },
      });
    }
  }

  public static async getDepartmentRanking(req: AuthenticatedRequest, res: Response) {
    try {
      // Get all departments
      const departments = await prisma.department.findMany({
        include: {
          users: true,
          environmentalGoals: true,
        },
      });

      const rankings = departments.map((dept) => {
        // Average goal progress
        let avgGoalProgress = 100;
        if (dept.environmentalGoals.length > 0) {
          const totalProgress = dept.environmentalGoals.reduce((acc, g) => acc + g.progressPercent, 0);
          avgGoalProgress = Math.round(totalProgress / dept.environmentalGoals.length);
        }

        // Total XP
        const totalXp = dept.users.reduce((acc, u) => acc + u.xpTotal, 0);

        // Score based on average goal progress (60%) and average XP (40%)
        const avgXp = dept.users.length > 0 ? totalXp / dept.users.length : 0;
        const score = Math.round(avgGoalProgress * 0.6 + Math.min(avgXp * 0.5, 100) * 0.4);

        return {
          id: dept.id,
          name: dept.name,
          code: dept.code,
          employeeCount: dept.users.length,
          avgGoalProgress,
          totalXp,
          score,
          status: dept.status,
        };
      });

      // Sort by score descending
      rankings.sort((a, b) => b.score - a.score);

      // Add Rank field
      const rankedDepartments = rankings.map((r, index) => ({
        rank: index + 1,
        ...r,
      }));

      return res.status(200).json(rankedDepartments);
    } catch (error) {
      console.error("Error fetching department ranking:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not retrieve department ranking.",
        },
      });
    }
  }

  public static async getRecentActivity(req: AuthenticatedRequest, res: Response) {
    try {
      const limit = 5;

      // Fetch different records in parallel
      const [transactions, audits, complianceIssues, participations] = await Promise.all([
        prisma.carbonTransaction.findMany({
          orderBy: { date: "desc" },
          take: limit,
          include: { department: true },
        }),
        prisma.audit.findMany({
          orderBy: { date: "desc" },
          take: limit,
          include: { department: true },
        }),
        prisma.complianceIssue.findMany({
          orderBy: { reportedAt: "desc" },
          take: limit,
          include: { department: true },
        }),
        prisma.employeeParticipation.findMany({
          orderBy: { reviewedAt: "desc" },
          take: limit,
          include: { user: true },
        }),
      ]);

      interface Activity {
        id: string;
        type: string;
        description: string;
        meta: string;
        timestamp: string;
        status: string;
      }

      const activities: Activity[] = [];

      transactions.forEach((tx) => {
        activities.push({
          id: tx.id,
          type: "Carbon Transaction",
          description: `Logged carbon: ${tx.activityDescription} (${tx.co2eCalculated.toFixed(2)} t CO2e)`,
          meta: `Department: ${tx.department.name}`,
          timestamp: tx.date.toISOString(),
          status: "Settled",
        });
      });

      audits.forEach((au) => {
        activities.push({
          id: au.id,
          type: "Audit Log",
          description: `Audit: ${au.title}`,
          meta: `Auditor findings: ${au.findings}`,
          timestamp: au.date.toISOString(),
          status: au.status,
        });
      });

      complianceIssues.forEach((ci) => {
        activities.push({
          id: ci.id,
          type: "Compliance Issue",
          description: `Reported issue: ${ci.title}`,
          meta: `Severity: ${ci.severity} | Department: ${ci.department.name}`,
          timestamp: ci.reportedAt.toISOString(),
          status: ci.status,
        });
      });

      participations.forEach((pt) => {
        if (pt.reviewedAt) {
          activities.push({
            id: pt.id,
            type: "Employee Participation",
            description: `${pt.user.name}'s participation in ${pt.activityType} was ${pt.approvalStatus}`,
            meta: `Points: ${pt.points}`,
            timestamp: pt.reviewedAt.toISOString(),
            status: pt.approvalStatus,
          });
        }
      });

      // Sort combining all activities by timestamp descending
      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      // Limit overall items to 10
      const recentActivities = activities.slice(0, 10);
      return res.status(200).json(recentActivities);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not retrieve recent activity.",
        },
      });
    }
  }

  public static async logCarbonData(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({
          error: { code: "UNAUTHORIZED", message: "Not authenticated." },
        });
      }

      const { departmentId, emissionFactorId, activityDescription, quantity, co2eCalculated, date } = req.body;

      let co2e = co2eCalculated;
      if (co2e === undefined && emissionFactorId) {
        const factor = await prisma.emissionFactor.findUnique({
          where: { id: emissionFactorId },
        });
        if (factor) {
          co2e = (quantity * factor.co2eFactor) / 1000; // standard calculation (convert kg to metric tons)
        } else {
          co2e = quantity * 0.001; // fallback default factor
        }
      } else if (co2e === undefined) {
        co2e = quantity * 0.001;
      }

      const transaction = await prisma.carbonTransaction.create({
        data: {
          departmentId,
          emissionFactorId,
          activityDescription,
          quantity,
          co2eCalculated: co2e,
          date: new Date(date),
          createdBy: user.id,
        },
        include: {
          department: true,
          emissionFactor: true,
        },
      });

      return res.status(201).json(transaction);
    } catch (error) {
      console.error("Error logging carbon data:", error);
      return res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Could not log carbon transaction.",
        },
      });
    }
  }
}
