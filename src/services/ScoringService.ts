import prisma from "../lib/prisma";

export interface ESGScores {
  environmental: number;
  social: number;
  governance: number;
  overall: number;
  updatedAt: string;
}

export class ScoringService {
  public static async calculateScores(): Promise<ESGScores> {
    try {
      console.log("[Scoring Service] Calculating EcoSphere platform ESG scores...");

      // 1. Environmental Score (Average progress of all goals)
      const goals = await prisma.environmentalGoal.findMany({
        select: { progressPercent: true },
      });
      let environmental = 100;
      if (goals.length > 0) {
        const sum = goals.reduce((acc, goal) => acc + goal.progressPercent, 0);
        environmental = Math.round(sum / goals.length);
      }

      // 2. Social Score (CSR/Challenge engagement rate)
      const [totalUsers, uniqueParticipantsCount] = await Promise.all([
        prisma.user.count(),
        // Get unique users participating in CSR or Challenges
        prisma.user.count({
          where: {
            OR: [
              { csrParticipations: { some: {} } },
              { challengeParticipations: { some: {} } },
            ],
          },
        }),
      ]);

      let social = 100;
      if (totalUsers > 0) {
        social = Math.round((uniqueParticipantsCount / totalUsers) * 100);
      }
      social = Math.min(social, 100);

      // 3. Governance Score (Compliance resolution + Audit completion)
      const [totalIssues, resolvedIssues] = await Promise.all([
        prisma.complianceIssue.count(),
        prisma.complianceIssue.count({ where: { status: "Resolved" } }),
      ]);

      const [totalAudits, completedAudits] = await Promise.all([
        prisma.audit.count(),
        prisma.audit.count({ where: { status: "Completed" } }),
      ]);

      const resolutionRate = totalIssues > 0 ? (resolvedIssues / totalIssues) * 100 : 100;
      const auditCompletionRate = totalAudits > 0 ? (completedAudits / totalAudits) * 100 : 100;
      const governance = Math.round((resolutionRate + auditCompletionRate) / 2);

      // 4. Overall Score
      const overall = Math.round((environmental + social + governance) / 3);

      const result: ESGScores = {
        environmental,
        social,
        governance,
        overall,
        updatedAt: new Date().toISOString(),
      };

      // Cache the result in ESGConfiguration
      await prisma.eSGConfiguration.upsert({
        where: { key: "cached_esg_scores" },
        update: { value: JSON.stringify(result) },
        create: { key: "cached_esg_scores", value: JSON.stringify(result) },
      });

      console.log("[Scoring Service] ESG Scores updated and cached successfully:", result);
      return result;
    } catch (error) {
      console.error("[Scoring Service] Failed to calculate ESG scores:", error);
      // Fallback
      return {
        environmental: 0,
        social: 0,
        governance: 0,
        overall: 0,
        updatedAt: new Date().toISOString(),
      };
    }
  }

  public static async getCachedScores(): Promise<ESGScores> {
    try {
      const cached = await prisma.eSGConfiguration.findUnique({
        where: { key: "cached_esg_scores" },
      });
      if (cached && cached.value) {
        return (typeof cached.value === "string" ? JSON.parse(cached.value) : cached.value) as ESGScores;
      }
      // If not cached, calculate and return
      return await this.calculateScores();
    } catch (error) {
      console.error("[Scoring Service] Failed to get cached scores:", error);
      return {
        environmental: 0,
        social: 0,
        governance: 0,
        overall: 0,
        updatedAt: new Date().toISOString(),
      };
    }
  }
}
