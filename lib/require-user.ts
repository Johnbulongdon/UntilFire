import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-admin";

/** Resolves the signed-in Supabase user from the `Authorization: Bearer` header, or a 401 response. */
export async function requireUser(
  req: NextRequest,
): Promise<{ userId: string; response?: undefined } | { userId?: undefined; response: NextResponse }> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const { data: { user }, error } = await adminClient().auth.getUser(token);
  if (error || !user) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  return { userId: user.id };
}
