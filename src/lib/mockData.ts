// Rich mock data matching backend schemas for EcoSphere ESG management platform

export interface EnvironmentalGoal {
  id: string;
  name: string;
  department: string;
  targetCo2: number;
  currentCo2: number;
  progress: number;
  deadline: string;
  status: "Active" | "On Track" | "Completed";
}

export interface EmissionFactor {
  id: string;
  name: string;
  category: string;
  factor: number;
  unit: string;
}

export interface ProductProfile {
  id: string;
  name: string;
  sku: string;
  carbonFootprint: number;
  waterUsage: number;
  recyclability: number;
}

export interface CarbonTransaction {
  id: string;
  date: string;
  type: "Offset" | "Emission" | "Credit Purchase";
  amount: number;
  cost: number;
  status: "Settled" | "Pending";
}

export interface CsrActivity {
  id: string;
  name: string;
  description: string;
  joinedCount: number;
  date: string;
  status: "Upcoming" | "Completed";
  hasJoined?: boolean;
}

export interface EmployeeParticipation {
  id: string;
  employee: string;
  activity: string;
  proof: string;
  points: number;
  approval: "Pending" | "Approved" | "Rejected";
}

export interface DiversityMetric {
  gender: { label: string; value: number }[];
  ethnicity: { label: string; value: number }[];
  ageGroup: { label: string; value: number }[];
}

export interface Audit {
  id: string;
  title: string;
  department: string;
  auditor: string;
  date: string;
  findings: string;
  status: "Completed" | "Under Review";
}

export interface ComplianceIssue {
  id: string;
  issue: string;
  severity: "High" | "Medium" | "Low";
  department: string;
  status: "Open" | "Resolved";
}

export interface Policy {
  id: string;
  title: string;
  category: string;
  publishedDate: string;
  description?: string;
  version?: string;
  status: "Active" | "Archived" | "Acknowledged" | "Pending";
}

export interface PolicyAcknowledgment {
  id: string;
  employeeName: string;
  policyTitle: string;
  acknowledgedDate: string;
  status: "Acknowledged" | "Pending";
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  xp: number;
  difficulty: "Easy" | "Medium" | "Hard";
  deadline: string;
  status: "Draft" | "Active" | "Under Review" | "Completed" | "Archived";
  hasJoined?: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  department: string;
  xp: number;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  head: string;
  parentDept: string;
  employees: number;
  status: "Active" | "Inactive";
}

export const initialEnvironmentalGoals: EnvironmentalGoal[] = [
  { id: "1", name: "Reduce Office Lighting Power", department: "Operations", targetCo2: 50, currentCo2: 22, progress: 44, deadline: "2026-12-31", status: "On Track" },
  { id: "2", name: "Transition Fleet to EV", department: "Logistics", targetCo2: 250, currentCo2: 120, progress: 48, deadline: "2027-06-30", status: "Active" },
  { id: "3", name: "Implement Zero Waste Dining", department: "HR & Culture", targetCo2: 15, currentCo2: 15, progress: 100, deadline: "2026-05-15", status: "Completed" },
  { id: "4", name: "Reduce Server Farming Emission", department: "IT Infrastructure", targetCo2: 180, currentCo2: 60, progress: 33, deadline: "2026-10-31", status: "On Track" },
];

export const initialEmissionFactors: EmissionFactor[] = [
  { id: "1", name: "Electricity (Grid Average)", category: "Energy", factor: 0.42, unit: "kg CO2e / kWh" },
  { id: "2", name: "Diesel Fuel Combustion", category: "Mobile Fuel", factor: 2.68, unit: "kg CO2e / Liter" },
  { id: "3", name: "Aviation Short Haul Flight", category: "Business Travel", factor: 0.15, unit: "kg CO2e / pkm" },
  { id: "4", name: "Natural Gas Heating", category: "Stationary Fuel", factor: 2.02, unit: "kg CO2e / m³" },
];

export const initialProductProfiles: ProductProfile[] = [
  { id: "1", name: "EcoSphere Core Hub", sku: "ESH-001", carbonFootprint: 12.4, waterUsage: 45, recyclability: 92 },
  { id: "2", name: "Smart Sensor Node", sku: "SSN-102", carbonFootprint: 3.8, waterUsage: 12, recyclability: 85 },
  { id: "3", name: "Eco-Friendly Package Wrap", sku: "EPW-088", carbonFootprint: 0.45, waterUsage: 2.5, recyclability: 99 },
];

export const initialCarbonTransactions: CarbonTransaction[] = [
  { id: "1", date: "2026-07-01", type: "Offset", amount: 450, cost: 9000, status: "Settled" },
  { id: "2", date: "2026-07-05", type: "Credit Purchase", amount: 150, cost: 3400, status: "Settled" },
  { id: "3", date: "2026-07-10", type: "Emission", amount: 280, cost: 0, status: "Pending" },
];

export const initialCsrActivities: CsrActivity[] = [
  { id: "1", name: "Tree Planting Drive", description: "Join our green team in planting 500 saplings in the city forest area. Lunch and transport provided.", joinedCount: 28, date: "2026-07-20", status: "Upcoming", hasJoined: false },
  { id: "2", name: "Beach Cleanup Volunteer", description: "Help clean up plastic waste and marine debris at Emerald Bay Beach. T-shirt provided.", joinedCount: 15, date: "2026-07-28", status: "Upcoming", hasJoined: false },
  { id: "3", name: "E-Waste Recycling Drive", description: "Collect and safely dispose of unused corporate and personal electronic assets.", joinedCount: 42, date: "2026-06-15", status: "Completed", hasJoined: true },
  { id: "4", name: "Youth Sustainability Mentorship", description: "Conduct interactive training sessions for local high schools on carbon neutrality.", joinedCount: 12, date: "2026-08-05", status: "Upcoming", hasJoined: false },
];

export const initialEmployeeParticipations: EmployeeParticipation[] = [
  { id: "1", employee: "Sarah Connor", activity: "Tree Planting Drive", proof: "selfie_planting.jpg", points: 150, approval: "Pending" },
  { id: "2", employee: "John Doe", activity: "E-Waste Recycling Drive", proof: "receipt_recycling.pdf", points: 80, approval: "Approved" },
  { id: "3", employee: "Elena Rostova", activity: "Beach Cleanup Volunteer", proof: "cleanup_bag_photo.jpg", points: 200, approval: "Approved" },
  { id: "4", employee: "Marcus Aurelius", activity: "Beach Cleanup Volunteer", proof: "no_proof.png", points: 200, approval: "Rejected" },
];

export const mockDiversityData: DiversityMetric = {
  gender: [
    { label: "Male", value: 52 },
    { label: "Female", value: 45 },
    { label: "Non-Binary", value: 3 },
  ],
  ethnicity: [
    { label: "Caucasian", value: 40 },
    { label: "Asian", value: 35 },
    { label: "Hispanic", value: 12 },
    { label: "African American", value: 10 },
    { label: "Other", value: 3 },
  ],
  ageGroup: [
    { label: "18-25", value: 15 },
    { label: "26-35", value: 45 },
    { label: "36-45", value: 25 },
    { label: "46+", value: 15 },
  ],
};

export const initialAudits: Audit[] = [
  { id: "1", title: "Q2 Environmental Audit", department: "Operations", auditor: "SustainCorp Ltd", date: "2026-06-10", findings: "Energy leaks identified in server room AC vents. Overall emission calculations compliant.", status: "Completed" },
  { id: "2", title: "Social & DEI Policy Audit", department: "Human Resources", auditor: "DEI Advisors LLC", date: "2026-07-02", findings: "Reviewing workplace inclusion training metrics and reporting processes.", status: "Under Review" },
];

export const initialComplianceIssues: ComplianceIssue[] = [
  { id: "1", issue: "Non-compliance in packaging disposal standard ISO-14001", severity: "High", department: "Logistics", status: "Open" },
  { id: "2", issue: "Missing fire safety training certificate update", severity: "Medium", department: "Operations", status: "Resolved" },
];

export const initialPolicies: Policy[] = [
  { id: "1", title: "Corporate Code of Environmental Conduct", category: "Environmental", publishedDate: "2026-01-15", status: "Active" },
  { id: "2", title: "Workplace Inclusion & Equal Opportunity Policy", category: "Social", publishedDate: "2026-02-10", status: "Active" },
  { id: "3", title: "Whistleblower & Ethics Policy Guidelines", category: "Governance", publishedDate: "2026-03-01", status: "Active" },
];

export const initialPolicyAcknowledgments: PolicyAcknowledgment[] = [
  { id: "1", employeeName: "Amelia Thorne", policyTitle: "Corporate Code of Environmental Conduct", acknowledgedDate: "2026-01-20", status: "Acknowledged" },
  { id: "2", employeeName: "Ethan Vance", policyTitle: "Workplace Inclusion & Equal Opportunity Policy", acknowledgedDate: "2026-02-12", status: "Acknowledged" },
  { id: "3", employeeName: "Clara Oswald", policyTitle: "Whistleblower & Ethics Policy Guidelines", acknowledgedDate: "", status: "Pending" },
];

export const initialChallenges: Challenge[] = [
  { id: "1", name: "Sustainability Sprint", description: "Commit to using public transport, carpooling, or biking for all commutes this month.", xp: 300, difficulty: "Medium", deadline: "2026-07-31", status: "Active", hasJoined: false },
  { id: "2", name: "Recycle Challenge", description: "Track your plastic and cardboard recycling and achieve zero non-recyclable waste in your office cubicle.", xp: 150, difficulty: "Easy", deadline: "2026-07-25", status: "Active", hasJoined: true },
  { id: "3", name: "Commute Green Week", description: "Bicycle or walk to work for 5 consecutive days. Requires GPS commute proof upload.", xp: 500, difficulty: "Hard", deadline: "2026-08-10", status: "Active", hasJoined: false },
  { id: "4", name: "Zero Waste Cooking", description: "Create meals using left-overs and food items nearing expiration to combat food waste.", xp: 200, difficulty: "Easy", deadline: "2026-06-30", status: "Completed", hasJoined: true },
];

export const initialBadges: Badge[] = [
  { id: "1", name: "Green Explorer", description: "Awarded for joining your first environmental sustainability challenge.", icon: "Compass", earned: true },
  { id: "2", name: "Carbon Saver", description: "Awarded for saving 100kg of CO2 equivalent emissions in commute challenges.", icon: "ZapOff", earned: true },
  { id: "3", name: "Sustainability Champion", description: "Complete 5 different ESG challenge events inside the platform.", icon: "Award", earned: false },
  { id: "4", name: "Earth Hero", description: "Reach the top 3 on the monthly carbon savings leaderboard.", icon: "Globe", earned: false },
];

export const initialLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: "Alexander Wright", department: "IT Infrastructure", xp: 2450 },
  { rank: 2, name: "Sophia Martinez", department: "Operations", xp: 2180 },
  { rank: 3, name: "Liam O'Connor", department: "Human Resources", xp: 1950 },
  { rank: 4, name: "Emily Watson", department: "Logistics", xp: 1420 },
  { rank: 5, name: "Vikram Singh", department: "Finance", xp: 1100 },
];

export const initialDepartments: Department[] = [
  { id: "1", name: "Operations", code: "OPS", head: "Sophia Martinez", parentDept: "Executive Board", employees: 124, status: "Active" },
  { id: "2", name: "Logistics", code: "LOG", head: "Marcus Aurelius", parentDept: "Operations", employees: 48, status: "Active" },
  { id: "3", name: "IT Infrastructure", code: "IT", head: "Alexander Wright", parentDept: "Operations", employees: 62, status: "Active" },
  { id: "4", name: "Human Resources", code: "HR", head: "Amelia Thorne", parentDept: "Executive Board", employees: 18, status: "Active" },
];
