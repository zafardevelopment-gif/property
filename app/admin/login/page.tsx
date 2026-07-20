"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("owner@primeestates.in");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5"
      style={{
        backgroundImage:
          "linear-gradient(rgba(13,20,35,.9),rgba(13,20,35,.94)), url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1400&q=60')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="bg-white rounded-[18px] p-[38px] w-full max-w-[400px] shadow-[0_14px_40px_rgba(16,24,40,.16)]">
        <div>
          <div className="font-serif-brand text-navy text-2xl">
            PRIME<span className="text-gold">.</span>
          </div>
          <div className="eyebrow mt-1">Admin · CRM</div>
        </div>
        <h2 className="font-serif-brand text-[26px] mt-3.5 mb-1">Welcome back</h2>
        <p className="text-muted text-[13.5px] mb-5">Sign in to manage your properties and leads.</p>
        <form onSubmit={handleSubmit}>
          <label className="text-[13px] font-semibold block mt-[13px] mb-[5px]">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 w-full"
          />
          <label className="text-[13px] font-semibold block mt-[13px] mb-[5px]">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 w-full"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm w-full justify-center flex mt-5"
          >
            Sign in →
          </button>
        </form>
      </div>
    </div>
  );
}
