import {
  Award,
  BookOpen,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  LayoutDashboard,
  MoreHorizontal,
  Phone,
  PhoneCall,
  ShieldAlert,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";

import { useState, type ReactNode } from "react";
import PracticeBanner from "@/components/PracticeBanner";
import { cn } from "@/lib/utils";

export const PAGES = [
  { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
  { id: "train", name: "Train", icon: PhoneCall },
  { id: "ultimate-track", name: "Ultimate Track", icon: GraduationCap },
  { id: "sensei", name: "AI Sensei", icon: Sparkles },
  { id: "document-analyzer", name: "Document Analyzer", icon: FileSearch },
  { id: "final-exam", name: "Final Exam", icon: ClipboardCheck },
  { id: "achievements", name: "Achievements", icon: Award },
  { id: "live-call", name: "Live Call", icon: Phone },
  { id: "learn", name: "Learn", icon: BookOpen },
  { id: "progress", name: "Progress", icon: Trophy },
] as const;

export type PageId = (typeof PAGES)[number]["id"];

const MOBILE_PAGES = [
  "dashboard",
  "train",
  "live-call",
  "learn",
  "progress",
] as const;

export default function AppShell({
  page,
  onNavigate,
  inCall,
  children,
}: {
  page: PageId | null;
  onNavigate: (page: PageId) => void;
  inCall: boolean;
  children: ReactNode;
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryPages = PAGES.filter((item) =>
    MOBILE_PAGES.includes(item.id as (typeof MOBILE_PAGES)[number]),
  );

  const morePages = PAGES.filter(
    (item) =>
      !MOBILE_PAGES.includes(item.id as (typeof MOBILE_PAGES)[number]),
  );

  const moreActive = morePages.some((item) => item.id === page);

  function navigate(id: PageId) {
    onNavigate(id);
    setMoreOpen(false);
  }

  return (
    <div className="min-h-screen md:flex">
      {/* Desktop sidebar */}
      <nav
        aria-label="Main navigation"
        className="dojo-nav glass sticky inset-y-4 m-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col overflow-y-auto rounded-2xl p-3 md:flex"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-3 pb-5 pt-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-white">
              SCAM DOJO
            </p>
            <p className="text-xs text-slate-400">Learn. Detect. Defend.</p>
          </div>
        </div>

        <div className="px-3 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </div>

        {PAGES.map(({ id, name, icon: Icon }) => {
          const active = page === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              aria-current={active ? "page" : undefined}
              title={name}
              className={cn(
                "flex min-h-12 shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                active
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/25"
                  : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              <Icon
                className="size-5 shrink-0"
                aria-hidden="true"
                strokeWidth={active ? 2.3 : 1.8}
              />
              <span className="truncate">{name}</span>
            </button>
          );
        })}

        <div className="flex-1" />

        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
          <p className="text-xs font-semibold text-slate-300">
            Stay scam-aware.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Learn to recognise suspicious tactics before they catch you.
          </p>
        </div>
      </nav>

      {/* Mobile More menu */}
      {!inCall && moreOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setMoreOpen(false)}
          />

          <nav
            id="mobile-more-menu"
            aria-label="More navigation"
            className="glass fixed inset-x-3 bottom-24 z-50 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 p-3 shadow-2xl md:hidden"
          >
            {morePages.map(({ id, name, icon: Icon }) => {
              const active = page === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                    active
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "text-slate-300 hover:bg-white/[0.06]",
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span>{name}</span>
                </button>
              );
            })}
          </nav>
        </>
      )}

      {/* Mobile bottom navigation */}
      {!inCall && (
        <nav
          aria-label="Mobile navigation"
          className="dojo-nav glass fixed inset-x-3 bottom-3 z-50 grid grid-cols-6 gap-1 rounded-2xl border border-white/10 p-2 md:hidden"
        >
          {primaryPages.map(({ id, name, icon: Icon }) => {
            const active = page === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                  active
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate">{name}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            aria-expanded={moreOpen}
            aria-controls="mobile-more-menu"
            aria-label="More navigation options"
            className={cn(
              "flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
              moreOpen || moreActive
                ? "bg-emerald-500/15 text-emerald-300"
                : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
            )}
          >
            {moreOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <MoreHorizontal className="size-5" aria-hidden="true" />
            )}
            <span>More</span>
          </button>
        </nav>
      )}

      <main className="min-w-0 flex-1 px-4 pb-28 pt-4 sm:px-6 md:px-8 md:pb-10 md:pt-6">
        <div className="mx-auto w-full max-w-[1440px]">
          <PracticeBanner />
          <div className="mt-6 min-w-0 space-y-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
