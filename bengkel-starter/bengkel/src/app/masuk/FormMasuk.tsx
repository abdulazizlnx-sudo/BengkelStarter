"use client";

import { useActionState } from "react";
import { masuk } from "@/lib/auth/actions";

export default function FormMasuk({ pesanAwal }: { pesanAwal?: string | null }) {
  const [status, aksi, sedangProses] = useActionState(masuk, {
    galat: null,
    pesan: pesanAwal ?? null,
  });

  return (
    <form action={aksi} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
      </label>

      {status.galat && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {status.galat}
        </p>
      )}
      {status.pesan && (
        <p role="status" className="rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
          {status.pesan}
        </p>
      )}

      <button
        type="submit"
        disabled={sedangProses}
        className="h-14 rounded-xl bg-neutral-900 text-base font-semibold text-white disabled:opacity-60"
      >
        {sedangProses ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}
