import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { ExportService } from "../services/ExportService";
import { NotificationService } from "../services/NotificationService";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export class GovernanceController {
  // --- Policies ---
  public static async getPolicies(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      const policies = await prisma.policy.findMany({
        include: { department: true },
        orderBy: { publishedAt: "desc" },
      });

      if (user) {
        // Find which policies the user acknowledged
        const acknowledgements = await prisma.policyAcknowledgement.findMany({
          where: { userId: user.id },
          select: { policyId: true },
        });
        const ackSet = new Set(acknowledgements.map((a) => a.policyId));

        const mapped = policies.map((pol) => ({
          id: pol.id,
          title: pol.title,
          description: pol.description,
          category: pol.department?.name || "Global",
          publishedDate: pol.publishedAt.toISOString().split("T")[0],
          status: ackSet.has(pol.id) ? "Acknowledged" : "Pending", // Match mockData
        }));

        return res.status(200).json(mapped);
      }

      return res.status(200).json(policies);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch policies." } });
    }
  }

  public static async createPolicy(req: Request, res: Response) {
    try {
      const policy = await prisma.policy.create({
        data: req.body,
      });
      return res.status(201).json(policy);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create policy." } });
    }
  }

  public static async updatePolicy(req: Request, res: Response) {
    try {
      const policy = await prisma.policy.update({
        where: { id: (req.params.id as string) },
        data: req.body,
      });
      return res.status(200).json(policy);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update policy." } });
    }
  }

  public static async deletePolicy(req: Request, res: Response) {
    try {
      await prisma.policy.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete policy." } });
    }
  }

  public static async acknowledgePolicy(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } });
      }

      const policyId = (req.params.id as string);
      const policy = await prisma.policy.findUnique({
        where: { id: policyId },
      });

      if (!policy) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Policy not found." } });
      }

      const existing = await prisma.policyAcknowledgement.findUnique({
        where: {
          policyId_userId: {
            policyId,
            userId: user.id,
          },
        },
      });

      if (existing) {
        return res.status(200).json({ acknowledged: true, message: "Policy already acknowledged." });
      }

      await prisma.policyAcknowledgement.create({
        data: {
          policyId,
          userId: user.id,
        },
      });

      return res.status(200).json({ acknowledged: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to acknowledge policy." } });
    }
  }

  public static async getAcknowledgements(req: Request, res: Response) {
    try {
      const acks = await prisma.policyAcknowledgement.findMany({
        include: { policy: true, user: true },
        orderBy: { acknowledgedAt: "desc" },
      });
      const mapped = acks.map(a => ({
        id: a.id,
        employeeName: a.user.name,
        policyTitle: a.policy.title,
        acknowledgedDate: a.acknowledgedAt.toISOString().split("T")[0],
        status: "Acknowledged"
      }));
      return res.status(200).json(mapped);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch policy acknowledgements." } });
    }
  }

  // --- Audits ---
  public static async getAudits(req: Request, res: Response) {
    try {
      const audits = await prisma.audit.findMany({
        include: { department: true, auditor: true },
        orderBy: { date: "desc" },
      });

      // Map to mockData format
      const mapped = audits.map((a) => ({
        id: a.id,
        title: a.title,
        department: a.department?.name || "Global",
        auditor: a.auditor?.name || "Unknown Auditor",
        date: a.date.toISOString().split("T")[0],
        findings: a.findings,
        status: a.status,
      }));

      return res.status(200).json(mapped);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch audits." } });
    }
  }

  public static async createAudit(req: Request, res: Response) {
    try {
      const audit = await prisma.audit.create({
        data: {
          title: req.body.title,
          departmentId: req.body.departmentId,
          auditorUserId: req.body.auditorUserId,
          date: new Date(req.body.date),
          findings: req.body.findings,
          status: req.body.status,
        },
      });
      return res.status(201).json(audit);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create audit." } });
    }
  }

  public static async updateAudit(req: Request, res: Response) {
    try {
      const audit = await prisma.audit.update({
        where: { id: (req.params.id as string) },
        data: {
          ...req.body,
          date: req.body.date ? new Date(req.body.date) : undefined,
        },
      });
      return res.status(200).json(audit);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update audit." } });
    }
  }

  public static async deleteAudit(req: Request, res: Response) {
    try {
      await prisma.audit.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete audit." } });
    }
  }

  public static async exportAudits(req: Request, res: Response) {
    try {
      const format = (req.query.format as string || "csv").toLowerCase();

      const audits = await prisma.audit.findMany({
        include: { department: true, auditor: true },
        orderBy: { date: "desc" },
      });

      const headers = ["ID", "Audit Title", "Department", "Auditor", "Date", "Findings Summary", "Status"];
      const rows = audits.map((a) => [
        a.id,
        a.title,
        a.department?.name || "Global",
        a.auditor?.name || "N/A",
        a.date.toLocaleDateString(),
        a.findings,
        a.status,
      ]);

      if (format === "pdf") {
        const buffer = await ExportService.generatePDF("EcoSphere - Audits Registry", headers, rows);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", 'attachment; filename="audits.pdf"');
        return res.status(200).send(buffer);
      } else if (format === "xlsx" || format === "excel") {
        const buffer = await ExportService.generateExcel("Audits", headers, rows);
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", 'attachment; filename="audits.xlsx"');
        return res.status(200).send(buffer);
      } else {
        const csvContent = ExportService.generateCSV(headers, rows);
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", 'attachment; filename="audits.csv"');
        return res.status(200).send(csvContent);
      }
    } catch (error) {
      console.error("Audits export error:", error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to export audits." } });
    }
  }

  // --- Compliance Issues ---
  public static async getComplianceIssues(req: Request, res: Response) {
    try {
      const issues = await prisma.complianceIssue.findMany({
        include: { department: true },
        orderBy: { reportedAt: "desc" },
      });

      // Map to mockData format
      const mapped = issues.map((i) => ({
        id: i.id,
        issue: i.title,
        severity: i.severity,
        department: i.department?.name || "Global",
        status: i.status,
      }));

      return res.status(200).json(mapped);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch compliance issues." } });
    }
  }

  public static async createComplianceIssue(req: Request, res: Response) {
    try {
      const { title, severity, departmentId, status } = req.body;

      const issue = await prisma.complianceIssue.create({
        data: {
          title,
          severity,
          departmentId,
          status,
          reportedAt: new Date(),
          resolvedAt: status === "Resolved" ? new Date() : null,
        },
      });

      // Trigger automatic notification alert
      await NotificationService.notifyComplianceIssue(title, severity, departmentId);

      return res.status(201).json(issue);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to create compliance issue." } });
    }
  }

  public static async updateComplianceIssue(req: Request, res: Response) {
    try {
      const { status } = req.body;
      const resolvedAt = status === "Resolved" ? new Date() : null;

      const issue = await prisma.complianceIssue.update({
        where: { id: (req.params.id as string) },
        data: {
          ...req.body,
          resolvedAt,
        },
      });
      return res.status(200).json(issue);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to update compliance issue." } });
    }
  }

  public static async deleteComplianceIssue(req: Request, res: Response) {
    try {
      await prisma.complianceIssue.delete({
        where: { id: (req.params.id as string) },
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to delete compliance issue." } });
    }
  }
}
