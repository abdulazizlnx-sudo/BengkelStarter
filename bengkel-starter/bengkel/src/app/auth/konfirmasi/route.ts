import { NextResponse, type NextRequest } from "next/server";
import { buatClientSupabaseServer } from "@/lib/supabase/server";

function tujuanAman(next: string | null): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/onboarding";
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await buatClientSupabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(tujuanAman(next), request.url));
    }
  }

  const gagal = request.nextUrl.clone();
  gagal.pathname = "/masuk";
  gagal.search = "";
  gagal.searchParams.set("galat", "konfirmasi");
  return NextResponse.redirect(gagal);
}
