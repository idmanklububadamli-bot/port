// Sessiya təzələmə + marşrut qapısı (auth + rol). Rol Supabase user-in app_metadata-sındadır.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  const rol = (user?.app_metadata as { rol?: string } | undefined)?.rol;

  const qorunanlar = ["/admin", "/novbe", "/panel", "/reysler", "/reyestr", "/emeliyyat"];
  const qorunan = qorunanlar.some((p) => path === p || path.startsWith(p + "/"));

  // Giriş etməyibsə → login
  if (!user && qorunan) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  // /admin yalnız ADMIN üçün
  if (user && path.startsWith("/admin") && rol !== "ADMIN") {
    const url = req.nextUrl.clone();
    url.pathname = "/novbe";
    return NextResponse.redirect(url);
  }

  // Giriş edilib, /login-dədirsə → rola görə yönləndir
  if (user && path === "/login") {
    const url = req.nextUrl.clone();
    url.pathname = rol === "ADMIN" ? "/admin" : "/novbe";
    return NextResponse.redirect(url);
  }

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
};
