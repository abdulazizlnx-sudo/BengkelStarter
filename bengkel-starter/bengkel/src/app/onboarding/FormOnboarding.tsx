"use client";

import { useActionState } from "react";
import { simpanBengkel } from "@/lib/auth/actions";
import { STATUS_AWAL } from "@/lib/auth/status";

export default function FormOnboarding() {
  const [status, aksi, sedangProses] = useActionState(simpanBengkel, STATUS_AWAL);

  return (
    <form action={aksi} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Nama bengkel
        <input
          name="nama"
          type="text"
          autoComplete="organization"
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Nomor WhatsApp bengkel
        <input
          name="no_wa"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0812-3456-7890"
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
        <span className="text-xs font-normal text-neutral-500">
          Boleh pakai awalan 08, +62, atau 62.
        </span>
      </label>

      {status.galat && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {status.galat}
        </p>
      )}

      <button
        type="submit"
        disabled={sedangProses}
        className="h-14 rounded-xl bg-neutral-900 text-base font-semibold text-white disabled:opacity-60"
      >
        {sedangProses ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  );
}
