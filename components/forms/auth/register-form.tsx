"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createBrowserSupabaseClient } from "@/lib/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function blockNativeSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
  }

  function onFormKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    if (e.key !== "Enter") return;
    if (!(e.target instanceof HTMLInputElement)) return;
    e.preventDefault();
    void submitRegister();
  }

  async function submitRegister() {
    const trimmedEmail = email.trim();
    if (!fullName.trim() || !trimmedEmail || !password) {
      setError("Fill in all fields to create an account.");
      return;
    }
    setError(null);
    setInfo(null);
    setPending(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const origin = window.location.origin;
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
          data: {
            full_name: fullName,
          },
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        setPending(false);
        return;
      }
      if (data.user && !data.session) {
        setError(null);
        setPending(false);
        setInfo(
          "Confirm your email to finish setup, then return here to sign in.",
        );
        return;
      }
      router.replace("/onboarding");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unexpected error. Try again.";
      setError(message);
      setPending(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={blockNativeSubmit}
      onKeyDown={onFormKeyDown}
      className="space-y-5"
    >
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          value={fullName}
          onChange={(ev) => setFullName(ev.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Work email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(ev) => setEmail(ev.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(ev) => setPassword(ev.target.value)}
        />
        <p className="text-[0.8125rem] leading-relaxed text-[var(--foreground-subtle)]">
          At least 8 characters. Use a unique passphrase you do not reuse elsewhere.
        </p>
      </div>
      {info ? (
        <p className="sv-alert sv-alert--info" role="status">
          {info}
        </p>
      ) : null}
      {error ? (
        <p className="sv-alert sv-alert--error" role="alert">
          {error}
        </p>
      ) : null}
      <Button
        type="button"
        className="w-full"
        disabled={pending}
        onClick={() => void submitRegister()}
      >
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
        Already have access?{" "}
        <Link href="/login" className="sv-text-link text-[0.8125rem]">
          Sign in
        </Link>
      </p>
    </form>
  );
}
