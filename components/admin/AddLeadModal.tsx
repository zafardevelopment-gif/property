"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Modal } from "@/components/ui/Modal";
import { createManualLeadAction } from "@/app/actions/admin-leads";
import type { Property } from "@/lib/supabase/types";

export function AddLeadModal({
  open,
  onClose,
  onCreated,
  properties,
  existingPhones,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  properties: Pick<Property, "id" | "title">[];
  existingPhones: string[];
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const duplicateWarning = phone.trim().length === 10 && existingPhones.includes(phone.trim());

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }
    setSubmitting(true);
    const res = await createManualLeadAction({
      name: name.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      message: message.trim() || undefined,
      propertyId: propertyId || null,
    });
    setSubmitting(false);
    if (res.ok) {
      toast.success("Lead added.");
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      setPropertyId("");
      onCreated();
      onClose();
    } else {
      toast.error(res.error ?? "Could not add lead");
    }
  }

  return (
    <Modal open={open} onClose={onClose} small>
      <div className="p-6">
        <h3 className="font-serif-brand text-xl mb-4">Add lead</h3>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <input
            placeholder="Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5"
          />
          <div>
            <input
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            />
            {duplicateWarning && (
              <p className="text-red text-xs mt-1">A lead with this phone number already exists.</p>
            )}
          </div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5"
          />
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5"
          >
            <option value="">General enquiry</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <textarea
            placeholder="Message"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5"
          />
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={onClose} className="bg-white border border-line rounded-[10px] px-4 py-2 text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="bg-navy text-white rounded-[10px] px-4 py-2 text-sm font-semibold">
              Add lead
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
