"use client";

import { useRef, useState } from "react";
import { FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { uploadAdminDocument } from "@/src/services/admin-api";

export function DocumentField({
  id,
  label,
  path,
  onChange,
}: {
  id: string;
  label: string;
  path: string;
  onChange: (path: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setStatus("");
    setError("");
    try {
      const result = await uploadAdminDocument(file);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onChange(result.data.path);
      setStatus("Uploaded. Save the draft, then publish when ready.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }
  return (
    <fieldset className="border-line bg-wash/40 space-y-4 rounded-lg border p-4">
      <legend className="px-1 text-sm font-medium">{label}</legend>
      <input
        ref={input}
        id={`${id}-file`}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(event) => void upload(event.currentTarget.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        {busy ? (
          <FileText aria-hidden="true" size={14} />
        ) : (
          <Upload aria-hidden="true" size={14} />
        )}
        {busy ? "Uploading…" : "Upload PDF"}
      </Button>
      <TextField
        id={`${id}-path`}
        label="Document path"
        value={path}
        hint="Uploaded PDFs are stored in PostgreSQL and remain available after deployment."
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      {status ? (
        <p role="status" className="text-muted text-xs">
          {status}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-accent text-xs">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
