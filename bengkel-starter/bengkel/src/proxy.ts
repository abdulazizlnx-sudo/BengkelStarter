import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { alihkanRute } from "@/lib/auth/rute";
import { bacaEnvSupabase } from "@/lib/supabase/env";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  let headerCache: Record<string, string> = {};
  const { url, anonKey } = bacaEnvSupabase();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        headerCache = headers;
      },
    },
  });

  // Penting: panggil getClaims() di awal agar refresh token sempat ditulis ke cookie.
  let sudahLogin = false;
  try {
    const { data } = await supabase.auth.getClaims();
    sudahLogin = Boolean(data?.claims);
  } catch {
    sudahLogin = false;
  }

  const tujuan = alihkanRute(request.nextUrl.pathname, sudahLogin);
  if (tujuan) {
    const urlTujuan = request.nextUrl.clone();
    urlTujuan.pathname = tujuan;
    urlTujuan.search = "";
    const redirectResponse = NextResponse.redirect(urlTujuan);
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    Object.entries(headerCache).forEach(([key, value]) =>
      redirectResponse.headers.set(key, value),
    );
    return redirectResponse;
  }

  Object.entries(headerCache).forEach(([key, value]) => response.headers.set(key, value));
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw\\.js|icon|apple-icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
