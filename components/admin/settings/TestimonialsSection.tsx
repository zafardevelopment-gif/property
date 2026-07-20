"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { updateSettingsAction } from "@/app/actions/admin-settings";
import type { TestimonialItem } from "@/lib/supabase/types";

export function TestimonialsSection({ testimonials: initial }: { testimonials: TestimonialItem[] }) {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(initial);
  const [submitting, setSubmitting] = useState(false);

  function update(i: number, field: keyof TestimonialItem, value: string | number) {
    setTestimonials((prev) => prev.map((t, idx) => (idx === i ? { ...t, [field]: value } : t)));
  }

  function addRow() {
    setTestimonials((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: "New client", role: "Buyer", text: "", rating: 5 },
    ]);
  }

  function removeRow(i: number) {
    setTestimonials((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSave() {
    setSubmitting(true);
    const res = await updateSettingsAction({ testimonials });
    setSubmitting(false);
    if (res.ok) toast.success("Testimonials saved.");
    else toast.error(res.error ?? "Could not save");
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-1">Testimonials</h3>
      <p className="text-muted text-sm mb-3.5">Shown on the homepage.</p>

      <div className="space-y-3.5">
        {testimonials.map((t, i) => (
          <div key={t.id} className="border border-line rounded-[10px] p-3.5">
            <div className="grid grid-cols-2 gap-2.5 mb-2">
              <input value={t.name} onChange={(e) => update(i, "name", e.target.value)} placeholder="Name" className="border border-line rounded-[8px] px-2.5 py-2 text-sm" />
              <input value={t.role} onChange={(e) => update(i, "role", e.target.value)} placeholder="Role" className="border border-line rounded-[8px] px-2.5 py-2 text-sm" />
            </div>
            <textarea
              value={t.text}
              onChange={(e) => update(i, "text", e.target.value)}
              rows={2}
              placeholder="Testimonial text"
              className="border border-line rounded-[8px] px-2.5 py-2 text-sm w-full mb-2"
            />
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold">Rating</label>
              <input
                type="number"
                min={1}
                max={5}
                value={t.rating}
                onChange={(e) => update(i, "rating", Number(e.target.value))}
                className="border border-line rounded-[8px] px-2 py-1 text-xs w-16"
              />
              <button onClick={() => removeRow(i)} className="ml-auto bg-red-bg text-red rounded-[8px] px-2.5 py-1.5 text-xs font-semibold">
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={addRow} className="text-sm text-gold-dark font-semibold mt-2.5">
        + Add testimonial
      </button>
      <div className="mt-4">
        <button onClick={handleSave} disabled={submitting} className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
          Save testimonials
        </button>
      </div>
    </div>
  );
}
