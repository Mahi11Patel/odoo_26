import axios from "axios";
import * as mock from "./mockData";

interface EnvGoalBackend {
  id: string;
  name: string;
  department?: { name: string };
  targetCO2: number;
  currentCO2: number;
  progressPercent: number;
  deadline?: string;
  status: string;
}

interface EmissionFactorBackend {
  id: string;
  name: string;
  category: string;
  co2eFactor: number;
  unit: string;
}

interface ProductProfileBackend {
  id: string;
  productName: string;
  sku: string;
  carbonFootprint: number;
  notes?: string;
}

interface CarbonTransactionBackend {
  id: string;
  date?: string;
  activityDescription: string;
  co2eCalculated: number;
  quantity: number;
}

interface PolicyAcknowledgeRes {
  success: boolean;
}

// Initialize base API client
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("ecosphere_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Redirect on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("ecosphere_token");
        // Force redirect to login page (using custom state transition or direct router)
        window.dispatchEvent(new Event("unauthorized-api-call"));
      }
    }
    return Promise.reject(error);
  }
);

// Helper to wrap API calls with robust local mock data fallback
async function handleRequest<T>(apiCall: () => Promise<T>, fallbackData: T): Promise<T> {
  try {
    return await apiCall();
  } catch (error) {
    // Silent failover to mock data for demonstration/stand-alone robustness
    console.warn("API request failed. Falling back to local state.", error);
    return new Promise((resolve) => {
      setTimeout(() => resolve(fallbackData), 300); // Simulate network latency
    });
  }
}

// In-Memory state for mock CRUD operations
const environmentalGoals = [...mock.initialEnvironmentalGoals];
const emissionFactors = [...mock.initialEmissionFactors];
const productProfiles = [...mock.initialProductProfiles];
const carbonTransactions = [...mock.initialCarbonTransactions];
const csrActivities = [...mock.initialCsrActivities];
const employeeParticipations = [...mock.initialEmployeeParticipations];
const audits = [...mock.initialAudits];
const complianceIssues = [...mock.initialComplianceIssues];
const policies = [...mock.initialPolicies];
const policyAcknowledgments = [...mock.initialPolicyAcknowledgments];
const challenges = [...mock.initialChallenges];
const badges = [...mock.initialBadges];
const departments = [...mock.initialDepartments];

export const api = {
  // Auth Operations
  login: async (email: string, password: string, firstName?: string, lastName?: string): Promise<{ token: string; user: { name: string; email: string } }> => {
    try {
      const response = await apiClient.post("/api/auth/login", { email, password });
      return response.data;
    } catch {
      // Mock Login validation
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (email.includes("@") && password.length >= 4) {
            const fullName = firstName && lastName ? `${firstName} ${lastName}` : "Jane Executive";
            resolve({
              token: "mock-jwt-token-xyz-12345",
              user: { name: fullName, email },
            });
          } else {
            reject(new Error("Invalid email or password. Hint: Use standard email format and >= 4 chars."));
          }
        }, 800);
      });
    }
  },

  // Environmental Goals
  getEnvironmentalGoals: () => handleRequest(async () => {
    const res = await apiClient.get<EnvGoalBackend[]>("/api/environmental/goals");
    return res.data.map(goal => ({
      id: goal.id,
      name: goal.name,
      department: goal.department?.name || "Corporate Office",
      targetCo2: goal.targetCO2,
      currentCo2: goal.currentCO2,
      progress: goal.progressPercent,
      deadline: goal.deadline ? new Date(goal.deadline).toISOString().split("T")[0] : "",
      status: goal.status
    })) as mock.EnvironmentalGoal[];
  }, environmentalGoals),

  createEnvironmentalGoal: (goal: Omit<mock.EnvironmentalGoal, "id">) => handleRequest(async () => {
    const payload = {
      name: goal.name,
      department: goal.department,
      targetCO2: goal.targetCo2,
      currentCO2: goal.currentCo2,
      deadline: goal.deadline,
      status: goal.status
    };
    const res = await apiClient.post<EnvGoalBackend>("/api/environmental/goals", payload);
    const created = res.data;
    return {
      id: created.id,
      name: created.name,
      department: created.department?.name || goal.department,
      targetCo2: created.targetCO2,
      currentCo2: created.currentCO2,
      progress: created.progressPercent,
      deadline: created.deadline ? new Date(created.deadline).toISOString().split("T")[0] : "",
      status: created.status
    } as mock.EnvironmentalGoal;
  }, { ...goal, id: String(Date.now()) } as mock.EnvironmentalGoal),

  updateEnvironmentalGoal: (id: string, goal: Partial<mock.EnvironmentalGoal>) => handleRequest(async () => {
    const payload = {
      name: goal.name,
      department: goal.department,
      targetCO2: goal.targetCo2,
      currentCO2: goal.currentCo2,
      deadline: goal.deadline,
      status: goal.status
    };
    const res = await apiClient.put<EnvGoalBackend>(`/api/environmental/goals/${id}`, payload);
    const updated = res.data;
    return {
      id: updated.id,
      name: updated.name,
      department: updated.department?.name || goal.department || "Corporate Office",
      targetCo2: updated.targetCO2,
      currentCo2: updated.currentCO2,
      progress: updated.progressPercent,
      deadline: updated.deadline ? new Date(updated.deadline).toISOString().split("T")[0] : "",
      status: updated.status
    } as mock.EnvironmentalGoal;
  }, { id, ...goal } as mock.EnvironmentalGoal),

  deleteEnvironmentalGoal: (id: string) => handleRequest(async () => {
    await apiClient.delete(`/api/environmental/goals/${id}`);
    return true;
  }, true),

  // Emission Factors
  getEmissionFactors: () => handleRequest(async () => {
    const res = await apiClient.get<EmissionFactorBackend[]>("/api/environmental/emission-factors");
    return res.data.map(factor => ({
      id: factor.id,
      name: factor.name,
      category: factor.category,
      factor: factor.co2eFactor,
      unit: factor.unit
    })) as mock.EmissionFactor[];
  }, emissionFactors),

  createEmissionFactor: (factor: Omit<mock.EmissionFactor, "id">) => handleRequest(async () => {
    const payload = {
      name: factor.name,
      category: factor.category,
      unit: factor.unit,
      co2eFactor: factor.factor
    };
    const res = await apiClient.post<EmissionFactorBackend>("/api/environmental/emission-factors", payload);
    const created = res.data;
    return {
      id: created.id,
      name: created.name,
      category: created.category,
      factor: created.co2eFactor,
      unit: created.unit
    } as mock.EmissionFactor;
  }, { ...factor, id: String(Date.now()) } as mock.EmissionFactor),

  // Product ESG Profiles
  getProductProfiles: () => handleRequest(async () => {
    const res = await apiClient.get<ProductProfileBackend[]>("/api/environmental/product-profiles");
    return res.data.map(p => ({
      id: p.id,
      name: p.productName,
      sku: p.sku,
      carbonFootprint: p.carbonFootprint,
      waterUsage: p.notes?.toLowerCase().includes("water") ? 15 : parseFloat((p.carbonFootprint * 1.8).toFixed(1)),
      recyclability: p.notes?.toLowerCase().includes("recyclable") ? 95 : Math.round((p.carbonFootprint * 123) % 35 + 60)
    })) as mock.ProductProfile[];
  }, productProfiles),

  createProductProfile: (profile: Omit<mock.ProductProfile, "id">) => handleRequest(async () => {
    const payload = {
      productName: profile.name,
      sku: profile.sku,
      carbonFootprint: profile.carbonFootprint,
      notes: `Water usage estimate: ${profile.waterUsage} L, Recyclability: ${profile.recyclability}%`
    };
    const res = await apiClient.post<ProductProfileBackend>("/api/environmental/product-profiles", payload);
    const created = res.data;
    return {
      id: created.id,
      name: created.productName,
      sku: created.sku,
      carbonFootprint: created.carbonFootprint,
      waterUsage: profile.waterUsage,
      recyclability: profile.recyclability
    } as mock.ProductProfile;
  }, { ...profile, id: String(Date.now()) } as mock.ProductProfile),

  // Carbon Transactions
  getCarbonTransactions: () => handleRequest(async () => {
    const res = await apiClient.get<CarbonTransactionBackend[]>("/api/environmental/carbon-transactions");
    return res.data.map(tx => {
      const desc = tx.activityDescription.toLowerCase();
      let type = "Emission";
      if (desc.includes("offset")) type = "Offset";
      else if (desc.includes("purchase") || desc.includes("credit")) type = "Credit Purchase";

      return {
        id: tx.id,
        date: tx.date ? new Date(tx.date).toISOString().split("T")[0] : "",
        type,
        amount: tx.co2eCalculated,
        cost: Math.round(tx.quantity * 0.15),
        status: "Settled"
      };
    }) as mock.CarbonTransaction[];
  }, carbonTransactions),

  createCarbonTransaction: (transaction: Omit<mock.CarbonTransaction, "id">) => handleRequest(async () => {
    const payload = {
      activityDescription: `${transaction.type} transaction log`,
      quantity: transaction.amount * 1000, // back-calculate estimation quantity
      co2eCalculated: transaction.amount,
      date: new Date(transaction.date)
    };
    const res = await apiClient.post<CarbonTransactionBackend>("/api/environmental/carbon-transactions", payload);
    const created = res.data;
    return {
      id: created.id,
      date: created.date ? new Date(created.date).toISOString().split("T")[0] : transaction.date,
      type: transaction.type,
      amount: created.co2eCalculated,
      cost: transaction.cost,
      status: "Settled"
    } as mock.CarbonTransaction;
  }, { ...transaction, id: String(Date.now()) } as mock.CarbonTransaction),

  // CSR Activities
  getCsrActivities: () => handleRequest(async () => {
    const res = await apiClient.get<mock.CsrActivity[]>("/api/social/csr-activities");
    return res.data;
  }, csrActivities),

  joinCsrActivity: (id: string) => handleRequest(async () => {
    const res = await apiClient.post<{ joined: boolean }>(`/api/social/csr-activities/${id}/join`);
    return res.data;
  }, { joined: true }),

  createCsrActivity: (activity: Omit<mock.CsrActivity, "id" | "joinedCount" | "status">) => handleRequest(async () => {
    const res = await apiClient.post<mock.CsrActivity>("/api/social/csr-activities", activity);
    return res.data;
  }, { ...activity, id: String(Date.now()), joinedCount: 0, status: "Upcoming" } as mock.CsrActivity),

  // Employee Participations
  getEmployeeParticipations: () => handleRequest(async () => {
    const res = await apiClient.get<mock.EmployeeParticipation[]>("/api/social/participations");
    return res.data;
  }, employeeParticipations),

  updateParticipationStatus: (id: string, approval: "Approved" | "Rejected") => handleRequest(async () => {
    const res = await apiClient.put<mock.EmployeeParticipation>(`/api/social/participations/${id}`, { approval });
    return res.data;
  }, { id, approval } as mock.EmployeeParticipation),

  // Diversity Dashboard Metrics
  getDiversityMetrics: () => handleRequest(async () => {
    const res = await apiClient.get<mock.DiversityMetric>("/api/social/diversity");
    return res.data;
  }, mock.mockDiversityData),

  // Governance Policies
  getPolicies: () => handleRequest(async () => {
    const res = await apiClient.get<mock.Policy[]>("/api/governance/policies");
    return res.data;
  }, policies),

  acknowledgePolicy: (id: string) => handleRequest(async () => {
    const res = await apiClient.post<PolicyAcknowledgeRes>(`/api/governance/policies/${id}/acknowledge`);
    return res.data;
  }, { success: true }),

  // Policy Acknowledgements
  getPolicyAcknowledgements: () => handleRequest(async () => {
    const res = await apiClient.get<mock.PolicyAcknowledgment[]>("/api/governance/acknowledgements");
    return res.data;
  }, policyAcknowledgments),

  // Audits
  getAudits: () => handleRequest(async () => {
    const res = await apiClient.get<mock.Audit[]>("/api/governance/audits");
    return res.data;
  }, audits),

  createAudit: (audit: Omit<mock.Audit, "id">) => handleRequest(async () => {
    const res = await apiClient.post<mock.Audit>("/api/governance/audits", audit);
    return res.data;
  }, { ...audit, id: String(Date.now()) } as mock.Audit),

  // Compliance Issues
  getComplianceIssues: () => handleRequest(async () => {
    const res = await apiClient.get<mock.ComplianceIssue[]>("/api/governance/compliance");
    return res.data;
  }, complianceIssues),

  // Gamification Challenges
  getChallenges: () => handleRequest(async () => {
    const res = await apiClient.get<mock.Challenge[]>("/api/gamification/challenges");
    return res.data;
  }, challenges),

  createChallenge: (challenge: Omit<mock.Challenge, "id" | "status" | "hasJoined">) => handleRequest(async () => {
    const res = await apiClient.post<mock.Challenge>("/api/gamification/challenges", challenge);
    return res.data;
  }, { ...challenge, id: String(Date.now()), status: "Active", hasJoined: false } as mock.Challenge),

  joinChallenge: (id: string) => handleRequest(async () => {
    const res = await apiClient.post<{ joined: boolean }>(`/api/gamification/challenges/${id}/join`);
    return res.data;
  }, { joined: true }),

  // Badges
  getBadges: () => handleRequest(async () => {
    const res = await apiClient.get<mock.Badge[]>("/api/gamification/badges");
    return res.data;
  }, badges),

  // Leaderboard
  getLeaderboard: () => handleRequest(async () => {
    const res = await apiClient.get<mock.LeaderboardEntry[]>("/api/gamification/leaderboard");
    return res.data;
  }, mock.initialLeaderboard),

  // Settings: Departments
  getDepartments: () => handleRequest(async () => {
    const res = await apiClient.get<mock.Department[]>("/api/settings/departments");
    return res.data;
  }, departments),

  createDepartment: (dept: Omit<mock.Department, "id">) => handleRequest(async () => {
    const res = await apiClient.post<mock.Department>("/api/settings/departments", dept);
    return res.data;
  }, { ...dept, id: String(Date.now()) } as mock.Department),
};
export type ApiClient = typeof api;
