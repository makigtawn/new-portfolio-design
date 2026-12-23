"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/form-field";
import { ReorderControls } from "@/components/ui/reorder-controls";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  createNewService,
  moveArrayItem,
  type ServiceItem,
} from "@/src/lib/admin/content-helpers";

type ServicesPanelProps = {
  services: ServiceItem[];
  errorsByPath: Record<string, string>;
  onChange: (services: ServiceItem[]) => void;
};

export function ServicesPanel({
  services,
  errorsByPath,
  onChange,
}: ServicesPanelProps) {
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  function updateService(index: number, patch: Partial<ServiceItem>) {
    onChange(
      services.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item,
      ),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          onClick={() => onChange([...services, createNewService()])}
        >
          <Plus aria-hidden="true" size={16} />
          Add service
        </Button>
      </div>

      {services.length === 0 ? (
        <div className="border-line bg-wash/30 rounded-lg border p-6 text-sm">
          <p className="text-muted">No services listed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((service, index) => {
            const prefix = `services.${index}`;
            return (
              <fieldset
                key={index}
                className="border-line space-y-4 rounded-lg border p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <legend className="text-sm font-medium">
                    {service.title || `Service ${index + 1}`}
                  </legend>
                  <ReorderControls
                    index={index}
                    total={services.length}
                    itemLabel={`service ${index + 1}`}
                    onMoveUp={() =>
                      onChange(moveArrayItem(services, index, index - 1))
                    }
                    onMoveDown={() =>
                      onChange(moveArrayItem(services, index, index + 1))
                    }
                    onRemove={() => setDeleteTarget(index)}
                  />
                </div>

                <TextField
                  id={`service-title-${index}`}
                  label="Title"
                  type="text"
                  value={service.title}
                  error={errorsByPath[`${prefix}.title`]}
                  onChange={(event) =>
                    updateService(index, { title: event.currentTarget.value })
                  }
                />

                <TextAreaField
                  id={`service-description-${index}`}
                  label="Description"
                  rows={2}
                  value={service.description}
                  error={errorsByPath[`${prefix}.description`]}
                  onChange={(event) =>
                    updateService(index, {
                      description: event.currentTarget.value,
                    })
                  }
                />
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={service.visible}
                    onChange={(event) =>
                      updateService(index, {
                        visible: event.currentTarget.checked,
                      })
                    }
                  />
                  Visible on the public website
                </label>
              </fieldset>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Remove "${services[deleteTarget ?? 0]?.title || "this service"}"?`}

        confirmLabel="Remove"
        cancelLabel="Keep"
        destructive
        onConfirm={() => {
          if (deleteTarget !== null) {
            onChange(services.filter((_, idx) => idx !== deleteTarget));
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
