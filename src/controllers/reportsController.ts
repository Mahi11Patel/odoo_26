import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { ExportService } from "../services/ExportService";
import { Prisma } from "@prisma/client";

interface CustomReportFilters {
  dateRange?: { start?: string; end?: string };
  department?: string;
  module?: string;
  employee?: string;
  challenge?: string;
  esgCategory?: string;
}

export class ReportsController {
  public static async getEnvironmentalReport(req: Request, res: Response) {
    try {
      const [goals, transactions] = await Promise.all([
        prisma.environmentalGoal.findMany({ include: { department: true } }),
        prisma.carbonTransaction.findMany({ include: { department: true } }),
      ]);

      const totalTargetCO2 = goals.reduce((acc, g) => acc + g.targetCO2, 0);
      const totalCurrentCO2 = goals.reduce((acc, g) => acc + g.currentCO2, 0);
      const avgProgress = goals.length > 0 ? goals.reduce((acc, g) => acc + g.progressPercent, 0) / goals.length : 100;

      const totalEmissions = transactions.reduce((acc, t) => acc + t.co2eCalculated, 0);

      return res.status(200).json({
        summary: {
          totalTargetCO2,
          totalCurrentCO2,
          avgProgress: Math.round(avgProgress),
          totalEmissions: Math.round(totalEmissions * 100) / 100,
        },
        goals,
        transactions,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to compile environmental report." } });
    }
  }

  public static async getSocialReport(req: Request, res: Response) {
    try {
      const [activities, participations, users] = await Promise.all([
        prisma.cSRActivity.findMany(),
        prisma.employeeParticipation.findMany({ include: { user: true } }),
        prisma.user.findMany({ select: { name: true, xpTotal: true } }),
      ]);

      const totalActivities = activities.length;
      const totalParticipations = participations.length;
      const approvedCount = participations.filter((p) => p.approvalStatus === "Approved").length;
      const approvalRate = totalParticipations > 0 ? (approvedCount / totalParticipations) * 100 : 100;
      
      const totalXpGranted = users.reduce((acc, u) => acc + u.xpTotal, 0);

      return res.status(200).json({
        summary: {
          totalActivities,
          totalParticipations,
          approvedCount,
          approvalRate: Math.round(approvalRate),
          totalXpGranted,
        },
        activities,
        participations: participations.map((p) => ({
          id: p.id,
          employee: p.user?.name || "Unknown",
          activity: p.activityType,
          points: p.points,
          approval: p.approvalStatus,
        })),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to compile social report." } });
    }
  }

  public static async getGovernanceReport(req: Request, res: Response) {
    try {
      const [policies, acks, audits, issues] = await Promise.all([
        prisma.policy.findMany(),
        prisma.policyAcknowledgement.count(),
        prisma.audit.findMany({ include: { department: true } }),
        prisma.complianceIssue.findMany({ include: { department: true } }),
      ]);

      const totalPolicies = policies.length;
      const totalAudits = audits.length;
      const completedAudits = audits.filter((a) => a.status === "Completed").length;
      
      const totalIssues = issues.length;
      const resolvedIssues = issues.filter((i) => i.status === "Resolved").length;
      const issueResolutionRate = totalIssues > 0 ? (resolvedIssues / totalIssues) * 100 : 100;

      return res.status(200).json({
        summary: {
          totalPolicies,
          totalPolicyAcknowledgements: acks,
          totalAudits,
          completedAudits,
          totalIssues,
          resolvedIssues,
          issueResolutionRate: Math.round(issueResolutionRate),
        },
        audits,
        complianceIssues: issues,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to compile governance report." } });
    }
  }

  public static async getEsgSummary(req: Request, res: Response) {
    try {
      const [goals, transactions, participations, audits, issues] = await Promise.all([
        prisma.environmentalGoal.count(),
        prisma.carbonTransaction.count(),
        prisma.employeeParticipation.count(),
        prisma.audit.count(),
        prisma.complianceIssue.count(),
      ]);

      return res.status(200).json({
        goalsCount: goals,
        transactionsCount: transactions,
        participationsCount: participations,
        auditsCount: audits,
        complianceIssuesCount: issues,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to fetch ESG summary stats." } });
    }
  }

  private static async getFilteredCustomReportData(filters: CustomReportFilters) {
    const { dateRange, department, employee, challenge } = filters;
    
    // Set Date filters
    const dateQuery: { gte?: Date; lte?: Date } = {};
    if (dateRange?.start && dateRange?.end) {
      dateQuery.gte = new Date(dateRange.start);
      dateQuery.lte = new Date(dateRange.end);
    }

    // Custom filtering queries on relations
    const whereTx: Prisma.CarbonTransactionWhereInput = {};
    const whereGoals: Prisma.EnvironmentalGoalWhereInput = {};
    const whereParticipations: Prisma.EmployeeParticipationWhereInput = {};
    const whereAudits: Prisma.AuditWhereInput = {};
    const whereIssues: Prisma.ComplianceIssueWhereInput = {};

    if (dateRange?.start && dateRange?.end) {
      whereTx.date = dateQuery;
      whereGoals.deadline = dateQuery;
      whereAudits.date = dateQuery;
      whereIssues.reportedAt = dateQuery;
    }

    if (department) {
      whereTx.departmentId = department;
      whereGoals.departmentId = department;
      whereAudits.departmentId = department;
      whereIssues.departmentId = department;
    }

    if (employee) {
      whereTx.createdBy = employee;
      whereParticipations.userId = employee;
    }

    if (challenge) {
      whereParticipations.activityOrChallengeId = challenge;
      whereParticipations.activityType = "Challenge";
    }

    // Query in parallel
    const [transactions, goals, participations, audits, issues] = await Promise.all([
      prisma.carbonTransaction.findMany({ where: whereTx, include: { department: true } }),
      prisma.environmentalGoal.findMany({ where: whereGoals, include: { department: true } }),
      prisma.employeeParticipation.findMany({ where: whereParticipations, include: { user: true } }),
      prisma.audit.findMany({ where: whereAudits, include: { department: true } }),
      prisma.complianceIssue.findMany({ where: whereIssues, include: { department: true } }),
    ]);

    return {
      transactions,
      goals,
      participations,
      audits,
      issues,
    };
  }

  public static async getCustomReport(req: Request, res: Response) {
    try {
      const data = await ReportsController.getFilteredCustomReportData(req.body);
      return res.status(200).json(data);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to compile custom report." } });
    }
  }

  public static async exportCustomReport(req: Request, res: Response) {
    try {
      const format = (req.query.format as string || "csv").toLowerCase();
      const filters = req.body;

      const data = await ReportsController.getFilteredCustomReportData(filters);

      // Build a unified sheet/report layout
      const headers = ["Source Data Type", "Record ID / Title", "Associated Department", "Metric/Amount (CO2/XP)", "Date / Deadline", "Status/Approval"];
      
      const rows: string[][] = [];

      data.goals.forEach((g) => {
        rows.push(["Goal", g.name, g.department?.name || "N/A", `${g.progressPercent}% progress (${g.currentCO2}/${g.targetCO2} CO2)`, g.deadline.toLocaleDateString(), g.status]);
      });

      data.transactions.forEach((tx) => {
        rows.push(["Carbon Tx", tx.activityDescription, tx.department?.name || "N/A", `${tx.co2eCalculated.toFixed(2)} t CO2e`, tx.date.toLocaleDateString(), "Settled"]);
      });

      data.participations.forEach((p) => {
        rows.push(["Participation", `${p.user?.name || "User"} (${p.activityType})`, "Corporate", `${p.points} XP`, p.reviewedAt?.toLocaleDateString() || "Pending", p.approvalStatus]);
      });

      data.audits.forEach((a) => {
        rows.push(["Audit", a.title, a.department?.name || "N/A", "N/A", a.date.toLocaleDateString(), a.status]);
      });

      data.issues.forEach((i) => {
        rows.push(["Compliance", i.title, i.department?.name || "N/A", i.severity, i.reportedAt.toLocaleDateString(), i.status]);
      });

      if (format === "pdf") {
        const buffer = await ExportService.generatePDF("EcoSphere - Custom ESG Report", headers, rows);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", 'attachment; filename="custom_report.pdf"');
        return res.status(200).send(buffer);
      } else if (format === "xlsx" || format === "excel") {
        const buffer = await ExportService.generateExcel("Custom Report", headers, rows);
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", 'attachment; filename="custom_report.xlsx"');
        return res.status(200).send(buffer);
      } else {
        const csvContent = ExportService.generateCSV(headers, rows);
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", 'attachment; filename="custom_report.csv"');
        return res.status(200).send(csvContent);
      }
    } catch (error) {
      console.error("Custom report export error:", error);
      return res.status(500).json({ error: { code: "SERVER_ERROR", message: "Failed to export custom report." } });
    }
  }
}
