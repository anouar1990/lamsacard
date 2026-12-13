"use client";

import React, { useState } from "react";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function TeamPinClient({
  businessId,
  memberId,
}: {
  businessId: string;
  memberId: string;
}) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function handleUpdatePin(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    if (!/^[0-9]{4,6}$/.test(pin)) {
      setErr("كود PIN خاصو يكون من 4 إلى 6 أرقام.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("manage_staff_pin", {
        p_business_id: businessId,
        p_member_id: memberId,
        p_pin: pin,
      });
      if (error) {
        setErr(error.message);
      } else {
        setMsg("تم تحديث كود PIN بنجاح!");
        setPin("");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleUpdatePin} className="mt-4 flex flex-wrap items-center gap-2">
      <input
        type="password"
        inputMode="numeric"
        maxLength={6}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ""))}
        placeholder="PIN جديد (4-6 أرقام)"
        className="font-num min-h-10 w-44 rounded-xl border border-line bg-canvas px-3 text-xs text-navy"
      />
      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light disabled:opacity-55"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5 text-orange" />}
        <span>تحديث PIN</span>
      </button>
      {msg ? (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-success">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {msg}
        </span>
      ) : null}
      {err ? <span className="text-xs font-semibold text-red-600">{err}</span> : null}
    </form>
  );
}
