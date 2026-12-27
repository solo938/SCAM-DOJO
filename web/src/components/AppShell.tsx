import { BookOpen, LayoutDashboard, PhoneCall, ShieldAlert, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import PracticeBanner from "@/components/PracticeBanner";
import { cn } from "@/lib/utils";

export const PAGES = [
  { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
  { id: "train", name: "Train", icon: PhoneCall },
  { id: "learn", name: "Learn", icon: BookOpen },
  { id: "progress", name: "Progress", icon: Trophy },
] as const;
export type PageId = (typeof PAGES)[number]["id"];

export default function AppShell({ page, onNavigate, inCall, children }: {
  page: PageId | null; onNavigate: (page: PageId) => void; inCall: boolean; children: ReactNode;
}) {
  return (
    <div className="md:flex">
      <nav aria-label="Main"
        // Hidden on phones during a call, so it never covers the mic button.
        className={cn(inCall ? "hidden md:flex" : "flex",
          "glass fixed inset-x-3 bottom-3 z-20 justify-around rounded-2xl bg-zinc-950/90 p-2 md:sticky md:inset-auto md:top-4 md:m-4 md:h-[calc(100vh-2rem)] md:w-56 md:flex-col md:justify-start md:gap-1 md:p-3")}>
        <div className="hidden items-center gap-2 px-2 pt-1 pb-5 text-lg font-semibold text-white md:flex">
          <ShieldAlert className="text-rose-500" /> Scam Dojo
        </div>
        {PAGES.map(({ id, name, icon: Icon }) => (
          <button key={id} onClick={() => onNavigate(id)} aria-current={page === id ? "page" : undefined}
            className={cn("flex cursor-pointer flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs md:flex-row md:gap-3 md:text-sm",
              page === id ? "bg-red-600/25 text-white ring-1 ring-red-500/40" : "text-zinc-400 hover:text-white")}>
            <Icon className="size-5" />
            {name}
          </button>
        ))}
      </nav>
      <main className="min-w-0 flex-1 px-4 pb-28 md:pr-6 md:pb-10">
        <PracticeBanner />
        <div className="mx-auto max-w-5xl space-y-4">{children}</div>
      </main>
    </div>
  );
}
