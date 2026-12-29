import { webhook } from "@/features/subscription/service";
import { ApiError } from "@/lib/http";
export async function POST(r: Request) {
  try {
    await webhook(r);
    return Response.json({ data: true });
  } catch (e) {
    return Response.json(
      { error: "Webhook rejected" },
      { status: e instanceof ApiError ? e.status : 500 },
    );
  }
}
