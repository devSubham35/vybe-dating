import { auth } from "@/lib/auth/server";
import { NextResponse, type NextRequest } from "next/server";
import { demoCookie } from "@/lib/demo/mode";
// Only the OAuth return needs a session verifier exchange. The dashboard
// layout and API wrappers independently authorize every protected request.
const oauth = auth.middleware({ loginUrl: "/login" });
export default function proxy(request: NextRequest) {
  if (
    process.env.NODE_ENV === "development" &&
    request.cookies.get(demoCookie)?.value === "1"
  ) {
    return NextResponse.json(
      { error: "Exit demo to use live services." },
      { status: 403 },
    );
  }
  if (request.nextUrl.pathname === "/auth/return") return oauth(request);
  return NextResponse.next();
}
export const config = { matcher: ["/auth/return", "/api/:path*"] };
