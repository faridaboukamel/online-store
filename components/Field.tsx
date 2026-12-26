/** A labelled input whose error is announced by screen readers. */
export function Field({ label, name, error, hint, ...input }: React.ComponentProps<"input"> & { label: string; name: string; error?: string; hint?: string }) {
  const noteId = `${name}-note`;
  return (
    <div>
      <label htmlFor={name} className="mb-1 block font-medium">{label}</label>
      <input id={name} name={name} className="field" aria-invalid={Boolean(error)} aria-describedby={error || hint ? noteId : undefined} {...input} />
      {(error || hint) && (
        <p id={noteId} className={`mt-1 text-sm ${error ? "font-medium text-henna" : "text-dusk"}`}>{error ?? hint}</p>
      )}
    </div>
  );
}
