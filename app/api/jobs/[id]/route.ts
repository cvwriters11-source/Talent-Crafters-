import { NextResponse } from "next/server";
import { publicJob } from "@/lib/catalogue";
import { getJob } from "@/lib/repo";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const job = getJob((await params).id);
  if (!job || job.status !== "published") return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(publicJob(job), {
    headers: { "Cache-Control": "no-store" },
  });
}
