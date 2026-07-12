import prisma from "../lib/prisma";

export class BadgeService {
  public static async evaluateAndAwardBadges(userId: string) {
    try {
      // Check if auto-award is enabled globally
      const globalSetting = await prisma.notificationSetting.findFirst({
        where: { userId: null },
      });

      const autoAwardEnabled = globalSetting?.autoAwardBadges ?? true;
      if (!autoAwardEnabled) {
        console.log(`[Badge STUB] Auto-award badges disabled globally. Skipping for user: ${userId}`);
        return;
      }

      // Fetch user's current badges
      const earnedBadges = await prisma.userBadge.findMany({
        where: { userId },
        include: { badge: true },
      });
      const earnedBadgeNames = new Set(earnedBadges.map((ub) => ub.badge.name));

      // Fetch user's statistics
      const [
        csrCount,
        challengeCount,
        user,
      ] = await Promise.all([
        prisma.cSRActivityParticipation.count({ where: { userId } }),
        prisma.challengeParticipation.count({ where: { userId, status: "Completed" } }),
        prisma.user.findUnique({ where: { id: userId } }),
      ]);

      if (!user) return;

      const totalActivities = csrCount + challengeCount;
      const allBadges = await prisma.badge.findMany();

      const badgesToAward: string[] = [];

      for (const badge of allBadges) {
        if (earnedBadgeNames.has(badge.name)) continue;

        let qualifies = false;

        if (badge.name === "Green Explorer") {
          // Joined first challenge or CSR activity
          const joinedChallengeCount = await prisma.challengeParticipation.count({
            where: { userId },
          });
          if (joinedChallengeCount > 0 || csrCount > 0) {
            qualifies = true;
          }
        } else if (badge.name === "Carbon Saver") {
          // Completed medium/hard challenge or completed >= 2 challenges
          const mediumOrHardCompleted = await prisma.challengeParticipation.count({
            where: {
              userId,
              status: "Completed",
              challenge: {
                difficulty: { in: ["Medium", "Hard"] },
              },
            },
          });
          if (mediumOrHardCompleted > 0 || challengeCount >= 2) {
            qualifies = true;
          }
        } else if (badge.name === "Sustainability Champion") {
          // Complete 5 different ESG challenge/CSR events
          if (totalActivities >= 5) {
            qualifies = true;
          }
        } else if (badge.name === "Earth Hero") {
          // XP > 1000 or top 3 on leaderboard
          if (user.xpTotal >= 1000) {
            qualifies = true;
          } else {
            // Check top 3 on leaderboard
            const topUsers = await prisma.user.findMany({
              orderBy: { xpTotal: "desc" },
              take: 3,
              select: { id: true },
            });
            const isTop3 = topUsers.some((u) => u.id === userId);
            if (isTop3 && user.xpTotal > 0) {
              qualifies = true;
            }
          }
        }

        if (qualifies) {
          badgesToAward.push(badge.id);
          console.log(`[Badge Auto-Award] User "${user.name}" qualifies for "${badge.name}"!`);
        }
      }

      if (badgesToAward.length > 0) {
        await prisma.userBadge.createMany({
          data: badgesToAward.map((badgeId) => ({
            userId,
            badgeId,
            earnedAt: new Date(),
          })),
          skipDuplicates: true,
        });
      }
    } catch (error) {
      console.error("Failed to evaluate or award badges:", error);
    }
  }
}
