"use client";
import { useActionState } from "react";
import { payMock } from "@/app/(shop)/actions";
import { SubmitButton } from "./SubmitButton";

export function MockPayment({ token, amount }: { token: string; amount: string }) {
  const [state, action] = useActionState(payMock, {});
  return (
    <form action={action} className="mt-5">
      <input type="hidden" name="token" value={token} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton name="result" value="approve" className="btn" busyText="Paying">Pay {amount} (demo)</SubmitButton>
        <SubmitButton name="result" value="decline" className="btn-quiet min-h-12">Simulate a declined card</SubmitButton>
      </div>
      <p role="alert" className="mt-3 font-medium text-henna">{state.error}</p>
    </form>
  );
}
