import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import redis, { PUBSUB_CHANNEL } from "@/lib/redis";

export async function GET() {
  const ws = await prisma.workspace.findFirst();
  const flags = await prisma.flag.findMany({ where: { workspaceId: ws!.id }, orderBy: { key: "asc" } });
  return NextResponse.json(flags);
}

export async function POST(req: Request) {
  const body = await req.json();
  const ws = await prisma.workspace.findFirst();
  const created = await prisma.flag.create({
    data: {
      key: body.key,
      description: body.description ?? "",
      defaultValue: !!body.defaultValue,
      isEnabled: !!body.isEnabled,
      rules: body.rules ?? [],
      workspaceId: ws!.id,
    },
  });
  await prisma.auditLog.create({ data: { action: "create", flagId: created.id } });
  await redis.del(`ws:${ws!.id}:flags`);
  await redis.publish(PUBSUB_CHANNEL, "updated");
  return NextResponse.json(created, { status: 201 });
}
