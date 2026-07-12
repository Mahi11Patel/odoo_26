import { z } from "zod";

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

// Department schemas
export const departmentSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  headUserId: z.string().optional().nullable(),
  parentDepartmentId: z.string().optional().nullable(),
  status: z.enum(["Active", "Inactive"]).optional().default("Active"),
});

// Goal schemas
export const environmentalGoalSchema = z.object({
  name: z.string().min(1),
  departmentId: z.string().uuid(),
  targetCO2: z.number().nonnegative(),
  currentCO2: z.number().nonnegative(),
  deadline: z.string().datetime().or(z.string().transform((str) => new Date(str))),
  status: z.enum(["Active", "On Track", "Completed"]),
});

// Emission Factor schemas
export const emissionFactorSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  unit: z.string().min(1),
  co2eFactor: z.number().nonnegative(),
  source: z.string().optional().nullable(),
  effectiveDate: z.string().datetime().or(z.string().transform((str) => new Date(str))).optional().nullable(),
});

// Product Profile schemas
export const productProfileSchema = z.object({
  productName: z.string().min(1),
  sku: z.string().min(1),
  departmentId: z.string().uuid().optional().nullable(),
  carbonFootprint: z.number().nonnegative(),
  notes: z.string().optional().nullable(),
});

// Carbon Transaction schemas
export const carbonTransactionSchema = z.object({
  departmentId: z.string().uuid(),
  emissionFactorId: z.string().uuid().optional().nullable(),
  activityDescription: z.string().min(1),
  quantity: z.number().nonnegative(),
  co2eCalculated: z.number().nonnegative().optional(), // If not provided, it will be calculated from factor
  date: z.string().datetime().or(z.string().transform((str) => new Date(str))),
});

// CSR Activity schemas
export const csrActivitySchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.string().min(1),
  date: z.string().datetime().or(z.string().transform((str) => new Date(str))),
});

// Audit schemas
export const auditSchema = z.object({
  title: z.string().min(1),
  departmentId: z.string().uuid(),
  auditorUserId: z.string().uuid(),
  date: z.string().datetime().or(z.string().transform((str) => new Date(str))),
  findings: z.string().min(1),
  status: z.enum(["Completed", "Under Review"]),
});

// Compliance Issue schemas
export const complianceIssueSchema = z.object({
  title: z.string().min(1),
  severity: z.enum(["High", "Medium", "Low"]),
  departmentId: z.string().uuid(),
  status: z.enum(["Open", "Resolved"]),
});

// Challenge schemas
export const challengeSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  xp: z.number().int().positive(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  deadline: z.string().datetime().or(z.string().transform((str) => new Date(str))),
  status: z.enum(["Draft", "Active", "Under Review", "Completed", "Archived"]),
});

// Policy schemas
export const policySchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  departmentId: z.string().uuid().optional().nullable(),
  version: z.string().min(1),
});

// Employee Participation approval schema
export const participationApprovalSchema = z.object({
  approval: z.enum(["Approved", "Rejected"]),
});

// Notification settings schema
export const notificationSettingSchema = z.object({
  enableAutoEmissionCalculation: z.boolean().optional(),
  requireEvidenceForCSR: z.boolean().optional(),
  autoAwardBadges: z.boolean().optional(),
  emailAlertsForComplianceIssues: z.boolean().optional(),
});

// ESG Configuration schema
export const esgConfigurationSchema = z.object({
  value: z.any(),
});
