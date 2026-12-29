import { SKILLS } from "@/lib/profile";
import type { Skills } from "@/types";

const SHORT = ["Detect", "Pressure", "Impostor", "Protect", "Verify"];

export default function SkillRadar({ skills }: { skills: Skills }) {
  const point = (i: number, r: number) => {
    const angle = (Math.PI * 2 * i) / SKILLS.length - Math.PI / 2;
    return [150 + Math.cos(angle) * r, 125 + Math.sin(angle) * r] as const;
  };

  const ring = (r: number) =>
    SKILLS.map((_, i) => point(i, r).join(",")).join(" ");

  const shape = SKILLS.map((skill, i) =>
    point(i, Math.min(100, Math.max(0, skills[skill.id] ?? 0)) * 0.85)
      .join(","),
  ).join(" ");

  const label = SKILLS.map(
    (skill) => `${skill.name}: ${skills[skill.id] ?? "not tested"}`,
  ).join(", ");

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 300 250"
        className="mx-auto w-full max-w-sm"
        role="img"
        aria-label={`Skill profile: ${label}`}
      >
        {[21, 42, 63, 85].map((r) => (
          <polygon
            key={r}
            points={ring(r)}
            fill="none"
            stroke="rgb(255 255 255 / 0.12)"
          />
        ))}

        <polygon
          points={shape}
          fill="rgb(16 185 129 / 0.2)"
          stroke="#34d399"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {SKILLS.map((skill, i) => {
          const [x, y] = point(i, 105);

          return (
            <text
              key={skill.id}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fill="#cbd5e1"
            >
              {SHORT[i]}
            </text>
          );
        })}
      </svg>

      <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-400 sm:grid-cols-3">
        {SKILLS.map((skill) => (
          <li key={skill.id} className="flex justify-between gap-2">
            <span>{skill.name}</span>
            <span className="font-semibold tabular-nums text-slate-200">
              {skills[skill.id] ?? "—"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
