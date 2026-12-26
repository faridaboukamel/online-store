"use client";
import Form from "next/form";
import { useEffect, useRef } from "react";

type Option = [value: string, label: string];
type Props = {
  current: { q: string; type?: string; scent: string; inStock: boolean; sort: string };
  types: Option[];
  scents: Option[];
  sorts: Option[];
};

/** A normal GET form: filters live in the address bar, so results can be shared and bookmarked. */
export function Filters({ current, types, scents, sorts }: Props) {
  const form = useRef<HTMLFormElement>(null);

  // The fields keep their own values. When the address changes some other way,
  // such as a link or the Back button, copy the new filters into them.
  useEffect(() => {
    const field = (name: string) => form.current!.elements.namedItem(name) as HTMLInputElement;
    field("q").value = current.q;
    field("type").value = current.type ?? "";
    field("scent").value = current.scent;
    field("sort").value = current.sort;
    field("inStock").checked = current.inStock;
  }, [current]);

  const submitNow = (event: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    event.currentTarget.form?.requestSubmit();

  const select = (name: string, label: string, value: string, options: Option[]) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <select id={name} name={name} defaultValue={value} onChange={submitNow} className="field">
        {options.map(([optionValue, text]) => <option key={optionValue} value={optionValue}>{text}</option>)}
      </select>
    </div>
  );

  return (
    <Form ref={form} action="/shop" scroll={false} role="search" className="grid grid-cols-2 items-end gap-4 lg:grid-cols-[2fr_1fr_1fr_1.3fr_auto]">
      <div className="col-span-2 flex items-end gap-2 lg:col-span-1">
        <label className="grow">
          <span className="mb-1 block text-sm font-medium">Search by name or note</span>
          <input type="search" name="q" defaultValue={current.q} placeholder="cardamom, cedar, candle" className="field placeholder:text-dusk" />
        </label>
        <button className="btn-quiet min-h-12">Search</button>
      </div>
      {select("type", "Type", current.type ?? "", [["", "All types"], ...types])}
      {select("scent", "Scent", current.scent, [["", "All scents"], ...scents])}
      {select("sort", "Sort", current.sort, sorts)}
      <label className="flex min-h-12 items-center gap-2">
        <input type="checkbox" name="inStock" value="1" defaultChecked={current.inStock} onChange={submitNow} className="size-5 accent-shade" />
        In stock
      </label>
    </Form>
  );
}
