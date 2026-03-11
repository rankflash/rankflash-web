import { NextResponse } from "next/server";
import { listCycles, getCycle, createCycle, updateCycle } from "@/lib/aso-firestore";

/**
 * GET /api/aso/cycles
 * Query: status=active|draft|closed (optional)
 * Returns list of cycles (newest first).
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const opts = status && ["draft", "active", "closed"].includes(status) ? { status } : {};
    const cycles = await listCycles(opts);
    return NextResponse.json({ cycles });
  } catch (err) {
    console.error("[api/aso/cycles GET]", err);
    return NextResponse.json({ error: err.message || "Failed to list cycles" }, { status: 500 });
  }
}

/**
 * POST /api/aso/cycles
 * Body: { label?, planned_start?, planned_end?, status? } — creates a new cycle.
 * Body: { id, ...updates } — updates existing cycle (label, planned_start, planned_end, status, closed_at).
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));

    if (body.id) {
      const { id, ...updates } = body;
      await updateCycle(id, updates);
      const cycle = await getCycle(id);
      return NextResponse.json(cycle);
    }

    const id = await createCycle({
      label: body.label,
      planned_start: body.planned_start,
      planned_end: body.planned_end,
      status: body.status,
    });
    if (!id) return NextResponse.json({ error: "Failed to create cycle" }, { status: 500 });
    const cycle = await getCycle(id.id);
    return NextResponse.json(cycle);
  } catch (err) {
    console.error("[api/aso/cycles POST]", err);
    return NextResponse.json({ error: err.message || "Failed to save cycle" }, { status: 500 });
  }
}
