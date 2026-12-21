import { NextResponse } from "next/server";
import { featuredEmployers } from "@/lib/repo";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const rows = featuredEmployers().map((company) => ({
    id: company.id,
    name: company.name,
    industry: company.industry,
    city: company.city,
    country: company.country,
    vacancy_count: Number((company as { vacancy_count?: number }).vacancy_count) || 0,
  }));
  return NextResponse.json({ rows }, {
    headers: { "Cache-Control": "no-store" },
  });
}
