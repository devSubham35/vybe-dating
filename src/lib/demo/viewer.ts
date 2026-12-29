import { cookies } from "next/headers";
import { identity } from "@/lib/auth/server";
import { demoCookie, demoViewer } from "./mode";

// Presentation only. API authorization always uses the real identity.
export async function dashboardViewer() {
  if (
    process.env.NODE_ENV === "development" &&
    (await cookies()).get(demoCookie)?.value === "1"
  )
    return demoViewer;
  return identity();
}
