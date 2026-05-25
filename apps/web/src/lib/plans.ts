import type { Plan } from "@prisma/client";

export type PlanConfig = {
  plan: Plan;
  tokenLimitPerPeriod: number;
  maxDocuments: number;
  maxDomains: number;
};

export const PLAN_CONFIG: Record<Plan, PlanConfig> = {
  FREE: { plan: "FREE", tokenLimitPerPeriod: 20_000, maxDocuments: 3, maxDomains: 1 },
  BASIC: { plan: "BASIC", tokenLimitPerPeriod: 200_000, maxDocuments: 20, maxDomains: 3 },
  PRO: { plan: "PRO", tokenLimitPerPeriod: 1_000_000, maxDocuments: 100, maxDomains: 10 },
};

export function getBillingPeriod(date = new Date()) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 0, 0, 0, 0));
  return { start, end };
}

