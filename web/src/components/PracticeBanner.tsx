import { ShieldCheck } from "lucide-react";

export default function PracticeBanner() {
  return (
    <div
      role="note"
      aria-label="Practice environment notice"
      className="no-print sticky top-2 z-10 mx-auto my-3 flex w-fit max-w-[calc(100%-1rem)] items-center justify-center gap-2 rounded-full border border-amber-300/30 bg-amber-950/90 px-4 py-2 text-center text-sm font-medium text-amber-100 shadow-lg shadow-black/10 backdrop-blur"
    >
      <ShieldCheck
        className="size-4 shrink-0 text-amber-300"
        aria-hidden="true"
      />
      <span>Practice environment — no real call is being made.</span>
    </div>
  );
}
