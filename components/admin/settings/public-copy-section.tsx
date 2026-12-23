"use client";

import type { SiteContent } from "@/src/lib/content/schema";

const LABEL_FIELDS: ReadonlyArray<[keyof SiteContent["labels"], string]> = [
  ["menu", "Mobile menu button"],
  ["projects", "Projects eyebrow"],
  ["experience", "Experience eyebrow"],
  ["education", "Education heading"],
  ["certifications", "Certifications eyebrow"],
  ["achievements", "Achievements eyebrow"],
  ["testimonials", "Testimonials eyebrow"],
  ["availability", "Availability heading"],
  ["locationPrefix", "Location prefix"],
  ["locationSuffix", "Location suffix"],
  ["caseStudy", "Case-study eyebrow"],
  ["stack", "Technology stack heading"],
  ["links", "Project links heading"],
  ["problem", "Problem heading"],
  ["approach", "Approach heading"],
  ["outcome", "Outcome heading"],
  ["previous", "Previous project label"],
  ["next", "Next project label"],
  ["backToWork", "Back-to-work link"],
  ["discussProject", "Project contact button"],
  ["backToTop", "Back-to-top link"],
];

const SYSTEM_FIELDS: ReadonlyArray<[keyof SiteContent["systemPages"], string]> =
  [
    ["notFoundEyebrow", "Not-found eyebrow"],
    ["notFoundTitle", "Not-found title"],
    ["notFoundDescription", "Not-found description"],
    ["homeButton", "Home button"],
    ["workButton", "Selected-work button"],
    ["errorEyebrow", "Error-page eyebrow"],
    ["errorTitle", "Error-page title"],
    ["errorDescription", "Error-page description"],
  ];

export function PublicCopySection({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
}) {
  return (
    <fieldset className="border-line space-y-5 rounded-lg border p-5">
      <legend className="px-1 text-sm font-medium">
        Public labels and utility pages
      </legend>
      <div className="grid gap-4 md:grid-cols-2">
        {LABEL_FIELDS.map(([field, label]) => (
          <label key={field} className="block text-sm">
            {label}
            <input
              className="field-control mt-1"
              value={content.labels[field]}
              onChange={(event) =>
                onChange({
                  ...content,
                  labels: {
                    ...content.labels,
                    [field]: event.currentTarget.value,
                  },
                })
              }
            />
          </label>
        ))}
      </div>
      <div className="border-line grid gap-4 border-t pt-5 md:grid-cols-2">
        {SYSTEM_FIELDS.map(([field, label]) => (
          <label key={field} className="block text-sm">
            {label}
            {field.endsWith("Description") ? (
              <textarea
                className="field-control mt-1"
                value={content.systemPages[field]}
                onChange={(event) =>
                  onChange({
                    ...content,
                    systemPages: {
                      ...content.systemPages,
                      [field]: event.currentTarget.value,
                    },
                  })
                }
              />
            ) : (
              <input
                className="field-control mt-1"
                value={content.systemPages[field]}
                onChange={(event) =>
                  onChange({
                    ...content,
                    systemPages: {
                      ...content.systemPages,
                      [field]: event.currentTarget.value,
                    },
                  })
                }
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
