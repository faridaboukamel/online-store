"use client";
import { useActionState } from "react";
import { checkout } from "@/app/(shop)/actions";
import { EMIRATES } from "@/lib/forms";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";

export function CheckoutForm({ totalFils, buttonText }: { totalFils: number; buttonText: string }) {
  const [state, action] = useActionState(checkout, {});
  const field = (name: string) => ({ name, defaultValue: state.values?.[name], error: state.fieldErrors?.[name] });

  return (
    <form action={action} noValidate className="mt-6 space-y-5">
      {/* What the shopper was shown. The server compares it with its own total and never charges it. */}
      <input type="hidden" name="expectedTotalFils" value={totalFils} />
      <p role="alert" className={state.error ? "border-l-4 border-henna bg-white p-4 font-medium text-henna" : "sr-only"}>{state.error}</p>
      <Field label="Full name" autoComplete="name" {...field("customerName")} />
      <Field label="Email" type="email" autoComplete="email" {...field("email")} />
      <Field label="Phone" type="tel" autoComplete="tel" {...field("phone")} />
      <Field label="Street and building" autoComplete="street-address" {...field("address")} />
      <div>
        <label htmlFor="emirate" className="mb-1 block font-medium">Emirate</label>
        {/* The key makes React keep the chosen option after a failed submit. */}
        <select id="emirate" name="emirate" key={state.values?.emirate} defaultValue={state.values?.emirate ?? "Dubai"} className="field">
          {EMIRATES.map((emirate) => <option key={emirate}>{emirate}</option>)}
        </select>
      </div>
      <SubmitButton className="btn w-full" busyText="Placing order">{buttonText}</SubmitButton>
    </form>
  );
}
