import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="sv-page-stack">
      <header className="border-b border-[var(--border)] pb-8 sm:pb-10">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-4 h-9 w-full max-w-md" />
        <Skeleton className="mt-5 h-20 w-full max-w-2xl" />
      </header>

      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-8 w-4/5 max-w-sm" />
        <Skeleton className="h-24 w-full" />
        <div className="space-y-3 border-l-2 border-[var(--border)] pl-5 pt-1">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[95%]" />
          <Skeleton className="h-4 w-[88%]" />
        </div>
      </div>

      <Skeleton className="h-64 w-full max-w-3xl rounded-[var(--radius-lg)]" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-48 rounded-[var(--radius-lg)] lg:col-span-2" />
        <Skeleton className="h-40 rounded-[var(--radius-card)]" />
        <Skeleton className="h-40 rounded-[var(--radius-card)]" />
      </div>
    </div>
  );
}
