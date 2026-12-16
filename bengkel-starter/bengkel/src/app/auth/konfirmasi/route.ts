import { NextResponse, type NextRequest } from "next/server";
import { tujuanAman } from "@/lib/auth/rute";
import { buatClientSupabaseServer } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await buatClientSupabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(
        new URL(tujuanAman(next, request.url), request.url),
      );
    }
  }

  const gagal = request.nextUrl.clone();
  gagal.pathname = "/masuk";
  gagal.search = "";
  gagal.searchParams.set("galat", "konfirmasi");
  return NextResponse.redirect(gagal);
}
