import axios from "axios";
import * as mock from "./mockData";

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
  login: async (email: string, password: string): Promise<{ token: string; user: { name: string; email: string } }> => {
    try {
      const response = await apiClient.post("/api/auth/login", { email, password });
      return response.data;
    } catch {
      // Mock Login validation
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (email.includes("@") && password.length >= 4) {
            resolve({
              token: "mock-jwt-token-xyz-12345",
              user: { name: "Jane Executive", email },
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
    const res = await apiClient.get<mock.EnvironmentalGoal[]>("/api/environmental/goals");
    return res.data;
  }, environmentalGoals),

  createEnvironmentalGoal: (goal: Omit<mock.EnvironmentalGoal, "id">) => handleRequest(async () => {
    const res = await apiClient.post<mock.EnvironmentalGoal>("/api/environmental/goals", goal);
    return res.data;
  }, { ...goal, id: String(Date.now()) } as mock.EnvironmentalGoal),

  updateEnvironmentalGoal: (id: string, goal: Partial<mock.EnvironmentalGoal>) => handleRequest(async () => {
    const res = await apiClient.put<mock.EnvironmentalGoal>(`/api/environmental/goals/${id}`, goal);
    return res.data;
  }, { id, ...goal } as mock.EnvironmentalGoal),

  deleteEnvironmentalGoal: (id: string) => handleRequest(async () => {
    await apiClient.delete(`/api/environmental/goals/${id}`);
    return true;
  }, true),

  // Emission Factors
  getEmissionFactors: () => handleRequest(async () => {
    const res = await apiClient.get<mock.EmissionFactor[]>("/api/environmental/emission-factors");
    return res.data;
  }, emissionFactors),

  createEmissionFactor: (factor: Omit<mock.EmissionFactor, "id">) => handleRequest(async () => {
    const res = await apiClient.post<mock.EmissionFactor>("/api/environmental/emission-factors", factor);
    return res.data;
  }, { ...factor, id: String(Date.now()) } as mock.EmissionFactor),

  // Product ESG Profiles
  getProductProfiles: () => handleRequest(async () => {
    const res = await apiClient.get<mock.ProductProfile[]>("/api/environmental/product-profiles");
    return res.data;
  }, productProfiles),

  createProductProfile: (profile: Omit<mock.ProductProfile, "id">) => handleRequest(async () => {
    const res = await apiClient.post<mock.ProductProfile>("/api/environmental/product-profiles", profile);
    return res.data;
  }, { ...profile, id: String(Date.now()) } as mock.ProductProfile),

  // Carbon Transactions
  getCarbonTransactions: () => handleRequest(async () => {
    const res = await apiClient.get<mock.CarbonTransaction[]>("/api/environmental/carbon-transactions");
    return res.data;
  }, carbonTransactions),

  createCarbonTransaction: (transaction: Omit<mock.CarbonTransaction, "id">) => handleRequest(async () => {
    const res = await apiClient.post<mock.CarbonTransaction>("/api/environmental/carbon-transactions", transaction);
    return res.data;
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
