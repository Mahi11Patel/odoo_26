import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { ExportService } from "../services/ExportService";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export class EnvironmentalController {
  // --- Emission Factors ---
  public static async getEmissionFactors(req: Request, res: Response) {
    try {
      const factors = await prisma.emissionFactor.findMany({
        orderBy: { name: "asc" },
      });
      return res.status(200).json(factors);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch emission factors." } });
    }
  }

  public static async createEmissionFactor(req: Request, res: Response) {
    try {
      const factor = await prisma.emissionFactor.create({
        data: req.body,
      });
      return res.status(201).json(factor);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create emission factor." } });
    }
  }

  public static async updateEmissionFactor(req: Request, res: Response) {
    try {
      const factor = await prisma.emissionFactor.update({
        where: { id: (req.params.id as string) },
        data: req.body,
      });
      return res.status(200).json(factor);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update emission factor." } });
    }
  }

  public static async deleteEmissionFactor(req: Request, res: Response) {
    try {
      await prisma.emissionFactor.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete emission factor." } });
    }
  }

  // --- Product Profiles ---
  public static async getProductProfiles(req: Request, res: Response) {
    try {
      const profiles = await prisma.productESGProfile.findMany({
        include: { department: true },
        orderBy: { productName: "asc" },
      });
      return res.status(200).json(profiles);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch product profiles." } });
    }
  }

  public static async createProductProfile(req: Request, res: Response) {
    try {
      const profile = await prisma.productESGProfile.create({
        data: req.body,
      });
      return res.status(201).json(profile);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create product profile." } });
    }
  }

  public static async updateProductProfile(req: Request, res: Response) {
    try {
      const profile = await prisma.productESGProfile.update({
        where: { id: (req.params.id as string) },
        data: req.body,
      });
      return res.status(200).json(profile);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update product profile." } });
    }
  }

  public static async deleteProductProfile(req: Request, res: Response) {
    try {
      await prisma.productESGProfile.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete product profile." } });
    }
  }

  // --- Carbon Transactions ---
  public static async getCarbonTransactions(req: Request, res: Response) {
    try {
      const transactions = await prisma.carbonTransaction.findMany({
        include: { department: true, emissionFactor: true },
        orderBy: { date: "desc" },
      });
      return res.status(200).json(transactions);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch carbon transactions." } });
    }
  }

  public static async createCarbonTransaction(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } });
      }

      const { departmentId, emissionFactorId, activityDescription, quantity, co2eCalculated, date } = req.body;

      let co2e = co2eCalculated;
      if (co2e === undefined && emissionFactorId) {
        const factor = await prisma.emissionFactor.findUnique({
          where: { id: emissionFactorId },
        });
        if (factor) {
          co2e = (quantity * factor.co2eFactor) / 1000;
        } else {
          co2e = quantity * 0.001;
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
      });

      return res.status(201).json(transaction);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create carbon transaction." } });
    }
  }

  public static async updateCarbonTransaction(req: Request, res: Response) {
    try {
      const transaction = await prisma.carbonTransaction.update({
        where: { id: (req.params.id as string) },
        data: req.body,
      });
      return res.status(200).json(transaction);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update carbon transaction." } });
    }
  }

  public static async deleteCarbonTransaction(req: Request, res: Response) {
    try {
      await prisma.carbonTransaction.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete carbon transaction." } });
    }
  }

  // --- Environmental Goals ---
  public static async getGoals(req: Request, res: Response) {
    try {
      const goals = await prisma.environmentalGoal.findMany({
        include: { department: true },
        orderBy: { deadline: "asc" },
      });
      return res.status(200).json(goals);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch goals." } });
    }
  }

  public static async createGoal(req: Request, res: Response) {
    try {
      const { name, departmentId, department, targetCO2, targetCo2, currentCO2, currentCo2, deadline, status } = req.body;
      
      const tVal = targetCO2 !== undefined ? targetCO2 : (targetCo2 !== undefined ? targetCo2 : 0);
      const cVal = currentCO2 !== undefined ? currentCO2 : (currentCo2 !== undefined ? currentCo2 : 0);
      
      let resolvedDeptId = departmentId;
      if (!resolvedDeptId && department) {
        const deptObj = await prisma.department.findFirst({
          where: {
            OR: [
              { name: department },
              { code: department },
              { id: department }
            ]
          }
        });
        if (deptObj) resolvedDeptId = deptObj.id;
      }

      // Calculate derived progress
      const progressPercent = tVal > 0 ? Math.min(Math.round((cVal / tVal) * 100), 100) : 0;

      const goal = await prisma.environmentalGoal.create({
        data: {
          name,
          departmentId: resolvedDeptId,
          targetCO2: tVal,
          currentCO2: cVal,
          progressPercent,
          deadline: new Date(deadline),
          status,
        },
        include: { department: true },
      });

      return res.status(201).json(goal);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create goal." } });
    }
  }

  public static async updateGoal(req: Request, res: Response) {
    try {
      const { name, departmentId, department, targetCO2, targetCo2, currentCO2, currentCo2, deadline, status } = req.body;

      // Find current goal details to compute correct progress if partial update
      const currentGoal = await prisma.environmentalGoal.findUnique({
        where: { id: (req.params.id as string) },
      });

      if (!currentGoal) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Environmental goal not found." } });
      }

      const inputTarget = targetCO2 !== undefined ? targetCO2 : targetCo2;
      const inputCurrent = currentCO2 !== undefined ? currentCO2 : currentCo2;

      const nextTarget = inputTarget !== undefined ? inputTarget : currentGoal.targetCO2;
      const nextCurrent = inputCurrent !== undefined ? inputCurrent : currentGoal.currentCO2;
      
      const progressPercent = nextTarget > 0 ? Math.min(Math.round((nextCurrent / nextTarget) * 100), 100) : 0;

      let resolvedDeptId = departmentId;
      if (!resolvedDeptId && department) {
        const deptObj = await prisma.department.findFirst({
          where: {
            OR: [
              { name: department },
              { code: department },
              { id: department }
            ]
          }
        });
        if (deptObj) resolvedDeptId = deptObj.id;
      }

      const goal = await prisma.environmentalGoal.update({
        where: { id: (req.params.id as string) },
        data: {
          name,
          departmentId: resolvedDeptId,
          targetCO2: nextTarget,
          currentCO2: nextCurrent,
          progressPercent,
          deadline: deadline ? new Date(deadline) : undefined,
          status,
        },
        include: { department: true },
      });

      return res.status(200).json(goal);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update goal." } });
    }
  }

  public static async deleteGoal(req: Request, res: Response) {
    try {
      await prisma.environmentalGoal.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete goal." } });
    }
  }

  public static async exportGoals(req: Request, res: Response) {
    try {
      const format = (req.query.format as string || "csv").toLowerCase();
      
      const goals = await prisma.environmentalGoal.findMany({
        include: { department: true },
        orderBy: { deadline: "asc" },
      });

      const headers = ["ID", "Goal Name", "Department", "Target CO2 (t)", "Current CO2 (t)", "Progress (%)", "Deadline", "Status"];
      const rows = goals.map((g) => [
        g.id,
        g.name,
        g.department?.name || "N/A",
        g.targetCO2,
        g.currentCO2,
        g.progressPercent,
        g.deadline.toLocaleDateString(),
        g.status,
      ]);

      if (format === "pdf") {
        const buffer = await ExportService.generatePDF("EcoSphere - Environmental Goals", headers, rows);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", 'attachment; filename="environmental_goals.pdf"');
        return res.status(200).send(buffer);
      } else if (format === "xlsx" || format === "excel") {
        const buffer = await ExportService.generateExcel("Goals", headers, rows);
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", 'attachment; filename="environmental_goals.xlsx"');
        return res.status(200).send(buffer);
      } else {
        const csvContent = ExportService.generateCSV(headers, rows);
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", 'attachment; filename="environmental_goals.csv"');
        return res.status(200).send(csvContent);
      }
    } catch (error) {
      console.error("Goals export error:", error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to export goals." } });
    }
  }
}
