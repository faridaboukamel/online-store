"use client";
import { useActionState } from "react";
import { saveProduct } from "@/app/admin/actions";
import { Field } from "../Field";
import { SubmitButton } from "../SubmitButton";

type Option = [value: string, label: string];
type Values = Record<string, string>;

export function ProductForm({ initial = {}, types, scents }: { initial?: Values; types: Option[]; scents: Option[] }) {
  const [state, action] = useActionState(saveProduct, {});
  const values = state.values ?? initial;
  const field = (name: string) => ({ name, defaultValue: values[name], error: state.fieldErrors?.[name] });

  // The key makes React keep the chosen option after the form is submitted.
  const select = (name: string, label: string, options: Option[]) => (
    <div>
      <label htmlFor={name} className="mb-1 block font-medium">{label}</label>
      <select id={name} name={name} key={values[name]} defaultValue={values[name]} className="field">
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  );

  return (
    <form action={action} noValidate className="space-y-5">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <Field label="Name" {...field("name")} />
      <div className="grid gap-5 sm:grid-cols-2">
        {select("scentId", "Scent", scents)}
        {select("type", "Type", types)}
        <Field label="Size" {...field("size")} />
        <Field label="Price in AED" inputMode="decimal" {...field("price")} />
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block font-medium">Description</label>
        <textarea id="description" name="description" rows={4} defaultValue={values.description} className="field" aria-invalid={Boolean(state.fieldErrors?.description)} aria-describedby="description-note" />
        <p id="description-note" className="mt-1 text-sm font-medium text-henna">{state.fieldErrors?.description}</p>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="active" key={String(values.active)} defaultChecked={values.active === "on"} className="size-5 accent-shade" />
        Show in the shop
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton className="btn" busyText="Saving">{initial.id ? "Save product" : "Add product"}</SubmitButton>
        <p role="status" className={state.error ? "font-medium text-henna" : "font-medium text-palm"}>{state.error ?? state.ok}</p>
      </div>
    </form>
  );
}
