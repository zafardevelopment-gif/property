"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { createLeadAction } from "@/app/actions/leads";

export function PropertyEnquiryForm({ propertyId, propertyTitle }: { propertyId: string; propertyTitle: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error("Please enter your name and a valid 10-digit phone number.");
      return;
    }
    setSubmitting(true);
    const res = await createLeadAction({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      message: message.trim() || `Interested in ${propertyTitle}`,
      source: "ENQUIRY",
      propertyId,
      visitDate: date,
    });
    setSubmitting(false);
    if (res.ok) {
      toast.success(`Enquiry sent, ${name.trim().split(" ")[0]}! Our team will call you shortly.`);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      setDate("");
    } else {
      toast.error(res.error ?? "Something went wrong");
    }
  }

  return (
    <div className="bg-bg border-t border-line p-6" id="enquiry">
      <h3 className="font-serif-brand text-xl mb-1">Enquire about this property</h3>
      <p className="text-muted text-[13px] mb-[15px]">
        Share your details — our team calls back within 30 minutes (9 AM – 8 PM).
      </p>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[11px] mb-[11px]">
          <input
            placeholder="Full name *"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 bg-white"
          />
          <input
            placeholder="Phone (10 digits) *"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 bg-white"
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 bg-white"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px_auto] gap-[11px] items-start">
          <input
            placeholder="Message — e.g. Is the price negotiable?"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 bg-white"
          />
          <input
            type="date"
            title="Preferred visit date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 bg-white"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm"
          >
            Send Enquiry →
          </button>
        </div>
      </form>
    </div>
  );
}
