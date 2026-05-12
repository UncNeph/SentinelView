import Link from "next/link";
import { redirect } from "next/navigation";

import { getSessionContext } from "@/lib/auth/session-context";

export const dynamic = "force-dynamic";

export default async function AppRouteGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getSessionContext();

  if (!ctx.configured) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <p className="max-w-md text-sm text-[var(--foreground-muted)]">
          Supabase environment variables are not set. Add{" "}
          <code className="rounded bg-[var(--muted)] px-1 py-0.5">.env.local</code>{" "}
          using{" "}
          <code className="rounded bg-[var(--muted)] px-1 py-0.5">.env.example</code>{" "}
          as a template, then restart the dev server.
        </p>
        <Link href="/" className="sv-text-link text-sm">
          Back to home
        </Link>
      </div>
    );
  }

  if (!ctx.user) {
    redirect("/login");
  }

  return <div className="flex min-h-0 flex-1 flex-col">{children}</div>;
}
