"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useFormStatus } from "react-dom";

import { signInAction } from "@/app/actions/auth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginFormProps = {
  initialError?: string | null;
};

function SignInSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Signing in…" : "Sign in"}
    </Button>
  );
}

export function LoginForm({ initialError = null }: LoginFormProps) {
  return (
    <form action={signInAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Work email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {initialError ? (
        <p className="sv-alert sv-alert--error" role="alert">
          {initialError}
        </p>
      ) : null}
      <Suspense
        fallback={
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        }
      >
        <SignInSubmitButton />
      </Suspense>
      <p className="text-center text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
        New to SentinelView?{" "}
        <Link href="/register" className="sv-text-link text-[0.8125rem]">
          Create an account
        </Link>
      </p>
    </form>
  );
}
