import { Button } from "@/components/ui/button";

/** Uses the same controls and semantic utilities as the application. */
export function ThemeControlsPreview() {
  return (
    <section
      className="bg-wash border-line m-5 rounded-lg border p-5"
      aria-label="Form and feedback styles"
    >
      <h2 className="text-lg">Form and feedback styles</h2>
      <label className="mt-3 block">
        Example input
        <input className="field-control mt-2" placeholder="Input text" />
      </label>
      <div className="my-4 flex flex-wrap gap-3">
        <Button type="button">Primary button</Button>
        <Button type="button" variant="outline">
          Secondary button
        </Button>
        <Button type="button" disabled>
          Disabled button
        </Button>
      </div>
      <p className="text-success">Success: changes saved.</p>
      <p className="text-warning">Warning: review your changes.</p>
      <p className="text-danger">Error: check this field.</p>
    </section>
  );
}
