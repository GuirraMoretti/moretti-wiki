import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { isAuthorizedAdminUser } from "@/lib/supabase/auth";

function copyResponseCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
}

function clearStaleSupabaseAuthCookies(
  request: NextRequest,
  response: NextResponse
) {
  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token")) {
      request.cookies.delete(cookie.name);
      response.cookies.set(cookie.name, "", { path: "/", maxAge: 0 });
    }
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let the OAuth PKCE callback exchange the code directly without attempting
  // to refresh any stale pre-existing session cookie first.
  if (pathname === "/admin/auth/callback") {
    return NextResponse.next();
  }

  const isLoginRoute = pathname === "/admin/login";

  const env = getSupabaseEnv();
  if (!env) {
    if (!isLoginRoute) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (
    error &&
    (error.code === "refresh_token_not_found" ||
      error.code === "invalid_refresh_token")
  ) {
    clearStaleSupabaseAuthCookies(request, response);
    // Rebuild forwarded request headers so Server Components on /admin/login
    // do not re-attempt refreshing the cleared stale cookie.
    const cleanedResponse = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });
    copyResponseCookies(response, cleanedResponse);
    response = cleanedResponse;
  }

  if (!user && !isLoginRoute) {
    const redirectResponse = NextResponse.redirect(
      new URL("/admin/login", request.url)
    );
    copyResponseCookies(response, redirectResponse);
    return redirectResponse;
  }

  if (user && !isLoginRoute && !isAuthorizedAdminUser(user)) {
    await supabase.auth.signOut();
    const redirectResponse = NextResponse.redirect(
      new URL("/admin/login?error=unauthorized", request.url)
    );
    copyResponseCookies(response, redirectResponse);
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
