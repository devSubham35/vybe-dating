import { auth } from "@/lib/auth/server";
// Only the OAuth return needs a session verifier exchange. The dashboard
// layout and API wrappers independently authorize every protected request.
export default auth.middleware({ loginUrl: "/login" });
export const config = { matcher: ["/auth/return"] };
