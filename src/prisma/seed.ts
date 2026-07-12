import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.userBadge.deleteMany({});
  await prisma.badge.deleteMany({});
  await prisma.challengeParticipation.deleteMany({});
  await prisma.challenge.deleteMany({});
  await prisma.complianceIssue.deleteMany({});
  await prisma.audit.deleteMany({});
  await prisma.policyAcknowledgement.deleteMany({});
  await prisma.policy.deleteMany({});
  await prisma.diversityMetric.deleteMany({});
  await prisma.employeeParticipation.deleteMany({});
  await prisma.cSRActivityParticipation.deleteMany({});
  await prisma.cSRActivity.deleteMany({});
  await prisma.environmentalGoal.deleteMany({});
  await prisma.carbonTransaction.deleteMany({});
  await prisma.productESGProfile.deleteMany({});
  await prisma.emissionFactor.deleteMany({});
  await prisma.eSGCategory.deleteMany({});
  await prisma.notificationSetting.deleteMany({});
  await prisma.eSGConfiguration.deleteMany({});
  
  // Note: Department self-relation requires careful cleaning
  await prisma.department.updateMany({ data: { headUserId: null, parentDepartmentId: null } });
  await prisma.user.deleteMany({});
  await prisma.department.deleteMany({});

  const passwordHash = bcrypt.hashSync("password123", 10);

  // 1. Create Departments
  console.log("Creating departments...");
  const corporate = await prisma.department.create({
    data: {
      name: "Corporate Office",
      code: "CORP",
      employeeCount: 15,
      status: "Active",
    },
  });

  const manufacturing = await prisma.department.create({
    data: {
      name: "Manufacturing Operations",
      code: "MFG",
      employeeCount: 120,
      status: "Active",
      parentDepartmentId: corporate.id,
    },
  });

  const logistics = await prisma.department.create({
    data: {
      name: "Logistics & Fleet",
      code: "LOG",
      employeeCount: 45,
      status: "Active",
      parentDepartmentId: corporate.id,
    },
  });

  // 2. Create Users
  console.log("Creating users...");
  const admin = await prisma.user.create({
    data: {
      name: "Alice Admin",
      email: "admin@ecosphere.com",
      passwordHash,
      role: "Admin",
      departmentId: corporate.id,
      xpTotal: 500,
    },
  });

  await prisma.user.create({
    data: {
      id: "mock-user-id",
      name: "Jane Executive",
      email: "test@example.com",
      passwordHash: bcrypt.hashSync("admin", 10),
      role: "Admin",
      departmentId: corporate.id,
      xpTotal: 300,
    },
  });

  const deptHead = await prisma.user.create({
    data: {
      name: "Dana Head",
      email: "head@ecosphere.com",
      passwordHash,
      role: "Department Head",
      departmentId: manufacturing.id,
      xpTotal: 350,
    },
  });

  const auditor = await prisma.user.create({
    data: {
      name: "Arthur Auditor",
      email: "auditor@ecosphere.com",
      passwordHash,
      role: "Auditor",
      departmentId: corporate.id,
      xpTotal: 200,
    },
  });

  const employee1 = await prisma.user.create({
    data: {
      name: "Evan Employee",
      email: "employee@ecosphere.com",
      passwordHash,
      role: "Employee",
      departmentId: logistics.id,
      xpTotal: 150,
    },
  });

  const employee2 = await prisma.user.create({
    data: {
      name: "Sarah Connor",
      email: "sarah@ecosphere.com",
      passwordHash,
      role: "Employee",
      departmentId: manufacturing.id,
      xpTotal: 80,
    },
  });

  // Update Department Head relationships
  await prisma.department.update({
    where: { id: manufacturing.id },
    data: { headUserId: deptHead.id },
  });

  await prisma.department.update({
    where: { id: corporate.id },
    data: { headUserId: admin.id },
  });

  await prisma.department.update({
    where: { id: logistics.id },
    data: { headUserId: employee1.id }, // For testing
  });

  // 3. ESG Categories
  console.log("Creating ESG categories...");
  await prisma.eSGCategory.createMany({
    data: [
      { name: "Carbon Emissions", module: "Environmental", description: "Direct and indirect GHG emissions" },
      { name: "Waste Management", module: "Environmental", description: "Recycling, hazardous waste and landfill reduction" },
      { name: "Diversity & Inclusion", module: "Social", description: "Workforce representation, equality and fair treatment" },
      { name: "Community Engagement", module: "Social", description: "CSR initiatives and local community programs" },
      { name: "Board Diversity", module: "Governance", description: "Demographics and composition of board members" },
      { name: "Business Ethics", module: "Governance", description: "Whistleblower mechanisms and compliance standards" },
    ],
  });

  // 4. Emission Factors
  console.log("Creating emission factors...");
  const gridElectricity = await prisma.emissionFactor.create({
    data: {
      name: "Electricity (Grid Average)",
      category: "Energy",
      unit: "kWh",
      co2eFactor: 0.42,
      source: "EPA eGRID 2026",
      effectiveDate: new Date("2026-01-01"),
    },
  });

  const dieselFuel = await prisma.emissionFactor.create({
    data: {
      name: "Diesel Fuel Combustion",
      category: "Mobile Fuel",
      unit: "Liter",
      co2eFactor: 2.68,
      source: "EPA GHG Emission Factors 2026",
      effectiveDate: new Date("2026-01-01"),
    },
  });

  const aviationTravel = await prisma.emissionFactor.create({
    data: {
      name: "Aviation Short Haul Flight",
      category: "Business Travel",
      unit: "pkm",
      co2eFactor: 0.15,
      source: "DEFRA 2026",
      effectiveDate: new Date("2026-01-01"),
    },
  });

  // 5. Product ESG Profiles
  console.log("Creating product ESG profiles...");
  await prisma.productESGProfile.createMany({
    data: [
      { productName: "EcoSphere Core Hub", sku: "ESH-001", departmentId: manufacturing.id, carbonFootprint: 12.4, notes: "Recyclable casing, low energy consumption" },
      { productName: "Smart Sensor Node", sku: "SSN-102", departmentId: manufacturing.id, carbonFootprint: 3.8, notes: "Includes solar micro-charging module" },
      { productName: "Eco-Friendly Package Wrap", sku: "EPW-088", departmentId: logistics.id, carbonFootprint: 0.45, notes: "Biodegradable cornstarch base material" },
    ],
  });

  // 6. Carbon Transactions
  console.log("Creating carbon transactions...");
  await prisma.carbonTransaction.createMany({
    data: [
      {
        departmentId: manufacturing.id,
        emissionFactorId: gridElectricity.id,
        activityDescription: "Factory floor electricity usage Q2",
        quantity: 50000,
        co2eCalculated: 50000 * 0.42 / 1000, // in metric tons CO2e
        date: new Date("2026-06-30"),
        createdBy: deptHead.id,
      },
      {
        departmentId: logistics.id,
        emissionFactorId: dieselFuel.id,
        activityDescription: "Delivery fleet diesel fuel consumption July",
        quantity: 15000,
        co2eCalculated: 15000 * 2.68 / 1000,
        date: new Date("2026-07-05"),
        createdBy: employee1.id,
      },
      {
        departmentId: corporate.id,
        emissionFactorId: aviationTravel.id,
        activityDescription: "Executive travel to sustainability summit",
        quantity: 12000,
        co2eCalculated: 12000 * 0.15 / 1000,
        date: new Date("2026-07-10"),
        createdBy: admin.id,
      },
    ],
  });

  // 7. Environmental Goals
  console.log("Creating environmental goals...");
  await prisma.environmentalGoal.createMany({
    data: [
      {
        name: "Reduce Office Lighting Power",
        departmentId: corporate.id,
        targetCO2: 50.0,
        currentCO2: 22.0,
        progressPercent: (22.0 / 50.0) * 100,
        deadline: new Date("2026-12-31"),
        status: "On Track",
      },
      {
        name: "Transition Fleet to EV",
        departmentId: logistics.id,
        targetCO2: 250.0,
        currentCO2: 120.0,
        progressPercent: (120.0 / 250.0) * 100,
        deadline: new Date("2027-06-30"),
        status: "Active",
      },
      {
        name: "Implement Zero Waste Dining",
        departmentId: corporate.id,
        targetCO2: 15.0,
        currentCO2: 15.0,
        progressPercent: 100.0,
        deadline: new Date("2026-05-15"),
        status: "Completed",
      },
    ],
  });

  // 8. CSR Activities
  console.log("Creating CSR activities...");
  const csr1 = await prisma.cSRActivity.create({
    data: {
      title: "Tree Planting Drive",
      description: "Join our green team in planting 500 saplings in the city forest area. Lunch and transport provided.",
      type: "Tree Plantation",
      date: new Date("2026-07-20"),
      employeesJoinedCount: 2,
    },
  });

  const csr2 = await prisma.cSRActivity.create({
    data: {
      title: "Beach Cleanup Volunteer",
      description: "Help clean up plastic waste and marine debris at Emerald Bay Beach. T-shirt provided.",
      type: "Beach Cleanup",
      date: new Date("2026-07-28"),
      employeesJoinedCount: 1,
    },
  });

  const csr3 = await prisma.cSRActivity.create({
    data: {
      title: "E-Waste Recycling Drive",
      description: "Collect and safely dispose of unused corporate and personal electronic assets.",
      type: "ESG Workshop",
      date: new Date("2026-06-15"),
      employeesJoinedCount: 1,
    },
  });

  // CSR activity participations
  await prisma.cSRActivityParticipation.createMany({
    data: [
      { csrActivityId: csr1.id, userId: employee1.id, joinedAt: new Date("2026-07-01") },
      { csrActivityId: csr1.id, userId: employee2.id, joinedAt: new Date("2026-07-02") },
      { csrActivityId: csr2.id, userId: employee2.id, joinedAt: new Date("2026-07-05") },
      { csrActivityId: csr3.id, userId: employee2.id, joinedAt: new Date("2026-06-10") },
    ],
  });

  // 9. Employee Participations (Approvals evidence)
  console.log("Creating employee participations...");
  await prisma.employeeParticipation.createMany({
    data: [
      {
        userId: employee1.id,
        activityOrChallengeId: csr1.id,
        activityType: "CSR",
        proofUrl: "selfie_planting.jpg",
        points: 150,
        approvalStatus: "Pending",
      },
      {
        userId: employee2.id,
        activityOrChallengeId: csr3.id,
        activityType: "CSR",
        proofUrl: "receipt_recycling.pdf",
        points: 80,
        approvalStatus: "Approved",
        reviewedBy: deptHead.id,
        reviewedAt: new Date("2026-06-16"),
      },
    ],
  });

  // 10. Diversity Metrics
  console.log("Creating diversity metrics...");
  await prisma.diversityMetric.createMany({
    data: [
      {
        departmentId: corporate.id,
        metricType: "Gender",
        value: JSON.stringify([
          { label: "Male", value: 8 },
          { label: "Female", value: 7 },
        ]),
        period: "Q2 2026",
      },
      {
        departmentId: manufacturing.id,
        metricType: "Gender",
        value: JSON.stringify([
          { label: "Male", value: 75 },
          { label: "Female", value: 42 },
          { label: "Non-Binary", value: 3 },
        ]),
        period: "Q2 2026",
      },
      {
        departmentId: corporate.id,
        metricType: "Ethnicity",
        value: JSON.stringify([
          { label: "Caucasian", value: 6 },
          { label: "Asian", value: 5 },
          { label: "Hispanic", value: 2 },
          { label: "African American", value: 2 },
        ]),
        period: "Q2 2026",
      },
    ],
  });

  // 11. Policies & Acknowledgements
  console.log("Creating policies...");
  const policy1 = await prisma.policy.create({
    data: {
      title: "Corporate Code of Environmental Conduct",
      description: "Guidelines on waste sorting, power saving, and environmental standards.",
      departmentId: corporate.id,
      version: "v2.1",
      publishedAt: new Date("2026-01-15"),
    },
  });

  const policy2 = await prisma.policy.create({
    data: {
      title: "Workplace Inclusion & Equal Opportunity Policy",
      description: "DEI principles and reporting mechanisms.",
      departmentId: corporate.id,
      version: "v1.3",
      publishedAt: new Date("2026-02-10"),
    },
  });

  await prisma.policyAcknowledgement.createMany({
    data: [
      { policyId: policy1.id, userId: employee1.id, acknowledgedAt: new Date("2026-01-20") },
      { policyId: policy1.id, userId: employee2.id, acknowledgedAt: new Date("2026-01-22") },
      { policyId: policy2.id, userId: employee1.id, acknowledgedAt: new Date("2026-02-15") },
    ],
  });

  // 12. Audits & Compliance Issues
  console.log("Creating audits...");
  await prisma.audit.create({
    data: {
      title: "Q2 Environmental Audit",
      departmentId: manufacturing.id,
      auditorUserId: auditor.id,
      date: new Date("2026-06-10"),
      findings: "Energy leaks identified in server room AC vents. Overall emission calculations compliant.",
      status: "Completed",
    },
  });

  await prisma.audit.create({
    data: {
      title: "Social & DEI Policy Audit",
      departmentId: corporate.id,
      auditorUserId: auditor.id,
      date: new Date("2026-07-02"),
      findings: "Reviewing workplace inclusion training metrics and reporting processes.",
      status: "Under Review",
    },
  });

  await prisma.complianceIssue.createMany({
    data: [
      {
        title: "Non-compliance in packaging disposal standard ISO-14001",
        severity: "High",
        departmentId: logistics.id,
        status: "Open",
        reportedAt: new Date("2026-07-01"),
      },
      {
        title: "Missing fire safety training certificate update",
        severity: "Medium",
        departmentId: manufacturing.id,
        status: "Resolved",
        reportedAt: new Date("2026-05-10"),
        resolvedAt: new Date("2026-05-15"),
      },
    ],
  });

  // 13. Challenges & Participations
  console.log("Creating challenges...");
  const challenge1 = await prisma.challenge.create({
    data: {
      title: "Sustainability Sprint",
      description: "Commit to using public transport, carpooling, or biking for all commutes this month.",
      xp: 300,
      difficulty: "Medium",
      deadline: new Date("2026-07-31"),
      status: "Active",
    },
  });

  const challenge2 = await prisma.challenge.create({
    data: {
      title: "Recycle Challenge",
      description: "Track your plastic and cardboard recycling and achieve zero non-recyclable waste in your office cubicle.",
      xp: 150,
      difficulty: "Easy",
      deadline: new Date("2026-07-25"),
      status: "Active",
    },
  });

  await prisma.challengeParticipation.createMany({
    data: [
      { challengeId: challenge1.id, userId: employee1.id, joinedAt: new Date("2026-07-02"), status: "Joined" },
      { challengeId: challenge2.id, userId: employee2.id, joinedAt: new Date("2026-07-01"), status: "Completed", proofUrl: "recycle_receipt.png", pointsAwarded: 150 },
    ],
  });

  // 14. Badges & User Badges
  console.log("Creating badges...");
  const badge1 = await prisma.badge.create({
    data: {
      name: "Green Explorer",
      description: "Awarded for joining your first environmental sustainability challenge.",
      iconKey: "Compass",
      criteria: JSON.stringify({ type: "join_count", count: 1 }),
    },
  });

  const badge2 = await prisma.badge.create({
    data: {
      name: "Carbon Saver",
      description: "Awarded for saving 100kg of CO2 equivalent emissions in commute challenges.",
      iconKey: "ZapOff",
      criteria: JSON.stringify({ type: "carbon_saved", count: 100 }),
    },
  });

  await prisma.badge.create({
    data: {
      name: "Sustainability Champion",
      description: "Complete 5 different ESG challenge events inside the platform.",
      iconKey: "Award",
      criteria: JSON.stringify({ type: "complete_count", count: 5 }),
    },
  });

  await prisma.badge.create({
    data: {
      name: "Earth Hero",
      description: "Reach the top 3 on the monthly carbon savings leaderboard.",
      iconKey: "Globe",
      criteria: JSON.stringify({ type: "leaderboard_rank", rank: 3 }),
    },
  });

  await prisma.userBadge.createMany({
    data: [
      { userId: employee1.id, badgeId: badge1.id, earnedAt: new Date("2026-07-03") },
      { userId: employee2.id, badgeId: badge1.id, earnedAt: new Date("2026-07-02") },
      { userId: employee2.id, badgeId: badge2.id, earnedAt: new Date("2026-07-04") },
    ],
  });

  // 15. Rewards
  console.log("Creating rewards...");
  await prisma.reward.createMany({
    data: [
      { name: "Organic Cotton Corporate Hoodie", description: "Eco-friendly branded apparel made of 100% certified organic cotton.", xpCost: 400, stock: 50 },
      { name: "Solar Power Bank (10,000mAh)", description: "Compact external battery pack that charges via built-in solar panels.", xpCost: 600, stock: 20 },
      { name: "Coffee Voucher (Eco-Café)", description: "Voucher for a free organic coffee at our sustainability-partnered café.", xpCost: 100, stock: 200 },
    ],
  });

  // 16. Notification Settings
  console.log("Creating notification settings...");
  await prisma.notificationSetting.create({
    data: {
      userId: null, // Global setting
      enableAutoEmissionCalculation: true,
      requireEvidenceForCSR: true,
      autoAwardBadges: true,
      emailAlertsForComplianceIssues: true,
    },
  });

  // 17. ESG Configurations
  console.log("Creating ESG configuration...");
  await prisma.eSGConfiguration.create({
    data: {
      key: "platform_settings",
      value: JSON.stringify({
        theme: "dark",
        autoAwardBadges: true,
        allowEmployeeSelfRegistration: true,
        allowAuditDownloads: true,
      }),
    },
  });

  // Recalculate employee counts for Departments
  console.log("Re-calculating department employee counts...");
  const depts = await prisma.department.findMany({ include: { users: true } });
  for (const dept of depts) {
    await prisma.department.update({
      where: { id: dept.id },
      data: { employeeCount: dept.users.length },
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
