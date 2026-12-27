// The learner's profile. It is kept in this browser only; there are no accounts.
import type { Attempt, Catalog, SkillId, Skills } from "@/types";

const KEY = "scam-dojo:attempts";

export const SKILLS: { id: SkillId; name: string; practise: string[] }[] = [
  { id: "detection", name: "Scam detection", practise: ["bank_kyc", "courier_parcel", "upi_refund"] },
  { id: "urgency", name: "Resisting pressure", practise: ["bank_kyc", "fake_police", "prize_draw"] },
  { id: "impersonation", name: "Spotting impersonation", practise: ["fake_police", "bank_kyc", "courier_parcel"] },
  { id: "secrets", name: "Protecting information", practise: ["bank_kyc", "upi_refund", "prize_draw"] },
  { id: "verification", name: "Verifying independently", practise: ["courier_parcel", "bank_kyc", "fake_police"] },
];

export function loadAttempts(): Attempt[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveAttempts(attempts: Attempt[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(attempts.slice(-100)));
  } catch {
    // Storage can be blocked in private windows; the profile then lasts one visit.
  }
}

/** Recent calls count for more, so improvement shows quickly. */
export function skillProfile(attempts: Attempt[]): Skills {
  const result = {} as Skills;
  for (const { id } of SKILLS) {
    let value: number | null = null;
    for (const attempt of attempts) {
      const next = attempt.skills[id];
      if (next === null) continue;
      value = value === null ? next : value * 0.6 + next * 0.4;
    }
    result[id] = value === null ? null : Math.round(value);
  }
  return result;
}

export function extremes(skills: Skills) {
  const tested = SKILLS.filter((s) => skills[s.id] !== null).sort(
    (a, b) => skills[a.id]! - skills[b.id]!,
  );
  return { weakest: tested[0], strongest: tested[tested.length - 1] };
}

/** Two good calls move you up a level; a poor one moves you down. */
export function recommendedLevel(attempts: Attempt[]): number {
  const last = attempts[attempts.length - 1];
  if (!last) return 1;
  if (last.score < 50) return Math.max(1, last.level - 1);
  const atLevel = attempts.filter((a) => a.level === last.level).slice(-2);
  const ready = atLevel.length === 2 && atLevel.every((a) => a.score >= 80);
  return ready ? Math.min(4, last.level + 1) : last.level;
}

export function learningPath(attempts: Attempt[], catalog: Catalog) {
  const { weakest } = extremes(skillProfile(attempts));
  const skill = weakest ?? SKILLS[0];
  const level = recommendedLevel(attempts);
  const steps = skill.practise.flatMap((id, i) => {
    const scenario = catalog.scenarios.find((s) => s.id === id);
    return scenario ? [{ scenario, level: Math.min(4, level + (i === 2 ? 1 : 0)) }] : [];
  });
  return { skill, steps };
}

export function badges(attempts: Attempt[]) {
  const count = (test: (a: Attempt) => boolean) => attempts.filter(test).length;
  const champion = new Set(
    attempts.filter((a) => a.level === 4 && a.score >= 90).map((a) => a.scenario),
  );
  return [
    { name: "Scam Rookie", how: "Finish your first call", earned: attempts.length >= 1 },
    { name: "Pattern Spotter", how: "Score 70+ on detection in 2 calls",
      earned: count((a) => (a.skills.detection ?? 0) >= 70) >= 2 },
    { name: "Pressure Resister", how: "Score 85+ under pressure in 2 calls",
      earned: count((a) => (a.skills.urgency ?? 0) >= 85) >= 2 },
    { name: "Social Engineering Expert", how: "Score 85+ on impersonation at Advanced or above",
      earned: count((a) => a.level >= 3 && (a.skills.impersonation ?? 0) >= 85) >= 1 },
    { name: "Scam-Proof Champion", how: "Score 90+ at Expert in 2 different scams",
      earned: champion.size >= 2 },
  ];
}
