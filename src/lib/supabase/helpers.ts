import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface ActiveBusinessContext {
  userId: string;
  userEmail: string;
  memberId: string;
  role: "owner" | "manager" | "staff";
  business: {
    id: string;
    slug: string;
    name: string;
    category: string;
    city: string;
    primary_color: string;
    accent_color: string;
    logo_url: string | null;
  };
}

export async function requireBusinessContext(): Promise<ActiveBusinessContext> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: memberships } = await supabase
    .from("business_members")
    .select(
      "id, role, business:businesses(id, slug, name, category, city, primary_color, accent_color, logo_url)"
    )
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1);

  const first = memberships?.[0];
  const business = Array.isArray(first?.business)
    ? first?.business[0]
    : first?.business;

  if (!first || !business) {
    redirect("/onboarding");
  }

  return {
    userId: user.id,
    userEmail: user.email ?? "",
    memberId: first.id as string,
    role: first.role as "owner" | "manager" | "staff",
    business: business as ActiveBusinessContext["business"],
  };
}
