"use client";
import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";
import { Field } from "../Field";
import { SubmitButton } from "../SubmitButton";

export function LoginForm() {
  const [state, action] = useActionState(signIn, {});
  return (
    <form action={action} className="mt-5 space-y-4">
      <Field label="Email" name="email" type="email" autoComplete="username" required defaultValue={state.values?.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <p role="alert" className="font-medium text-henna">{state.error}</p>
      <SubmitButton className="btn w-full" busyText="Signing in">Sign in</SubmitButton>
    </form>
  );
}
