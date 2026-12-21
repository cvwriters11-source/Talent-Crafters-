import { NextRequest, NextResponse } from "next/server";
import { publicJob } from "@/lib/catalogue";
import { searchJobs } from "@/lib/repo";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function text(value: string | null) {
  return value?.trim() || undefined;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const pageSize = Math.min(40, Math.max(1, Number(query.get("pageSize") || 12) || 12));
  const result = searchJobs({
    q: text(query.get("q")),
    company: text(query.get("company")),
    country: text(query.get("country")),
    city: text(query.get("city")),
    industry: text(query.get("industry")),
    category: text(query.get("category")),
    salary: text(query.get("salary")),
    employment: text(query.get("employment")),
    level: text(query.get("level")),
    page: Math.max(1, Number(query.get("page") || 1) || 1),
    pageSize,
  }, true);
  return NextResponse.json({
    rows: result.rows.map(publicJob),
    total: result.total,
    page: result.page,
    pages: result.pages,
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}
