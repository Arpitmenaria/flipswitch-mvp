import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import redis, { PUBSUB_CHANNEL } from "@/lib/redis";
import { evaluateFlag } from "@/lib/evaluator";

type Body = {
  flagKey: string;
  unitId: string;
  attributes: Record<string, any>;
};

async function getFlagsForWorkspace(workspaceId: string) {
  const cacheKey = `ws:${workspaceId}:flags`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached) as any[];

  const flags = await prisma.flag.findMany({ where: { workspaceId } });
  await redis.set(cacheKey, JSON.stringify(flags), "EX", 60);
  return flags;
}

export async function POST(req: Request) {
  const { flagKey, unitId, attributes } = (await req.json()) as Body;
  if (!flagKey || !unitId) return NextResponse.json({ error: "flagKey and unitId required" }, { status: 400 });

  // naive: first workspace
  const ws = await prisma.workspace.findFirst();
  if (!ws) return NextResponse.json({ error: "No workspace" }, { status: 500 });

  const flags = await getFlagsForWorkspace(ws.id);
  const flag = flags.find((f: any) => f.key === flagKey);
  if (!flag) return NextResponse.json({ value: false, reason: "flag_not_found" });

  const result = evaluateFlag({ ...flag }, unitId, attributes || {});
  return NextResponse.json(result);
}
