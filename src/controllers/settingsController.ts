import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export class SettingsController {
  // --- Departments ---
  public static async getDepartments(req: Request, res: Response) {
    try {
      const departments = await prisma.department.findMany({
        include: { headUser: true, parentDepartment: true },
        orderBy: { name: "asc" },
      });

      // Map to frontend expected structure
      const mapped = departments.map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        head: d.headUser?.name || "None",
        parentDept: d.parentDepartment?.name || "None",
        employees: d.employeeCount,
        status: d.status,
      }));

      return res.status(200).json(mapped);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch departments." } });
    }
  }

  public static async createDepartment(req: Request, res: Response) {
    try {
      const department = await prisma.department.create({
        data: req.body,
      });
      return res.status(201).json(department);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create department." } });
    }
  }

  public static async updateDepartment(req: Request, res: Response) {
    try {
      const department = await prisma.department.update({
        where: { id: (req.params.id as string) },
        data: req.body,
      });
      return res.status(200).json(department);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update department." } });
    }
  }

  public static async deleteDepartment(req: Request, res: Response) {
    try {
      await prisma.department.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete department." } });
    }
  }

  // --- ESG Categories ---
  public static async getESGCategories(req: Request, res: Response) {
    try {
      const categories = await prisma.eSGCategory.findMany({
        orderBy: { name: "asc" },
      });
      return res.status(200).json(categories);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch ESG categories." } });
    }
  }

  public static async createESGCategory(req: Request, res: Response) {
    try {
      const category = await prisma.eSGCategory.create({
        data: req.body,
      });
      return res.status(201).json(category);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create ESG category." } });
    }
  }

  public static async updateESGCategory(req: Request, res: Response) {
    try {
      const category = await prisma.eSGCategory.update({
        where: { id: (req.params.id as string) },
        data: req.body,
      });
      return res.status(200).json(category);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update ESG category." } });
    }
  }

  public static async deleteESGCategory(req: Request, res: Response) {
    try {
      await prisma.eSGCategory.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete ESG category." } });
    }
  }

  // --- ESG Configuration ---
  public static async getESGConfiguration(req: Request, res: Response) {
    try {
      const config = await prisma.eSGConfiguration.findUnique({
        where: { key: "platform_settings" },
      });
      const val = config?.value;
      const parsedVal = typeof val === "string" ? JSON.parse(val) : (val || {});
      return res.status(200).json(parsedVal);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch ESG configuration." } });
    }
  }

  public static async putESGConfiguration(req: Request, res: Response) {
    try {
      const valueStr = JSON.stringify(req.body);
      const config = await prisma.eSGConfiguration.upsert({
        where: { key: "platform_settings" },
        update: { value: valueStr },
        create: { key: "platform_settings", value: valueStr },
      });
      const parsedVal = typeof config.value === "string" ? JSON.parse(config.value) : config.value;
      return res.status(200).json(parsedVal);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update ESG configuration." } });
    }
  }

  // --- Notification Settings ---
  public static async getNotificationSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      const settings = await prisma.notificationSetting.findFirst({
        where: { userId: user?.role === "Admin" ? null : user?.id },
      });

      return res.status(200).json(settings || {
        enableAutoEmissionCalculation: true,
        requireEvidenceForCSR: true,
        autoAwardBadges: true,
        emailAlertsForComplianceIssues: true,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch notification settings." } });
    }
  }

  public static async putNotificationSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      const targetUserId = user?.role === "Admin" ? null : user?.id;

      // Find if settings exist
      const existing = await prisma.notificationSetting.findFirst({
        where: { userId: targetUserId },
      });

      let settings;
      if (existing) {
        settings = await prisma.notificationSetting.update({
          where: { id: existing.id },
          data: req.body,
        });
      } else {
        settings = await prisma.notificationSetting.create({
          data: {
            ...req.body,
            userId: targetUserId,
          },
        });
      }

      return res.status(200).json(settings);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update notification settings." } });
    }
  }
}
