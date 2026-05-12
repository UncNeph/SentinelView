import { redirect } from "next/navigation";

import { getSessionContext } from "@/lib/auth/session-context";

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getSessionContext();

  if (ctx.configured && ctx.user) {
    if (ctx.organization) {
      redirect("/dashboard");
    }
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-[var(--background)] px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full max-w-[26rem]">
        <p className="mb-5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          SentinelView
        </p>
        {children}
      </div>
    </div>
  );
}
