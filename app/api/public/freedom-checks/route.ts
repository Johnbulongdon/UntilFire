import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-admin";

/**
 * How many people checked their freedom age in the last 30 days, for the save
 * step's proof line (website and phone; lib/freedom-checks hides it under 50).
 *
 * The calculator keeps nothing for people who never sign up (their answers live
 * in their own browser and in PostHog), so the only count the database can
 * stand behind is accounts: every account is made after a freedom-age result,
 * on the website calculator or the phone's onboarding, and `profiles.created_at`
 * is its date. It is a floor, not the number of visits, and that is why the line
 * is hidden when it is small. Returns only a number, no one's data, cached for
 * an hour so the page never queries per visitor. `count: null` means unknown.
 */
export const revalidate = 3600;

const DAYS = 30;

export async function GET() {
  const headers = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ count: null }, { headers: { "Cache-Control": "public, s-maxage=60" } });
  }
  try {
    const since = new Date(Date.now() - DAYS * 864e5).toISOString();
    const { count, error } = await adminClient()
      .from("profiles")
      .select("user_id", { count: "exact", head: true })
      .gte("created_at", since);
    if (error || count == null) return NextResponse.json({ count: null }, { headers: { "Cache-Control": "public, s-maxage=60" } });
    return NextResponse.json({ count }, { headers });
  } catch {
    return NextResponse.json({ count: null }, { headers: { "Cache-Control": "public, s-maxage=60" } });
  }
}
