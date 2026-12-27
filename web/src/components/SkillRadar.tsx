import { SKILLS } from "@/lib/profile";
import type { Skills } from "@/types";

const SHORT = ["Detect", "Pressure", "Impostor", "Protect", "Verify"];

export default function SkillRadar({ skills }: { skills: Skills }) {
  const point = (i: number, r: number) => {
    const angle = (Math.PI * 2 * i) / SKILLS.length - Math.PI / 2;
    return [150 + Math.cos(angle) * r, 125 + Math.sin(angle) * r] as const;
  };
  const ring = (r: number) => SKILLS.map((_, i) => point(i, r).join(",")).join(" ");
  const shape = SKILLS.map((s, i) => point(i, (skills[s.id] ?? 0) * 0.85).join(",")).join(" ");
  const label = SKILLS.map((s) => `${s.name}: ${skills[s.id] ?? "not tested"}`).join(", ");

  return (
    <svg viewBox="0 0 300 250" className="mx-auto w-full max-w-sm" role="img" aria-label={label}>
      {[21, 42, 63, 85].map((r) => (
        <polygon key={r} points={ring(r)} fill="none" stroke="rgb(255 255 255 / 0.1)" />
      ))}
      <polygon points={shape} fill="rgb(225 29 72 / 0.35)" stroke="#fb7185" strokeWidth="2" />
      {SKILLS.map((s, i) => {
        const [x, y] = point(i, 105);
        return (
          <text key={s.id} x={x} y={y} textAnchor="middle" fontSize="11" fill="#a1a1aa">
            {SHORT[i]}
          </text>
        );
      })}
    </svg>
  );
}
