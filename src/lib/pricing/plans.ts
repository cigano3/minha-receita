import { Plan } from "@prisma/client";

export function getLimits(plan: Plan) {
  switch (plan) {
    case "FREE":
      return { dailyMax: 1, allowAdvanced: false, allowPdf: false, affiliateBox: true };
    case "DAY_PASS":
      return { dailyMax: 10, allowAdvanced: true, allowPdf: true, affiliateBox: true };
    case "MONTHLY":
      return { dailyMax: 5, allowAdvanced: true, allowPdf: true, affiliateBox: true };
    case "YEARLY":
      return { dailyMax: 10, allowAdvanced: true, allowPdf: true, affiliateBox: true };
    default:
      return { dailyMax: 1, allowAdvanced: false, allowPdf: false, affiliateBox: true };
  }
}

export const PRICES = {
  DAY_PASS: 790,
  MONTHLY: 1990,
  YEARLY: 9990,
};


