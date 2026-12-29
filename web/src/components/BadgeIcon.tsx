import { Brain, CreditCard, Crown, FileSearch, Fingerprint, Flame, GraduationCap, KeyRound, Layers, Link2, PhoneCall, QrCode, Shield, ShieldCheck, Sparkles, Target } from "lucide-react";

const ICONS = { Brain, CreditCard, Crown, FileSearch, Fingerprint, Flame, GraduationCap, KeyRound, Layers, Link2, PhoneCall, QrCode, Shield, ShieldCheck, Sparkles, Target };

export default function BadgeIcon({ name = "Shield" }: { name?: string }) {
  if (!/^[A-Za-z]/.test(name)) return <span>{name}</span>;
  const Icon = ICONS[name as keyof typeof ICONS] ?? Shield;
  return <Icon className="size-6" />;
}
