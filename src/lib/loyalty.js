import { TIERS } from '../data/users.js';
export const POINTS_PER_RUPEES = 10; // 1 point per Rs 10
export const pointsEarned = (amount) => Math.floor((Number(amount) || 0) / POINTS_PER_RUPEES);
export const pointsToRupees = (points) => Math.floor(points / 100) * 10; // 100 points = Rs 10
export function tierForPoints(points) {
  return TIERS.find((t) => points >= t.min && points <= t.max) || TIERS[0];
}
export function nextTier(points) {
  const i = TIERS.findIndex((t) => points >= t.min && points <= t.max);
  const next = TIERS[i + 1];
  return next ? { tier: next, pointsNeeded: next.min - points } : null;
}
