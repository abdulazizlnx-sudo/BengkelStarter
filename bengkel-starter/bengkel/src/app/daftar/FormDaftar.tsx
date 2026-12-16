"use client";

import { useActionState } from "react";
import { daftar } from "@/lib/auth/actions";
import { STATUS_AWAL } from "@/lib/auth/status";

export default function FormDaftar() {
  const [status, aksi, sedangProses] = useActionState(daftar, STATUS_AWAL);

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
          autoComplete="new-password"
          minLength={6}
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
        <span className="text-xs font-normal text-neutral-500">Minimal 6 karakter.</span>
      </label>

      {status.galat && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {status.galat}
        </p>
      )}
      {status.pesan && (
        <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {status.pesan}
        </p>
      )}

      <button
        type="submit"
        disabled={sedangProses}
        className="h-14 rounded-xl bg-neutral-900 text-base font-semibold text-white disabled:opacity-60"
      >
        {sedangProses ? "Memproses..." : "Daftar"}
      </button>
    </form>
  );
}
